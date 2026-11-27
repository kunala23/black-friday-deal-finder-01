// Bargain Beacon — Black Friday deal finder entrypoint (Node 22, standard
// library only).
//
// What this program does, in plain terms: it takes the finished site that
// lives beside this file — the static files under app/ and the screenshots
// under screenshots/ — and hands them to the grader by copying them into the
// output directory and writing the dossier there. The dossier is the summary
// the judge reads: the site's screenshots, the files its first load fetches
// and their sizes, and the site's own source. It is written with the kit's
// vendored library (vendor/makefun-frontend.ts), which this file must not
// change; the scorer rebuilds the dossier with its own copy and compares
// the two byte for byte.
//
// The output directory is /output in the grader. Anywhere else,
// MAKEFUN_OUTPUT_DIR stands in for it:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The program writes the same bytes on every run: it copies the same files
// in the same order and the dossier library is deterministic, so the
// grader's two runs agree.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// The repository root is the directory this file lives in.
const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Guardrail caps from the competition's gate, so a bad hand-in fails here
// with a readable message instead of silently at the scorer.
const MAX_APP_FILES = 993;
const MAX_APP_BYTES = 16 * 1024 * 1024;
const MAX_INDEX_BYTES = 1024 * 1024;
const MAX_SCREENSHOTS = 4;
const MAX_SHOT_BYTES = 256 * 1024;

function fail(message) {
  throw new Error(`black-friday-deal-finder-01 main.ts: ${message}`);
}

function walkFiles(dir, base = dir) {
  const found = [];
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name);
    const info = statSync(path);
    if (info.isSymbolicLink()) fail(`refusing to copy symbolic link ${path}`);
    if (info.isDirectory()) found.push(...walkFiles(path, base));
    else if (info.isFile()) found.push(path);
    else fail(`refusing to copy special file ${path}`);
  }
  return found;
}

function checkSite() {
  const indexPath = join(repoRoot, "app", "index.html");
  if (!existsSync(indexPath)) fail("app/index.html is missing");
  if (statSync(indexPath).size > MAX_INDEX_BYTES) {
    fail(`app/index.html is over the ${MAX_INDEX_BYTES} byte cap`);
  }
  const appFiles = walkFiles(join(repoRoot, "app"));
  if (appFiles.length > MAX_APP_FILES) {
    fail(`app/ holds ${appFiles.length} files, over the ${MAX_APP_FILES} cap`);
  }
  const appBytes = appFiles.reduce((sum, f) => sum + statSync(f).size, 0);
  if (appBytes > MAX_APP_BYTES) {
    fail(`app/ is ${appBytes} bytes, over the ${MAX_APP_BYTES} cap`);
  }
  const shotsDir = join(repoRoot, "screenshots");
  const shots = existsSync(shotsDir)
    ? readdirSync(shotsDir).filter((n) => !n.startsWith("."))
    : [];
  if (shots.length === 0 || shots.length > MAX_SCREENSHOTS) {
    fail(`screenshots/ must hold 1 to ${MAX_SCREENSHOTS} images, found ${shots.length}`);
  }
  for (const shot of shots) {
    const size = statSync(join(shotsDir, shot)).size;
    if (size > MAX_SHOT_BYTES) {
      fail(`screenshots/${shot} is ${size} bytes, over the ${MAX_SHOT_BYTES} cap`);
    }
  }
  return { appFiles: appFiles.length, appBytes, shots: shots.length };
}

function copyTree(from, to) {
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

function handIn() {
  const counts = checkSite();
  mkdirSync(outputDir, { recursive: true });
  copyTree(join(repoRoot, "app"), join(outputDir, "app"));
  if (existsSync(join(repoRoot, "screenshots"))) {
    copyTree(join(repoRoot, "screenshots"), join(outputDir, "screenshots"));
  }
  const dossierPath = join(outputDir, "dossier.json");
  writeFileSync(
    dossierPath,
    buildDossier(outputDir, {
      text_max_bytes: 163840,
      screenshots: { max: 4, max_bytes: 262144 },
      app_max_files: 993,
      app_max_bytes: 16777216,
    }),
  );
  console.log(
    `handed in ${counts.appFiles} app files (${counts.appBytes} bytes) and ` +
      `${counts.shots} screenshots to ${outputDir} ` +
      `(dossier.json ${statSync(dossierPath).size} bytes)`,
  );
}

handIn();
