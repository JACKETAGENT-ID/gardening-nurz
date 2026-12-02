// Moonlit Herb Garden — entry program (Node 22, standard library only).
// Copies game/ and screenshots/ from beside this file to /output and writes
// /output/dossier.json with buildDossier from the vendored make.fun library.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The program is deterministic: two runs write byte-identical output.

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// --- local pre-checks: refuse early with a plain message when a cap is over ---
function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

function checkTree(): void {
  const gameDir = join(here, 'game');
  if (!existsSync(join(gameDir, 'index.html'))) fail('game/index.html is missing');
  if (statSync(join(gameDir, 'index.html')).size > INDEX_HTML_MAX_BYTES) {
    fail(`game/index.html is over ${INDEX_HTML_MAX_BYTES} bytes`);
  }
  let entries = 0;
  let bytes = 0;
  const stack = [''];
  while (stack.length > 0) {
    const rel = stack.pop()!;
    for (const name of readdirSync(rel === '' ? gameDir : join(gameDir, rel))) {
      const path = rel === '' ? name : `${rel}/${name}`;
      if (Buffer.byteLength(path) > GAME_PATH_MAX_BYTES) fail(`game/${path}: path over ${GAME_PATH_MAX_BYTES} bytes`);
      entries++;
      const st = statSync(join(gameDir, path));
      if (st.isDirectory()) stack.push(path);
      else if (st.isFile()) bytes += st.size;
      else fail(`game/${path} is not a plain file or directory`);
    }
  }
  if (entries > 993) fail(`game/ has ${entries} entries (max 993)`);
  if (bytes > 50331648) fail(`game/ is ${bytes} bytes (max 48 MiB)`);

  const shotsDir = join(here, 'screenshots');
  if (!existsSync(shotsDir)) fail('screenshots/ is missing');
  const shots = readdirSync(shotsDir).filter((n) => !n.startsWith('.')).sort();
  if (shots.length < 3 || shots.length > DOSSIER_MAX_IMAGES) {
    fail(`screenshots/ holds ${shots.length} images (need 3 or 4)`);
  }
  for (const name of shots) {
    const size = statSync(join(shotsDir, name)).size;
    if (size > DOSSIER_MAX_BYTES) fail(`screenshots/${name} is ${size} bytes (max ${DOSSIER_MAX_BYTES})`);
    if (!/^[A-Za-z0-9._-]+$/.test(name)) fail(`screenshots/${name}: bad file name`);
  }
}

checkTree();

mkdirSync(out, { recursive: true });
// Clear any stale output first, so a re-run never carries a removed file.
rmSync(join(out, 'game'), { recursive: true, force: true });
rmSync(join(out, 'screenshots'), { recursive: true, force: true });
rmSync(join(out, 'dossier.json'), { force: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps: only text_max_bytes shapes the bytes; the others refuse
// an entry the scorer would refuse.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (err instanceof DossierError) fail(`no dossier.json written: ${err.message}`);
  throw err;
}

// Read the dossier back and report what was handed in, so a local run shows it.
const dossier = JSON.parse(readFileSync(join(out, 'dossier.json'), 'utf8')) as {
  images?: unknown[];
  text?: string;
};
const shotNames = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.')).sort();
console.log(
  `main.ts: wrote ${out} — game/ + ${shotNames.length} screenshots (${shotNames.join(', ')}) + ` +
  `dossier.json (${statSync(join(out, 'dossier.json')).size.toLocaleString('en-US')} bytes, ` +
  `${dossier.images?.length ?? 0} images in dossier)`,
);
