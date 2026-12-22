// main.ts — hand-in program for The Upside-Down Study (Node 22, stdlib only).
// The game itself is the static site under game/; this program copies game/
// and screenshots/ beside it into the output directory (/output in the
// grader, MAKEFUN_OUTPUT_DIR locally) and writes dossier.json there with
// the kit's vendored buildDossier, exactly as the gate will rebuild it.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play locally: node serve.ts   then open the printed address.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The gate's caps: dossier text, screenshot count/size, game tree limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntry(): void {
  // Fail loudly here rather than handing the gate a half-copied entry:
  // the page and at least the cover screenshot must exist beside main.ts.
  if (!existsSync(join(here, "game", "index.html"))) {
    console.error("game/index.html is missing beside main.ts");
    process.exitCode = 1;
    return;
  }
  mkdirSync(out, { recursive: true });
  cpSync(join(here, "game"), join(out, "game"), { recursive: true });
  mkdirSync(join(out, "screenshots"), { recursive: true });
  const shots = join(here, "screenshots");
  if (existsSync(shots)) cpSync(shots, join(out, "screenshots"), { recursive: true });
}

function writeDossier(): void {
  try {
    writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
    console.log("dossier.json written to " + out);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error("buildDossier refused this entry: " + err.message);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

copyEntry();
if (!process.exitCode) writeDossier();
