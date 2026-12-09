import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { writeDocs } from "../realizace-zdroje/docx-kit.mjs";

const SRC = path.dirname(fileURLToPath(import.meta.url));
const NAME = "Průchod podle person a srovnání košíků";
const TARGET = path.resolve(SRC, "../..", "Testování a analýzy (10b)", "použitelnost", `${NAME}.docx`);
const IMAGES = path.join(SRC, "persony");

const size = (file) => {
  const head = fs.readFileSync(file).subarray(16, 24);
  return { file, width: head.readUInt32BE(0), height: head.readUInt32BE(4) };
};
const shots = new Map(fs.readdirSync(IMAGES).filter((f) => f.endsWith(".png")).map((f) => [path.basename(f, ".png"), size(path.join(IMAGES, f))]));

const tmp = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), "persony-"));
await writeDocs({
  root: tmp,
  texts: path.join(SRC, "texty"),
  shots,
  chapters: [{ title: NAME, dir: ".", text: NAME }],
  complete: { file: "kompletni", title: NAME, note: "Skupinový projekt" },
});
fs.copyFileSync(path.join(tmp, `${NAME}.docx`), TARGET);
console.log(`Hotovo: ${TARGET}`);
