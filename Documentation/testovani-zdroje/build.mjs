import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { writeDocs } from "../realizace-zdroje/docx-kit.mjs";
import { ENGINES, WEB, run } from "../realizace-zdroje/pruchod.mjs";

const SRC = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(SRC, "../..");
const ROOT = path.join(REPO, "Testování a analýzy (10b)");
const TEXTS = path.join(SRC, "texty");
const AI_DIR = path.join(ROOT, "použitelnost", "snímky pro AI agenta");
const BEFORE_FIXES = "d996294";
const FOCUS_TARGETS = [
  ["Vybraná fakulta", "katalog.html", '[data-fac="VŠE"]', ".filters-group"],
  ["Posuvník ceny", "katalog.html", "#cat-max", ".filters-price"],
  ["Aktivní záložka účtu", "ucet.html", '[data-tab="prodeje"]', ".acc-tabs"],
  ["Tlačítko Hledat", "index.html", ".hero .search-btn", ".hero .search"],
];

const load = (name) => JSON.parse(fs.readFileSync(path.join(SRC, "vysledky", `${name}.json`), "utf8"));
const table = (head, rows) => [`| ${head.join(" | ")} |`, `| ${head.map(() => "---").join(" | ")} |`, ...rows.map((r) => `| ${r.join(" | ")} |`)].join("\n");
const hits = (list) => list.reduce((sum, item) => sum + item.violations.reduce((n, v) => n + v.nodes.length, 0), 0);
const lowContrast = (report) => report.focus.flatMap((p) => p.stops).filter((s) => !s.ring || s.ringContrast < 3).length;
const stops = (report) => report.focus.reduce((n, p) => n + p.stops.length, 0);
const yes = (value) => (value ? "ano" : "ne");
const ROUNDS = ["Před opravami", "Po opravách"];

const tmp = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), "testovani-"));

const focusSheet = async (browser, web, file) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await context.addInitScript(() => localStorage.setItem("inzertio-consent", "rejected"));
  const page = await context.newPage();
  const tiles = [];
  for (const [label, htmlFile, selector, clip] of FOCUS_TARGETS) {
    await page.goto(pathToFileURL(path.join(web, htmlFile)).href);
    await page.waitForTimeout(500);
    let reached = false;
    for (let i = 0; i < 80 && !reached; i++) {
      await page.keyboard.press("Tab");
      reached = await page.evaluate((sel) => document.activeElement.matches(sel), selector);
    }
    if (!reached) throw new Error(`Snímek fokusu: klávesou Tab se nepodařilo dojít na ${label}.`);
    const shot = await page.locator(clip).first().screenshot();
    tiles.push({ label, src: `data:image/png;base64,${shot.toString("base64")}` });
  }
  await page.setViewportSize({ width: 1240, height: 400 });
  await page.setContent(
    `<body style="margin:0;padding:16px;background:#fff;display:grid;grid-template-columns:repeat(4,1fr);gap:16px;font:600 15px Arial,sans-serif;align-items:start">${tiles
      .map((t) => `<figure style="margin:0"><figcaption style="padding:0 0 8px">${t.label}</figcaption><img src="${t.src}" style="width:100%;display:block;border:1px solid #ccc"></figure>`)
      .join("")}</body>`,
  );
  await page.waitForTimeout(200);
  await page.screenshot({ path: file, fullPage: true });
  await context.close();
  const head = fs.readFileSync(file).subarray(16, 24);
  return { file, width: head.readUInt32BE(0), height: head.readUInt32BE(4) };
};

const { problems, shots } = await run({ engine: "chromium", outDir: tmp });
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

const oldWeb = path.join(tmp, "pred");
fs.mkdirSync(oldWeb);
const archive = path.join(tmp, "pred.tar");
execFileSync("git", ["archive", "-o", archive, BEFORE_FIXES, "Realizace (20b) - do 11.12/front end/web"], { cwd: REPO });
execFileSync("tar", ["-x", "-f", archive, "-C", oldWeb]);
const browser = await ENGINES.chromium.launch();
shots.set("fokus-pred", await focusSheet(browser, path.join(oldWeb, "Realizace (20b) - do 11.12", "front end", "web"), path.join(tmp, "fokus-pred.png")));
shots.set("fokus-po", await focusSheet(browser, WEB, path.join(tmp, "fokus-po.png")));
await browser.close();

const before = load("pristupnost-pred");
const after = load("pristupnost-po");
const usability = load("pouzitelnost");
const webCommit = execFileSync("git", ["log", "-1", "--format=%h", "--", "Realizace (20b) - do 11.12/front end/web"], { cwd: REPO }).toString().trim();
if (before.commit !== BEFORE_FIXES) throw new Error(`Výsledek „před“ je z commitu ${before.commit}, čeká se ${BEFORE_FIXES}.`);
for (const [name, result] of [["pristupnost-po", after], ["pouzitelnost", usability]]) {
  try {
    execFileSync("git", ["merge-base", "--is-ancestor", webCommit, result.commit], { cwd: REPO, stdio: "ignore" });
  } catch {
    throw new Error(`Výsledek ${name} (commit ${result.commit}) je starší než poslední změna webu (${webCommit}). Spusť měření znovu.`);
  }
}
if (after.keyboard.some((k) => !k.ok) || usability.tasks.some((t) => !t.done)) throw new Error("Měření obsahuje nedokončený průchod, tabulky by nebyly pravdivé.");

