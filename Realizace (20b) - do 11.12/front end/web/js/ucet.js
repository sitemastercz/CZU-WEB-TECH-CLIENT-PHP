(function () {
  "use strict";

  const A = window.App;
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

  A.boot((main) => {
    const { books } = A.catalog;
    const sale = books[1];
    const purchases = [books[2], books[3]];
    const listed = books.slice(4, 7);
    const state = { tab: "prodeje", inserted: false, extended: false, picked: false, hidden: [], deleted: [], last: null, saved: false, pulse: "" };

    const readTab = () => {
      const raw = new URLSearchParams(location.search).get("tab");
      return raw && Object.hasOwn(TABS, raw) ? raw : "prodeje";
    };

    const salesTab = () => {
      const cur = state.inserted ? 2 : 1;
      const pay = A.payout(sale.price);
      return `
        <section class="acc-stack" aria-label="Prodeje">
          <div class="card card-shadow">
            <div class="${state.inserted ? "card-head card-head-dark" : "card-head"}">
              <h2 class="h-display card-head-title">${state.inserted ? "ČEKÁ NA VYZVEDNUTÍ" : "VLOŽ KNIHU DO BOXU"}</h2>
              <span class="h-display card-head-meta">${state.inserted ? "kupující má 3 dny" : state.extended ? "zbývá 71 h 12 min" : "zbývá 47 h 12 min"}</span>
            </div>
            <div class="row">
              ${A.cover(sale, "thumb")}
              <div class="row-body"><span class="row-title">${A.esc(sale.title)}</span><span class="book-meta">Objednávka 2610081234</span><span class="mono">${A.esc(sale.code)}</span></div>
              <div class="row-pay"><span class="field-label">DOSTANEŠ</span><span class="h-display row-pay-val">${pay} Kč</span></div>
            </div>
            <ol class="pipe" aria-label="Stav objednávky">${PIPE.map((label, i) => {
              const cls = i < cur ? "pipe-done" : i === cur ? `pipe-now${state.pulse === "sale" && state.inserted ? " m-pulse" : ""}` : "pipe-todo";
              return `<li class="${cls}"${i === cur ? ' aria-current="step"' : ""}><span class="pipe-bar" aria-hidden="true"></span><span class="pipe-label">${label}</span></li>`;
            }).join("")}</ol>
            ${
              state.inserted
                ? `<div id="sale-note" class="card-note" tabindex="-1"><span>Kupujícímu přišla SMS s kódem. Po vyzvednutí ti pošleme ${pay} Kč na účet.</span><button type="button" class="link-btn" data-act="uninsert">vrátit (demo)</button></div>`
                : `<ol class="howto">
                    <li><span class="h-display howto-n">01</span><span>Dojdi s knihou k EVROBOXu.</span></li>
                    <li><span class="h-display howto-n">02</span><span class="howto-phone"><span>Zadej do boxu telefon kupujícího</span><span class="mono phone-tag">+420 777 312 908</span></span></li>
                    <li><span class="h-display howto-n">03</span><span>Vlož knihu a potvrď tady tlačítkem Vloženo.</span></li>
                  </ol>
                  <div class="btn-row card-actions">
                    <button id="sale-insert" type="button" class="btn btn-accent" data-act="insert">Vloženo <span aria-hidden="true">✓</span></button>
                    <button type="button" class="btn btn-outline opt-btn" data-act="extend"${state.extended ? " disabled" : ""}><span>${state.extended ? "Prodlouženo" : "Prodloužit"}</span><span class="opt-btn-sub">${state.extended ? "na 72 hodin" : "ze 48 na 72 h"}</span></button>
                    <a href="kontakt.html" class="btn btn-outline opt-btn"><span>Nestihnu</span><span class="opt-btn-sub">předat nebo zrušit</span></a>
                  </div>`
            }
          </div>
          <div>
            <div class="list-head list-head-strong"><h2 class="section-title">Dokončené prodeje</h2><span>vyplaceno na účet</span></div>
            <ul>${DONE_SALES.map((d) => `<li class="fact"><span class="fact-title">${d.title}</span><span class="muted-dark">${d.date}</span><span class="dots" aria-hidden="true"></span><span class="h-display">${d.paid} Kč</span></li>`).join("")}</ul>
          </div>
        </section>`;
    };

    const purchasesTab = () => `
      <section class="acc-stack" aria-label="Nákupy">
        <div class="card card-shadow">
          <div class="${state.picked ? "card-head card-head-dark" : "card-head"}">
            <h2 id="purchase-title" class="h-display card-head-title" tabindex="-1">${state.picked ? "VYZVEDNUTO, DĚKUJEME" : "KNIHA JE V BOXU, KÓD MÁŠ V SMS"}</h2>
            <span class="h-display card-head-meta">objednávka 2610071122</span>
          </div>
          ${A.bookRow(purchases[0], {
            aside: state.picked
              ? `<span class="${state.pulse === "purchase" ? "btn btn-outline m-pulse" : "btn btn-outline"}">Hotovo <span aria-hidden="true">✓</span></span>`
              : '<button type="button" class="btn btn-accent" data-act="pickup">Vyzvednuto <span aria-hidden="true">✓</span></button>',
          })}
        </div>
        <div class="card card-shadow">
          <div class="card-head card-head-dark"><h2 class="h-display card-head-title">DOKONČENO</h2><span class="h-display card-head-meta">objednávka 2609283310</span></div>
          ${A.bookRow(purchases[1], { aside: `<a href="${A.bookUrl(purchases[1].id)}" class="btn btn-outline">Detail <span aria-hidden="true">→</span></a>` })}
        </div>
      </section>`;

    const booksTab = () => {
      const mine = listed.filter((b) => !state.deleted.includes(b.id));
      return `
        <section aria-labelledby="books-title">
          <div class="list-head list-head-strong"><h2 id="books-title" class="section-title" tabindex="-1">Inzeráty</h2><span>${A.countBooks(mine.length)}</span></div>
          <div role="status">${
            state.last
              ? `<div class="undo-bar"><span>Inzerát ${A.esc(state.last.title)} je smazaný.</span><button id="undo-delete" type="button" class="link-btn" data-act="undo">Vrátit zpět</button></div>`
              : ""
          }</div>
          <ul class="acc-stack">${mine
            .map((b) => {
              const h = state.hidden.includes(b.id);
              const sr = `<span class="sr-only"> ${A.esc(b.title)}</span>`;
              return `<li class="card card-shadow">
                <div class="${h ? "card-head card-head-dark" : "card-head"}"><h3 class="h-display card-head-title">${h ? "SKRYTO" : "V KATALOGU"}</h3><span class="h-display card-head-meta">${h ? "kupující ho nevidí" : "čeká na kupce"}</span></div>
                ${A.bookRow(b, {
                  aside: `<div class="row-links">
                    <a href="prodat.html" class="link-btn">Upravit${sr}</a>
                    <button type="button" class="link-btn" id="toggle-${A.esc(b.id)}" data-act="toggle" data-id="${A.esc(b.id)}">${h ? "Zobrazit" : "Skrýt"}${sr}</button>
                    <button type="button" class="link-btn accent" data-act="delete" data-id="${A.esc(b.id)}" aria-label="Smazat ${A.esc(b.title)}">Smazat</button>
                  </div>`,
                })}
              </li>`;
            })
            .join("")}</ul>
          <a href="prodat.html" class="btn btn-accent btn-lg acc-add">Přidat další knihu <span aria-hidden="true">→</span></a>
        </section>`;
    };

    const settingsTab = () => `
      <form class="form acc-settings" id="settings-form">
        <label class="field"><span class="field-label">JMÉNO</span><input value="Tereza Nováková" autocomplete="name" class="input"></label>
        <label class="field"><span class="field-label">TELEFON</span><input type="tel" value="+420 603 554 120" autocomplete="tel" class="input input-mono"></label>
        <div class="field"><span class="field-label">VÝPLATY</span><div class="info-box">Peníze za prodané knihy posílá platební brána Stripe na účet, který zadáš při ověření prodejce. Odečítáme provizi 5 %.</div></div>
        <button type="submit" class="btn btn-accent btn-lg" id="settings-save">Uložit <span class="m-swap" aria-hidden="true" data-on="0"><span>→</span><span>✓</span></span></button>
        <span class="sr-only" role="status" id="settings-status"></span>
      </form>`;

    const paintSaved = () => {
      const button = document.getElementById("settings-save");
      if (!button) return;
      button.className = state.saved ? "btn btn-dark btn-lg m-pulse" : "btn btn-accent btn-lg";
      button.firstChild.textContent = state.saved ? "Uloženo " : "Uložit ";
      button.querySelector(".m-swap").dataset.on = state.saved ? "1" : "0";
      document.getElementById("settings-status").textContent = state.saved ? "Nastavení je uložené." : "";
    };

    const render = (focusId, stillMode = "all") => {
      A.still(stillMode);
      const t = TABS[state.tab];
      const badges = { prodeje: state.inserted ? "" : "1", nakupy: state.picked ? "" : "1", knihy: "", nastaveni: "" };
      const content = state.tab === "prodeje" ? salesTab() : state.tab === "nakupy" ? purchasesTab() : state.tab === "knihy" ? booksTab() : settingsTab();
      main.innerHTML = `
        ${A.pageHead({
          crumbs: [{ label: "Úvod", href: "index.html" }, { label: "Můj účet", href: "ucet.html" }, { label: t.title }],
          title: "Můj účet",
          aside: '<div class="who"><span class="demo-tag">Ukázkový účet, fiktivní data</span><span class="h-display who-name">TEREZA NOVÁKOVÁ</span><span class="meta-text">tereza.novakova@studenti.czu.cz</span></div>',
        })}
        <div class="acc">
          <nav class="filters acc-menu" aria-label="Můj účet">
            <span class="h-display filters-title acc-menu-title">Můj účet</span>
            <div class="tabs tabs-vertical acc-tabs">${Object.keys(TABS)
              .map(
                (k) =>
                  `<a href="ucet.html?tab=${k}" class="tab" data-tab="${k}"${state.tab === k ? ' aria-current="page"' : ""}><span>${TABS[k].title}</span>${badges[k] ? `<span class="meta-text">${badges[k]}<span class="sr-only"> nové</span></span>` : ""}</a>`,
              )
              .join("")}</div>
            <span class="acc-sub">${t.sub}</span>
            <a href="index.html" class="link-btn link-btn-light acc-logout">Odhlásit</a>
          </nav>
          <h2 class="section-title acc-title">${t.title}</h2>
          <div class="acc-main">${content}</div>
        </div>`;
      state.pulse = "";
      if (state.tab === "nastaveni") paintSaved();
      const focusEl = focusId && document.getElementById(focusId);
      if (focusEl) focusEl.focus();
    };

    const ACTIONS = {
      insert: () => {
        state.inserted = true;
        state.pulse = "sale";
        render("sale-note");
      },
      uninsert: () => {
        state.inserted = false;
        render("sale-insert");
      },
      extend: () => {
        state.extended = true;
        render("sale-insert");
      },
      pickup: () => {
        state.picked = true;
        state.pulse = "purchase";
        render("purchase-title");
      },
      toggle: (id) => {
        state.hidden = state.hidden.includes(id) ? state.hidden.filter((x) => x !== id) : [...state.hidden, id];
        render(`toggle-${id}`);
      },
      delete: (id) => {
        state.deleted = [...state.deleted, id];
        state.last = A.findBook(id);
        render("undo-delete");
      },
      undo: () => {
        state.deleted = state.deleted.filter((x) => x !== state.last.id);
        state.last = null;
        render("books-title");
      },
    };

    main.addEventListener("click", (e) => {
      const tab = e.target.closest("[data-tab]");
      if (tab && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
        e.preventDefault();
        if (state.tab !== tab.dataset.tab) A.pushUrl(`ucet.html?tab=${tab.dataset.tab}`);
        state.tab = tab.dataset.tab;
        state.saved = false;
        render(null, "head");
        const active = main.querySelector(`[data-tab="${state.tab}"]`);
        if (active) active.focus();
        return;
      }
      const act = e.target.closest("[data-act]");
      if (act) ACTIONS[act.dataset.act](act.dataset.id);
    });

    main.addEventListener("submit", (e) => {
      if (e.target.id !== "settings-form") return;
      e.preventDefault();
      state.saved = true;
      paintSaved();
    });

    main.addEventListener("input", (e) => {
      if (!e.target.closest("#settings-form") || !state.saved) return;
      state.saved = false;
      paintSaved();
    });

    window.addEventListener("popstate", () => {
      state.saved = false;
      state.tab = readTab();
      render(null, "head");
    });

    state.tab = readTab();
    render(null, "");
  });
})();
