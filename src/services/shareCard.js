// Builds a result image and a certificate on a canvas, then shares it
// (WhatsApp etc.) through the phone's share sheet. Works offline.
import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { avatarUri } from '../art/avatars.js';
import { COLORS } from '../theme.js';
import { levelInfo } from '../data/levels.js';
import { t } from '../i18n/index.js';
import { SHARE_URL } from '../config.js';
import { embedded, request } from './host.js';

const FONT = "'Segoe UI', Roboto, 'Noto Sans Devanagari', 'Noto Sans Kannada', sans-serif";

const loadImg = (src) => new Promise((res) => {
  const i = new Image();
  i.onload = () => res(i);
  i.onerror = () => res(null);
  i.src = src;
});

async function fontsReady() {
  try {
    await Promise.all([
      document.fonts.load(`900 40px 'Noto Sans Kannada'`),
      document.fonts.load(`900 40px 'Noto Sans Devanagari'`)
    ]);
    await document.fonts.ready;
  } catch { /* fall back to system fonts */ }
}

function round(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrap(ctx, text, x, y, maxW, lineH) {
  const words = String(text).split(' ');
  let line = '';
  let yy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = w;
      yy += lineH;
    } else line = test;
  }
  ctx.fillText(line, x, yy);
  return yy;
}

async function avatarDisc(ctx, id, color, cx, cy, r) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.25)';
  ctx.shadowBlur = r * 0.3;
  ctx.shadowOffsetY = r * 0.08;
  ctx.fillStyle = COLORS[color]?.hex || '#12855f';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.lineWidth = r * 0.1;
  ctx.strokeStyle = '#fff';
  ctx.stroke();
  const img = await loadImg(avatarUri(id));
  if (img) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.95, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(img, cx - r * 0.9, cy - r * 0.9, r * 1.8, r * 1.8);
    ctx.restore();
  }
}

