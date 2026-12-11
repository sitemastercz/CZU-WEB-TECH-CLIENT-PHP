import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { ENGINES, WEB } from "../realizace-zdroje/pruchod.mjs";

const SRC = path.dirname(fileURLToPath(import.meta.url));
const url = (file, query = "") => pathToFileURL(path.join(WEB, file)).href + query;
const browser = await ENGINES.chromium.launch();

const session = async ({ width = 1440, height = 900, cart } = {}) => {
  const context = await browser.newContext({ viewport: { width, height } });
  await context.addInitScript((ids) => {
    localStorage.setItem("inzertio-consent", "rejected");
    if (ids && !localStorage.getItem("inzertio-cart")) localStorage.setItem("inzertio-cart", JSON.stringify(ids));
  }, cart);
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const log = [];
  return {
    page,
    log,
    click: async (selector, note) => {
      await page.click(selector);
      log.push(`klik: ${note}`);
    },
    type: async (selector, value, note) => {
      await page.fill(selector, value);
      log.push(`vyplnění: ${note}`);
    },
    close: () => context.close(),
  };
};

const heading = (page) => page.locator("h1").innerText().then((t) => t.toLowerCase());

const TASKS = {
  "Najít skripta podle kódu předmětu a otevřít detail": async (s) => {
    await s.page.goto(url("index.html"));
    await s.type(".hero .search-input", "ESE14E", "kód předmětu do hledání na úvodu");
    await s.click(".hero .search-btn", "Hledat");
    await s.page.waitForURL(/katalog\.html/);
    const found = await s.page.locator(".books-cat .book").count();
    await s.click(".books-cat .book >> nth=0", "první nalezená kniha");
    await s.page.waitForURL(/kniha\.html/);
    return found > 0 && (await s.page.locator(".detail-title").count()) === 1;
  },
  "Koupit knihu z detailu až po potvrzení platby": async (s) => {
    await s.page.goto(url("kniha.html", "?id=biochemie"));
    await s.click("#add-to-cart", "Do košíku");
    await s.click('#buy-actions a[href="kosik.html"]', "Přejít do košíku");
    await s.click("#cart-next", "K pokladně");
    await s.type("#co-email", "tereza@studenti.czu.cz", "e-mail");
    await s.type("#co-phone", "+420 777 123 456", "telefon");
    await s.page.check("#co-agree");
    s.log.push("klik: souhlas s podmínkami");
    await s.click("#cart-next", "Objednat a zaplatit");
    await s.click("#pay-button", "Zaplatit");
    return (await heading(s.page)) === "zaplaceno";
  },
  "Nabídnout k prodeji knihu, která už v katalogu je": async (s) => {
    await s.page.goto(url("index.html"));
    await s.click('.header a[href="prodat.html"]', "Prodat knihu v menu");
    await s.type("#sell-q", "agrochemie", "název knihy do hledání");
    await s.click("[data-pick] >> nth=0", "nalezená kniha");
    await s.type("#sell-price", "200", "vlastní cena místo předvyplněné");
    await s.click("#sell-publish", "Přidat do katalogu");
    return (await heading(s.page)) === "hotovo" && (await s.page.locator(".sell-text").innerText()).includes("za 200 Kč");
  },
  "Nabídnout k prodeji knihu, která v katalogu není": async (s) => {
    await s.page.goto(url("index.html"));
    await s.click('.header a[href="prodat.html"]', "Prodat knihu v menu");
    await s.click("#sell-new", "Kniha tu není? Přidej novou");
    await s.type("#sell-title", "Statistika pro ekonomy", "název");
    await s.type("#sell-code", "ESE14E", "kód předmětu");
    await s.type("#sell-price", "250", "cena");
    await s.click("#sell-publish", "Přidat do katalogu");
    return (await heading(s.page)) === "hotovo";
  },
  "Potvrdit v účtu vložení prodané knihy do EVROBOXu": async (s) => {
    await s.page.goto(url("index.html"));
    await s.click('.header a[href="ucet.html"]', "Můj účet v menu");
    await s.click('[data-act="insert"]', "Vloženo");
    return (await s.page.locator(".card-head-title").first().innerText()).toLowerCase() === "čeká na vyzvednutí";
  },
  "Zobrazit skripta fakulty PEF od nejlevnějších": async (s) => {
    await s.page.goto(url("index.html"));
    await s.click('.header a[href="katalog.html"]', "Katalog v menu");
    await s.click('[data-fac="PEF"]', "fakulta PEF");
    await s.click('[data-sort="cheap"]', "Nejlevnější");
    return (await s.page.locator(".books-cat .book").count()) === 3;
  },
};

const report = {
  date: new Date().toISOString().slice(0, 10),
  commit: execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: SRC }).toString().trim(),
  tasks: [],
  cart: [],
  checks: {},
};

for (const [name, task] of Object.entries(TASKS)) {
  const s = await session();
  let done = false;
  let error = "";
  try {
    done = await task(s);
  } catch (e) {
    error = e.message.split("\n")[0].replace(/file:\/\/\S+/g, "(soubor)");
  }
  report.tasks.push({ name, done, steps: s.log.length, clicks: s.log.filter((l) => l.startsWith("klik")).length, fields: s.log.filter((l) => l.startsWith("vyplnění")).length, log: s.log, error });
  await s.close();
}

