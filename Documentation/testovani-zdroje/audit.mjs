import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { ENGINES, WEB, run } from "../realizace-zdroje/pruchod.mjs";

const SRC = path.dirname(fileURLToPath(import.meta.url));
const AXE = fs.readFileSync(path.join(SRC, "node_modules", "axe-core", "axe.min.js"), "utf8");
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];
const label = process.argv[2];
if (!["pred", "po"].includes(label)) throw new Error("Použití: node audit.mjs pred|po");
const EXPECTED_STATES = 29;
const AXE_TIMEOUT_MS = 30000;
const CART = ["biochemie", "agrochemie"];
const WIDTHS = [1440, 390, 320];
const BANNER_WINDOWS = [
  [1440, 700],
  [1366, 768],
  [390, 664],
];
const PAGES = [
  ["uvod", "index.html", ""],
  ["katalog", "katalog.html", ""],
  ["detail", "kniha.html", "?id=biochemie"],
  ["kosik-a", "kosik.html", "?varianta=a"],
  ["kosik-b", "kosik.html", "?varianta=b"],
  ["pokladna", "kosik.html", "?varianta=a&krok=pokladna"],
  ["prodej", "prodat.html", ""],
  ["ucet-prodeje", "ucet.html", ""],
  ["ucet-nakupy", "ucet.html", "?tab=nakupy"],
  ["ucet-knihy", "ucet.html", "?tab=knihy"],
  ["ucet-nastaveni", "ucet.html", "?tab=nastaveni"],
  ["kontakt", "kontakt.html", ""],
  ["podminky", "obchodni-podminky.html", ""],
  ["cookies", "cookies.html", ""],
  ["pristupnost", "pristupnost.html", ""],
  ["nenalezeno", "404.html", ""],
];

const progress = (text) => process.stderr.write(`${text}\n`);
const url = (file, query = "") => pathToFileURL(path.join(WEB, file)).href + query;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

const contrastOf = (targets) => {
  const parse = (color) => (color.match(/[\d.]+/g) || []).map(Number);
  const luminance = ([r, g, b]) => [r, g, b].map((c) => c / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  const background = (node) => {
    for (let n = node; n; n = n.parentElement) {
      const fill = getComputedStyle(n, "::before");
      const shown = fill.content !== "none" && fill.position === "absolute" && (fill.clipPath === "none" || /^inset\(0(px)?\)$/.test(fill.clipPath));
      const painted = shown ? parse(fill.backgroundColor) : [];
      if (painted.length === 3) return painted;
      const style = getComputedStyle(n);
      if (style.backgroundImage !== "none") return null;
      const c = parse(style.backgroundColor);
      if (c.length >= 3 && (c.length === 3 || c[3] === 1)) return c;
      if (c.length === 4 && c[3] > 0) return null;
    }
    return [255, 255, 255];
  };
  const out = { checked: 0, unresolved: 0, failing: [], min: null };
  for (const target of targets) {
    const el = document.querySelector(target);
    const style = el && getComputedStyle(el);
    const bg = el && background(el);
    const fg = style && parse(style.color);
    if (!el || !bg || fg.length !== 3 || parseFloat(style.opacity) < 1) {
      out.unresolved += 1;
      continue;
    }
    const size = parseFloat(style.fontSize);
    const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
    const value = Math.round(ratio(fg, bg) * 100) / 100;
    out.checked += 1;
    out.min = out.min === null ? value : Math.min(out.min, value);
    if (value < (large ? 3 : 4.5)) out.failing.push(`${target} ${value}`);
  }
  return out;
};

const axe = async (page, where) => {
  await page.evaluate(AXE);
  let settled = false;
  const result = page
    .evaluate(async (tags) => {
      const report = await window.axe.run(document, { runOnly: { type: "tag", values: tags }, resultTypes: ["violations", "incomplete"] });
      const pick = (list) => list.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.map((n) => n.target.join(" ")) }));
      return { violations: pick(report.violations), incomplete: pick(report.incomplete) };
    }, TAGS)
    .finally(() => {
      settled = true;
    });
  const started = Date.now();
  while (!settled) {
    if (Date.now() - started > AXE_TIMEOUT_MS) throw new Error(`axe se nedokončil: ${where}`);
    await wait(50);
    if (!settled) await page.clock.runFor(20).catch(() => {});
  }
  const { violations, incomplete } = await result;
  const unsure = incomplete.filter((v) => v.id === "color-contrast").flatMap((v) => v.nodes);
  return {
    violations,
    incomplete: incomplete.filter((v) => v.id !== "color-contrast").map((v) => `${v.id} (${v.nodes.length})`),
    contrastToReview: unsure.length,
    contrastReviewed: await page.evaluate(contrastOf, unsure),
  };
};

