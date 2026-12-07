// Node 22 hand-in: ship the arena exactly as played, then let the kit describe it.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const repository = fileURLToPath(new URL('.', import.meta.url));
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const limits: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
mkdirSync(destination, { recursive: true });
for (const folder of ['game', 'screenshots']) {
  cpSync(join(repository, folder), join(destination, folder), { recursive: true });
}
// Fail loudly without producing a partial dossier when the kit refuses an artifact.
try {
  const dossier = buildDossier(destination, limits);
  writeFileSync(join(destination, 'dossier.json'), dossier);
  console.log(`Moonlight Derby: dossier.json written (${Buffer.byteLength(dossier)} bytes)`);
} catch (error) {
  console.error('Moonlight Derby hand-in failed:', error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
