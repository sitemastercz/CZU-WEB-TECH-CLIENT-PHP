(function () {
  "use strict";

  const A = window.App;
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
    const state = { q: params.get("q") || "", fac: startFac ? startFac.code : ALL, max: NO_PRICE_LIMIT, sort: "new", size: PAGE_SIZE };
    const facs = [{ code: ALL, abbr: ALL, name: "Všechny fakulty" }, ...faculties];
    const countIn = (code) => (code === ALL ? books.length : books.filter((b) => b.facCode === code).length);
    const priceText = () => (state.max >= NO_PRICE_LIMIT ? "bez limitu" : `${state.max} Kč`);

    const head = () => {
      const faculty = faculties.find((f) => f.code === state.fac);
      if (!faculty) {
        A.setTitle("Použitá skripta a učebnice ČZU – katalog");
        return A.pageHead({ crumbs: [{ label: "Úvod", href: "index.html" }, { label: "Katalog" }], title: "Skripta a učebnice ČZU" });
      }
      A.setTitle(`Skripta a učebnice ${faculty.abbr} ČZU – bazar`);
      return A.pageHead({
        crumbs: [{ label: "Úvod", href: "index.html" }, { label: "Katalog", href: "katalog.html" }, { label: faculty.abbr }],
        title: `Skripta ${faculty.abbr} ČZU`,
        aside: `<p class="fac-name">${A.esc(faculty.name)}</p>`,
      });
    };

    main.innerHTML = `${head()}
      <section class="cat">
        <aside class="filters" aria-label="Filtr">
          <div class="filters-top"><span class="meta-text">Filtr</span></div>
          <fieldset class="filters-group">
            <legend class="h-display filters-title">Fakulta</legend>
            ${facs
              .map(
                (f) =>
                  `<button type="button" class="fac-btn" data-fac="${A.esc(f.code)}"><span class="fac-btn-text"><span class="fac-btn-code">${A.esc(f.abbr)}</span><span class="fac-btn-name">${A.esc(f.name)}</span></span><span class="meta-text">${countIn(f.code)}</span></button>`,
              )
              .join("")}
          </fieldset>
          <div class="filters-price">
            <label for="cat-max" class="filters-price-head"><span class="h-display filters-title">Cena do</span><span class="filters-price-val" id="cat-max-val"></span></label>
            <input id="cat-max" type="range" autocomplete="off" min="50" max="${NO_PRICE_LIMIT}" step="10" value="${state.max}" class="range">
            <div class="filters-range-ends"><span>50 Kč</span><span>bez limitu</span></div>
          </div>
        </aside>
        <div class="cat-bar">
          <form class="cat-search" role="search" id="cat-form">
            <label for="cat-q" class="sr-only">Název, autor nebo kód předmětu</label>
            <div class="search search-light search-sm">
              <span class="search-field"><span class="search-ring" aria-hidden="true"></span><input id="cat-q" type="search" autocomplete="off" value="${A.esc(state.q)}" placeholder="Název, autor, předmět" class="search-input"></span>
              <button type="submit" class="btn btn-dark search-btn">Hledat</button>
            </div>
          </form>
          <span class="sr-only" aria-live="polite" id="cat-count"></span>
          <div class="sorts" role="group" aria-label="Řazení">
            ${SORTS.map((o) => `<button type="button" class="sort-btn" data-sort="${o.key}">${o.label}</button>`).join("")}
          </div>
        </div>
        <div class="cat-main" id="cat-main"></div>
      </section>`;

    const input = document.getElementById("cat-q");
    const range = document.getElementById("cat-max");
    const filtersTop = main.querySelector(".filters-top");

    const update = () => {
      const results = filterBooks(books, state);
      const visible = results.slice(0, state.size);
      const hasFilter = state.fac !== ALL || state.max < NO_PRICE_LIMIT || state.q.trim() !== "";
      const resetBtn = filtersTop.querySelector("button");
      if (hasFilter && !resetBtn) filtersTop.insertAdjacentHTML("beforeend", '<button type="button" class="link-btn link-btn-light" data-reset>zrušit</button>');
      if (!hasFilter && resetBtn) resetBtn.remove();
      main.querySelectorAll("[data-fac]").forEach((btn) => {
        const code = btn.dataset.fac;
        btn.setAttribute("aria-pressed", String(state.fac === code));
        btn.disabled = countIn(code) === 0 && state.fac !== code;
      });
      main.querySelectorAll("[data-sort]").forEach((btn) => btn.setAttribute("aria-pressed", String(state.sort === btn.dataset.sort)));
      document.getElementById("cat-max-val").textContent = priceText();
      range.setAttribute("aria-valuetext", priceText());
      document.getElementById("cat-count").textContent = A.countBooks(results.length);
      const q = state.q.trim();
      document.getElementById("cat-main").innerHTML =
        results.length > 0
          ? A.bookGrid(visible) +
            (visible.length < results.length
              ? `<div class="cat-more"><span class="meta-text">Zobrazeno ${visible.length} z ${results.length}</span><button type="button" class="btn btn-outline" data-more>Zobrazit další</button></div>`
              : "")
          : A.emptyShelf({
              text: q ? `Pro „${q}“ nic nemáme. Zkus jiný název nebo kód předmětu.` : "Na tyhle filtry teď nic nemáme. Zkus uvolnit cenu nebo fakultu.",
              action: '<button type="button" class="btn btn-dark" data-reset>Zrušit filtry</button>',
            });
    };

    const change = (next) => {
      Object.assign(state, next, { size: PAGE_SIZE });
      A.still("all");
      update();
    };

    const setFac = (fac) => {
      change({ fac });
      main.querySelector(".page-head").outerHTML = head();
      A.replaceUrl(catalogUrl(state.q.trim(), state.fac));
    };

    main.addEventListener("click", (e) => {
      const facBtn = e.target.closest("[data-fac]");
      if (facBtn) return setFac(facBtn.dataset.fac);
      const sortBtn = e.target.closest("[data-sort]");
      if (sortBtn) return change({ sort: sortBtn.dataset.sort });
      if (e.target.closest("[data-more]")) {
        const shown = state.size;
        state.size += PAGE_SIZE;
        A.still("all");
        update();
        const firstNew = main.querySelector(`.books-cat > li:nth-child(${shown + 1}) a`);
        if (firstNew) firstNew.focus();
        return;
      }
      if (e.target.closest("[data-reset]")) {
        input.value = "";
        range.value = String(NO_PRICE_LIMIT);
        state.q = "";
        state.max = NO_PRICE_LIMIT;
        setFac(ALL);
        input.focus();
      }
    });

    input.addEventListener("input", () => change({ q: input.value }));
    range.addEventListener("input", () => change({ max: Number(range.value) }));
    document.getElementById("cat-form").addEventListener("submit", (e) => {
      e.preventDefault();
      input.value = input.value.trim();
      change({ q: input.value });
      A.replaceUrl(catalogUrl(state.q, state.fac));
    });

    update();
  });
})();
