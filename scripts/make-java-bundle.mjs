// Copies the single-file build (dist-rn/index.html) into the Android Java library module
// (java-integration/amrgame) as an asset. Run with: npm run build:java
import fs from 'node:fs';
import path from 'node:path';
const src = path.resolve('dist-rn/index.html');
const out = path.resolve('java-integration/amrgame/src/main/assets/amrgame/index.html');
const html = fs.readFileSync(src, 'utf8');
if (/<script[^>]+src=|<link[^>]+href="(?!data:)[^"]+\.css/.test(html)) {
  throw new Error('dist-rn/index.html still loads external files. It must be a single self-contained file.');
}
if (!html.includes('<head>')) throw new Error('dist-rn/index.html has no <head> tag (the app inserts its start-up data there).');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html, 'utf8');
// Keep AmrGame.GAME_VERSION in step with package.json.
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const api = path.resolve('java-integration/amrgame/src/main/java/org/amrsense/amrgame/AmrGame.java');
const java = fs.readFileSync(api, 'utf8').replace(/GAME_VERSION = "[^"]*"/, `GAME_VERSION = ${JSON.stringify(pkg.version)}`);
fs.writeFileSync(api, java, 'utf8');
console.log(`Wrote ${path.relative(process.cwd(), out)} (${(Buffer.byteLength(html) / 1024 / 1024).toFixed(2)} MB)`);
