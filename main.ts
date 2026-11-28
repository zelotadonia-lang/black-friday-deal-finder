// The Friday Ledger — entry program for make.fun's black-friday-deal-finder-01.
// Node 22+, standard library only. It hands the site in: copies app/ and
// screenshots/ from beside this file into the output directory and writes
// /output/dossier.json with buildDossier from the kit's vendored library.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const appDir = join(repoRoot, "app");
const shotsDir = join(repoRoot, "screenshots");

// Start from a clean output directory so a stale file can never leak in.
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

// The site itself: plain static files, no build step.
cpSync(appDir, join(outDir, "app"), { recursive: true });

// The screenshots: real renders of the site, taken by its maker.
mkdirSync(join(outDir, "screenshots"), { recursive: true });
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(outDir, "screenshots"), { recursive: true });
}

// The dossier the judge reads: byte for byte what the vendored library
// writes from app/ and screenshots/, capped the way the gate caps it.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216
});
writeFileSync(join(outDir, "dossier.json"), dossier);

function totalBytes(dir) {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    total += entry.isDirectory() ? totalBytes(path) : statSync(path).size;
  }
  return total;
}

const appBytes = totalBytes(join(outDir, "app"));
console.log(`wrote ${outDir}/dossier.json (${dossier.length} bytes)`);
console.log(`app/: ${appBytes} bytes`);
