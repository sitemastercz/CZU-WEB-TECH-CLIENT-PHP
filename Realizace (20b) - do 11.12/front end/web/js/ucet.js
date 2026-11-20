(function () {
  "use strict";

  const A = window.App;
  const { html } = A;
  const CHECK = html`<span aria-hidden="true">✓</span>`;
  const TABS = {
    prodeje: { title: "Prodeje", sub: "Zaplacené objednávky, které máš předat přes EVROBOX." },
    nakupy: { title: "Nákupy", sub: "Tvoje objednávky a jejich stav." },
    knihy: { title: "Moje knihy", sub: "Tvoje inzeráty v katalogu." },
    nastaveni: { title: "Nastavení", sub: "Kontakt a výplaty." },
  };
  const PIPE = ["Objednáno", "Zaplaceno", "Vloženo", "Vyzvednuto", "Vyplaceno"];
  const DONE_SALES = [
    { title: "Botanika", date: "28. 9. 2026", paid: 114 },
    { title: "Obecná chemie", date: "21. 9. 2026", paid: 209 },
    { title: "Genetika", date: "14. 9. 2026", paid: 190 },
  ];

  const readTab = () => {
    const raw = new URLSearchParams(location.search).get("tab");
    return raw && Object.hasOwn(TABS, raw) ? raw : "prodeje";
  };

  A.boot((main) => {
    const { books } = A.catalog;
    const sale = books[1];
    const purchases = [books[2], books[3]];
    const listed = books.slice(4, 7);
    const state = { tab: readTab(), inserted: false, extended: false, picked: false, hidden: [], deleted: [], saved: false, pulse: "" };

    const cardHead = (dark, title, meta, id) =>
      html`<div class="${dark ? "card-head card-head-dark" : "card-head"}"><h2 class="h-display card-head-title"${A.attrs({ id, tabindex: id && "-1" })}>${title}</h2><span class="h-display card-head-meta">${meta}</span></div>`;

    const salesTab = () => {
      const cur = state.inserted ? 2 : 1;
      const pay = A.payout(sale.price);
      const pipeClass = (i) => (i < cur ? "pipe-done" : i > cur ? "pipe-todo" : state.pulse === "sale" ? "pipe-now m-pulse" : "pipe-now");
      return html`<section class="acc-stack" aria-label="Prodeje">
        <div class="card card-shadow">
          ${state.inserted ? cardHead(true, "ČEKÁ NA VYZVEDNUTÍ", "kupující má 3 dny") : cardHead(false, "VLOŽ KNIHU DO BOXU", state.extended ? "zbývá 71 h 12 min" : "zbývá 47 h 12 min")}
          <div class="row">
            ${A.cover(sale, "thumb")}
            <div class="row-body"><span class="row-title">${sale.title}</span><span class="book-meta">Objednávka 2610081234</span><span class="mono">${sale.code}</span></div>
            <div class="row-pay"><span class="field-label">DOSTANEŠ</span><span class="h-display row-pay-val">${pay} Kč</span></div>
          </div>
          <ol class="pipe" aria-label="Stav objednávky">${PIPE.map(
            (label, i) => html`<li class="${pipeClass(i)}"${A.attrs({ "aria-current": i === cur && "step" })}><span class="pipe-bar" aria-hidden="true"></span><span class="pipe-label">${label}</span></li>`,
          )}</ol>
          ${
            state.inserted
              ? html`<div id="sale-note" class="card-note" tabindex="-1"><span>Kupujícímu přišla SMS s kódem. Po vyzvednutí ti pošleme ${pay} Kč na účet.</span><button type="button" class="link-btn" data-act="uninsert">vrátit (demo)</button></div>`
              : html`<ol class="howto">
                    <li><span class="h-display howto-n">01</span><span>Dojdi s knihou k EVROBOXu.</span></li>
                    <li><span class="h-display howto-n">02</span><span class="howto-phone"><span>Zadej do boxu telefon kupujícího</span><span class="mono phone-tag">+420 777 312 908</span></span></li>
                    <li><span class="h-display howto-n">03</span><span>Vlož knihu a potvrď tady tlačítkem Vloženo.</span></li>
                  </ol>
                  <div class="btn-row card-actions">
                    <button id="sale-insert" type="button" class="btn btn-accent" data-act="insert">Vloženo ${CHECK}</button>
                    <button type="button" class="btn btn-outline opt-btn" data-act="extend"${A.attrs({ disabled: state.extended })}><span>${state.extended ? "Prodlouženo" : "Prodloužit"}</span><span class="opt-btn-sub">${state.extended ? "na 72 hodin" : "ze 48 na 72 h"}</span></button>
                    <a href="kontakt.html" class="btn btn-outline opt-btn"><span>Nestihnu</span><span class="opt-btn-sub">předat nebo zrušit</span></a>
                  </div>`
          }
        </div>
        <div>
          <div class="list-head list-head-strong"><h2 class="section-title">Dokončené prodeje</h2><span>vyplaceno na účet</span></div>
          <ul>${DONE_SALES.map((d) => html`<li class="fact"><span class="fact-title">${d.title}</span><span class="muted-dark">${d.date}</span><span class="dots" aria-hidden="true"></span><span class="h-display">${d.paid} Kč</span></li>`)}</ul>
        </div>
      </section>`;
    };

    const purchasesTab = () =>
      html`<section class="acc-stack" aria-label="Nákupy">
        <div class="card card-shadow">
          ${cardHead(state.picked, state.picked ? "VYZVEDNUTO, DĚKUJEME" : "KNIHA JE V BOXU, KÓD MÁŠ V SMS", "objednávka 2610071122", "purchase-title")}
          ${A.bookRow(purchases[0], {
            aside: state.picked
              ? html`<span class="${state.pulse === "purchase" ? "btn btn-outline m-pulse" : "btn btn-outline"}">Hotovo ${CHECK}</span>`
              : html`<button type="button" class="btn btn-accent" data-act="pickup">Vyzvednuto ${CHECK}</button>`,
          })}
        </div>
        <div class="card card-shadow">
          ${cardHead(true, "DOKONČENO", "objednávka 2609283310")}
          ${A.bookRow(purchases[1], { aside: html`<a href="${A.bookUrl(purchases[1].id)}" class="btn btn-outline">Detail ${A.ARROW}</a>` })}
        </div>
      </section>`;

    const booksTab = () => {
      const mine = listed.filter((b) => !state.deleted.includes(b.id));
      const last = A.findBook(state.deleted.at(-1));
      return html`<section aria-labelledby="books-title">
        <div class="list-head list-head-strong"><h2 id="books-title" class="section-title" tabindex="-1">Inzeráty</h2><span>${A.countBooks(mine.length)}</span></div>
        <div role="status">${
          last && html`<div class="undo-bar"><span>Inzerát ${last.title} je smazaný.</span><button id="undo-delete" type="button" class="link-btn" data-act="undo">Vrátit zpět</button></div>`
        }</div>
        <ul class="acc-stack">${mine.map((b) => {
          const hidden = state.hidden.includes(b.id);
          const name = html`<span class="sr-only"> ${b.title}</span>`;
          return html`<li class="card card-shadow" data-key="listing-${b.id}">
            <div class="${hidden ? "card-head card-head-dark" : "card-head"}"><h3 class="h-display card-head-title">${hidden ? "SKRYTO" : "V KATALOGU"}</h3><span class="h-display card-head-meta">${hidden ? "kupující ho nevidí" : "čeká na kupce"}</span></div>
            ${A.bookRow(b, {
              aside: html`<div class="row-links">
                <a href="prodat.html" class="link-btn">Upravit${name}</a>
                <button type="button" class="link-btn" data-act="toggle" data-id="${b.id}">${hidden ? "Zobrazit" : "Skrýt"}${name}</button>
                <button type="button" class="link-btn accent" data-act="delete" data-id="${b.id}" aria-label="Smazat ${b.title}">Smazat</button>
              </div>`,
            })}
          </li>`;
        })}</ul>
        <a href="prodat.html" class="btn btn-accent btn-lg acc-add">Přidat další knihu ${A.ARROW}</a>
      </section>`;
    };

    const settingsTab = () =>
      html`<form class="form acc-settings" id="settings-form">
        <label class="field"><span class="field-label">JMÉNO</span><input value="Tereza Nováková" autocomplete="name" class="input"></label>
        <label class="field"><span class="field-label">TELEFON</span><input type="tel" value="+420 603 554 120" autocomplete="tel" class="input input-mono"></label>
        <div class="field"><span class="field-label">VÝPLATY</span><div class="info-box">Peníze za prodané knihy posílá platební brána Stripe na účet, který zadáš při ověření prodejce. Odečítáme provizi 5 %.</div></div>
        <button type="submit" class="${state.saved ? "btn btn-dark btn-lg m-pulse" : "btn btn-accent btn-lg"}" id="settings-save">${state.saved ? "Uloženo" : "Uložit"} <span class="m-swap" aria-hidden="true" data-on="${state.saved ? "1" : "0"}"><span>→</span><span>✓</span></span></button>
        <span class="sr-only" role="status" id="settings-status">${state.saved && "Nastavení je uložené."}</span>
      </form>`;

    const CONTENT = { prodeje: salesTab, nakupy: purchasesTab, knihy: booksTab, nastaveni: settingsTab };

    const view = () => {
      const tab = TABS[state.tab];
      const badges = { prodeje: !state.inserted, nakupy: !state.picked };
      return html`${A.pageHead({
          crumbs: [{ label: "Úvod", href: "index.html" }, { label: "Můj účet", href: "ucet.html" }, { label: tab.title }],
          title: "Můj účet",
          aside: html`<div class="who"><span class="demo-tag">Ukázkový účet, fiktivní data</span><span class="h-display who-name">TEREZA NOVÁKOVÁ</span><span class="meta-text">tereza.novakova@studenti.czu.cz</span></div>`,
        })}
        <div class="acc">
          <nav class="filters acc-menu" aria-label="Můj účet">
            <span class="h-display filters-title acc-menu-title">Můj účet</span>
            <div class="tabs tabs-vertical acc-tabs">${Object.keys(TABS).map(
              (key) =>
                html`<a href="ucet.html?tab=${key}" class="tab" data-tab="${key}"${A.attrs({ "aria-current": state.tab === key && "page" })}><span>${TABS[key].title}</span>${
                  badges[key] && html`<span class="meta-text">1<span class="sr-only"> nové</span></span>`
                }</a>`,
            )}</div>
            <span class="acc-sub">${tab.sub}</span>
            <a href="index.html" class="link-btn link-btn-light acc-logout">Odhlásit</a>
          </nav>
          <h2 class="section-title acc-title">${tab.title}</h2>
          <div class="acc-main" data-key="tab-${state.tab}">${CONTENT[state.tab]()}</div>
        </div>`;
    };

    const update = (changes, focusId) => {
      Object.assign(state, changes);
      A.setTitle(`${TABS[state.tab].title} – Můj účet`);
      A.morph(main, view());
      if (focusId) A.focus(focusId);
    };

    const showTab = (tab) => update({ tab, saved: false, pulse: "" });

    const ACTIONS = {
      insert: () => update({ inserted: true, pulse: "sale" }, "sale-note"),
      uninsert: () => update({ inserted: false, pulse: "" }, "sale-insert"),
      extend: () => update({ extended: true }, "sale-insert"),
      pickup: () => update({ picked: true, pulse: "purchase" }, "purchase-title"),
      toggle: (id) => update({ hidden: state.hidden.includes(id) ? state.hidden.filter((x) => x !== id) : [...state.hidden, id] }),
      delete: (id) => update({ deleted: [...state.deleted, id] }, "undo-delete"),
      undo: () => update({ deleted: state.deleted.slice(0, -1) }, state.deleted.length > 1 ? "undo-delete" : "books-title"),
    };

    A.clicks(main, {
      "[data-tab]": (el, e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        if (state.tab !== el.dataset.tab) A.pushUrl(`ucet.html?tab=${el.dataset.tab}`);
        showTab(el.dataset.tab);
      },
      "[data-act]": (el) => ACTIONS[el.dataset.act](el.dataset.id),
    });

    main.addEventListener("submit", (e) => {
      e.preventDefault();
      update({ saved: true });
    });

    main.addEventListener("input", (e) => {
      if (state.saved && e.target.closest("#settings-form")) update({ saved: false });
    });

    window.addEventListener("popstate", () => showTab(readTab()));

    update({});
  });
})();