const structure = () => {
  const levels = [...document.querySelectorAll("h1, h2, h3, h4, h5, h6")].filter((h) => h.offsetParent !== null || h.classList.contains("sr-only")).map((h) => Number(h.tagName[1]));
  const skips = levels.filter((level, i) => i > 0 && level > levels[i - 1] + 1).length;
  return {
    title: document.title,
    lang: document.documentElement.lang,
    h1: document.querySelectorAll("h1").length,
    headingSkips: skips,
    landmarks: ["header", "nav", "main", "footer"].filter((tag) => document.querySelector(tag)).join(" "),
    skipLink: Boolean(document.querySelector('a.skip-link[href="#obsah"]')) && Boolean(document.getElementById("obsah")),
    overflow: document.documentElement.scrollWidth > window.innerWidth,
    imagesWithoutAlt: [...document.images].filter((img) => !img.hasAttribute("alt")).length,
  };
};

const smallTargets = () => {
  const name = (el) => (el.getAttribute("aria-label") || el.textContent || el.id || el.tagName).trim().replace(/\s+/g, " ").slice(0, 40);
  return [...document.querySelectorAll("a[href], button, input, select, textarea")]
    .filter((el) => el.offsetParent !== null && !el.disabled && !el.closest(".prose p, .prose li, .check span, .skip-link"))
    .map((el) => {
      const r = el.getBoundingClientRect();
      return { name: name(el), cls: el.className, w: Math.round(r.width), h: Math.round(r.height) };
    })
    .filter((t) => t.w > 0 && (t.w < 24 || t.h < 24));
};

