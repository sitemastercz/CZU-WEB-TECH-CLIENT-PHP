(function () {
  "use strict";

  const A = window.App;
  const PERKS = [
    { title: "Bezpečná platba", text: "Prodávající dostane peníze až po vyzvednutí." },
    { title: "EVROBOX", text: "Vyzvedneš kódem z SMS do 3 dnů." },
    { title: "Bez registrace", text: "Stačí e-mail a telefon." },
  ];

  A.boot((main) => {
    const book = A.findBook(new URLSearchParams(location.search).get("id") || "");
    if (!book) return A.renderNotFound();

    const { books } = A.catalog;
    const others = books.filter((b) => b.code === book.code && b.id !== book.id);
    const facts = [
      ["ISBN", book.isbn],
      ["Počet stran", book.pages],
      ["Rok vydání", book.year],
      ["Vydání", book.edition],
      ["Předmět", `${book.code} ${book.courseName}`],
      ["Katedra", book.department],
    ].filter((f) => f[1] !== null && f[1] !== "");

    A.setTitle(`${book.title} (${book.code}) – skripta ČZU`);
    const description = document.querySelector('meta[name="description"]');
    if (description) description.content = `${book.title} – použitá skripta k předmětu ${book.code} ${book.courseName} (${book.fac} ČZU) za ${book.price} Kč, vyzvednutí v EVROBOXu na koleji.`;

    const gallery = book.cover
      ? `<img class="gallery-main gallery-img" src="${A.esc(book.cover)}" alt="Obálka: ${A.esc(book.title)}" fetchpriority="high" width="570" height="829">`
      : A.cover(book);

    main.innerHTML = `
      <div class="detail-crumbs">${A.crumbs(
        [
          { label: "Úvod", href: "index.html" },
          { label: "Katalog", href: "katalog.html" },
          { label: book.fac, href: A.facultyUrl(book.facCode) },
          { label: book.title },
        ],
        true,
      )}</div>
      <section class="detail">
        <div class="gallery">${gallery}</div>
        <div class="detail-side">
          <div class="detail-head">
            <span class="mono detail-meta"><span>${A.esc(book.code)}</span><span>${A.esc(book.fac)}</span>${book.year !== null ? `<span>${book.year}</span>` : ""}</span>
            <h1 class="h-display detail-title">${A.esc(book.title)}</h1>
            <span class="detail-meta detail-author"><span>${A.esc(book.authors)}</span>${book.edition ? `<span>${A.esc(book.edition)}</span>` : ""}</span>
          </div>
          <div class="buy">
            <div class="buy-price"><span class="meta-text">Cena</span><span class="h-display buy-price-val">${book.price} Kč</span></div>
            <div id="buy-actions" class="slot"></div>
          </div>
          <ul class="perks">${PERKS.map((p) => `<li class="perk"><b>${p.title}</b>${p.text}</li>`).join("")}</ul>
        </div>
      </section>
      <section class="about" aria-labelledby="about-title">
        <h2 id="about-title" class="section-title">O knize</h2>
        ${book.description ? `<p class="about-text">${A.esc(book.description)}</p>` : ""}
        <dl class="about-facts">${facts.map(([label, value]) => `<div class="fact"><dt>${label}</dt><dd class="fact-val">${A.esc(value)}</dd></div>`).join("")}</dl>
      </section>
      ${
        others.length > 0
          ? `<section class="offers" aria-labelledby="offers-title">
              <div class="section-head"><h2 id="offers-title" class="section-title">Další skripta k předmětu</h2><span class="meta-text">${A.countBooks(others.length)}</span></div>
              <ul id="offers-list">${others
                .map(
                  (o) =>
                    `<li class="offer list-row">${o.cover ? `<span class="offer-peek" aria-hidden="true">${A.cover(o, "thumb")}</span>` : ""}<a href="${A.bookUrl(o.id)}" class="offer-name list-row-main"><span class="row-title">${A.esc(o.title)}</span>${A.bookMeta(o.code, o.fac)}</a><span class="h-display row-price">${o.price} Kč</span><span class="round-arrow" aria-hidden="true">→</span></li>`,
                )
                .join("")}</ul>
            </section>`
          : ""
      }`;

    const actions = document.getElementById("buy-actions");
    let wasAdded = A.cart.ids().includes(book.id);
    let changed = false;

    const paintActions = () => {
      const added = A.cart.ids().includes(book.id);
      if (added !== wasAdded) changed = true;
      wasAdded = added;
      actions.innerHTML = `
        <button type="button" id="add-to-cart" class="btn ${added ? "btn-accent" : "btn-dark"} btn-lg btn-block${added && changed ? " m-pulse" : ""}">
          <span>${added ? "V košíku" : "Do košíku"}</span>
          <span class="m-swap" aria-hidden="true" data-on="${added ? "1" : "0"}"${changed ? "" : ' data-still=""'}><span>→</span><span>✓</span></span>
        </button>
        <span class="sr-only" role="status">${added ? "Kniha je v košíku." : ""}</span>
        <div role="alert">${A.cartError()}</div>
        ${added ? '<a href="kosik.html" class="btn btn-outline btn-block"><span>Přejít do košíku</span><span aria-hidden="true">→</span></a>' : ""}`;
    };

    actions.addEventListener("click", (e) => {
      if (!e.target.closest("#add-to-cart")) return;
      A.cart.add(book.id);
      const button = document.getElementById("add-to-cart");
      if (button) button.focus();
    });
    A.cart.subscribe(paintActions);
    paintActions();

    const list = document.getElementById("offers-list");
    if (list) {
      let hovering = false;
      list.addEventListener("mouseenter", () => {
        hovering = true;
      });
      list.addEventListener("mouseleave", () => {
        hovering = false;
        list.removeAttribute("data-peek-off");
      });
      list.addEventListener("mousemove", (e) => {
        const row = e.target.closest(".offer");
        if (row) row.style.setProperty("--x", `${e.clientX - row.getBoundingClientRect().left}px`);
      });
      document.addEventListener(
        "keydown",
        (e) => {
          if (e.key !== "Escape" || !hovering) return;
          e.preventDefault();
          list.setAttribute("data-peek-off", "true");
        },
        true,
      );
    }
  });
})();
