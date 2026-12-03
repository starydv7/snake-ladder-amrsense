// Game results: saved on the phone (SQLite) first, then sent to the AMRsense server.
// Only three things are sent per game: userId, points earned, and whether the player won.
// If the server or network is down, results wait in SQLite and are sent automatically
// when the network comes back, when the app returns to the foreground, or on a timer.
import { open, type DB } from '@op-engineering/op-sqlite';
import NetInfo from '@react-native-community/netinfo';
import { AppState, type AppStateStatus } from 'react-native';

export type AmrGameSyncConfig = {
  /** Server base URL, e.g. 'https://api.amrsense.org'. */
  baseUrl: string;
  /** Path of the results endpoint. Default '/api/v1/snl/results'. */
  path?: string;
  /** Returns the current access token (refreshed if needed), or null when logged out. */
  getToken: () => Promise<string | null> | string | null;
  /** Returns the logged-in user's id, or null when logged out. */
  getUserId: () => Promise<string | null> | string | null;
};

export type AmrGameResult = { userId: string; clientGameId: string; points: number; won: boolean };

const TABLE = 'amr_game_results';
const TIMEOUT_MS = 15000;
const BACKOFF_MS = [5e3, 30e3, 2 * 60e3, 10 * 60e3, 60 * 60e3, 6 * 60 * 60e3];
const KEEP_SYNCED_MS = 30 * 24 * 60 * 60e3; // synced rows are deleted after 30 days

let config: AmrGameSyncConfig | null = null;
let db: DB | null = null;
let schema: Promise<void> | null = null;
let running = false;
let rerun = false;
let timer: ReturnType<typeof setTimeout> | null = null;

function database(): DB {
  if (!db) db = open({ name: 'amr_game_results.sqlite' });
  return db;
}

function ready(): Promise<void> {
  if (!schema) {
    schema = database()
      .execute(
        `CREATE TABLE IF NOT EXISTS ${TABLE} (
          user_id TEXT NOT NULL,
          client_game_id TEXT NOT NULL,
          points INTEGER NOT NULL,
          won INTEGER NOT NULL,
          status TEXT NOT NULL DEFAULT 'pending',
          attempts INTEGER NOT NULL DEFAULT 0,
          next_try_at INTEGER NOT NULL DEFAULT 0,
          last_error TEXT,
          created_at INTEGER NOT NULL,
          synced_at INTEGER,
          PRIMARY KEY (user_id, client_game_id)
        )`
      )
      .then(() => undefined)
      .catch((e: unknown) => {
        schema = null; // try again next time
        throw e;
      });
  }
  return schema;
}

const val = async <T,>(f: () => Promise<T> | T): Promise<T | null> => {
  try {
    return await f();
  } catch {
    return null;
  }
};

/**
 * Saves one finished game. The same game is never stored twice
 * (primary key user + game id), so repeated calls are safe.
 */
export async function saveGameResult(r: AmrGameResult): Promise<void> {
  if (!r.userId || !/^[A-Za-z0-9_-]{1,64}$/.test(r.clientGameId)) return;
  const points = Math.max(0, Math.min(100000, Math.round(Number(r.points) || 0)));
  await ready();
  await database().execute(
    `INSERT OR IGNORE INTO ${TABLE} (user_id, client_game_id, points, won, created_at) VALUES (?, ?, ?, ?, ?)`,
    [r.userId, r.clientGameId, points, r.won ? 1 : 0, Date.now()]
  );
  syncAmrGameResults();
}

type Outcome = { kind: 'ok' } | { kind: 'reject'; error: string } | { kind: 'auth' } | { kind: 'retry'; error: string; afterMs?: number };

async function send(cfg: AmrGameSyncConfig, token: string, body: AmrGameResult): Promise<Outcome> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${cfg.baseUrl.replace(/\/+$/, '')}${cfg.path ?? '/api/v1/snl/results'}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
        'Idempotency-Key': body.clientGameId
      },
      body: JSON.stringify(body),
      signal: ctrl.signal
    });
    if (res.ok || res.status === 409) return { kind: 'ok' }; // 409 = already stored on the server
    if (res.status === 401) return { kind: 'auth' };
    if (res.status === 429 || res.status >= 500) {
      const ra = Number(res.headers.get('Retry-After'));
      return { kind: 'retry', error: `HTTP ${res.status}`, afterMs: Number.isFinite(ra) && ra > 0 ? ra * 1000 : undefined };
    }
    return { kind: 'reject', error: `HTTP ${res.status}` }; // 400, 403, 422…: retrying will not help
  } catch (e) {
    return { kind: 'retry', error: e instanceof Error ? e.message : 'network error' };
  } finally {
    clearTimeout(t);
  }
}

