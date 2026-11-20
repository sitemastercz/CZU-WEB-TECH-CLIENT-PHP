(function () {
  "use strict";

  const A = window.App;
  const { html } = A;
  const ALL = "VŠE";
  const NO_PRICE_LIMIT = 400;
  const PAGE_SIZE = 24;
  const SORTS = [
    { key: "new", label: "Nejnovější" },
    { key: "cheap", label: "Nejlevnější" },
    { key: "exp", label: "Nejdražší" },
  ];

  const filterBooks = (books, { q, fac, max, sort }) => {
    const needle = q.trim().toLowerCase();
    const hits = books.filter(
      (b) =>
        (fac === ALL || b.facCode === fac) &&
        (max >= NO_PRICE_LIMIT || b.price <= max) &&
        (!needle || `${b.title} ${b.authors} ${b.code} ${b.courseName}`.toLowerCase().includes(needle)),
    );
    if (sort === "cheap") return [...hits].sort((a, b) => a.price - b.price);
    if (sort === "exp") return [...hits].sort((a, b) => b.price - a.price);
    return hits;
  };

  const catalogUrl = (q, fac) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (fac !== ALL) sp.set("fakulta", fac);
    const s = sp.toString();
    return s ? `katalog.html?${s}` : "katalog.html";
  };

  A.boot((main) => {
    const { books, faculties } = A.catalog;
    const params = new URLSearchParams(location.search);
    const rawFac = (params.get("fakulta") || "").toLowerCase();
    const startFac = faculties.find((f) => f.code.toLowerCase() === rawFac);
    const state = { q: params.get("q") || "", fac: startFac ? startFac.code : ALL, max: NO_PRICE_LIMIT, sort: "new", size: PAGE_SIZE, settled: false };
    const facs = [{ code: ALL, abbr: ALL, name: "Všechny fakulty" }, ...faculties];
    const countIn = (code) => (code === ALL ? books.length : books.filter((b) => b.facCode === code).length);
    const faculty = () => faculties.find((f) => f.code === state.fac);

    const head = () => {
      const f = faculty();
      if (!f) return A.pageHead({ crumbs: [{ label: "Úvod", href: "index.html" }, { label: "Katalog" }], title: "Skripta a učebnice ČZU" });
      return A.pageHead({
        crumbs: [{ label: "Úvod", href: "index.html" }, { label: "Katalog", href: "katalog.html" }, { label: f.abbr }],
        title: `Skripta ${f.abbr} ČZU`,
        aside: html`<p class="fac-name">${f.name}</p>`,
      });
    };

    const shelf = (results) => {
      const visible = results.slice(0, state.size);
      const q = state.q.trim();
      if (results.length === 0) {
        return A.emptyShelf({
          text: q ? `Pro „${q}“ nic nemáme. Zkus jiný název nebo kód předmětu.` : "Na tyhle filtry teď nic nemáme. Zkus uvolnit cenu nebo fakultu.",
          action: html`<button type="button" class="btn btn-dark" data-reset>Zrušit filtry</button>`,
        });
      }
      return html`${A.bookGrid(visible)}${
        visible.length < results.length &&
        html`<div class="cat-more"><span class="meta-text">Zobrazeno ${visible.length} z ${results.length}</span><button type="button" class="btn btn-outline" data-more>Zobrazit další</button></div>`
      }`;
    };

    const view = () => {
      const results = filterBooks(books, state);
      const hasFilter = state.fac !== ALL || state.max < NO_PRICE_LIMIT || state.q.trim() !== "";
      const priceText = state.max >= NO_PRICE_LIMIT ? "bez limitu" : `${state.max} Kč`;
      return html`${head()}
        <section class="cat">
          <aside class="filters" aria-label="Filtr">
            <div class="filters-top"><span class="meta-text">Filtr</span>${hasFilter && html`<button type="button" class="link-btn link-btn-light" data-reset>zrušit</button>`}</div>
            <fieldset class="filters-group">
              <legend class="h-display filters-title">Fakulta</legend>
              ${facs.map(
                (f) =>
                  html`<button type="button" class="fac-btn" data-fac="${f.code}" aria-pressed="${String(state.fac === f.code)}"${A.attrs({ disabled: countIn(f.code) === 0 && state.fac !== f.code })}><span class="fac-btn-text"><span class="fac-btn-code">${f.abbr}</span><span class="fac-btn-name">${f.name}</span></span><span class="meta-text">${countIn(f.code)}</span></button>`,
              )}
            </fieldset>
            <div class="filters-price">
              <label for="cat-max" class="filters-price-head"><span class="h-display filters-title">Cena do</span><span class="filters-price-val" id="cat-max-val">${priceText}</span></label>
              <input id="cat-max" type="range" autocomplete="off" min="50" max="${NO_PRICE_LIMIT}" step="10" value="${NO_PRICE_LIMIT}" aria-valuetext="${priceText}" class="range">
              <div class="filters-range-ends"><span>50 Kč</span><span>bez limitu</span></div>
            </div>
          </aside>
          <div class="cat-bar">
            <form class="cat-search" role="search" id="cat-form">
              <label for="cat-q" class="sr-only">Název, autor nebo kód předmětu</label>
              <div class="search search-light search-sm">
                <span class="search-field"><span class="search-ring" aria-hidden="true"></span><input id="cat-q" type="search" autocomplete="off" value="${params.get("q") || ""}" placeholder="Název, autor, předmět" class="search-input"></span>
                <button type="submit" class="btn btn-dark search-btn">Hledat</button>
              </div>
            </form>
            <span class="sr-only" aria-live="polite" id="cat-count">${A.countBooks(results.length)}</span>
            <div class="sorts" role="group" aria-label="Řazení">
              ${SORTS.map((o) => html`<button type="button" class="sort-btn" data-sort="${o.key}" aria-pressed="${String(state.sort === o.key)}">${o.label}</button>`)}
            </div>
          </div>
          <div class="cat-main" id="cat-main"${A.attrs({ "data-settled": state.settled })}>${shelf(results)}</div>
        </section>`;
    };

    const render = () => {
      const f = faculty();
      A.setTitle(f ? `Skripta a učebnice ${f.abbr} ČZU – bazar` : "Použitá skripta a učebnice ČZU – katalog");
      A.morph(main, view());
    };

    const change = (next) => {
      Object.assign(state, { size: PAGE_SIZE, settled: true }, next);
      render();
    };

    const setFac = (fac) => {
      change({ fac });
      A.replaceUrl(catalogUrl(state.q.trim(), state.fac));
    };

    A.clicks(main, {
      "[data-fac]": (el) => setFac(el.dataset.fac),
      "[data-sort]": (el) => change({ sort: el.dataset.sort }),
      "[data-more]": () => {
        const shown = state.size;
        change({ size: shown + PAGE_SIZE });
        const firstNew = main.querySelector(`.books-cat > li:nth-child(${shown + 1}) a`);
        if (firstNew) firstNew.focus();
      },
      "[data-reset]": () => {
        document.getElementById("cat-q").value = "";
        document.getElementById("cat-max").value = String(NO_PRICE_LIMIT);
        Object.assign(state, { q: "", max: NO_PRICE_LIMIT });
        setFac(ALL);
        A.focus("cat-q");
      },
    });

    main.addEventListener("input", (e) => {
      if (e.target.id === "cat-q") change({ q: e.target.value });
      if (e.target.id === "cat-max") change({ max: Number(e.target.value) });
    });

    main.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("cat-q");
      input.value = input.value.trim();
      change({ q: input.value });
      A.replaceUrl(catalogUrl(state.q, state.fac));
    });

    render();
  });
})();
