(function () {
  "use strict";

  const A = window.App;
  const { html } = A;
  const STEPS = ["Najdi knihu", "Údaje a cena", "Hotovo"];
  const EMPTY = { title: "", author: "", isbn: "", code: "", fac: "PEF", note: "" };

  const prefillFromQuery = (q) => {
    const t = q.trim();
    return { title: /\d/.test(t) ? "" : t, code: /^[a-z]{3}\d{2}e$/i.test(t) ? t.toUpperCase() : "" };
  };

  const sellErrors = ({ title, code }, price) => {
    const e = {};
    if (!title.trim()) e.title = "Vyplň název knihy.";
    if (!code.trim()) e.code = "Vyplň kód předmětu, např. ESA01E.";
    if (!(Number(price) > 0)) e.price = "Zadej cenu větší než 0 Kč.";
    return e;
  };

  A.boot((main) => {
    const { books, faculties } = A.catalog;
    const state = { step: 0, q: "", pick: null, fields: { ...EMPTY }, price: "", form: A.formState() };

    const facAbbr = () => (faculties.find((f) => f.code === state.fields.fac) || { abbr: state.fields.fac }).abbr;
    const listing = () => ({
      title: state.fields.title || "Název knihy",
      code: (state.fields.code || "KÓD").toUpperCase(),
      fac: facAbbr(),
      cover: state.pick ? state.pick.cover : null,
      price: Number(state.price),
    });

    const hits = () => {
      const needle = state.q.trim().toLowerCase();
      return needle ? books.filter((b) => `${b.title} ${b.authors} ${b.isbn || ""} ${b.code} ${b.fac}`.toLowerCase().includes(needle)) : books.slice(0, 4);
    };

    const find = () => {
      const needle = state.q.trim();
      const list = hits();
      return html`<section class="sell-find" data-key="step-0">
        <div class="sell-top">
          <form class="sell-search" role="search" id="sell-form">
            <label for="sell-q" class="field-label search-label">NÁZEV KNIHY, ISBN NEBO KÓD PŘEDMĚTU</label>
            <div class="search search-light search-big">
              <span class="search-field"><span class="search-ring" aria-hidden="true"></span><input id="sell-q" type="search" autocomplete="off" value="${state.q}" placeholder="Název, ISBN, předmět" class="search-input"></span>
              <button type="submit" class="btn btn-dark search-btn">Hledat</button>
            </div>
          </form>
          <button type="button" class="${list.length === 0 ? "add-new add-new-hit" : "add-new"}" id="sell-new">
            <span class="add-new-text"><span class="h-display add-new-title">KNIHA TU NENÍ? PŘIDEJ NOVOU</span><span>Vyplníš název, autora, ISBN a předmět. Ostatní studenti ji pak najdou taky.</span></span>
            <span class="add-new-plus" aria-hidden="true">+</span>
          </button>
        </div>
        <div>
          <div class="list-head list-head-strong">
            <h2 class="section-title">${needle ? "Nalezené knihy" : "Často prodávané"}</h2>
            <span aria-live="polite">${needle && A.countBooks(list.length)}</span>
          </div>
          <ul>${list.map(
            (b) =>
              html`<li data-key="pick-${b.id}"><button type="button" class="pick list-row" data-pick="${b.id}">${A.cover(b, "thumb")}<span class="list-row-main"><span class="row-title">${b.title}</span>${A.bookMeta(b.authors, b.edition)}</span><span class="pick-codes"><span class="mono pick-code"><span>${b.code}</span><span>${b.fac}</span></span><span class="mono muted-dark">${b.isbn}</span></span><span class="round-arrow" aria-hidden="true">→</span></button></li>`,
          )}</ul>
          ${list.length === 0 && html`<p class="sell-none">Knihu „${needle}“ jsme nenašli. Přidej ji jako novou.</p>`}
        </div>
      </section>`;
    };

    const picked = () =>
      html`<div>
        <div class="list-head list-head-strong"><h2 class="section-title">Kniha z naší databáze</h2><button type="button" class="link-btn" data-go-step="0">Vybrat jinou</button></div>
        ${[
          ["Název", state.fields.title],
          ["Autor", state.fields.author],
          ["ISBN", state.fields.isbn],
          ["Předmět", `${state.fields.code} ${facAbbr()}`],
        ].map(([label, value]) => html`<div class="fact"><span>${label}</span><span class="dots" aria-hidden="true"></span><span class="fact-val">${value}</span></div>`)}
      </div>`;

    const manual = (errors) =>
      html`<div class="form">
        <div class="list-head list-head-strong"><h2 class="section-title">Údaje o knize</h2><button type="button" class="link-btn" data-go-step="0">Zpět na hledání</button></div>
        <div class="field-grid">
          <div class="field">
            <label for="sell-title" class="field-label">NÁZEV</label>
            <input id="sell-title" value="${state.fields.title}" placeholder="Název knihy" class="input" required data-field="title"${A.fieldAttrs("sell-title", errors.title)}>
            ${A.fieldError("sell-title", errors.title)}
          </div>
          <label class="field"><span class="field-label">AUTOR</span><input value="${state.fields.author}" placeholder="Příjmení, jméno" class="input" data-field="author"></label>
          <label class="field"><span class="field-label">ISBN</span><input value="${state.fields.isbn}" placeholder="978-…" class="input input-mono" data-field="isbn"></label>
          <div class="field">
            <label for="sell-code" class="field-label">KÓD PŘEDMĚTU</label>
            <input id="sell-code" value="${state.fields.code}" placeholder="např. ESA01E" class="input input-mono input-upper" required data-field="code"${A.fieldAttrs("sell-code", errors.code)}>
            ${A.fieldError("sell-code", errors.code)}
          </div>
        </div>
        <fieldset class="field">
          <legend class="field-label">FAKULTA</legend>
          <div class="chip-row">${faculties.map((f) => html`<button type="button" class="chip" data-fac="${f.code}" aria-pressed="${String(state.fields.fac === f.code)}">${f.abbr}</button>`)}</div>
        </fieldset>
      </div>`;

    const detail = () => {
      const errors = A.shownErrors(state.form, sellErrors(state.fields, state.price));
      const shown = listing();
      return html`<section class="sell-detail" data-key="step-1">
        <div class="sell-form">
          ${state.pick ? picked() : manual(errors)}
          <div class="field">
            <span class="field-label">FOTKY (PŘIPRAVUJEME)</span>
            <div class="photos">
              <div class="photo stripes" aria-hidden="true"><span class="meta-text photo-label">obálka</span></div>
              <span class="photo-hint">Nahrávání fotek připravujeme. V katalogu zatím ukážeme obálku s názvem knihy.</span>
            </div>
          </div>
          <label class="field"><span class="field-label">POZNÁMKA PRO KUPUJÍCÍ</span><textarea rows="3" placeholder="Vydání, co je součástí…" class="input textarea" data-field="note">${state.fields.note}</textarea></label>
        </div>
        <aside class="sell-aside" aria-labelledby="sell-price-title">
          <div class="preview" id="sell-preview">
            ${A.cover(shown)}
            <div class="preview-text">
              <span class="field-label accent">NÁHLED V KATALOGU</span>
              <span class="book-title">${shown.title}</span>
              ${A.bookMeta(shown.code, shown.fac)}
              <span class="h-display book-price">${shown.price} Kč</span>
            </div>
          </div>
          <div class="summary summary-static">
            <div class="summary-head"><h2 id="sell-price-title" class="h-display summary-title">Složení ceny</h2><span class="meta-text">na 1 knihu</span></div>
            ${A.payoutRows({ variant: "panel", inputId: "sell-price", price: state.price, totalLabel: "Dostaneš", placeholder: "0", error: errors.price })}
            ${A.fieldError("sell-price", errors.price)}
            ${state.pick && html`<div class="sum-tip">Tahle kniha se u nás obvykle prodává kolem ${state.pick.price} Kč.</div>`}
            <p class="sr-only" aria-live="polite" id="sell-live">${state.form.live}</p>
            ${A.nextButton({ id: "sell-publish", dark: true, label: "Přidat do katalogu" })}
            <span class="sum-note">Až si knihu někdo koupí, přijde ti e-mail. Pak máš 48 hodin na vložení do EVROBOXu.</span>
          </div>
        </aside>
      </section>`;
    };

    const done = () => {
      const shown = listing();
      return html`<section class="sell-done" data-key="step-2">
        <div class="sell-main">
          <h2 class="h-display h2 sell-done-title">KNIHA JE<br><span class="outline-text">V KATALOGU.</span></h2>
          <p class="sell-text">${state.fields.title} za ${shown.price} Kč je v katalogu. Až si ji někdo koupí, pošleme ti e-mail a budeš mít 48 hodin na vložení do EVROBOXu.</p>
          <div class="btn-row">
            <a href="ucet.html?tab=knihy" class="btn btn-accent btn-lg">Moje knihy ${A.ARROW}</a>
            <button type="button" class="btn btn-outline btn-lg" id="sell-again">Přidat další <span aria-hidden="true">+</span></button>
          </div>
          <a href="katalog.html" class="more">Do katalogu ${A.ARROW}</a>
        </div>
        <div class="sell-done-card">${A.cover(shown)}<span class="book-title">${shown.title}</span>${A.bookMeta(shown.code, shown.fac)}<span class="h-display book-price">${shown.price} Kč</span></div>
      </section>`;
    };

    const stepTitles = () => ["Prodat knihu", state.pick ? "Údaje a cena" : "Nová kniha", "Hotovo"];

    const view = () => {
      const titles = stepTitles();
      const back = state.step < 2;
      const prev = state.step === 0 ? { href: "index.html" } : back ? { step: state.step - 1 } : null;
      const head = A.pageHead({ crumbs: A.stepCrumbs(titles, state.step, back), title: titles[state.step], aside: A.steps({ labels: STEPS, current: state.step, back, prev }) });
      return html`${head}${[find, detail, done][state.step]()}`;
    };

    const render = () => {
      A.setTitle(state.step === 0 ? "Prodat knihu" : `${stepTitles()[state.step]} – Prodat knihu`);
      A.morph(main, view());
    };

    const go = (step, changes = {}) => {
      Object.assign(state, changes, { step });
      render();
      A.focus("page-title");
    };

    const startListing = (pick, fields, price) => go(1, { pick, fields, price, form: A.formState() });

    A.clicks(main, {
      "[data-go-step]": (el) => go(Number(el.dataset.goStep)),
      "[data-pick]": (el) => {
        const b = A.findBook(el.dataset.pick);
        startListing(b, { ...state.fields, title: b.title, author: b.authors, isbn: b.isbn || "", code: b.code, fac: b.facCode }, String(b.price));
      },
      "#sell-new": () => startListing(null, { ...EMPTY, note: state.fields.note, ...prefillFromQuery(state.q) }, ""),
      "[data-fac]": (el) => {
        state.fields.fac = el.dataset.fac;
        render();
      },
      "#sell-publish": () => {
        const invalid = A.submitForm(state.form, sellErrors(state.fields, state.price));
        if (!invalid) return go(2);
        render();
        A.focus(`sell-${invalid}`);
      },
      "#sell-again": () => go(0, { q: "", pick: null, fields: { ...EMPTY }, price: "" }),
    });

    main.addEventListener("mousedown", (e) => {
      if (e.target.closest("#sell-publish")) e.preventDefault();
    });

    main.addEventListener("input", (e) => {
      if (e.target.id === "sell-q") state.q = e.target.value;
      else if (e.target.matches("[data-price]")) state.price = A.readPrice(e.target);
      else if (e.target.dataset.field) state.fields[e.target.dataset.field] = e.target.value;
      render();
    });

    main.addEventListener("focusout", (e) => {
      const key = e.target.matches("[data-price]") ? "price" : e.target.dataset.field;
      if (!key || state.step !== 1) return;
      state.form.touched[key] = true;
      render();
    });

    main.addEventListener("submit", (e) => e.preventDefault());

    render();
  });
})();