const smallTargets = new Map();
for (const p of after.pages) {
  for (const t of p.smallTargets) {
    const kind = { range: "Posuvník ceny v katalogu", "calc-input": "Pole ceny v kalkulačce na úvodu", "row-title": "Název knihy v košíku (odkaz)" }[t.cls] || (p.page === "detail" && !t.cls ? "Odkazy v drobečkové navigaci detailu" : `${t.name} (${p.page})`);
    const entry = smallTargets.get(kind) || { heights: new Set() };
    entry.heights.add(t.h);
    smallTargets.set(kind, entry);
  }
}

const inserts = {
  "axe-souhrn": table(
    ["Kolo", "Stavy průchodu", "Stránky × šířky", "Chyby nalezené nástrojem", "Jiná pravidla k ruční kontrole"],
    [before, after].map((r, i) => [ROUNDS[i], r.states.length, r.pages.length, hits(r.states) + hits(r.pages), new Set([...r.states, ...r.pages].flatMap((x) => x.incomplete.map((text) => text.split(" ")[0]))).size]),
  ),
  kontrast: table(
    ["Kolo", "Výskyty prvků, u kterých nástroj kontrast nevyhodnotil", "Z nich dopočteno skriptem", "Pod limitem", "Nejnižší naměřený kontrast"],
    [before, after].map((r, i) => {
      const all = [...r.states, ...r.pages];
      const sum = (pick) => all.reduce((n, x) => n + pick(x), 0);
      const min = Math.min(...all.map((x) => x.contrastReviewed.min).filter((v) => v !== null));
      return [ROUNDS[i], sum((x) => x.contrastToReview), sum((x) => x.contrastReviewed.checked), sum((x) => x.contrastReviewed.failing.length), `${String(min).replace(".", ",")} : 1`];
    }),
  ),
  fokus: table(
    ["Kolo", "Zastávek klávesy Tab", "Bez viditelného rámečku nebo s kontrastem pod 3 : 1"],
    [before, after].map((r, i) => [ROUNDS[i], stops(r), lowContrast(r)]),
  ),
  lista: table(
    ["Kolo", "Okno", "Zastávek klávesy Tab s viditelnou lištou", "Zcela pod lištou", "Zčásti pod lištou"],
    [before, after].flatMap((r, i) =>
      [...new Set(r.focusWithBanner.map((p) => p.window))].map((size) => {
        const seen = r.focusWithBanner.filter((p) => p.window === size).flatMap((p) => p.stops);
        return [ROUNDS[i], size, seen.length, seen.filter((s) => s.covered === "celý").length, seen.filter((s) => s.covered === "zčásti").length];
      }),
    ),
  ),
  klavesnice: table(
    ["Vzhled košíku", "Nákup dokončen jen klávesnicí", "Stisků klávesy Tab celkem", "Z toho k tlačítku do pokladny"],
    after.keyboard.map((k) => [k.variant.toUpperCase(), yes(k.ok), k.total, k.tabs.kPokladne]),
  ),
  "male-cile": table(
    ["Prvek", "Výška v px"],
    [...smallTargets].map(([kind, entry]) => [kind, [...entry.heights].sort((a, b) => a - b).join(", ")]),
  ),
  ulohy: table(
    ["Úloha", "Dokončena", "Kroků", "Z toho kliknutí", "Z toho polí"],
    usability.tasks.map((t) => [t.name, yes(t.done), t.steps, t.clicks, t.fields]),
  ),
  "kosik-ab": table(
    ["Zařízení", "Knih v košíku", "Vzhled", "Kolik z hlavního tlačítka je vidět bez posunu", "Celková cena vidět bez posunu", "Řádků textu tlačítka", "Výška stránky v px", "Slov na stránce"],
    usability.cart.map((c) => [c.device, c.books, c.variant.toUpperCase(), `${c.buttonVisiblePart} %`, yes(c.totalVisible), c.buttonLines, c.pageHeight, c.words]),
  ),
};

await writeDocs({
  root: ROOT,
  texts: TEXTS,
  shots,
  inserts,
  chapters: [
    { title: "1. Použitelnost", dir: "použitelnost", text: "Použitelnost" },
    { title: "2. Přístupnost", dir: "přístupnost", text: "Přístupnost" },
    { title: "3. Příloha: scénář testu použitelnosti", dir: "použitelnost", text: "Scénář testu použitelnosti" },
  ],
  complete: { file: "Testování a analýzy kompletní", title: "Testování a analýzy", note: "Skupinový projekt" },
});

fs.mkdirSync(AI_DIR, { recursive: true });
const forAgent = [...shots].filter(([name]) => !name.startsWith("fokus-"));
forAgent.forEach(([name, shot]) => fs.copyFileSync(shot.file, path.join(AI_DIR, `${name}.png`)));

const scenario = fs.readFileSync(path.join(TEXTS, "Scénář testu použitelnosti.md"), "utf8");
const prompt = scenario.slice(scenario.indexOf("Jsi tester použitelnosti."));
fs.writeFileSync(path.join(ROOT, "použitelnost", "Zadání pro AI agenta.md"), `# Zadání pro AI agenta\n\n${prompt}`);

console.log(`Hotovo: ${ROOT} (${forAgent.length} snímků pro AI agenta)`);