async function syncOnce(cfg: AmrGameSyncConfig) {
  const net = await val(() => NetInfo.fetch());
  if (net && net.isConnected === false) return;
  const userId = await val(cfg.getUserId);
  if (!userId) return; // logged out: results stay saved for that user
  await ready();
  const d = database();
  const now = Date.now();
  await d.execute(`DELETE FROM ${TABLE} WHERE status = 'synced' AND synced_at < ?`, [now - KEEP_SYNCED_MS]);
  const { rows } = await d.execute(
    `SELECT client_game_id, points, won, attempts FROM ${TABLE}
     WHERE user_id = ? AND status = 'pending' AND next_try_at <= ? ORDER BY created_at LIMIT 50`,
    [userId, now]
  );
  for (const row of rows) {
    const token = await val(cfg.getToken);
    if (!token) return;
    const id = String(row.client_game_id);
    const out = await send(cfg, token, { userId, clientGameId: id, points: Number(row.points), won: Number(row.won) === 1 });
    if (out.kind === 'ok') {
      await d.execute(`UPDATE ${TABLE} SET status = 'synced', synced_at = ?, last_error = NULL WHERE user_id = ? AND client_game_id = ?`, [Date.now(), userId, id]);
    } else if (out.kind === 'reject') {
      await d.execute(`UPDATE ${TABLE} SET status = 'rejected', last_error = ? WHERE user_id = ? AND client_game_id = ?`, [out.error, userId, id]);
    } else if (out.kind === 'auth') {
      return; // the app refreshes the token; the next sync tries again
    } else {
      const attempts = Number(row.attempts) + 1;
      const wait = out.afterMs ?? BACKOFF_MS[Math.min(attempts - 1, BACKOFF_MS.length - 1)];
      await d.execute(`UPDATE ${TABLE} SET attempts = ?, next_try_at = ?, last_error = ? WHERE user_id = ? AND client_game_id = ?`, [attempts, Date.now() + wait, out.error, userId, id]);
      return; // server or network is down: stop here, keep the order
    }
  }
}

async function scheduleNext(cfg: AmrGameSyncConfig) {
  if (timer) clearTimeout(timer);
  timer = null;
  const userId = await val(cfg.getUserId);
  if (!userId) return;
  const r = await val(() => database().execute(`SELECT MIN(next_try_at) AS t FROM ${TABLE} WHERE user_id = ? AND status = 'pending'`, [userId]));
  const next = r?.rows?.[0]?.t;
  if (next == null) return;
  const delay = Math.min(BACKOFF_MS[BACKOFF_MS.length - 1], Math.max(5000, Number(next) - Date.now()));
  timer = setTimeout(() => syncAmrGameResults(), delay);
}

/** Sends waiting results now. Safe to call any time; only one sync runs at once. */
export async function syncAmrGameResults(): Promise<void> {
  const cfg = config;
  if (!cfg) return;
  if (running) {
    rerun = true;
    return;
  }
  running = true;
  try {
    do {
      rerun = false;
      await syncOnce(cfg).catch(() => undefined);
    } while (rerun);
  } finally {
    running = false;
    await scheduleNext(cfg).catch(() => undefined);
  }
}

/**
 * Call once after login (for example in your root component). Starts automatic sync:
 * now, when the network comes back, and when the app returns to the foreground.
 * Returns a function that stops it (call it on logout).
 */
export function startAmrGameSync(cfg: AmrGameSyncConfig): () => void {
  config = cfg;
  const offNet = NetInfo.addEventListener((s) => {
    if (s.isConnected) syncAmrGameResults();
  });
  const sub = AppState.addEventListener('change', (s: AppStateStatus) => {
    if (s === 'active') syncAmrGameResults();
  });
  syncAmrGameResults();
  return () => {
    offNet();
    sub.remove();
    if (timer) clearTimeout(timer);
    timer = null;
    if (config === cfg) config = null;
  };
}

/** Number of results still waiting to be sent for a user (for a badge or debugging). */
export async function pendingAmrGameResults(userId: string): Promise<number> {
  await ready();
  const r = await database().execute(`SELECT COUNT(*) AS n FROM ${TABLE} WHERE user_id = ? AND status = 'pending'`, [userId]);
  return Number(r.rows?.[0]?.n ?? 0);
}
