import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { checkLinks, run } from "./pruchod.mjs";

const [outArg, only] = process.argv.slice(2);
const outDir = outArg ? path.resolve(outArg) : fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), "realizace-"));
const problems = checkLinks();
for (const engine of ["chromium", "firefox", "webkit"]) {
  const dir = path.join(outDir, engine);
  fs.mkdirSync(dir, { recursive: true });
  const result = await run({ engine, outDir: dir, only });
  problems.push(...result.problems);
  result.skipped.forEach((note) => console.log(`přeskočeno: ${note}`));
  console.log(`${engine}: ${result.shots.size} snímků v ${dir}`);
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("Průchod webem bez chyb.");