const focusState = () => {
  const el = document.activeElement;
  if (!el || el === document.body) return null;
  const parse = (color) => (color.match(/[\d.]+/g) || []).map(Number);
  const luminance = ([r, g, b]) => [r, g, b].map((c) => c / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (a, b) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  const background = (node) => {
    for (let n = node; n; n = n.parentElement) {
      const c = parse(getComputedStyle(n).backgroundColor);
      if (c.length >= 3 && (c.length === 3 || c[3] > 0.5)) return c;
    }
    return [255, 255, 255];
  };
  const outlined = (node) => node && getComputedStyle(node).outlineStyle !== "none" && parseFloat(getComputedStyle(node).outlineWidth) > 0;
  const wrapper = el.closest(".search");
  const ringEl = outlined(el) ? el : el.matches(".check-input") ? el.nextElementSibling : wrapper;
  const hasRing = outlined(ringEl);
  const ring = hasRing ? getComputedStyle(ringEl) : null;
  const surface = hasRing ? (parseFloat(ring.outlineOffset) >= 0 ? background(ringEl.parentElement) : background(ringEl)) : [255, 255, 255];
  const shared = hasRing && ringEl === wrapper && wrapper.querySelectorAll("input, button").length > 1;
  const rect = el.getBoundingClientRect();
  const banner = document.querySelector(".cookie-banner");
  const bar = banner && banner.getBoundingClientRect();
  const hiddenPx = bar && !banner.contains(el) ? Math.max(0, Math.min(rect.bottom, bar.bottom) - Math.max(rect.top, bar.top - 6)) : 0;
  const covered = hiddenPx > 0 ? (hiddenPx >= rect.height ? "celý" : "zčásti") : "";
  return {
    name: (el.getAttribute("aria-label") || el.textContent || el.id || el.tagName).trim().replace(/\s+/g, " ").slice(0, 40),
    tag: el.tagName.toLowerCase(),
    cls: el.className,
    ring: hasRing,
    ringContrast: hasRing ? Math.round(contrast(parse(ring.outlineColor), surface) * 10) / 10 : 0,
    ringShared: shared,
    covered,
  };
};

const tabThrough = async (page, where, limit = 150) => {
  const seen = [];
  for (let i = 0; i < limit; i++) {
    await page.keyboard.press("Tab");
    const state = await page.evaluate(focusState);
    if (!state) break;
    seen.push(state);
  }
  if (seen.length === 0 || seen.length === limit) throw new Error(`Průchod klávesou Tab na stránce ${where} skončil po ${seen.length} prvcích.`);
  return seen;
};

const tabTo = async (page, selector, limit = 80) => {
  for (let i = 1; i <= limit; i++) {
    await page.keyboard.press("Tab");
    if (await page.evaluate((sel) => Boolean(document.activeElement && document.activeElement.matches(sel)), selector)) return i;
  }
  throw new Error(`Klávesou Tab se nepodařilo dojít na ${selector}`);
};

const keyboardPurchase = async (browser, variant) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await context.addInitScript(() => localStorage.setItem("inzertio-consent", "rejected"));
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const tabs = {};
  try {
    await page.goto(url("kniha.html", "?id=biochemie"));
    tabs.doKosiku = await tabTo(page, "#add-to-cart");
    await page.keyboard.press("Enter");
    tabs.prejitDoKosiku = await tabTo(page, '#buy-actions a[href="kosik.html"]');
    await page.evaluate((v) => localStorage.setItem("inzertio-ab-kosik", v), variant);
    await page.keyboard.press("Enter");
    await page.waitForURL(/kosik\.html/);
    tabs.kPokladne = await tabTo(page, "#cart-next");
    await page.keyboard.press("Enter");
    tabs.email = await tabTo(page, "#co-email");
    await page.keyboard.type("tereza@studenti.czu.cz");
    await page.keyboard.press("Tab");
    await page.keyboard.type("+420 777 123 456");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Space");
    await page.keyboard.press("Enter");
    await page.waitForURL(/krok=platba/);
    tabs.zaplatit = await tabTo(page, "#pay-button");
    await page.keyboard.press("Enter");
    const title = (await page.locator("h1").innerText()).toLowerCase();
    return { variant, ok: title === "zaplaceno", tabs, total: Object.values(tabs).reduce((a, b) => a + b, 0) };
  } catch (e) {
    return { variant, ok: false, tabs, error: e.message.split("\n")[0].replace(/file:\/\/\S+/g, "(soubor)") };
  } finally {
    await context.close();
  }
};

const browser = await ENGINES.chromium.launch();
const report = {
  label,
  date: new Date().toISOString().slice(0, 10),
  commit: process.env.WEB_COMMIT || execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: SRC }).toString().trim(),
  skippedStates: ["bez-js"],
  axeVersion: JSON.parse(fs.readFileSync(path.join(SRC, "node_modules", "axe-core", "package.json"), "utf8")).version,
  tags: TAGS,
  states: [],
  pages: [],
  focus: [],
  focusWithBanner: [],
  keyboard: [],
  reducedMotion: [],
  tableRoles: "",
};

const walked = await run({
  engine: "chromium",
  onShot: async (page, name) => {
    if (name === "bez-js") return progress("stav bez-js: axe bez JavaScriptu nejde spustit, přeskočeno");
    await wait(500);
    report.states.push({ state: name, ...(await axe(page, name)) });
    progress(`stav ${name}`);
  },
});
const crashed = walked.problems.filter((p) => p.includes("scénář spadl"));
if (crashed.length || report.states.length !== EXPECTED_STATES) throw new Error(`Průchod nedal ${EXPECTED_STATES} stavů (má ${report.states.length}). ${crashed.join(" ")}`);

