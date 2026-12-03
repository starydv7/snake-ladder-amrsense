package org.amrsense.amrgame;

import android.app.Activity;
import android.app.Application;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;

import org.json.JSONObject;

import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.Charset;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * Game results: saved on the phone (SQLite) first, then sent to the AMRsense server.
 * Only three things are sent per game: userId, points earned, and whether the player won.
 * If the server or network is down, results wait in SQLite and are sent automatically
 * when the network comes back, when the app returns to the foreground, or on a timer.
 */
final class AmrGameResults {
    private static final String TAG = "AmrGame";
    private static final String TABLE = "amr_game_results";
    private static final int TIMEOUT_MS = 15000;
    private static final long[] BACKOFF_MS = {5000L, 30000L, 120000L, 600000L, 3600000L, 21600000L};
    private static final long KEEP_SYNCED_MS = 30L * 24 * 3600000L; // synced rows are deleted after 30 days
    private static final String DEFAULT_PATH = "/api/v1/snl/results";

    private static AmrGameResults instance;

    private final Context app;
    private final Db db;
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private final Handler main = new Handler(Looper.getMainLooper());
    private final AtomicBoolean queued = new AtomicBoolean(false);
    private volatile AmrGameSyncConfig config;
    private ConnectivityManager.NetworkCallback netCallback;
    private Application.ActivityLifecycleCallbacks lifecycle;
    private final Runnable timer = this::syncNow;

    static synchronized AmrGameResults get(Context c) {
        if (instance == null) instance = new AmrGameResults(c.getApplicationContext());
        return instance;
    }

    static synchronized void stopIfStarted() {
        if (instance != null) instance.stop();
    }

    private AmrGameResults(Context app) {
        this.app = app;
        this.db = new Db(app);
    }

    // ---------- saving ----------

    /** Saves one finished game. The same game is never stored twice, so repeated calls are safe. */
    void save(String userId, String clientGameId, int points, boolean won) {
        final int pts = Math.max(0, Math.min(100000, points));
        worker.execute(() -> {
            try {
                ContentValues v = new ContentValues();
                v.put("user_id", userId);
                v.put("client_game_id", clientGameId);
                v.put("points", pts);
                v.put("won", won ? 1 : 0);
                v.put("created_at", System.currentTimeMillis());
                db.getWritableDatabase().insertWithOnConflict(TABLE, null, v, SQLiteDatabase.CONFLICT_IGNORE);
            } catch (Exception e) {
                Log.e(TAG, "Could not save game result", e);
            }
        });
        syncNow();
    }

    int pendingCount(String userId) {
        try (Cursor c = db.getReadableDatabase().rawQuery(
                "SELECT COUNT(*) FROM " + TABLE + " WHERE user_id = ? AND status = 'pending'", new String[]{userId})) {
            return c.moveToFirst() ? c.getInt(0) : 0;
        } catch (Exception e) {
            return 0;
        }
    }

    // ---------- automatic sync ----------

    synchronized void start(AmrGameSyncConfig cfg) {
        if (cfg == null) throw new IllegalArgumentException("AmrGameSyncConfig is required");
        stop();
        config = cfg;
        ConnectivityManager cm = (ConnectivityManager) app.getSystemService(Context.CONNECTIVITY_SERVICE);
        if (cm != null && Build.VERSION.SDK_INT >= 24) {
            netCallback = new ConnectivityManager.NetworkCallback() {
                @Override
                public void onAvailable(Network network) {
                    syncNow();
                }
            };
            try {
                cm.registerDefaultNetworkCallback(netCallback);
            } catch (Exception e) {
                netCallback = null; // too many callbacks registered: the timer and foreground sync still work
            }
        }
        if (app instanceof Application) {
            lifecycle = new Foreground();
            ((Application) app).registerActivityLifecycleCallbacks(lifecycle);
        }
        syncNow();
    }

    synchronized void stop() {
        config = null;
        main.removeCallbacks(timer);
        if (netCallback != null) {
            ConnectivityManager cm = (ConnectivityManager) app.getSystemService(Context.CONNECTIVITY_SERVICE);
            try {
                if (cm != null) cm.unregisterNetworkCallback(netCallback);
            } catch (Exception ignored) {
                // already removed
            }
            netCallback = null;
        }
        if (lifecycle != null && app instanceof Application) {
            ((Application) app).unregisterActivityLifecycleCallbacks(lifecycle);
            lifecycle = null;
        }
    }