function creamBg(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#fff8e6');
  g.addColorStop(1, '#f3e2c0');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

// Result card, 1080 x 1350 (good size for WhatsApp status and chats).
export async function drawResultCard(results, level) {
  await fontsReady();
  const W = 1080;
  const Hh = 1350;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = Hh;
  const ctx = c.getContext('2d');
  const L = levelInfo(level);
  creamBg(ctx, W, Hh);

  // Header band in the level colours
  const hg = ctx.createLinearGradient(0, 0, W, 0);
  hg.addColorStop(0, L.frame[0]);
  hg.addColorStop(1, L.frame[1]);
  ctx.fillStyle = hg;
  round(ctx, 50, 50, W - 100, 190, 48);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.font = `900 40px ${FONT}`;
  ctx.fillText('A M R S E N S E', W / 2, 120);
  ctx.font = `800 54px ${FONT}`;
  ctx.fillText(`${L.icon} ${t('level_n', { n: L.n })} · ${t(`lv${L.n}_name`)}`, W / 2, 200);

  const win = results[0];
  await avatarDisc(ctx, win.avatar, win.color, W / 2, 430, 150);
  ctx.font = '90px sans-serif';
  ctx.fillText('🏆', W / 2 + 140, 330);
  ctx.fillStyle = '#2a2419';
  ctx.font = `900 76px ${FONT}`;
  ctx.fillText(t('sc_won', { name: win.name }), W / 2, 670);
  if (win.answered) {
    ctx.fillStyle = '#12855f';
    ctx.font = `800 44px ${FONT}`;
    ctx.fillText(`🧠 ${t('sc_amr', { c: win.correct, a: win.answered })}`, W / 2, 740);
  }

  // Ranking list
  let y = 800;
  const medals = ['🥇', '🥈', '🥉', '4️⃣'];
  for (const r of results.slice(0, 4)) {
    ctx.fillStyle = '#ffffff';
    round(ctx, 90, y, W - 180, 104, 30);
    ctx.fill();
    ctx.fillStyle = COLORS[r.color]?.hex || '#12855f';
    round(ctx, 90, y, 16, 104, 8);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.font = '52px sans-serif';
    ctx.fillText(medals[r.rank - 1] || '', 124, y + 70);
    await avatarDisc(ctx, r.avatar, r.color, 240, y + 52, 38);
    ctx.fillStyle = '#2a2419';
    ctx.font = `800 40px ${FONT}`;
    ctx.fillText(r.name, 300, y + 66);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#84786a';
    ctx.font = `800 36px ${FONT}`;
    ctx.fillText(t('pts', { n: r.points }), W - 124, y + 66);
    y += 120;
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#12855f';
  ctx.font = `900 40px ${FONT}`;
  ctx.fillText(t('sc_tag'), W / 2, Hh - 70);
  if (SHARE_URL) {
    ctx.fillStyle = '#84786a';
    ctx.font = `700 30px ${FONT}`;
    ctx.fillText(SHARE_URL, W / 2, Hh - 28);
  }
  return c;
}

// Certificate for finishing all 4 levels, 1600 x 1131 (A4 landscape ratio).
export async function drawCertificate(player, date = new Date()) {
  await fontsReady();
  const W = 1600;
  const Hh = 1131;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = Hh;
  const ctx = c.getContext('2d');
  creamBg(ctx, W, Hh);
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 14;
  round(ctx, 40, 40, W - 80, Hh - 80, 30);
  ctx.stroke();
  ctx.strokeStyle = '#12855f';
  ctx.lineWidth = 4;
  round(ctx, 66, 66, W - 132, Hh - 132, 22);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#12855f';
  ctx.font = `900 42px ${FONT}`;
  ctx.fillText('A M R S E N S E', W / 2, 160);
  ctx.fillStyle = '#2a2419';
  ctx.font = `900 76px ${FONT}`;
  ctx.fillText(t('cert_title'), W / 2, 260);
  ctx.fillStyle = '#84786a';
  ctx.font = `600 38px ${FONT}`;
  ctx.fillText(t('cert_given'), W / 2, 340);

  await avatarDisc(ctx, player.avatar, player.color, W / 2, 470, 90);
  ctx.fillStyle = '#9a5d00';
  ctx.font = `900 96px ${FONT}`;
  ctx.fillText(player.name, W / 2, 650);
  ctx.strokeStyle = '#e8c867';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 360, 680);
  ctx.lineTo(W / 2 + 360, 680);
  ctx.stroke();

  ctx.fillStyle = '#2a2419';
  ctx.font = `600 38px ${FONT}`;
  wrap(ctx, t('cert_for'), W / 2, 750, 1150, 50);
  ctx.fillStyle = '#12855f';
  ctx.font = `900 80px ${FONT}`;
  ctx.fillText(`🏆 ${t('cert_champ')}`, W / 2, 900);

  ctx.fillStyle = '#84786a';
  ctx.font = `700 32px ${FONT}`;
  ctx.fillText(t('cert_date', { d: date.toLocaleDateString() }), W / 2, 990);
  ctx.fillText(t('sc_tag'), W / 2, 1040);
  return c;
}

// Opens the share sheet with the image. Falls back to downloading it.
export async function shareCanvas(canvas, filename, text) {
  const dataUrl = canvas.toDataURL('image/png');
  const fullText = SHARE_URL ? `${text}\n${SHARE_URL}` : text;
  if (embedded) {
    // Inside the AMRsense app: the app opens the share sheet (WhatsApp etc.).
    const r = await request('share', { dataUrl, filename, text: fullText }, 120000);
    if (r === 'shared' || r === 'cancelled') return r;
    throw new Error('share failed');
  }
  if (Capacitor.isNativePlatform()) {
    const saved = await Filesystem.writeFile({ path: filename, data: dataUrl.split(',')[1], directory: Directory.Cache });
    await Share.share({ title: 'AMRsense', text: fullText, files: [saved.uri], dialogTitle: 'AMRsense' });
    return 'shared';
  }
  const blob = await new Promise((r) => canvas.toBlob(r, 'image/png'));
  const file = new File([blob], filename, { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text: fullText, title: 'AMRsense' });
      return 'shared';
    } catch (e) {
      if (e && e.name === 'AbortError') return 'cancelled';
    }
  }
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  a.click();
  return 'downloaded';
}
