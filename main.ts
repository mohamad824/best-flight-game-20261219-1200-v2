// DAWN CANYON RESCUE — entrypoint: copy game + screenshots to output, build dossier.
// Never deletes the output directory or anything inside it.
import { cpSync, mkdirSync, existsSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

mkdirSync(outputDir, { recursive: true });

// Fixed copy order keeps two runs byte-identical; existing output files
// (including anything a previous run left behind) are never removed.
const partsInCopyOrder = ["game", "screenshots"];
for (const part of partsInCopyOrder) {
  const src = join(repoRoot, part);
  if (!existsSync(src)) {
    throw new Error("dawn-canyon-rescue: missing required entry part: " + part);
  }
  cpSync(src, join(outputDir, part), { recursive: true, force: true });
}

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
if (typeof dossier === "string" || ArrayBuffer.isView(dossier)) {
  writeFileSync(join(outputDir, "dossier.json"), dossier);
} else {
  writeFileSync(join(outputDir, "dossier.json"), JSON.stringify(dossier, null, 2) + "\n");
}

console.log("dawn-canyon-rescue: copied game+screenshots, dossier written to " + outputDir);
