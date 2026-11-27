// Hearth & Ledger — the hand-in program (Node 22, standard library only).
//
// The site itself is plain static files in app/ next to this file: index.html,
// one stylesheet and four ES modules, no build step and nothing loaded over the
// network. This program's only job is to hand those files in: copy app/ and
// screenshots/ into the output directory and write /output/dossier.json, the
// summary the judge reads, using the vendored make.fun library.
//
// vendor/makefun-frontend.ts must stay exactly as the kit shipped it — the
// scorer rebuilds the dossier with its own copy and compares the two byte
// for byte, so any change there would fail the gate.
//
// Run it locally to check the entry before submitting:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader's container MAKEFUN_OUTPUT_DIR is unset and /output is used.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Start from a clean output directory so a stale file from an earlier run can
// never ride along with the entry.
mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });

const shotsDir = join(outputDir, 'screenshots');
mkdirSync(shotsDir, { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), shotsDir, { recursive: true });
}

// The scorer's own caps, mirrored here so a bad entry fails loudly at build
// time instead of silently at grading time: at most 4 screenshots, none over
// 256 KiB; app/ at most 993 files and directories and 16 MiB in all. Only
// text_max_bytes changes what the dossier contains; the rest refuse an entry
// the scorer would refuse anyway.
writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
