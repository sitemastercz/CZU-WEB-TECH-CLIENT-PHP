(function () {
  "use strict";

  const A = window.App;
  const { html } = A;

  A.boot((main) => {
    const book = A.findBook(new URLSearchParams(location.search).get("id") || "");
    if (!book) return A.renderNotFound();

    const others = A.catalog.books.filter((b) => b.code === book.code && b.id !== book.id);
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

    A.morph(
      main,
      html`<div class="detail-crumbs">${A.crumbs(
          [{ label: "Úvod", href: "index.html" }, { label: "Katalog", href: "katalog.html" }, { label: book.fac, href: A.facultyUrl(book.facCode) }, { label: book.title }],
          true,
        )}</div>
        <section class="detail">
          <div class="gallery">${book.cover ? A.coverImg(book.cover, "gallery-main gallery-img", { alt: `Obálka: ${book.title}`, priority: true }) : A.cover(book)}</div>
          <div class="detail-side">
            <div class="detail-head">
              <span class="mono detail-meta"><span>${book.code}</span><span>${book.fac}</span>${book.year !== null && html`<span>${book.year}</span>`}</span>
              <h1 class="h-display detail-title">${book.title}</h1>
              <span class="detail-meta detail-author"><span>${book.authors}</span>${book.edition && html`<span>${book.edition}</span>`}</span>
            </div>
            <div class="buy">
              <div class="buy-price"><span class="meta-text">Cena</span><span class="h-display buy-price-val">${book.price} Kč</span></div>
              <div id="buy-actions" class="slot"></div>
            </div>
            <ul class="perks">${A.PERKS.map((p) => html`<li class="perk"><b>${p.title}</b>${p.text}</li>`)}</ul>
          </div>
        </section>
        <section class="about" aria-labelledby="about-title">
          <h2 id="about-title" class="section-title">O knize</h2>
          ${book.description && html`<p class="about-text">${book.description}</p>`}
          <dl class="about-facts">${facts.map(([label, value]) => html`<div class="fact"><dt>${label}</dt><dd class="fact-val">${value}</dd></div>`)}</dl>
        </section>
        ${
          others.length > 0 &&
          html`<section class="offers" aria-labelledby="offers-title">
            <div class="section-head"><h2 id="offers-title" class="section-title">Další skripta k předmětu</h2><span class="meta-text">${A.countBooks(others.length)}</span></div>
            <ul id="offers-list">${others.map(
              (o) =>
                html`<li class="offer list-row">${o.cover && html`<span class="offer-peek" aria-hidden="true">${A.cover(o, "thumb")}</span>`}<a href="${A.bookUrl(o.id)}" class="offer-name list-row-main"><span class="row-title">${o.title}</span>${A.bookMeta(o.code, o.fac)}</a><span class="h-display row-price">${o.price} Kč</span><span class="round-arrow" aria-hidden="true">→</span></li>`,
            )}</ul>
          </section>`
        }`,
    );

    const actions = document.getElementById("buy-actions");
    const inCart = () => A.cart.ids().includes(book.id);
    let last = inCart();
    let changed = false;

    const paintActions = () => {
      const added = inCart();
      changed = changed || added !== last;
      last = added;
      A.morph(
        actions,
        html`<button type="button" id="add-to-cart" class="btn ${added ? "btn-accent" : "btn-dark"} btn-lg btn-block${added && changed ? " m-pulse" : ""}">
            <span>${added ? "V košíku" : "Do košíku"}</span>
            <span class="m-swap" aria-hidden="true" data-on="${added ? "1" : "0"}"${A.attrs({ "data-still": !changed })}><span>→</span><span>✓</span></span>
          </button>
          <span class="sr-only" role="status">${added && "Kniha je v košíku."}</span>
          <div role="alert">${A.cartError()}</div>
          ${added && html`<a href="kosik.html" class="btn btn-outline btn-block"><span>Přejít do košíku</span>${A.ARROW}</a>`}`,
      );
    };

    A.clicks(actions, { "#add-to-cart": () => A.cart.add(book.id) });
    A.cart.subscribe(paintActions);
    paintActions();

    const list = document.getElementById("offers-list");
    if (!list) return;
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
  });
})();