    /** Sends waiting results. Only one sync runs at a time; extra calls while one is waiting are merged. */
    void syncNow() {
        if (config == null) return;
        if (!queued.compareAndSet(false, true)) return;
        worker.execute(() -> {
            queued.set(false);
            AmrGameSyncConfig cfg = config;
            if (cfg == null) return;
            try {
                syncOnce(cfg);
            } catch (Exception e) {
                Log.w(TAG, "sync failed", e);
            }
            scheduleNext(cfg);
        });
    }

    private boolean online() {
        try {
            ConnectivityManager cm = (ConnectivityManager) app.getSystemService(Context.CONNECTIVITY_SERVICE);
            if (cm == null || Build.VERSION.SDK_INT < 23) return true;
            Network n = cm.getActiveNetwork();
            NetworkCapabilities caps = n == null ? null : cm.getNetworkCapabilities(n);
            return caps != null && caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET);
        } catch (Exception e) {
            return true; // cannot tell: just try
        }
    }

    private static String safe(Callable c) {
        try {
            String v = c.call();
            return v == null || v.trim().isEmpty() ? null : v;
        } catch (Exception e) {
            return null;
        }
    }

    private interface Callable {
        String call() throws Exception;
    }

    private void syncOnce(AmrGameSyncConfig cfg) {
        if (!online()) return; // offline: do not count it as a failed try
        String userId = safe(cfg::getUserId);
        if (userId == null) return; // logged out: results stay saved for that user
        SQLiteDatabase d = db.getWritableDatabase();
        long now = System.currentTimeMillis();
        d.delete(TABLE, "status = 'synced' AND synced_at < ?", new String[]{String.valueOf(now - KEEP_SYNCED_MS)});

        List<Object[]> rows = new ArrayList<>();
        try (Cursor c = d.rawQuery("SELECT client_game_id, points, won, attempts FROM " + TABLE
                + " WHERE user_id = ? AND status = 'pending' AND next_try_at <= ? ORDER BY created_at LIMIT 50",
                new String[]{userId, String.valueOf(now)})) {
            while (c.moveToNext()) rows.add(new Object[]{c.getString(0), c.getInt(1), c.getInt(2) == 1, c.getInt(3)});
        }
        for (Object[] row : rows) {
            if (config != cfg) return; // stopped (logout) while syncing
            String token = safe(cfg::getToken);
            if (token == null) return;
            String id = (String) row[0];
            Outcome out = send(cfg, token, userId, id, (Integer) row[1], (Boolean) row[2]);
            String[] where = {userId, id};
            ContentValues v = new ContentValues();
            if (out.kind == Outcome.OK) {
                v.put("status", "synced");
                v.put("synced_at", System.currentTimeMillis());
                v.putNull("last_error");
            } else if (out.kind == Outcome.REJECT) {
                v.put("status", "rejected"); // 400, 403, 422...: retrying will not help
                v.put("last_error", out.error);
            } else if (out.kind == Outcome.AUTH) {
                return; // the app refreshes the token; the next sync tries again
            } else {
                int attempts = (Integer) row[3] + 1;
                long wait = out.afterMs > 0 ? out.afterMs : BACKOFF_MS[Math.min(attempts - 1, BACKOFF_MS.length - 1)];
                v.put("attempts", attempts);
                v.put("next_try_at", System.currentTimeMillis() + wait);
                v.put("last_error", out.error);
            }
            d.update(TABLE, v, "user_id = ? AND client_game_id = ?", where);
            if (out.kind == Outcome.RETRY) return; // server or network is down: stop here, keep the order
        }
    }

    private static final class Outcome {
        static final int OK = 0, REJECT = 1, AUTH = 2, RETRY = 3;
        final int kind;
        final String error;
        final long afterMs;

        Outcome(int kind, String error, long afterMs) {
            this.kind = kind;
            this.error = error;
            this.afterMs = afterMs;
        }
    }

    private Outcome send(AmrGameSyncConfig cfg, String token, String userId, String id, int points, boolean won) {
        HttpURLConnection con = null;
        try {
            String base = cfg.baseUrl() == null ? "" : cfg.baseUrl().replaceAll("/+$", "");
            String path = cfg.path() == null || cfg.path().isEmpty() ? DEFAULT_PATH : cfg.path();
            JSONObject body = new JSONObject();
            body.put("userId", userId);
            body.put("clientGameId", id);
            body.put("points", points);
            body.put("won", won);
            byte[] bytes = body.toString().getBytes(Charset.forName("UTF-8"));

            con = (HttpURLConnection) new URL(base + path).openConnection();
            con.setConnectTimeout(TIMEOUT_MS);
            con.setReadTimeout(TIMEOUT_MS);
            con.setRequestMethod("POST");
            con.setDoOutput(true);
            con.setFixedLengthStreamingMode(bytes.length);
            con.setRequestProperty("Content-Type", "application/json");
            con.setRequestProperty("Accept", "application/json");
            con.setRequestProperty("Authorization", "Bearer " + token);
            con.setRequestProperty("Idempotency-Key", id);
            try (OutputStream os = con.getOutputStream()) {
                os.write(bytes);
            }
            int code = con.getResponseCode();
            if ((code >= 200 && code < 300) || code == 409) return new Outcome(Outcome.OK, null, 0); // 409 = already stored
            if (code == 401) return new Outcome(Outcome.AUTH, null, 0);
            if (code == 429 || code >= 500) {
                long after = 0;
                try {
                    after = Long.parseLong(String.valueOf(con.getHeaderField("Retry-After")).trim()) * 1000L;
                } catch (NumberFormatException ignored) {
                    // no or bad header
                }
                return new Outcome(Outcome.RETRY, "HTTP " + code, Math.max(0, after));
            }
            return new Outcome(Outcome.REJECT, "HTTP " + code, 0);
        } catch (Exception e) {
            return new Outcome(Outcome.RETRY, e.getClass().getSimpleName() + ": " + e.getMessage(), 0);
        } finally {
            if (con != null) con.disconnect();
        }
    }

    private void scheduleNext(AmrGameSyncConfig cfg) {
        main.removeCallbacks(timer);
        if (config != cfg) return;
        String userId = safe(cfg::getUserId);
        if (userId == null) return;
        try (Cursor c = db.getReadableDatabase().rawQuery(
                "SELECT MIN(next_try_at) FROM " + TABLE + " WHERE user_id = ? AND status = 'pending'", new String[]{userId})) {
            if (!c.moveToFirst() || c.isNull(0)) return;
            long delay = Math.min(BACKOFF_MS[BACKOFF_MS.length - 1], Math.max(5000L, c.getLong(0) - System.currentTimeMillis()));
            main.postDelayed(timer, delay);
        } catch (Exception ignored) {
            // the next save or foreground event tries again
        }
    }

    /** Syncs when the app comes back to the foreground. */
    private final class Foreground implements Application.ActivityLifecycleCallbacks {
        private int started;

        @Override public void onActivityStarted(Activity a) {
            if (started++ == 0) syncNow();
        }
        @Override public void onActivityStopped(Activity a) {
            if (started > 0) started--;
        }
        @Override public void onActivityCreated(Activity a, Bundle b) {}
        @Override public void onActivityResumed(Activity a) {}
        @Override public void onActivityPaused(Activity a) {}
        @Override public void onActivitySaveInstanceState(Activity a, Bundle b) {}
        @Override public void onActivityDestroyed(Activity a) {}
    }

    private static final class Db extends SQLiteOpenHelper {
        Db(Context c) {
            super(c, "amr_game_results.db", null, 1);
        }

        @Override
        public void onCreate(SQLiteDatabase d) {
            d.execSQL("CREATE TABLE IF NOT EXISTS " + TABLE + " ("
                    + "user_id TEXT NOT NULL,"
                    + "client_game_id TEXT NOT NULL,"
                    + "points INTEGER NOT NULL,"
                    + "won INTEGER NOT NULL,"
                    + "status TEXT NOT NULL DEFAULT 'pending',"
                    + "attempts INTEGER NOT NULL DEFAULT 0,"
                    + "next_try_at INTEGER NOT NULL DEFAULT 0,"
                    + "last_error TEXT,"
                    + "created_at INTEGER NOT NULL,"
                    + "synced_at INTEGER,"
                    + "PRIMARY KEY (user_id, client_game_id))");
        }

        @Override
        public void onUpgrade(SQLiteDatabase d, int oldV, int newV) {
            // version 1 only
        }
    }
}
