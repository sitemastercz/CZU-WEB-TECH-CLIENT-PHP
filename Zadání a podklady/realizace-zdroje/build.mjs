import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { writeDocs } from "./docx-kit.mjs";
import { checkLinks, run } from "./pruchod.mjs";
import { renderCharts } from "./grafy.mjs";

const SRC = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(SRC, "../..", "Realizace (20b) - do 11.12");

const tmp = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), "realizace-"));
const { problems, shots } = await run({ engine: "chromium", outDir: tmp });
problems.push(...checkLinks());
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
await renderCharts(tmp, shots);

await writeDocs({
  root: ROOT,
  texts: path.join(SRC, "texty"),
  shots,
  chapters: [
    { title: "1. Front end", dir: "front end", text: "Front end" },
    { title: "2. Ošetření chybových hlášení", dir: "ošetření chybových hlášení", text: "Ošetření chybových hlášení" },
    { title: "3. Zpracování A/B testování", dir: "zpracování AB testování", text: "Zpracování AB testování" },
  ],
  complete: { file: "Realizace kompletní", title: "Realizace", note: "Skupinový projekt, odevzdání 11. 12. 2026" },
});
console.log(`Hotovo: ${ROOT}`);
