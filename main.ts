// Maplewood Household Budget — entry program (Node 22, standard library only).
// Copies app/ and screenshots/ from this repository to the output directory
// and writes /output/dossier.json with buildDossier from the kit's library.
// Deterministic: two runs over the same repository write identical bytes.

import { cpSync, existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// Fail fast with a clear message when the site itself is missing, instead of
// letting buildDossier report a bare directory.
if (!existsSync(join(repoRoot, 'app', 'index.html'))) {
  throw new Error('app/index.html is missing from ' + repoRoot);
}
if (!existsSync(join(repoRoot, 'screenshots'))) {
  throw new Error('screenshots/ is missing from ' + repoRoot);
}

rmSync(outDir, { recursive: true, force: true });
mkdirSync(join(outDir, 'app'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });

cpSync(join(repoRoot, 'app'), join(outDir, 'app'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
  app_path_max_bytes: 1000,
});

writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(
  'wrote ' +
    join(outDir, 'dossier.json') +
    ' (' +
    dossier.length +
    ' bytes, app ' +
    statSync(join(outDir, 'app', 'index.html')).size +
    ' byte index)',
);
