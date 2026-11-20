(function () {
  "use strict";

  const A = window.App;
  const STEPS = ["Najdi knihu", "Údaje a cena", "Hotovo"];
  const EMPTY = { title: "", author: "", isbn: "", code: "", fac: "PEF", note: "" };

  const prefillFromQuery = (q) => {
    const t = q.trim();
    return { title: /\d/.test(t) ? "" : t, code: /^[a-z]{3}\d{2}e$/i.test(t) ? t.toUpperCase() : "" };
  };

  const sellErrors = ({ title, code, price }) => {
    const e = {};
    if (!title.trim()) e.title = "Vyplň název knihy.";
    if (!code.trim()) e.code = "Vyplň kód předmětu, např. ESA01E.";
    if (!(Number(price) > 0)) e.price = "Zadej cenu větší než 0 Kč.";
    return e;
  };

  A.boot((main) => {
    const { books, faculties } = A.catalog;
    const state = { step: 0, q: "", pick: null, form: { ...EMPTY }, price: "" };

    const errors = A.fieldErrors({
      fields: [
        { key: "title", input: "sell-title", after: "#sell-title" },
        { key: "code", input: "sell-code", after: "#sell-code" },
        { key: "price", input: "sell-price", after: ".sell-aside .sum-total" },
      ],
      getErrors: () => sellErrors({ title: state.form.title, code: state.form.code, price: state.price }),
      live: "#sell-live",
    });

    const facAbbr = () => {
      const f = faculties.find((x) => x.code === state.form.fac);
      return f ? f.abbr : state.form.fac;
    };
    const shown = () => ({
      title: state.form.title || "Název knihy",
      code: (state.form.code || "KÓD").toUpperCase(),
      fac: facAbbr(),
      cover: state.pick ? state.pick.cover : null,
      price: Number(state.price),
    });

    const hits = () => {
      const needle = state.q.trim().toLowerCase();
      return needle ? books.filter((b) => `${b.title} ${b.authors} ${b.isbn || ""} ${b.code} ${b.fac}`.toLowerCase().includes(needle)) : books.slice(0, 4);
    };

    const results = () => {
      const needle = state.q.trim();
      const list = hits();
      return `
        <div class="list-head list-head-strong">
          <h2 class="section-title">${needle ? "Nalezené knihy" : "Často prodávané"}</h2>
          <span aria-live="polite">${needle ? A.countBooks(list.length) : ""}</span>
        </div>
        <ul>${list
          .map(
            (b) => `<li><button type="button" class="pick list-row" data-pick="${A.esc(b.id)}">
              ${A.cover(b, "thumb")}
              <span class="list-row-main"><span class="row-title">${A.esc(b.title)}</span>${A.bookMeta(b.authors, b.edition)}</span>
              <span class="pick-codes"><span class="mono pick-code"><span>${A.esc(b.code)}</span><span>${A.esc(b.fac)}</span></span><span class="mono muted-dark">${A.esc(b.isbn)}</span></span>
              <span class="round-arrow" aria-hidden="true">→</span>
            </button></li>`,
          )
          .join("")}</ul>
        ${list.length === 0 ? `<p class="sell-none">Knihu „${A.esc(needle)}“ jsme nenašli. Přidej ji jako novou.</p>` : ""}`;
    };

    const find = () => `
      <section class="sell-find">
        <div class="sell-top">
          <form class="sell-search" role="search" id="sell-form">
            <label for="sell-q" class="field-label search-label">NÁZEV KNIHY, ISBN NEBO KÓD PŘEDMĚTU</label>
            <div class="search search-light search-big">
              <span class="search-field"><span class="search-ring" aria-hidden="true"></span><input id="sell-q" type="search" autocomplete="off" value="${A.esc(state.q)}" placeholder="Název, ISBN, předmět" class="search-input"></span>
              <button type="submit" class="btn btn-dark search-btn">Hledat</button>
            </div>
          </form>
          <button type="button" class="${hits().length === 0 ? "add-new add-new-hit" : "add-new"}" id="sell-new">
            <span class="add-new-text"><span class="h-display add-new-title">KNIHA TU NENÍ? PŘIDEJ NOVOU</span><span>Vyplníš název, autora, ISBN a předmět. Ostatní studenti ji pak najdou taky.</span></span>
            <span class="add-new-plus" aria-hidden="true">+</span>
          </button>
        </div>
        <div id="sell-results">${results()}</div>
      </section>`;

    const picked = () => `
      <div>
        <div class="list-head list-head-strong"><h2 class="section-title">Kniha z naší databáze</h2><button type="button" class="link-btn" data-go-step="0">Vybrat jinou</button></div>
        ${[
          ["Název", state.form.title],
          ["Autor", state.form.author],
          ["ISBN", state.form.isbn],
          ["Předmět", `${state.form.code} ${facAbbr()}`],
        ]
          .map(([label, value]) => `<div class="fact"><span>${label}</span><span class="dots" aria-hidden="true"></span><span class="fact-val">${A.esc(value)}</span></div>`)
          .join("")}
      </div>`;

    const manual = () => `
      <div class="form">
        <div class="list-head list-head-strong"><h2 class="section-title">Údaje o knize</h2><button type="button" class="link-btn" data-go-step="0">Zpět na hledání</button></div>
        <div class="field-grid">
          <div class="field">
            <label for="sell-title" class="field-label">NÁZEV</label>
            <input id="sell-title" value="${A.esc(state.form.title)}" placeholder="Název knihy" class="input" required data-form="title" data-check="title">
          </div>
          <label class="field"><span class="field-label">AUTOR</span><input value="${A.esc(state.form.author)}" placeholder="Příjmení, jméno" class="input" data-form="author"></label>
          <label class="field"><span class="field-label">ISBN</span><input value="${A.esc(state.form.isbn)}" placeholder="978-…" class="input input-mono" data-form="isbn"></label>
          <div class="field">
            <label for="sell-code" class="field-label">KÓD PŘEDMĚTU</label>
            <input id="sell-code" value="${A.esc(state.form.code)}" placeholder="např. ESA01E" class="input input-mono input-upper" required data-form="code" data-check="code">
          </div>
        </div>
        <fieldset class="field">
          <legend class="field-label">FAKULTA</legend>
          <div class="chip-row">${faculties.map((f) => `<button type="button" class="chip" data-fac="${A.esc(f.code)}" aria-pressed="${state.form.fac === f.code}">${A.esc(f.abbr)}</button>`).join("")}</div>
        </fieldset>
      </div>`;

    const preview = () => {
      const s = shown();
      return `${A.cover(s)}
        <div class="preview-text">
          <span class="field-label accent">NÁHLED V KATALOGU</span>
          <span class="book-title">${A.esc(s.title)}</span>
          ${A.bookMeta(s.code, s.fac)}
          <span class="h-display book-price">${s.price} Kč</span>
        </div>`;
    };

    const detail = () => `
      <section class="sell-detail">
        <div class="sell-form">
          ${state.pick ? picked() : manual()}
          <div class="field">
            <span class="field-label">FOTKY (PŘIPRAVUJEME)</span>
            <div class="photos">
              <div class="photo stripes" aria-hidden="true"><span class="meta-text photo-label">obálka</span></div>
              <span class="photo-hint">Nahrávání fotek připravujeme. V katalogu zatím ukážeme obálku s názvem knihy.</span>
            </div>
          </div>
          <label class="field"><span class="field-label">POZNÁMKA PRO KUPUJÍCÍ</span><textarea rows="3" placeholder="Vydání, co je součástí…" class="input textarea" data-form="note">${A.esc(state.form.note)}</textarea></label>
        </div>
        <aside class="sell-aside" aria-labelledby="sell-price-title">
          <div class="preview" id="sell-preview">${preview()}</div>
          <div class="summary summary-static">
            <div class="summary-head"><h2 id="sell-price-title" class="h-display summary-title">Složení ceny</h2><span class="meta-text">na 1 knihu</span></div>
            ${A.payoutRows({ variant: "panel", inputId: "sell-price", price: state.price, totalLabel: "Dostaneš", placeholder: "0" })}
            ${state.pick ? `<div class="sum-tip">Tahle kniha se u nás obvykle prodává kolem ${state.pick.price} Kč.</div>` : ""}
            <p class="sr-only" aria-live="polite" id="sell-live"></p>
            ${A.nextButton({ id: "sell-publish", dark: true, label: "Přidat do katalogu" })}
            <span class="sum-note">Až si knihu někdo koupí, přijde ti e-mail. Pak máš 48 hodin na vložení do EVROBOXu.</span>
          </div>
        </aside>
      </section>`;

    const done = () => {
      const s = shown();
      return `
        <section class="sell-done">
          <div class="sell-main">
            <h2 class="h-display h2 sell-done-title">KNIHA JE<br><span class="outline-text">V KATALOGU.</span></h2>
            <p class="sell-text">${A.esc(state.form.title)} za ${s.price} Kč je v katalogu. Až si ji někdo koupí, pošleme ti e-mail a budeš mít 48 hodin na vložení do EVROBOXu.</p>
            <div class="btn-row">
              <a href="ucet.html?tab=knihy" class="btn btn-accent btn-lg">Moje knihy <span aria-hidden="true">→</span></a>
              <button type="button" class="btn btn-outline btn-lg" id="sell-again">Přidat další <span aria-hidden="true">+</span></button>
            </div>
            <a href="katalog.html" class="more">Do katalogu <span aria-hidden="true">→</span></a>
          </div>
          <div class="sell-done-card">${A.cover(s)}<span class="book-title">${A.esc(s.title)}</span>${A.bookMeta(s.code, s.fac)}<span class="h-display book-price">${s.price} Kč</span></div>
        </section>`;
    };

    const render = (focusTitle) => {
      A.still(focusTitle ? "head" : "");
      const titles = ["Prodat knihu", state.pick ? "Údaje a cena" : "Nová kniha", "Hotovo"];
      const back = state.step < 2;
      const prev = state.step === 0 ? { href: "index.html" } : back ? { step: state.step - 1 } : null;
      main.innerHTML =
        A.pageHead({ crumbs: A.stepCrumbs(titles, state.step, back), title: titles[state.step], aside: A.steps({ labels: STEPS, current: state.step, back, prev }) }) +
        (state.step === 0 ? find() : state.step === 1 ? detail() : done());
      if (state.step === 1) {
        const priceInput = A.bindPayout(main, "sell-price", (value) => {
          state.price = value;
          document.getElementById("sell-preview").innerHTML = preview();
          errors.paint();
        });
        priceInput.addEventListener("blur", () => errors.show("price"));
        errors.paint();
      }
      if (focusTitle) document.getElementById("page-title").focus();
    };

    const paintResults = () => {
      document.getElementById("sell-results").innerHTML = results();
      document.getElementById("sell-new").className = hits().length === 0 ? "add-new add-new-hit" : "add-new";
    };

    const go = (step) => {
      state.step = step;
      render(true);
    };

    main.addEventListener("click", (e) => {
      const stepBtn = e.target.closest("[data-go-step]");
      if (stepBtn) return go(Number(stepBtn.dataset.goStep));
      const pickBtn = e.target.closest("[data-pick]");
      if (pickBtn) {
        const b = A.findBook(pickBtn.dataset.pick);
        state.pick = b;
        state.form = { ...state.form, title: b.title, author: b.authors, isbn: b.isbn || "", code: b.code, fac: b.facCode };
        state.price = String(b.price);
        errors.reset();
        return go(1);
      }
      if (e.target.closest("#sell-new")) {
        state.pick = null;
        state.form = { ...EMPTY, note: state.form.note, ...prefillFromQuery(state.q) };
        state.price = "";
        errors.reset();
        return go(1);
      }
      const facBtn = e.target.closest("[data-fac]");
      if (facBtn) {
        state.form.fac = facBtn.dataset.fac;
        main.querySelectorAll("[data-fac]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.fac === state.form.fac)));
        document.getElementById("sell-preview").innerHTML = preview();
        return;
      }
      if (e.target.closest("#sell-publish")) {
        if (errors.validate()) go(2);
        return;
      }
      if (e.target.closest("#sell-again")) {
        Object.assign(state, { q: "", pick: null, form: { ...EMPTY }, price: "" });
        go(0);
      }
    });

    main.addEventListener("mousedown", (e) => {
      if (e.target.closest("#sell-publish")) e.preventDefault();
    });

    main.addEventListener("input", (e) => {
      if (e.target.id === "sell-q") {
        state.q = e.target.value;
        return paintResults();
      }
      const key = e.target.dataset.form;
      if (!key) return;
      state.form[key] = e.target.value;
      document.getElementById("sell-preview").innerHTML = preview();
      errors.paint();
    });

    main.addEventListener("focusout", (e) => {
      if (e.target.dataset && e.target.dataset.check) errors.show(e.target.dataset.check);
    });

    main.addEventListener("submit", (e) => {
      if (e.target.id === "sell-form") e.preventDefault();
    });

    render(false);
  });
})();
