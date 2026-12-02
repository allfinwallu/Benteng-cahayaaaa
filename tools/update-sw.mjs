// Menghitung daftar precache + nomor versi, lalu menulisnya ke tilawah-worker.js.
// Dijalankan otomatis oleh Vercel (buildCommand). Bisa juga manual: node tools/update-sw.mjs
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative, sep } from 'node:path';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const skip = new Set(['README.txt', 'vercel.json', 'tilawah-worker.js', '.vercelignore']);
const skipDirs = new Set(['tools', 'node_modules', '.git', '.vercel', '.well-known']);
const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir).sort()) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) { if (!skipDirs.has(name)) walk(full); continue; }
    const rel = relative(root, full).split(sep).join('/');
    if (!skip.has(rel)) files.push(rel);
  }
})(root);

const hash = createHash('sha256');
for (const f of files) hash.update(f).update(readFileSync(join(root, f)));
const version = hash.digest('hex').slice(0, 10);
const list = ['./', ...files.map(f => './' + f)];

const swPath = join(root, 'tilawah-worker.js');
const sw = readFileSync(swPath, 'utf8');
const block = `/*GEN:START*/\nconst VERSION = '${version}';\nconst PRECACHE = ${JSON.stringify(list, null, 2)};\n/*GEN:END*/`;
writeFileSync(swPath, sw.replace(/\/\*GEN:START\*\/[\s\S]*?\/\*GEN:END\*\//, () => block));
console.log(`SW versi ${version}: ${list.length} berkas di-precache`);
