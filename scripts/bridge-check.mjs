// Checks the game side of the AMRsense app bridge (storage, requests) with a fake WebView.
import assert from 'node:assert/strict';
const sent = [];
globalThis.window = {
  ReactNativeWebView: { postMessage: (m) => sent.push(JSON.parse(m)) },
  __AMRSENSE_STORE__: { 'amrsense-snlprogress': JSON.stringify({ maxLevel: 3, completed: 2, stars: { 1: 3 } }) },
  __AMRSENSE_CONFIG__: { language: 'hi', playerName: 'Asha' }
};
const host = await import('../src/services/host.js');
const S = await import('../src/services/GameStorage.js');
assert.equal(host.embedded, true);
assert.equal(host.hostConfig.language, 'hi');
assert.deepEqual(await S.loadProgress(), { maxLevel: 3, completed: 2, stars: { 1: 3 } }, 'reads saved data from the app');
await S.saveCards(['s1']);
const m = sent.find((x) => x.type === 'store' && x.key === 'amrsense-snlcards');
assert.ok(m && JSON.parse(m.value).ids[0] === 's1', 'writes go to the app');
assert.deepEqual(await S.loadCards(), ['s1'], 'written data can be read back');
await S.clearGame();
assert.ok(sent.some((x) => x.type === 'store' && x.key === 'amrsense-snlcurrent' && x.value === null), 'delete sends null');
const p = host.request('canSpeak', { lang: 'kn-IN' });
const req = sent.find((x) => x.type === 'canSpeak');
window.__amrReply(req.id, true);
assert.equal(await p, true, 'request gets the reply');
host.exitToApp();
assert.equal(sent.at(-1).type, 'exit');
assert.ok(sent.every((x) => x.source === 'amrsense-game'));
console.log('OK: bridge messages', sent.length);