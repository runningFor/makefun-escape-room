// The Clockmaker's Study — entrypoint for make.fun's "Make the best escape
// room game" bounty. Copies the playable game (game/, one self-contained
// index.html a desktop browser loads offline) and its screenshots into the
// output directory, then writes dossier.json with the vendored make.fun
// library, byte for byte the way the scorer rebuilds it.
import { cpSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's caps for this bounty: text_max_bytes shapes the dossier bytes;
// the rest refuse an entry the scorer would refuse (more than 4 screenshots or
// one over 256 KiB, an oversized game tree).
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
  // A local run is where a refusal can still be read and fixed; the grader
  // keeps a run's output, so name the cap that refused and exit nonzero.
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exit(1);
}
// A one-line receipt for local runs: which screenshots went in, in cover order.
const shots = readdirSync(join(out, 'screenshots')).sort();
console.log(`The Clockmaker's Study dossier written to ${out} (${shots.length} screenshots: ${shots.join(', ')})`);
