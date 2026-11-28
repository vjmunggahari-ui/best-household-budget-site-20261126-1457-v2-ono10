// The Alder Household — family budget site, make.fun hand-in (Node 22, stdlib only).
// The site is this directory's app/ folder: plain static files a browser opens at
// app/index.html (no build step, no network requests, every figure computed in the
// page from app/data.js). This program hands it in: it copies app/ and screenshots/
// from beside this file to the output directory and writes dossier.json there with
// the vendored make.fun library. Leave vendor/makefun-frontend.ts untouched: the
// scorer rebuilds the dossier with its own copy and compares byte for byte.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Run it twice: the output is byte-identical.

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: at most 4 screenshots, each at most 256 KiB; app/ at most
// 993 files and directories and 16 MiB in total.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

// Read-back self-check: re-read what was just written and refuse to finish
// quietly if the hand-in is incomplete. A dossier that cannot be read back,
// a missing cover image, a missing app entry point, or a screenshot over the
// scorer's 256 KiB cap means the run failed even though no step threw.
const dossier = JSON.parse(readFileSync(join(out, 'dossier.json'), 'utf8'));
const shots = readdirSync(join(out, 'screenshots')).filter((f) => /\.(png|jpe?g)$/i.test(f)).sort();
if (!Array.isArray(dossier.images) || dossier.images.length !== shots.length) {
  throw new Error(`dossier lists ${dossier.images?.length ?? 0} images but ${shots.length} screenshots were copied`);
}
if (typeof dossier.cover !== 'number' || dossier.cover < 0 || dossier.cover >= shots.length) {
  throw new Error(`dossier cover index ${dossier.cover} is outside 0..${shots.length - 1}`);
}
for (const f of shots) {
  if (statSync(join(out, 'screenshots', f)).size > 262144) throw new Error(`screenshot ${f} is over the 256 KiB cap`);
}
if (!existsSync(join(out, 'app', 'index.html'))) throw new Error('app/index.html missing from output');
const dossierAgain = readFileSync(join(out, 'dossier.json'), 'utf8');
if (JSON.parse(dossierAgain).cover !== dossier.cover) throw new Error('dossier did not read back the same cover');
console.log(`hand-in ok: ${shots.length} screenshots (${shots.join(', ')}), cover ${dossier.cover}, app/index.html present`);
