(function () {
  "use strict";

  const A = window.App;
  const VARIANT = document.documentElement.dataset.abKosik === "b" ? "b" : "a";
  const LABELS = VARIANT === "b" ? ["Košík", "Kontakt", "Platba"] : ["Košík", "Pokladna", "Platba"];
  const STEP_PARAMS = ["", "pokladna", "platba"];
  const PAY_SECONDS = 3600;
  const WARN_SECONDS = 120;
  const EXTEND_SECONDS = 900;
  const FLOW_NOTE = '<p class="flow-note">Knihy se vkládají do EVROBOXu postupně. Kód k vyzvednutí ti přijde v SMS pro každou knihu zvlášť.</p>';
  const MODES = [
    ["guest", "Bez registrace", "Jen e-mail a telefon"],
    ["login", "Přihlásit se", "Školním e-mailem ČZU"],
  ];

  const checkoutErrors = ({ email, phone, agree }) => {
    const e = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) e.email = email.trim() ? "Zadej e-mail ve tvaru jmeno@domena.cz." : "Vyplň e-mail.";
    if (phone.replace(/\D/g, "").length < 9) e.phone = phone.trim() ? "Telefon musí mít aspoň 9 číslic." : "Vyplň telefon.";
    if (!agree) e.agree = "Potvrď souhlas s obchodními podmínkami.";
    return e;
  };

  A.boot((main) => {
    const { books } = A.catalog;
    A.cart.keep((id) => Boolean(A.findBook(id)));

    const state = { step: 0, confirmed: false, mode: "guest", email: "", phone: "", agree: false, left: PAY_SECONDS, paid: null, removed: "" };
    let timer = null;
    let warnKey = null;

    const items = () => books.filter((b) => A.cart.ids().includes(b.id));
    const totalOf = (list) => list.reduce((sum, b) => sum + b.price, 0);

    const syncStep = () => {
      const requested = Math.max(0, STEP_PARAMS.indexOf(new URLSearchParams(location.search).get("krok") || ""));
      const payable = state.confirmed && Object.keys(checkoutErrors(state)).length === 0;
      const empty = state.paid === null && items().length === 0;
      state.step = state.paid !== null ? 2 : empty ? 0 : requested === 2 && !payable ? 1 : requested;
      if (state.step !== requested) A.replaceUrl(stepUrl(state.step));
    };

    const stepUrl = (i) => {
      const sp = new URLSearchParams(location.search);
      if (i) sp.set("krok", STEP_PARAMS[i]);
      else sp.delete("krok");
      const s = sp.toString();
      return s ? `kosik.html?${s}` : "kosik.html";
    };

    const errors = A.fieldErrors({
      fields: [
        { key: "email", input: "co-email", after: "#co-email-hint", hint: "co-email-hint" },
        { key: "phone", input: "co-phone", after: "#co-phone-hint", hint: "co-phone-hint" },
        { key: "agree", input: "co-agree", after: "#co-agree-label" },
      ],
      getErrors: () => checkoutErrors(state),
      live: "#co-live",
    });

    const stepper = (back) =>
      `<nav class="ab-stepper" aria-label="Kroky objednávky"><ol>${LABELS.map((label, i) => {
        const cls = i === state.step ? "ab-step ab-step-now" : i < state.step ? "ab-step ab-step-done" : "ab-step";
        const content = `<span class="ab-step-n">${i + 1}</span><span class="ab-step-label">${label}</span>`;
        if (back && i < state.step) return `<li><button type="button" class="${cls}" data-go-step="${i}" aria-label="Zpět na krok ${i + 1}: ${label}">${content}</button></li>`;
        return `<li><span class="${cls}"${i === state.step ? ' aria-current="step"' : ""}>${content}</span></li>`;
      }).join("")}</ol></nav>`;

    const head = (back) => {
      const title = state.step === 2 && state.paid !== null ? "Zaplaceno" : LABELS[state.step];
      const prev = state.step === 0 ? { href: "katalog.html" } : back ? { step: state.step - 1 } : null;
      const chips = A.steps({ labels: LABELS, current: state.step, back, prev });
      return A.pageHead({ crumbs: A.stepCrumbs(LABELS, state.step, back), title, aside: VARIANT === "a" ? chips : "" }) + (VARIANT === "b" ? stepper(back) : "");
    };

    const emptyCart = () =>
      A.emptyShelf({
        title: "Košík je prázdný",
        text: state.paid !== null ? "Zaplacené knihy najdeš v účtu v sekci Nákupy." : "V košíku zatím nic není. Najdi skripta podle předmětu v katalogu.",
        action: '<a href="katalog.html" class="btn btn-accent">Do katalogu <span aria-hidden="true">→</span></a>',
      });

    const listHead = (n) =>
      `<div class="list-head"><h2 id="cart-list-title" class="section-title" tabindex="-1">Knihy v košíku</h2><span>${A.countBooks(n)}</span></div><div role="alert">${A.cartError()}</div>`;

    const removeButton = (b) => `<button id="remove-${A.esc(b.id)}" type="button" class="link-btn" data-remove="${A.esc(b.id)}" aria-label="Odebrat ${A.esc(b.title)}">Odebrat</button>`;

    const cartA = (list) => `
      <div>
        ${listHead(list.length)}
        ${
          list.length > 0
            ? `<ul class="cart-list">${list
                .map((b) => `<li>${A.bookRow(b, { href: A.bookUrl(b.id), meta: A.bookMeta(b.code, b.fac, A.offer(b).condition), children: removeButton(b) })}</li>`)
                .join("")}</ul>`
            : emptyCart()
        }
        <span class="sr-only" role="status">${A.esc(state.removed)}</span>
        ${FLOW_NOTE}
      </div>`;

    const cartB = (list, total) => `
      <section class="ab-cart">
        ${listHead(list.length)}
        ${
          list.length > 0
            ? `<table class="ab-table">
                <thead><tr><th scope="col"><span class="sr-only">Obálka</span></th><th scope="col">Kniha</th><th scope="col">Stav</th><th scope="col">Prodávající</th><th scope="col" class="ab-num">Cena</th><th scope="col"><span class="sr-only">Odebrat</span></th></tr></thead>
                <tbody>${list
                  .map((b) => {
                    const o = A.offer(b);
                    return `<tr>
                      <td class="ab-cell-cover"><a href="${A.bookUrl(b.id)}" tabindex="-1" aria-hidden="true">${A.cover(b, "thumb")}</a></td>
                      <td class="ab-cell-title"><a href="${A.bookUrl(b.id)}" class="row-title">${A.esc(b.title)}</a>${A.bookMeta(b.code, b.fac)}</td>
                      <td class="ab-cell-info" data-label="Stav"><span class="ab-tag">${o.condition}</span></td>
                      <td class="ab-cell-info" data-label="Prodávající">${o.seller}</td>
                      <td class="ab-cell-price ab-num"><span class="h-display">${b.price} Kč</span></td>
                      <td class="ab-cell-remove">${removeButton(b)}</td>
                    </tr>`;
                  })
                  .join("")}</tbody>
              </table>`
            : emptyCart()
        }
        <span class="sr-only" role="status">${A.esc(state.removed)}</span>
        <div class="ab-foot">
          <a href="katalog.html" class="ab-back"><span aria-hidden="true">←</span> Zpět do katalogu</a>
          <aside class="ab-summary" aria-labelledby="summary-title">
            <h2 id="summary-title" class="sr-only">Shrnutí</h2>
            <div class="ab-sum-row"><span>Mezisoučet (${A.countBooks(list.length)})</span><span class="ab-sum-val">${total} Kč</span></div>
            <div class="ab-sum-row"><span>Doprava přes EVROBOX</span><span class="ab-sum-val">zdarma</span></div>
            <div class="ab-sum-total"><span class="h-display">Celkem</span><span class="h-display ab-sum-total-val">${total} Kč</span></div>
            ${A.nextButton({ id: "cart-next", disabled: list.length === 0, label: "Pokračovat k objednávce" })}
          </aside>
        </div>
        <ul class="ab-perks">${A.PERKS.map((p) => `<li class="ab-perk"><b>${p.title}</b>${p.text}</li>`).join("")}</ul>
        ${FLOW_NOTE}
      </section>`;

    const checkout = () => `
      <div class="form">
        <div class="modes" role="group" aria-label="Způsob nákupu">
          ${MODES.map(([key, title, sub]) => `<button type="button" class="mode" data-mode="${key}" aria-pressed="${state.mode === key}"><span class="h-display mode-title">${title}</span><span>${sub}</span></button>`).join("")}
        </div>
        <div class="field">
          <label for="co-email" class="field-label">E-MAIL</label>
          <input id="co-email" type="email" autocomplete="email" required aria-describedby="co-email-hint" value="${A.esc(state.email)}" placeholder="např. jmeno@studenti.czu.cz" class="input" data-field="email">
          <span id="co-email-hint" class="field-hint">Sem pošleme potvrzení a odkaz na stav objednávky.</span>
        </div>
        <div class="field">
          <label for="co-phone" class="field-label">TELEFON PRO SMS Z EVROBOXU</label>
          <input id="co-phone" type="tel" autocomplete="tel" required aria-describedby="co-phone-hint" value="${A.esc(state.phone)}" placeholder="např. +420 777 123 456" class="input input-mono" data-field="phone">
          <span id="co-phone-hint" class="field-hint">Prodávající uvidí číslo až po zaplacení.</span>
        </div>
        <div class="field">
          <label class="check" id="co-agree-label">
            <input id="co-agree" type="checkbox" required class="check-input"${state.agree ? " checked" : ""}>
            <span class="check-box" aria-hidden="true">✓</span>
            <span>Souhlasím s <a href="obchodni-podminky.html">obchodními podmínkami</a> a zpracováním osobních údajů.</span>
          </label>
        </div>
        <p class="sr-only" aria-live="polite" id="co-live"></p>
        <p class="flow-note flow-note-line">Po potvrzení máš <b>1 hodinu</b> na zaplacení. Pak se objednávka zruší a knihy se vrátí do katalogu.</p>
      </div>`;

    const payment = (list, total) =>
      state.paid === null
        ? `<div class="pay">
            <div class="pay-timer">
              <div class="pay-timer-top">
                <div class="pay-timer-text"><span class="field-label">ZAPLAŤ DO</span><span>Pak se objednávka zruší.</span></div>
                <span class="h-display pay-clock" role="timer" id="pay-clock"></span>
              </div>
              <div class="pay-bar" aria-hidden="true"><div class="pay-bar-fill" id="pay-bar"></div></div>
              <div role="alert" id="pay-warn"></div>
            </div>
            <div class="pay-card">
              <div class="pay-card-art" aria-hidden="true"><span class="pay-card-chip"></span><span class="mono">•••• •••• •••• ••••</span></div>
              <div class="pay-card-body">
                <span class="h-display pay-card-title">Kartou, Apple Pay nebo Google Pay</span>
                <span>Platbu zpracuje zabezpečená brána Stripe. Číslo karty u nás neukládáme.</span>
                <button type="button" class="btn btn-dark btn-lg" id="pay-button"${list.length === 0 ? " disabled" : ""}>Zaplatit <span class="no-caps">${total} Kč</span> <span aria-hidden="true">→</span></button>
              </div>
            </div>
            <p class="flow-note">Potvrzení ti přijde e-mailem. Kód k vyzvednutí pošleme SMS, až prodávající vloží knihu do EVROBOXu.</p>
          </div>`
        : `<div class="pay">
            <div class="pay-done">
              <h2 class="h-display h2">ZAPLACENO.</h2>
              <p>Platba ${state.paid} Kč proběhla. Potvrzení jsme poslali na ${A.esc(state.email)}. Prodávající má 48 hodin na vložení knihy do EVROBOXu.</p>
              <div class="btn-row">
                <a href="ucet.html?tab=nakupy" class="btn btn-accent btn-lg">Moje nákupy <span aria-hidden="true">→</span></a>
                <a href="katalog.html" class="btn btn-outline btn-lg">Do katalogu</a>
              </div>
            </div>
          </div>`;

    const summary = (list, total) => `
      <aside class="summary" aria-labelledby="summary-title">
        <div class="summary-head"><h2 id="summary-title" class="h-display summary-title">Shrnutí</h2><span class="meta-text">${A.countBooks(list.length)}</span></div>
        ${list.map((b) => A.priceRow("panel", A.esc(b.title), `${b.price} Kč`)).join("")}
        ${A.priceRow("panel", "Doprava přes EVROBOX", "0 Kč")}
        ${A.priceRow("panel", "Schůzky s prodávajícím", "0")}
        ${A.priceTotal("panel", "Celkem", state.paid ?? total)}
        ${state.step < 2 ? A.nextButton({ id: "cart-next", disabled: list.length === 0, label: state.step === 0 ? "K pokladně" : "Objednat a zaplatit" }) : ""}
        <span class="sum-note">Prodávající dostane peníze až po vyzvednutí knihy.</span>
      </aside>`;

    const paintTimer = () => {
      const clock = document.getElementById("pay-clock");
      if (!clock) return;
      const left = state.left;
      const expired = left === 0;
      clock.textContent = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
      document.getElementById("pay-bar").style.width = `${Math.min(100, (left / PAY_SECONDS) * 100)}%`;
      document.getElementById("pay-button").disabled = expired || items().length === 0;
      const key = expired ? "expired" : left <= WARN_SECONDS ? "warn" : "";
      if (key === warnKey) return;
      warnKey = key;
      document.getElementById("pay-warn").innerHTML = key
        ? `<p class="pay-warn"><span>${expired ? "Rezervace vypršela, knihy se vrátily do katalogu." : "Rezervace vyprší za méně než 2 minuty."}</span><button type="button" class="link-btn link-btn-light" id="pay-extend">${expired ? "Obnovit objednávku" : "Prodloužit o 15 minut"}</button></p>`
        : "";
    };

    const stopTimer = () => {
      if (timer) clearInterval(timer);
      timer = null;
    };

    const render = (focusTitle, stillMode) => {
      stopTimer();
      A.still(stillMode);
      const list = state.paid === null ? items() : [];
      const total = totalOf(list);
      const back = state.paid === null;
      const wide = VARIANT === "b" && state.step === 0;
      const body = state.step === 0 ? cartA(list) : state.step === 1 ? checkout() : payment(list, total);
      main.innerHTML = head(back) + (wide ? cartB(list, total) : `<section class="flow"><div class="flow-main">${body}</div>${summary(list, total)}</section>`);
      if (state.step === 1) errors.paint();
      if (state.step === 2 && state.paid === null) {
        warnKey = null;
        paintTimer();
        timer = setInterval(() => {
          state.left = Math.max(0, state.left - 1);
          paintTimer();
        }, 1000);
      }
      if (focusTitle) document.getElementById("page-title").focus();
    };

    const go = (i) => {
      A.pushUrl(stepUrl(i));
      state.removed = "";
      state.step = i;
      render(true, "head");
    };

    const next = () => {
      if (state.step === 0) return go(1);
      if (!errors.validate()) return;
      state.paid = null;
      state.left = PAY_SECONDS;
      state.confirmed = true;
      go(2);
    };

    const removeAt = (id) => {
      const list = items();
      const i = list.findIndex((b) => b.id === id);
      if (i === -1) return;
      const rest = list.filter((b) => b.id !== id);
      const target = rest[Math.min(i, rest.length - 1)];
      state.removed = `Odebráno z košíku: ${list[i].title}.`;
      A.cart.remove(id);
      const focusEl = document.getElementById(target ? `remove-${target.id}` : "cart-list-title");
      if (focusEl) focusEl.focus();
    };

    main.addEventListener("click", (e) => {
      const stepBtn = e.target.closest("[data-go-step]");
      if (stepBtn) return go(Number(stepBtn.dataset.goStep));
      const removeBtn = e.target.closest("[data-remove]");
      if (removeBtn) return removeAt(removeBtn.dataset.remove);
      if (e.target.closest("#cart-next")) return next();
      const modeBtn = e.target.closest("[data-mode]");
      if (modeBtn) {
        state.mode = modeBtn.dataset.mode;
        main.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === state.mode)));
        return;
      }
      if (e.target.closest("#pay-extend")) {
        state.left = state.left === 0 ? PAY_SECONDS : state.left + EXTEND_SECONDS;
        paintTimer();
        return document.getElementById("pay-button").focus();
      }
      if (e.target.closest("#pay-button")) {
        state.paid = totalOf(items());
        A.cart.clear();
        document.getElementById("page-title").focus();
      }
    });

    main.addEventListener("mousedown", (e) => {
      if (e.target.closest("#cart-next")) e.preventDefault();
    });

    main.addEventListener("input", (e) => {
      const field = e.target.dataset.field;
      if (!field) return;
      state[field] = e.target.value;
      errors.paint();
    });

    main.addEventListener("change", (e) => {
      if (e.target.id !== "co-agree") return;
      state.agree = e.target.checked;
      errors.paint();
    });

    main.addEventListener("focusout", (e) => {
      if (e.target.dataset && e.target.dataset.field) errors.show(e.target.dataset.field);
    });

    window.addEventListener("pageshow", () => {
      main.querySelectorAll("[data-field]").forEach((input) => {
        state[input.dataset.field] = input.value;
      });
      const agree = document.getElementById("co-agree");
      if (agree) state.agree = agree.checked;
    });

    window.addEventListener("popstate", () => {
      state.removed = "";
      syncStep();
      render(true, "head");
    });

    A.cart.subscribe(() => {
      syncStep();
      render(false, "all");
    });

    syncStep();
    render(false);
  });
})();
