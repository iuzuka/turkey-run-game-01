// Turkey Run — the hand-in program for turkey-run-game-01 (Node 22,
// standard library only). It gathers the game and its screenshots from
// beside this file into the output directory and writes dossier.json,
// the summary the judge reads, using the vendored make.fun library.
//
// The grader runs this twice and both runs must write identical bytes.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps, so a local run refuses what the gate refuses:
// at most 4 screenshots, each at most 256 KiB; game/ at most 993 files
// and 48 MiB in all; no path under game/ over 1000 bytes. The dossier
// text itself is capped at 163840 bytes by the library call below.
// These numbers come from the competition's gate (reference/gate.json);
// only text_max_bytes shapes the dossier's bytes, the rest are guards.
const dossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, dossierCaps));
