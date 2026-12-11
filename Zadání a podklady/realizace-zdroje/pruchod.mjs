import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium, firefox, webkit } from "playwright";

const SRC = path.dirname(fileURLToPath(import.meta.url));
export const WEB = process.env.WEB_DIR ? path.resolve(process.env.WEB_DIR) : path.resolve(SRC, "../..", "Realizace (20b) - do 11.12", "front end", "web");
export const ENGINES = { chromium, firefox, webkit };
const DESKTOP = { width: 1440, height: 900 };
const MOBILE = { width: 390, height: 844 };
const CART = ["biochemie", "agrochemie"];

const url = (file, query = "") => pathToFileURL(path.join(WEB, file)).href + query;

export async function run({ engine = "chromium", outDir, only, onShot }) {
  const browser = await ENGINES[engine].launch();
  try {
    return await walk({ browser, engine, outDir, only, onShot });
  } finally {
    await browser.close();
  }
}

async function walk({ browser, engine, outDir, only, onShot }) {
  const problems = [];
  const shots = new Map();
  const scenarios = [];
  const contexts = [];
  const skipped = [];
  const scenario = (name, fn) => scenarios.push({ name, fn });
  const fail = (message) => problems.push(`[${engine}] ${message}`);
  const expect = (ok, message) => {
    if (!ok) fail(message);
  };

  const open = async ({ viewport = DESKTOP, consent = "rejected", cart, rawCart, clock, js = true, allow } = {}) => {
    const context = await browser.newContext({ viewport, javaScriptEnabled: js });
    await context.addInitScript(
      ({ consent: c, cart: ids, rawCart: raw }) => {
        if (c && !localStorage.getItem("inzertio-consent")) localStorage.setItem("inzertio-consent", c);
        if (sessionStorage.getItem("seeded")) return;
        sessionStorage.setItem("seeded", "1");
        if (ids && !localStorage.getItem("inzertio-cart")) localStorage.setItem("inzertio-cart", JSON.stringify(ids));
        if (raw) localStorage.setItem("inzertio-cart", raw);
      },
      { consent, cart, rawCart },
    );
    contexts.push(context);
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    if (clock) {
      await page.clock.install({ time: new Date("2026-11-20T10:00:00") });
      await page.clock.pauseAt(new Date("2026-11-20T10:00:01"));
    }
    const report = (kind, text) => {
      if (!allow || !allow.test(text)) fail(`${kind}: ${text} (${page.url().split("/").pop()})`);
    };
    page.on("console", (m) => m.type() === "error" && report("konzole", m.text()));
    page.on("pageerror", (e) => report("chyba skriptu", e.message));
    page.on("requestfailed", (r) => report("nenačteno", r.url().split("/").pop()));
    return page;
  };

  const shot = async (page, name, { full = false } = {}) => {
    if (onShot) await onShot(page, name);
    if (!outDir) return;
    const file = path.join(outDir, `${name}.png`);
    await page.screenshot({ path: file, fullPage: full, animations: "disabled" });
    const head = fs.readFileSync(file).subarray(16, 24);
    shots.set(name, { file, width: head.readUInt32BE(0), height: head.readUInt32BE(4) });
  };

  const text = (page, selector) => page.locator(selector).first().innerText();
  const count = (page, selector) => page.locator(selector).count();
  const focusedId = (page) => page.evaluate(() => document.activeElement && document.activeElement.id);

  scenario("uvod", async () => {
    const page = await open({ consent: null });
    await page.goto(url("index.html"));
    expect((await count(page, ".cookie-banner")) === 1, "úvod: lišta cookies se nezobrazila");
    await shot(page, "cookie-lista");
    await page.click('[data-consent="rejected"]');
    await page.waitForSelector(".cookie-banner", { state: "detached" });
    await page.reload();
    expect((await count(page, ".cookie-banner")) === 0, "úvod: lišta cookies se po odmítnutí zobrazila znovu");
    expect((await count(page, ".books-home .book")) === 6, "úvod: chybí 6 knih v nabídce");
    await page.fill("#calc-price", "400");
    expect((await text(page, "[data-payout]")) === "380 Kč", "úvod: kalkulačka nespočítala výplatu 380 Kč");
    await page.fill("#calc-price", "300");
    await shot(page, "uvod");
    await page.fill(".hero .search-input", "biochemie");
    await page.click(".hero .search-btn");
    await page.waitForURL(/katalog\.html\?q=biochemie/);
    expect((await count(page, ".books-cat .book")) > 0, "katalog: hledání z úvodu nic nenašlo");
  });

  scenario("katalog", async () => {
    const page = await open();
    await page.goto(url("katalog.html"));
    expect((await count(page, ".books-cat .book")) === 24, "katalog: první stránka nemá 24 knih");
    await shot(page, "katalog");
    await page.click("[data-more]");
    expect((await count(page, ".books-cat .book")) === 48, "katalog: Zobrazit další nepřidalo knihy");
    expect(await page.evaluate(() => document.activeElement === document.querySelector(".books-cat > li:nth-child(25) a")), "katalog: fokus po Zobrazit další není na první nové knize");
    expect((await page.getAttribute('[data-fac="PEF"]', "aria-pressed")) === "false" && (await page.getAttribute('[data-sort="new"]', "aria-pressed")) === "true", "katalog: přepínače nemají aria-pressed true/false");
    await page.evaluate(() => {
      window.animated = 0;
      document.addEventListener("animationstart", (e) => {
        if (e.target.closest(".books")) window.animated += 1;
      });
    });
    await page.click('[data-fac="PEF"]');
    expect((await text(page, "h1")) === "SKRIPTA PEF ČZU" || (await text(page, "h1")) === "Skripta PEF ČZU", "katalog: nadpis fakulty nesedí");
    expect((await count(page, ".books-cat .book")) === 3, "katalog: PEF nemá 3 knihy");
    expect(page.url().endsWith("?fakulta=PEF"), "katalog: fakulta není v adrese");
    await page.click('[data-sort="cheap"]');
    const prices = await page.locator(".books-cat .book-price").allInnerTexts();
    expect(prices.join() === [...prices].sort((a, b) => parseInt(a) - parseInt(b)).join(), "katalog: řazení od nejlevnější nesedí");
    await page.waitForTimeout(100);
    expect((await page.evaluate(() => window.animated)) === 0, "katalog: knihy se po změně filtru a řazení znovu animují");
    await page.fill("#cat-q", "xxxxnesmysl");
    expect((await text(page, ".empty span")).startsWith("Pro „xxxxnesmysl“ nic nemáme."), "katalog: chybí prázdný stav hledání");
    await shot(page, "katalog-prazdny");
    await page.click(".empty [data-reset]");
    expect((await count(page, ".books-cat .book")) === 24, "katalog: Zrušit filtry nevrátilo celý katalog");
    expect((await focusedId(page)) === "cat-q", "katalog: po zrušení filtrů není fokus v hledání");
    await page.locator("#cat-max").fill("50");
    expect((await text(page, "#cat-max-val")) === "50 Kč", "katalog: posuvník ceny neukazuje 50 Kč");
    const capped = await page.locator(".books-cat .book-price").allInnerTexts();
    expect(capped.length > 0 && capped.every((p) => parseInt(p) <= 50), "katalog: filtr ceny pustil dražší knihu");
    await page.click('[data-fac="TF"]');
    expect((await text(page, ".empty span")) === "Na tyhle filtry teď nic nemáme. Zkus uvolnit cenu nebo fakultu.", "katalog: chybí prázdný stav filtrů");
  });

  scenario("detail-a-pridani", async () => {
    const page = await open();
    await page.goto(url("kniha.html", "?id=biochemie"));
    expect((await text(page, "h1")).toLowerCase() === "biochemie", "detail: nadpis knihy nesedí");
    await shot(page, "kniha");
    await page.click("#add-to-cart");
    expect((await text(page, "#add-to-cart")).toLowerCase().includes("v košíku"), "detail: tlačítko se nepřepnulo na V košíku");
    expect((await text(page, "[data-cart-link] .badge")).startsWith("1"), "detail: odznak košíku neukazuje 1");
    await page.goto(url("kniha.html", "?id=agrochemie"));
    await page.click("#add-to-cart");
    await page.click('#buy-actions a[href="kosik.html"]');
    await page.waitForURL(/kosik\.html/);
    expect((await count(page, "[data-remove]")) === 2, "košík: knihy přidané v detailu se nepřenesly");
  });

  scenario("nakup-varianta-a", async () => {
    const page = await open({ cart: CART, clock: true });
    await page.goto(url("kosik.html", "?varianta=a"));
    expect((await count(page, ".cart-list > li")) === 2, "košík A: nejsou 2 knihy");
    expect((await count(page, ".ab-table")) === 0, "košík A: zobrazila se tabulka varianty B");
    expect((await text(page, ".sum-total-val")).toLowerCase() === "425 kč", "košík A: celkem nesedí");
    await shot(page, "kosik-a", { full: true });
    await page.evaluate(() => {
      document.getElementById("remove-biochemie").closest("li").marked = true;
    });
    await page.click("#remove-agrochemie");
    expect(await page.evaluate(() => document.querySelector(".cart-list > li").marked === true), "košík A: řádek zbylé knihy se po odebrání jiné vykreslil znovu");
    expect((await text(page, ".flow-main [role=status]")) === "Odebráno z košíku: Agrochemie.", "košík A: chybí hláška o odebrání");
    expect((await focusedId(page)) === "remove-biochemie", "košík A: fokus po odebrání není na další knize");
    await page.evaluate(() => {
      document.querySelector(".flow-main > *").marked = true;
    });
    await page.click("#cart-next");
    expect(await page.evaluate(() => document.querySelector(".flow-main > *").marked !== true), "košík A: obsah kroku se po přechodu nevyměnil za nový prvek");
    expect(page.url().includes("krok=pokladna"), "košík A: krok pokladna není v adrese");
    expect((await page.title()) === "Pokladna – Košík – inzertio", "košík A: titulek stránky nesleduje krok nákupu");
    expect((await focusedId(page)) === "page-title", "pokladna: fokus není na nadpisu");
    await shot(page, "pokladna");
    await page.fill("#co-email", "abc");
    await page.press("#co-email", "Tab");
    expect((await count(page, "#co-email-err")) === 1 && (await count(page, ".field-error")) === 1, "pokladna: chyba se neukázala po opuštění pole");
    await page.fill("#co-email", "");
    await page.click("#cart-next");
    expect((await count(page, ".field-error")) === 3, "pokladna: nezobrazily se 3 chyby");
    expect((await focusedId(page)) === "co-email", "pokladna: fokus není na prvním chybném poli");
    expect((await page.getAttribute("#co-email", "aria-invalid")) === "true", "pokladna: e-mail nemá aria-invalid");
    expect((await page.getAttribute("#co-email", "aria-describedby")) === "co-email-err co-email-hint", "pokladna: e-mail nemá aria-describedby na chybu");
    expect((await text(page, "#co-live")).startsWith("Formulář obsahuje chyby:"), "pokladna: chybí souhrn chyb pro čtečky");
    await shot(page, "pokladna-chyby");
    await page.fill("#co-email", "abc");
    expect((await text(page, "#co-email-err")) === "Chyba: Zadej e-mail ve tvaru jmeno@domena.cz.", "pokladna: hláška na špatný tvar e-mailu nesedí");
    await page.fill("#co-email", "tereza@studenti.czu.cz");
    expect((await count(page, "#co-email-err")) === 0, "pokladna: chyba e-mailu po opravě nezmizela");
    await page.fill("#co-phone", "777 123");
    expect((await text(page, "#co-phone-err")) === "Chyba: Telefon musí mít aspoň 9 číslic.", "pokladna: hláška na krátký telefon nesedí");
    await page.fill("#co-phone", "+420 777 123 456");
    await page.check("#co-agree");
    expect((await count(page, ".field-error")) === 0, "pokladna: po vyplnění zůstaly chyby");
    await page.click("#cart-next");
    expect(page.url().includes("krok=platba"), "platba: krok není v adrese");
    expect((await text(page, "#pay-clock")) === "60:00", "platba: časovač nezačíná na 60:00");
    await shot(page, "platba");
    await page.goBack();
    await page.fill("#co-email", "zle");
    await page.goForward();
    expect((await text(page, "h1")).toLowerCase() === "pokladna" && page.url().includes("krok=pokladna"), "platba: tlačítko Vpřed obešlo kontrolu formuláře");
    await page.fill("#co-email", "tereza@studenti.czu.cz");
    await page.click("#cart-next");
    expect((await text(page, "#pay-clock")) === "60:00", "platba: po návratu se časovač nespustil znovu od 60:00");
    await page.clock.runFor(3500 * 1000);
    expect((await text(page, ".pay-warn span")) === "Rezervace vyprší za méně než 2 minuty.", "platba: chybí varování před vypršením");
    await shot(page, "platba-varovani");
    await page.click("#pay-extend");
    expect((await count(page, ".pay-warn")) === 0, "platba: prodloužení neschovalo varování");
    expect((await text(page, "#pay-clock")) === "16:40", "platba: prodloužení nepřidalo 15 minut");
    await page.clock.runFor(1000 * 1000);
    expect((await text(page, ".pay-warn span")) === "Rezervace vypršela, knihy se vrátily do katalogu.", "platba: chybí hláška o vypršení");
    expect(await page.isDisabled("#pay-button"), "platba: tlačítko Zaplatit není po vypršení vypnuté");
    await shot(page, "platba-vyprsela");
    await page.click("#pay-extend");
    expect(!(await page.isDisabled("#pay-button")) && (await text(page, "#pay-clock")) === "60:00", "platba: obnovení objednávky nezapnulo tlačítko nebo nevrátilo 60:00");
    await page.clock.runFor(1000);
    expect((await text(page, "#pay-clock")) === "59:59", "platba: časovač netiká po sekundách");
    await page.click("#pay-button");
    expect((await text(page, "h1")).toLowerCase() === "zaplaceno", "platba: nadpis po zaplacení nesedí");
    expect((await text(page, ".pay-done p")).includes("Platba 165 Kč proběhla. Potvrzení jsme poslali na tereza@studenti.czu.cz."), "platba: potvrzení nesedí");
    expect((await count(page, "[data-cart-link] .badge")) === 0, "platba: košík se po zaplacení nevyprázdnil");
    expect((await count(page, "[data-go-step]")) === 0, "platba: po zaplacení jde krokovat zpět");
    await shot(page, "zaplaceno");
    await page.goBack();
    expect((await text(page, "h1")).toLowerCase() === "zaplaceno", "platba: tlačítko Zpět po zaplacení opustilo potvrzení");
    await page.goto(url("kosik.html", "?varianta=a&krok=pokladna"));
    expect((await text(page, "h1")).toLowerCase() === "košík" && !page.url().includes("krok="), "pokladna: prázdný košík nevrátil na první krok");
  });

  scenario("primy-vstup-na-platbu", async () => {
    const page = await open({ cart: CART });
    await page.goto(url("kosik.html", "?varianta=a&krok=platba"));
    expect((await text(page, "h1")).toLowerCase() === "pokladna" && page.url().includes("krok=pokladna"), "platba: přímý vstup bez pokladny nevrátil na pokladnu");
  });

  scenario("pokladna-navrat-z-podminek", async () => {
    if (engine !== "chromium") return skipped.push(`[${engine}] pokladna-navrat-z-podminek: obnovu formuláře po návratu dělá jen Chromium`);
    const page = await open({ cart: CART });
    await page.goto(url("kosik.html", "?varianta=a&krok=pokladna"));
    await page.fill("#co-email", "tereza@studenti.czu.cz");
    await page.fill("#co-phone", "+420 777 123 456");
    await page.check("#co-agree");
    await page.click('#co-agree-label a[href="obchodni-podminky.html"]');
    await page.waitForURL(/obchodni-podminky\.html/);
    await page.goBack();
    await page.waitForURL(/krok=pokladna/);
    expect((await page.inputValue("#co-email")) === "tereza@studenti.czu.cz", "pokladna: po návratu z podmínek zmizel vyplněný e-mail");
    await page.click("#cart-next");
    expect((await count(page, ".field-error")) === 0 && page.url().includes("krok=platba"), "pokladna: po návratu z podmínek formulář hlásí chyby u vyplněných polí");
  });

  scenario("pokladna-enter", async () => {
    const page = await open({ cart: CART });
    await page.goto(url("kosik.html", "?varianta=a&krok=pokladna"));
    await page.fill("#co-email", "tereza@studenti.czu.cz");
    await page.press("#co-email", "Enter");
    expect(page.url().includes("krok=pokladna") && (await count(page, ".field-error")) === 2, "pokladna: Enter s neúplným formulářem neukázal chyby");
    await page.fill("#co-phone", "+420 777 123 456");
    await page.check("#co-agree");
    await page.press("#co-phone", "Enter");
    expect(page.url().includes("krok=platba"), "pokladna: Enter v poli formulář neodeslal");
  });

  scenario("vlozeny-kod", async () => {
    const payload = `"><img src=x onerror="window.pwned=true"><script>window.pwned=true</script>`;
    const enc = encodeURIComponent(payload);
    const page = await open({ cart: CART });
    const clean = async (where) => {
      await page.waitForTimeout(100);
      const hit = await page.evaluate(() => window.pwned === true || document.querySelectorAll("[onerror], img[src='x'], #obsah script").length > 0);
      expect(!hit, `vložený kód: ${where} vykreslil cizí značky`);
    };
    for (const [file, query] of [
      ["katalog.html", `?q=${enc}&fakulta=${enc}`],
      ["kniha.html", `?id=${enc}`],
      ["kosik.html", `?varianta=${enc}&krok=${enc}`],
      ["ucet.html", `?tab=${enc}`],
    ]) {
      await page.goto(url(file, query));
      await clean(`${file} s parametry v adrese`);
    }
    await page.goto(url("katalog.html"));
    await page.fill("#cat-q", payload);
    await clean("hledání v katalogu");
    await page.goto(url("prodat.html"));
    await page.fill("#sell-q", payload);
    await clean("hledání v prodeji");
    await page.click("#sell-new");
    for (const field of ["title", "author", "isbn", "code", "note"]) await page.fill(`[data-field="${field}"]`, payload);
    await page.fill("#sell-price", "100");
    await clean("formulář prodeje");
    await page.click("#sell-publish");
    expect((await text(page, "h1")).toLowerCase() === "hotovo", "vložený kód: prodej s neobvyklým textem nedošel na konec");
    await clean("potvrzení prodeje");
    await page.goto(url("kosik.html", "?varianta=b&krok=pokladna"));
    await page.fill("#co-email", `"><img/src=x/onerror=window.pwned=true>@a.cz`);
    await page.fill("#co-phone", `${payload}123456789`);
    await page.check("#co-agree");
    await page.click("#cart-next");
    await page.click("#pay-button");
    expect((await text(page, "h1")).toLowerCase() === "zaplaceno", "vložený kód: nákup s neobvyklým e-mailem nedošel na konec");
    await clean("potvrzení platby");
  });

  scenario("kosik-tri-knihy", async () => {
    const page = await open({ cart: ["biochemie", "agrochemie", "chemie-i"] });
    await page.goto(url("kosik.html", "?varianta=a"));
    const ids = await page.locator("[data-remove]").evaluateAll((els) => els.map((el) => el.dataset.remove));
    await page.waitForTimeout(500);
    await page.evaluate(() => {
      window.animated = 0;
      document.addEventListener("animationstart", (e) => {
        if (e.target.closest(".cart-list")) window.animated += 1;
      });
    });
    await page.click(`#remove-${ids[0]}`);
    expect((await focusedId(page)) === `remove-${ids[1]}`, "košík: po odebrání první knihy není fokus na další");
    await page.waitForTimeout(100);
    expect((await page.evaluate(() => window.animated)) === 0, "košík: zbylé řádky se po odebrání první knihy znovu animují");
    await page.click(`#remove-${ids[2]}`);
    expect((await focusedId(page)) === `remove-${ids[1]}`, "košík: po odebrání poslední knihy není fokus na předchozí");
    await page.click(`#remove-${ids[1]}`);
    expect((await focusedId(page)) === "cart-list-title" && (await count(page, ".empty-title")) === 1, "košík: po odebrání všech knih chybí prázdný stav s fokusem na nadpisu");
  });

  scenario("kosik-b-platba", async () => {
    const page = await open({ cart: CART });
    await page.goto(url("kosik.html", "?varianta=b&krok=pokladna"));
    expect((await page.getAttribute('[data-mode="guest"]', "aria-pressed")) === "true" && (await page.getAttribute('[data-mode="login"]', "aria-pressed")) === "false", "košík B: způsob nákupu nemá aria-pressed true/false");
    await page.click('[data-mode="login"]');
    expect((await page.getAttribute('[data-mode="login"]', "aria-pressed")) === "true", "košík B: přepnutí způsobu nákupu nefunguje");
    await page.fill("#co-email", "tereza@studenti.czu.cz");
    await page.fill("#co-phone", "+420 777 123 456");
    await page.check("#co-agree");
    await page.click("#cart-next");
    expect(page.url().includes("varianta=b") && page.url().includes("krok=platba"), "košík B: adresa po přechodu na platbu ztratila variantu nebo krok");
    expect((await text(page, ".ab-stepper [aria-current=step]")).toLowerCase().includes("platba"), "košík B: ukazatel postupu neoznačuje platbu");
    await page.click("#pay-button");
    expect((await text(page, "h1")).toLowerCase() === "zaplaceno", "košík B: platba nedošla na potvrzení");
    expect((await text(page, ".ab-stepper [aria-current=step]")).toLowerCase().includes("platba") && (await count(page, "[data-go-step]")) === 0, "košík B: ukazatel postupu po zaplacení nesedí");
  });

  scenario("kosik-jiny-panel", async () => {
    const page = await open({ cart: CART });
    await page.goto(url("kosik.html", "?varianta=a&krok=pokladna"));
    await page.evaluate(() => {
      localStorage.setItem("inzertio-cart", "[]");
      window.dispatchEvent(new StorageEvent("storage", { key: "inzertio-cart" }));
    });
    expect((await text(page, "h1")).toLowerCase() === "košík" && !page.url().includes("krok=") && (await count(page, ".empty-title")) === 1, "košík: vyprázdnění z jiného panelu nevrátilo na prázdný košík");
    expect((await count(page, "[data-cart-link] .badge")) === 0, "košík: odznak po vyprázdnění z jiného panelu zůstal");
  });

  scenario("cookies-lista", async () => {
    const page = await open({ consent: null });
    await page.goto(url("cookies.html"));
    await page.press("body", "Escape");
    await page.waitForSelector(".cookie-banner", { state: "detached" });
    expect((await page.evaluate(() => localStorage.getItem("inzertio-consent"))) === "rejected", "cookies: Escape neuložil odmítnutí");
    await page.click("[data-consent-reset]");
    expect((await count(page, ".cookie-banner:not([data-leaving])")) === 1, "cookies: Změnit nastavení lištu neukázalo");
    expect(await page.evaluate(() => document.activeElement.dataset.consent === "rejected"), "cookies: fokus po otevření lišty není na prvním tlačítku");
    await page.click('[data-consent="accepted"]');
    await page.click("[data-consent-reset]");
    expect((await count(page, ".cookie-banner:not([data-leaving])")) === 1, "cookies: lišta se neukázala při změně hned po volbě");
    await page.click('.cookie-banner:not([data-leaving]) [data-consent="accepted"]');
    expect((await page.evaluate(() => localStorage.getItem("inzertio-consent"))) === "accepted", "cookies: Přijmout vše se neuložilo");
  });

  scenario("morph", async () => {
    const page = await open();
    await page.goto(url("index.html"));
    const result = await page.evaluate(() => {
      const { html, morph } = window.App;
      const root = document.createElement("div");
      document.body.append(root);
      const list = (ids, text = "") => html`<p>${text}</p><ul>${ids.map((id) => html`<li data-key="k-${id}">${id}</li>`)}</ul><input id="pole" value="${text}">`;
      const problems = [];
      morph(root, list(["a", "b", "c"], "<b>první</b>"));
      const [a, , c] = root.querySelectorAll("li");
      const input = root.querySelector("input");
      const paragraph = root.querySelector("p");
      input.value = "rozepsáno";
      morph(root, list(["c", "a"], "druhý"));
      const items = [...root.querySelectorAll("li")];
      if (paragraph.textContent !== "druhý" || root.querySelector("p") !== paragraph) problems.push("text se nepřepsal na místě");
      if (root.querySelector("b")) problems.push("hodnota se vložila jako HTML");
      if (items.length !== 2 || items[0] !== c || items[1] !== a) problems.push("prvky s klíčem se nepřesunuly beze změny identity");
      if (root.querySelector("input") !== input || input.value !== "rozepsáno") problems.push("rozepsané pole se přepsalo");
      morph(root, html`<section data-key="jiny"></section>`);
      if (root.children.length !== 1 || root.firstElementChild.nodeName !== "SECTION") problems.push("staré prvky se neodstranily");
      const rows = (ids) => html`<h2>Nadpis</h2><ul>${ids.map((id) => html`<li data-key="r-${id}" class="${id === "b" && "vybraný"}">${id}</li>`)}</ul><p>${0} z ${[1, [2, 3]]}</p>`;
      morph(root, rows(["a", "b", "c"]));
      const [, second, third] = root.querySelectorAll("li");
      const observer = new MutationObserver(() => {});
      observer.observe(root, { childList: true, subtree: true });
      morph(root, rows(["b", "c"]));
      morph(root, rows(["b", "x", "c"]));
      morph(root, rows(["b", "c"]));
      const moved = observer.takeRecords().reduce((n, r) => n + r.addedNodes.length, 0) - 1;
      observer.disconnect();
      const left = [...root.querySelectorAll("li")];
      if (left.length !== 2 || left[0] !== second || left[1] !== third) problems.push("odebrání prvního prvku změnilo identitu zbylých");
      if (root.querySelector("p").textContent !== "0 z 123") problems.push("nula nebo vnořené pole se nevypsaly");
      if (second.className !== "vybraný" || third.className !== "") problems.push("false v atributu se nevypsalo jako prázdná hodnota");
      const attrs = String(window.App.attrs({ a: 0, b: false, c: "", d: true, e: '"x"' }));
      if (attrs !== ' a="0" d e="&quot;x&quot;"') problems.push(`attrs vrátilo ${attrs}`);
      morph(root, html`<textarea>první</textarea><input type="checkbox" id="volba">`);
      root.querySelector("textarea").value = "rozepsaná poznámka";
      root.querySelector("input").checked = true;
      morph(root, html`<textarea>druhý</textarea><input type="checkbox" id="volba" class="x">`);
      if (root.querySelector("textarea").value !== "rozepsaná poznámka" || !root.querySelector("input").checked) problems.push("textarea nebo zaškrtnutí se přepsalo");
      let refused = false;
      try {
        morph(root, "<b>řetězec</b>");
      } catch {
        refused = true;
      }
      if (!refused) problems.push("morph přijal obyčejný řetězec");
      if (moved !== 0) problems.push(`odebrání prvního nebo prostředního prvku přesunulo ${moved} uzlů`);
      root.remove();
      return problems;
    });
    expect(result.length === 0, `morph: ${result.join(", ")}`);
  });

  scenario("kosik-varianta-b", async () => {
    const page = await open({ cart: CART });
    await page.goto(url("kosik.html", "?varianta=b"));
    expect((await count(page, ".ab-table tbody tr")) === 2, "košík B: tabulka nemá 2 knihy");
    expect((await count(page, ".ab-stepper")) === 1 && (await count(page, ".steps-nav")) === 0, "košík B: chybí postupový pruh nebo zůstaly štítky varianty A");
    expect((await text(page, ".ab-sum-total-val")).toLowerCase() === "425 kč", "košík B: celkem nesedí");
    await shot(page, "kosik-b", { full: true });
    await page.click("#remove-agrochemie");
    expect((await count(page, ".ab-table tbody tr")) === 1, "košík B: odebrání nefunguje");
    await page.click("#cart-next");
    expect((await text(page, "h1")).toLowerCase() === "kontakt", "košík B: druhý krok se nejmenuje Kontakt");
    expect((await page.title()) === "Kontakt – Košík – inzertio", "košík B: titulek kroku koliduje se stránkou Kontakt");
    expect((await count(page, ".ab-stepper")) === 1, "košík B: postupový pruh zmizel ve druhém kroku");
    await shot(page, "kosik-b-kontakt");
    await page.click('.ab-stepper [data-go-step="0"]');
    expect((await text(page, "h1")).toLowerCase() === "košík", "košík B: návrat přes postupový pruh nefunguje");
    await page.goto(url("kosik.html"));
    expect((await page.evaluate(() => document.documentElement.dataset.abKosik)) === "b", "A/B: vynucená varianta B se neuložila");
  });

  scenario("ab-prideleni", async () => {
    const page = await open();
    const seen = new Set();
    await page.goto(url("kosik.html"));
    const first = await page.evaluate(() => document.documentElement.dataset.abKosik);
    expect(first === "a" || first === "b", "A/B: varianta se nepřidělila");
    await page.reload();
    expect((await page.evaluate(() => document.documentElement.dataset.abKosik)) === first, "A/B: varianta se po obnovení změnila");
    for (let i = 0; i < 40 && seen.size < 2; i++) {
      await page.evaluate(() => localStorage.removeItem("inzertio-ab-kosik"));
      await page.reload();
      seen.add(await page.evaluate(() => document.documentElement.dataset.abKosik));
    }
    expect(seen.size === 2, "A/B: náhodné přidělení nevrací obě varianty");
    await page.evaluate(() => localStorage.setItem("inzertio-ab-kosik", "c"));
    await page.goto(url("kosik.html", "?varianta=x"));
    expect(["a", "b"].includes(await page.evaluate(() => document.documentElement.dataset.abKosik)), "A/B: neplatná hodnota nevedla k novému přidělení");
    expect(["a", "b"].includes(await page.evaluate(() => localStorage.getItem("inzertio-ab-kosik"))), "A/B: neplatná uložená hodnota se nepřepsala");
    expect((await text(page, ".empty-title")).toLowerCase() === "košík je prázdný", "košík: chybí prázdný stav");
    expect(await page.isDisabled("#cart-next"), "košík: tlačítko pokračování není u prázdného košíku vypnuté");
    await page.goto(url("kosik.html", "?varianta=a"));
    await shot(page, "kosik-prazdny");
  });

  scenario("kosik-poskozene-uloziste", async () => {
    const page = await open({ rawCart: "{poškozeno", allow: /Košík se nepodařilo načíst/ });
    await page.goto(url("kosik.html", "?varianta=a"));
    expect((await text(page, ".flow-main [role=alert]")) === "Chyba: Uložený košík se nepodařilo načíst. Přidej knihy znovu.", "košík: chybí hláška o poškozeném úložišti");
    await shot(page, "kosik-chyba-uloziste");
  });

  scenario("kosik-neznama-kniha", async () => {
    const page = await open({ cart: ["neznama-kniha", "biochemie"] });
    await page.goto(url("kosik.html", "?varianta=a"));
    expect((await count(page, ".cart-list > li")) === 1, "košík: neznámá kniha se neodebrala");
    expect((await text(page, "[data-cart-link] .badge")).startsWith("1"), "košík: odznak počítá neznámou knihu");
    expect((await page.evaluate(() => localStorage.getItem("inzertio-cart"))) === '["biochemie"]', "košík: neznámá kniha zůstala v úložišti");
  });

  scenario("kosik-b-tablet", async () => {
    for (const width of [768, 1024]) {
      const page = await open({ cart: CART, viewport: { width, height: 900 } });
      await page.goto(url("kosik.html", "?varianta=b"));
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `košík B ${width} px: stránka přetéká do šířky`);
    }
  });

  scenario("kosik-mobil", async () => {
    for (const variant of ["a", "b"]) {
      const page = await open({ cart: CART, viewport: MOBILE });
      await page.goto(url("kosik.html", `?varianta=${variant}`));
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `košík ${variant.toUpperCase()} mobil: stránka přetéká do šířky`);
      await shot(page, `kosik-${variant}-mobil`);
    }
  });

  scenario("prodej", async () => {
    const page = await open();
    await page.goto(url("prodat.html"));
    expect((await count(page, "[data-pick]")) === 4, "prodej: nejsou 4 často prodávané knihy");
    await shot(page, "prodat-1");
    await page.fill("#sell-q", "xxxxnesmysl");
    expect((await text(page, ".sell-none")) === "Knihu „xxxxnesmysl“ jsme nenašli. Přidej ji jako novou.", "prodej: chybí hláška nenalezené knihy");
    await shot(page, "prodat-nenalezeno");
    await page.fill("#sell-q", "agrochemie");
    await page.locator("[data-pick]").first().click();
    expect((await text(page, "h1")).toLowerCase() === "údaje a cena", "prodej: druhý krok se nejmenuje Údaje a cena");
    expect((await page.title()) === "Údaje a cena – Prodat knihu – inzertio", "prodej: titulek stránky nesleduje krok");
    await shot(page, "prodat-2");
    await page.click(".steps-wrap .step-chip-back");
    await page.fill("#sell-q", "");
    await page.click("#sell-new");
    expect((await text(page, "h1")).toLowerCase() === "nová kniha", "prodej: krok nové knihy se nejmenuje Nová kniha");
    await page.click("#sell-publish");
    expect((await count(page, ".field-error")) === 3, "prodej: nezobrazily se 3 chyby");
    expect((await focusedId(page)) === "sell-title", "prodej: fokus není na prvním chybném poli");
    expect((await page.getAttribute("#sell-price", "aria-invalid")) === "true", "prodej: cena nemá aria-invalid");
    await shot(page, "prodat-chyby");
    await page.fill("#sell-title", "Statistika pro ekonomy");
    await page.fill("#sell-code", "ese14e");
    await page.fill("#sell-price", "250 Kč");
    expect((await page.inputValue("#sell-price")) === "250", "prodej: pole ceny propustilo jiné znaky než číslice");
    expect((await text(page, "[data-payout]")).toLowerCase() === "237 kč", "prodej: výplata po provizi nesedí");
    expect((await count(page, ".field-error")) === 0, "prodej: po vyplnění zůstaly chyby");
    await page.click("#sell-publish");
    expect((await text(page, "h1")).toLowerCase() === "hotovo", "prodej: třetí krok se nejmenuje Hotovo");
    expect((await text(page, ".sell-text")).startsWith("Statistika pro ekonomy za 250 Kč je v katalogu."), "prodej: potvrzení nesedí");
    await shot(page, "prodat-3");
  });

  scenario("fokus-ramecky", async () => {
    const ring = async (page, selector) => {
      await page.focus(selector);
      return page.locator(selector).first().evaluate((el) => {
        const style = getComputedStyle(el);
        return { color: style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0 ? style.outlineColor : "rgb(255, 255, 255)", offset: style.outlineOffset };
      });
    };
    const WHITE = "rgb(255, 255, 255)";
    let page = await open();
    await page.goto(url("katalog.html"));
    expect((await ring(page, '.fac-btn[aria-pressed="true"]')).color !== WHITE, "fokus: vybraná fakulta má bílý rámeček na bílém tlačítku");
    expect((await ring(page, ".range")).offset === "4px", "fokus: posuvník ceny má rámeček uvnitř bílé dráhy");
    page = await open();
    await page.goto(url("index.html"));
    expect((await ring(page, ".hero .search-btn")).color !== WHITE, "fokus: tlačítko Hledat na úvodu má bílý rámeček na bílém poli");
    page = await open();
    await page.goto(url("ucet.html"));
    expect((await ring(page, '.tab[aria-current="page"]')).color !== WHITE, "fokus: aktivní záložka účtu má bílý rámeček na bílé záložce");
  });

  scenario("ucet", async () => {
    const page = await open();
    await page.goto(url("ucet.html"));
    await shot(page, "ucet");
    await page.click('[data-act="insert"]');
    expect((await text(page, ".card-head-title")).toLowerCase() === "čeká na vyzvednutí", "účet: Vloženo nepřepnulo stav prodeje");
    await page.click('[data-tab="nakupy"]');
    expect(page.url().endsWith("?tab=nakupy"), "účet: záložka není v adrese");
    await page.click('[data-act="pickup"]');
    expect((await text(page, "#purchase-title")).toLowerCase() === "vyzvednuto, děkujeme", "účet: Vyzvednuto nepřepnulo stav nákupu");
    await page.click('[data-tab="knihy"]');
    expect((await page.title()) === "Moje knihy – Můj účet – inzertio", "účet: titulek stránky nesleduje záložku");
    await page.locator('[data-act="delete"]').first().click();
    expect((await count(page, ".undo-bar")) === 1 && (await focusedId(page)) === "undo-delete", "účet: chybí lišta Vrátit zpět s fokusem");
    await shot(page, "ucet-smazano");
    await page.locator('[data-act="delete"]').first().click();
    expect((await count(page, ".acc-stack > li")) === 1, "účet: druhé smazání nefunguje");
    await page.click("#undo-delete");
    expect((await count(page, ".acc-stack > li")) === 2 && (await focusedId(page)) === "undo-delete", "účet: Vrátit zpět po dvou smazáních nevrátilo jen poslední inzerát");
    await page.click("#undo-delete");
    expect((await count(page, ".acc-stack > li")) === 3 && (await focusedId(page)) === "books-title" && (await count(page, ".undo-bar")) === 0, "účet: druhé Vrátit zpět neobnovilo první inzerát");
    await page.click('[data-tab="nastaveni"]');
    await page.click("#settings-save");
    expect((await text(page, "#settings-status")) === "Nastavení je uložené.", "účet: uložení nastavení nedalo potvrzení");
    await page.goBack();
    expect((await text(page, ".acc-title")).toLowerCase() === "moje knihy", "účet: tlačítko zpět nevrátilo záložku");
  });

  scenario("nenalezeno-a-staticke-stranky", async () => {
    const page = await open();
    await page.goto(url("kniha.html", "?id=neexistuje"));
    expect((await text(page, "h1")).toLowerCase() === "stránka nenalezena", "404: neznámá kniha neukázala stránku nenalezeno");
    await shot(page, "404");
    await page.goto(url("404.html"));
    expect((await text(page, "h1")).toLowerCase() === "stránka nenalezena", "404: statická stránka nemá nadpis");
    for (const file of ["kontakt.html", "obchodni-podminky.html", "cookies.html", "pristupnost.html"]) {
      await page.goto(url(file));
      expect((await count(page, "h1")) === 1, `${file}: chybí nadpis`);
    }
  });

  scenario("chyba-dat", async () => {
    const page = await open({ allow: /Chyba stránky|Data katalogu/ });
    await page.addInitScript(() => Object.defineProperty(window, "CATALOG", { get: () => undefined, set: () => {} }));
    await page.goto(url("katalog.html"));
    expect((await text(page, "h1")).toLowerCase() === "něco se pokazilo", "chyba: výpadek dat neukázal chybovou stránku");
    expect((await count(page, "#error-retry")) === 1, "chyba: chybí tlačítko Zkusit znovu");
    await shot(page, "chyba");
  });

  scenario("bez-javascriptu", async () => {
    const page = await open({ js: false });
    await page.goto(url("katalog.html"));
    expect((await text(page, ".no-js")).startsWith("Tahle stránka potřebuje zapnutý JavaScript."), "bez JS: chybí upozornění");
    await shot(page, "bez-js");
  });

  scenario("mobil-uvod-a-katalog", async () => {
    for (const [file, name] of [
      ["index.html", "uvod-mobil"],
      ["katalog.html", "katalog-mobil"],
    ]) {
      const page = await open({ viewport: MOBILE });
      await page.goto(url(file));
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${file} mobil: stránka přetéká do šířky`);
      await shot(page, name);
    }
  });

  const selected = scenarios.filter(({ name }) => !only || name.includes(only));
  if (selected.length === 0) fail(`filtr „${only}“ nevybral žádný scénář`);
  for (const { name, fn } of selected) {
    try {
      await fn();
    } catch (e) {
      fail(`${name}: scénář spadl: ${e.message.split("\n").slice(0, 3).join(" | ")}`);
    } finally {
      await Promise.all(contexts.splice(0).map((context) => context.close()));
    }
  }
  return { problems, shots, skipped };
}

export function checkLinks() {
  const problems = [];
  const files = fs.readdirSync(WEB).filter((f) => f.endsWith(".html"));
  for (const file of files) {
    const html = fs.readFileSync(path.join(WEB, file), "utf8");
    for (const [, attr, value] of html.matchAll(/\s(href|src)="([^"]+)"/g)) {
      if (/^(https?:|mailto:|tel:|#)/.test(value)) continue;
      const [target, hash] = value.split("#");
      const targetFile = target.split("?")[0];
      const full = path.join(WEB, targetFile);
      if (!fs.existsSync(full)) problems.push(`${file}: ${attr} míří na neexistující ${value}`);
      else if (hash && targetFile.endsWith(".html") && !fs.readFileSync(full, "utf8").includes(`id="${hash}"`)) problems.push(`${file}: kotva #${hash} v ${targetFile} neexistuje`);
    }
    for (const forbidden of ["supabase", "_next", "vercel.app", "localhost"]) {
      if (new RegExp(`(href|src|action)="[^"]*${forbidden}`).test(html)) problems.push(`${file}: odkaz obsahuje ${forbidden}`);
    }
  }
  const data = fs.readFileSync(path.join(WEB, "js", "data.js"), "utf8");
  for (const [, cover] of data.matchAll(/"cover": "([^"]+)"/g)) {
    if (!fs.existsSync(path.join(WEB, cover))) problems.push(`data.js: chybí obálka ${cover}`);
  }
  return problems;
}