for (const width of WIDTHS) {
  const context = await browser.newContext({ viewport: { width, height: 900 } });
  await context.addInitScript((ids) => {
    localStorage.setItem("inzertio-consent", "rejected");
    if (!localStorage.getItem("inzertio-cart")) localStorage.setItem("inzertio-cart", JSON.stringify(ids));
  }, CART);
  const page = await context.newPage();
  page.on("pageerror", (e) => {
    throw new Error(`Chyba skriptu na stránce při auditu: ${e.message}`);
  });
  for (const [name, file, query] of PAGES) {
    await page.goto(url(file, query));
    await page.waitForTimeout(450);
    const shape = await page.evaluate(structure);
    if (shape.h1 !== 1 || !shape.title) throw new Error(`Stránka ${name} na šířce ${width} se nevykreslila (h1: ${shape.h1}).`);
    report.pages.push({ page: name, width, ...shape, smallTargets: await page.evaluate(smallTargets), ...(await axe(page, `${name}@${width}`)) });
    if (width === 1440) report.focus.push({ page: name, stops: await tabThrough(page, name) });
    progress(`stránka ${name} @ ${width}`);
  }
  if (width === 390) report.tableRoles = await (await page.goto(url("kosik.html", "?varianta=b")), page.locator(".ab-table").ariaSnapshot());
  await context.close();
}

for (const [width, height] of BANNER_WINDOWS) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  for (const [name, file, query] of PAGES) {
    await page.goto(url(file, query));
    await page.waitForTimeout(300);
    if ((await page.locator(".cookie-banner").count()) !== 1) throw new Error(`Na stránce ${name} chybí lišta cookies, zakrytí fokusu nejde změřit.`);
    report.focusWithBanner.push({ page: name, window: `${width} × ${height}`, stops: await tabThrough(page, name) });
  }
  await context.close();
}

for (const variant of ["a", "b"]) report.keyboard.push(await keyboardPurchase(browser, variant));

{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  await context.addInitScript((ids) => {
    localStorage.setItem("inzertio-consent", "rejected");
    localStorage.setItem("inzertio-cart", JSON.stringify(ids));
  }, CART);
  const page = await context.newPage();
  for (const [name, file, query, selector] of [
    ["katalog", "katalog.html", "", ".books > li"],
    ["kosik-a", "kosik.html", "?varianta=a", ".cart-list > li"],
    ["uvod", "index.html", "", ".books > li"],
  ]) {
    await page.goto(url(file, query));
    report.reducedMotion.push({
      page: name,
      ...(await page.evaluate((sel) => {
        const style = getComputedStyle(document.querySelector(sel));
        const button = getComputedStyle(document.querySelector(".btn"));
        return { animation: `${style.animationName} ${style.animationDuration}`, buttonTransition: button.transitionDuration };
      }, selector)),
    });
  }
  await context.close();
}

await browser.close();

const outFile = path.join(SRC, "vysledky", `pristupnost-${label}.json`);
fs.writeFileSync(outFile, `${JSON.stringify(report, null, 1)}\n`);

const count = (list) => list.reduce((sum, item) => sum + item.violations.reduce((n, v) => n + v.nodes.length, 0), 0);
const byRule = {};
for (const item of [...report.states, ...report.pages]) for (const v of item.violations) byRule[v.id] = (byRule[v.id] || 0) + v.nodes.length;
console.log(`Uloženo: ${outFile}`);
console.log(`axe: ${count(report.states)} výskytů ve ${report.states.length} stavech průchodu, ${count(report.pages)} na ${report.pages.length} stránkách × šířkách`);
console.log("podle pravidla:", JSON.stringify(byRule));
console.log("přetečení:", report.pages.filter((p) => p.overflow).map((p) => `${p.page}@${p.width}`).join(", ") || "žádné");
console.log("fokus bez rámečku:", report.focus.flatMap((p) => p.stops.filter((s) => !s.ring).map((s) => `${p.page}: ${s.name}`)).length);
console.log("klávesnice:", JSON.stringify(report.keyboard));
