import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { checkLinks, run } from "./pruchod.mjs";

const outDir = process.argv[2] ? path.resolve(process.argv[2]) : fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), "realizace-"));
const problems = checkLinks();
for (const engine of ["chromium", "firefox", "webkit"]) {
  const dir = path.join(outDir, engine);
  fs.mkdirSync(dir, { recursive: true });
  const result = await run({ engine, outDir: dir });
  problems.push(...result.problems);
  console.log(`${engine}: ${result.shots.size} snímků v ${dir}`);
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("Průchod webem bez chyb.");
