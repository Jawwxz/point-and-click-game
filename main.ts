// main.ts — hands Warung Senja in: copies game/ and screenshots/ to the
// output directory and writes dossier.json with buildDossier from
// vendor/makefun-game.ts. Runs twice; both runs must write the same bytes.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const root = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
// Clear the destination subtrees first, so a repeated run writes the same
// bytes even when a file was removed from the repository since the last run.
for (const sub of ['game', 'screenshots']) {
  const target = join(out, sub);
  if (existsSync(target)) rmSync(target, { recursive: true, force: true });
  cpSync(join(root, sub), target, { recursive: true });
}

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    // The gate's path cap: a game file's path is at most 1,000 UTF-8 bytes.
    game_path_max_bytes: 1000,
  }),
);