for (const [device, width, height] of [
  ["počítač 1440 × 900", 1440, 900],
  ["mobil 390 × 844", 390, 844],
  ["mobil 390 × 664", 390, 664],
]) {
  for (const books of [1, 3]) {
    for (const variant of ["a", "b"]) {
      const s = await session({ width, height, cart: ["biochemie", "agrochemie", "chemie-i"].slice(0, books) });
      await s.page.goto(url("kosik.html", `?varianta=${variant}`));
      await s.page.waitForTimeout(450);
      report.cart.push({
        device,
        books,
        variant,
        ...(await s.page.evaluate(() => {
          const buttonEl = document.getElementById("cart-next");
          const button = buttonEl.getBoundingClientRect();
          const total = document.querySelector(".sum-total-val, .ab-sum-total-val").getBoundingClientRect();
          const main = document.getElementById("obsah");
          return {
            buttonTop: Math.round(button.top),
            buttonVisible: button.bottom <= window.innerHeight,
            buttonVisiblePart: Math.round((Math.max(0, Math.min(button.bottom, window.innerHeight) - button.top) / button.height) * 100),
            totalVisible: total.bottom <= window.innerHeight,
            buttonHeight: Math.round(button.height),
            buttonLines: (() => {
              const range = document.createRange();
              range.selectNodeContents(buttonEl.querySelector("span"));
              return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
            })(),
            pageHeight: document.documentElement.scrollHeight,
            words: main.innerText.trim().split(/\s+/).length,
          };
        })),
      });
      await s.close();
    }
  }
}

{
  const s = await session();
  await s.page.goto(url("katalog.html"));
  await s.page.click('[data-fac="PEF"]');
  await s.page.click('[data-sort="cheap"]');
  await s.page.fill("#cat-q", "stat");
  await s.page.locator("#cat-max").fill("200");
  await s.page.click(".books-cat .book >> nth=0");
  await s.page.waitForURL(/kniha\.html/);
  await s.page.goBack();
  await s.page.waitForURL(/katalog\.html/);
  report.checks.catalogAfterBack = await s.page.evaluate(() => ({
    faculty: document.querySelector('[data-fac][aria-pressed="true"]').dataset.fac,
    sort: document.querySelector('[data-sort][aria-pressed="true"]').dataset.sort,
    priceLimit: document.getElementById("cat-max-val").textContent,
    search: document.getElementById("cat-q").value,
    url: location.search,
  }));
  await s.close();
}

{
  const s = await session();
  await s.page.goto(url("prodat.html"));
  await s.page.click("#sell-new");
  await s.page.fill("#sell-title", "Rozepsaný inzerát");
  await s.page.fill("#sell-code", "ESE14E");
  await s.page.fill("#sell-price", "250");
  await s.page.press("#sell-title", "Enter");
  const afterEnter = await heading(s.page);
  await s.page.goBack().catch(() => null);
  report.checks.sellEnter = afterEnter;
  report.checks.sellAfterBack = s.page.url().split("/").pop();
  await s.close();
}

{
  const s = await session({ cart: ["biochemie"] });
  await s.page.goto(url("kosik.html", "?varianta=a&krok=pokladna"));
  await s.page.click("#co-email");
  const box = await s.page.locator("#co-agree-label .check-box").boundingBox();
  await s.page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  report.checks.checkboxAfterBlurClick = await s.page.isChecked("#co-agree");
  report.checks.errorsAfterBlurClick = await s.page.locator(".field-error").allInnerTexts();
  await s.close();
}

{
  global.window = {};
  await import(pathToFileURL(path.join(WEB, "js", "data.js")).href);
  const books = global.window.CATALOG.books;
  report.checks.freeBooks = books.filter((b) => b.price === 0).map((b) => b.title);
  report.checks.faculties = global.window.CATALOG.faculties.map((f) => `${f.abbr}: ${books.filter((b) => b.facCode === f.code).length}`);
}

await browser.close();
const outFile = path.join(SRC, "vysledky", "pouzitelnost.json");
fs.writeFileSync(outFile, `${JSON.stringify(report, null, 1)}\n`);
console.log(`Uloženo: ${outFile}`);
for (const t of report.tasks) console.log(`${t.done ? "OK " : "NE "} ${t.steps} kroků (${t.clicks} kliků, ${t.fields} polí): ${t.name}${t.error ? ` — ${t.error}` : ""}`);
if (report.tasks.some((t) => !t.done)) process.exitCode = 1;
for (const c of report.cart) console.log(`${c.device}, ${c.books} kn., ${c.variant.toUpperCase()}: tlačítko y=${c.buttonTop}, vidět ${c.buttonVisible}, celkem vidět ${c.totalVisible}, řádků ${c.buttonLines}, výška stránky ${c.pageHeight}, slov ${c.words}`);
console.log(JSON.stringify(report.checks));
