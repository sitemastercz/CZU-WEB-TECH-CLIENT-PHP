(function () {
  "use strict";

  const A = window.App;
  const { html } = A;
  const CART = 0;
  const CHECKOUT = 1;
  const PAYMENT = 2;
  const RECEIPT = 3;
  const STEP_PARAMS = ["", "pokladna", "platba", "platba"];
  const PAY_MS = 3600 * 1000;
  const WARN_SECONDS = 120;
  const EXTEND_MS = 900 * 1000;
  const FLOW_NOTE = html`<p class="flow-note">Knihy se vkládají do EVROBOXu postupně. Kód k vyzvednutí ti přijde v SMS pro každou knihu zvlášť.</p>`;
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

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const clock = (seconds) => `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  A.boot((main) => {
    const { books } = A.catalog;
    A.cart.keep((id) => Boolean(A.findBook(id)));

    const state = {
      step: CART,
      mode: "guest",
      contact: { email: "", phone: "", agree: false },
      form: A.formState(),
      deadline: null,
      receipt: null,
      removed: "",
    };

    const items = () => books.filter((b) => A.cart.ids().includes(b.id));
    const totalOf = (list) => list.reduce((sum, b) => sum + b.price, 0);
    const secondsLeft = () => Math.max(0, Math.ceil((state.deadline - Date.now()) / 1000));
    const canGoBack = () => state.step < RECEIPT;

    const stepRange = () => {
      if (state.receipt) return [RECEIPT, RECEIPT];
      if (items().length === 0) return [CART, CART];
      const payable = state.deadline !== null && Object.keys(checkoutErrors(state.contact)).length === 0;
      return [CART, payable ? PAYMENT : CHECKOUT];
    };

    const stepUrl = (step) => {
      const sp = new URLSearchParams(location.search);
      if (STEP_PARAMS[step]) sp.set("krok", STEP_PARAMS[step]);
      else sp.delete("krok");
      const s = sp.toString();
      return s ? `kosik.html?${s}` : "kosik.html";
    };

    const syncStep = () => {
      const param = new URLSearchParams(location.search).get("krok") || "";
      state.step = clamp(Math.max(CART, STEP_PARAMS.indexOf(param)), ...stepRange());
      if (STEP_PARAMS[state.step] !== param) A.replaceUrl(stepUrl(state.step));
    };

    const readContact = () => {
      const form = document.getElementById("co-form");
      if (form) state.contact = { email: form.elements.email.value, phone: form.elements.phone.value, agree: form.elements.agree.checked };
    };

    const emptyCart = () =>
      A.emptyShelf({
        title: "Košík je prázdný",
        text: "V košíku zatím nic není. Najdi skripta podle předmětu v katalogu.",
        action: html`<a href="katalog.html" class="btn btn-accent">Do katalogu ${A.ARROW}</a>`,
      });

    const listHead = (n) =>
      html`<div class="list-head"><h2 id="cart-list-title" class="section-title" tabindex="-1">Knihy v košíku</h2><span>${A.countBooks(n)}</span></div><div role="alert">${A.cartError()}</div>`;

    const removeButton = (b) => html`<button id="remove-${b.id}" type="button" class="link-btn" data-remove="${b.id}" aria-label="Odebrat ${b.title}">Odebrat</button>`;

    const removedStatus = () => html`<span class="sr-only" role="status">${state.removed}</span>`;

    const summary = (list, total) =>
      html`<aside class="summary" aria-labelledby="summary-title">
        <div class="summary-head"><h2 id="summary-title" class="h-display summary-title">Shrnutí</h2><span class="meta-text">${A.countBooks(list.length)}</span></div>
        ${list.map((b) => A.priceRow("panel", b.title, `${b.price} Kč`))}
        ${A.priceRow("panel", "Doprava přes EVROBOX", "0 Kč")}
        ${A.priceRow("panel", "Schůzky s prodávajícím", "0")}
        ${A.priceTotal("panel", "Celkem", total)}
        ${state.step === CART && A.nextButton({ id: "cart-next", disabled: list.length === 0, label: "K pokladně" })}
        ${state.step === CHECKOUT && A.nextButton({ id: "cart-next", form: "co-form", label: "Objednat a zaplatit" })}
        <span class="sum-note">Prodávající dostane peníze až po vyzvednutí knihy.</span>
      </aside>`;

    const flow = (body, list, total) => html`<section class="flow"><div class="flow-main">${body}</div>${summary(list, total)}</section>`;

    const cartRows = (list) =>
      html`<div data-key="step-${CART}">
        ${listHead(list.length)}
        ${
          list.length > 0
            ? html`<ul class="cart-list">${list.map(
                (b) => html`<li data-key="row-${b.id}">${A.bookRow(b, { href: A.bookUrl(b.id), meta: A.bookMeta(b.code, b.fac, b.condition), children: removeButton(b) })}</li>`,
              )}</ul>`
            : emptyCart()
        }
        ${removedStatus()}
        ${FLOW_NOTE}
      </div>`;

    const cartTable = (list, total) =>
      html`<section class="ab-cart" data-key="step-${CART}">
        ${listHead(list.length)}
        ${
          list.length > 0
            ? html`<table class="ab-table">
                <thead><tr><th scope="col"><span class="sr-only">Obálka</span></th><th scope="col">Kniha</th><th scope="col">Stav</th><th scope="col">Prodávající</th><th scope="col" class="ab-num">Cena</th><th scope="col"><span class="sr-only">Odebrat</span></th></tr></thead>
                <tbody>${list.map(
                  (b) =>
                    html`<tr data-key="row-${b.id}">
                      <td class="ab-cell-cover"><a href="${A.bookUrl(b.id)}" tabindex="-1" aria-hidden="true">${A.cover(b, "thumb")}</a></td>
                      <td class="ab-cell-title"><a href="${A.bookUrl(b.id)}" class="row-title">${b.title}</a>${A.bookMeta(b.code, b.fac)}</td>
                      <td class="ab-cell-info" data-label="Stav"><span class="ab-tag">${b.condition}</span></td>
                      <td class="ab-cell-info" data-label="Prodávající">${b.seller}</td>
                      <td class="ab-cell-price ab-num"><span class="h-display">${b.price} Kč</span></td>
                      <td class="ab-cell-remove">${removeButton(b)}</td>
                    </tr>`,
                )}</tbody>
              </table>`
            : emptyCart()
        }
        ${removedStatus()}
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
        <ul class="ab-perks">${A.PERKS.map((p) => html`<li class="ab-perk"><b>${p.title}</b>${p.text}</li>`)}</ul>
        ${FLOW_NOTE}
      </section>`;

    const stepper = (labels) =>
      html`<nav class="ab-stepper" aria-label="Kroky objednávky"><ol>${labels.map((label, i) => {
        const current = Math.min(state.step, PAYMENT);
        const cls = i === current ? "ab-step ab-step-now" : i < current ? "ab-step ab-step-done" : "ab-step";
        const content = html`<span class="ab-step-n">${i + 1}</span><span class="ab-step-label">${label}</span>`;
        if (canGoBack() && i < current) return html`<li><button type="button" class="${cls}" data-go-step="${i}" aria-label="Zpět na krok ${i + 1}: ${label}">${content}</button></li>`;
        return html`<li><span class="${cls}"${A.attrs({ "aria-current": i === current && "step" })}>${content}</span></li>`;
      })}</ol></nav>`;

    const VARIANTS = {
      a: {
        labels: ["Košík", "Pokladna", "Platba"],
        progress: (labels) => ({
          aside: A.steps({ labels, current: Math.min(state.step, PAYMENT), back: canGoBack(), prev: state.step === CART ? { href: "katalog.html" } : canGoBack() ? { step: state.step - 1 } : null }),
        }),
        cart: (list, total) => flow(cartRows(list), list, total),
      },
      b: {
        labels: ["Košík", "Kontakt", "Platba"],
        progress: (labels) => ({ below: stepper(labels) }),
        cart: cartTable,
      },
    };
    const variant = VARIANTS[document.documentElement.dataset.abKosik] || VARIANTS.a;

    const stepTitle = () => (state.step === RECEIPT ? "Zaplaceno" : variant.labels[state.step]);
    const pageTitle = () => (state.step === CART ? "Košík" : `${stepTitle()} – Košík`);

    const head = () => {
      const { aside, below } = variant.progress(variant.labels);
      const current = Math.min(state.step, PAYMENT);
      const title = stepTitle();
      return html`${A.pageHead({ crumbs: A.stepCrumbs(variant.labels, current, canGoBack()), title, aside })}${below}`;
    };

    const checkout = () => {
      const errors = A.shownErrors(state.form, checkoutErrors(state.contact));
      return html`<form class="form" id="co-form" novalidate data-key="step-${CHECKOUT}">
        <div class="modes" role="group" aria-label="Způsob nákupu">
          ${MODES.map(([key, title, sub]) => html`<button type="button" class="mode" data-mode="${key}" aria-pressed="${String(state.mode === key)}"><span class="h-display mode-title">${title}</span><span>${sub}</span></button>`)}
        </div>
        <div class="field">
          <label for="co-email" class="field-label">E-MAIL</label>
          <input id="co-email" name="email" type="email" autocomplete="email" required value="${state.contact.email}" placeholder="např. jmeno@studenti.czu.cz" class="input"${A.fieldAttrs("co-email", errors.email, true)}>
          <span id="co-email-hint" class="field-hint">Sem pošleme potvrzení a odkaz na stav objednávky.</span>
          ${A.fieldError("co-email", errors.email)}
        </div>
        <div class="field">
          <label for="co-phone" class="field-label">TELEFON PRO SMS Z EVROBOXU</label>
          <input id="co-phone" name="phone" type="tel" autocomplete="tel" required value="${state.contact.phone}" placeholder="např. +420 777 123 456" class="input input-mono"${A.fieldAttrs("co-phone", errors.phone, true)}>
          <span id="co-phone-hint" class="field-hint">Prodávající uvidí číslo až po zaplacení.</span>
          ${A.fieldError("co-phone", errors.phone)}
        </div>
        <div class="field">
          <label class="check" id="co-agree-label">
            <input id="co-agree" name="agree" type="checkbox" required class="check-input"${A.attrs({ checked: state.contact.agree })}${A.fieldAttrs("co-agree", errors.agree)}>
            <span class="check-box" aria-hidden="true">✓</span>
            <span>Souhlasím s <a href="obchodni-podminky.html">obchodními podmínkami</a> a zpracováním osobních údajů.</span>
          </label>
          ${A.fieldError("co-agree", errors.agree)}
        </div>
        <p class="sr-only" aria-live="polite" id="co-live">${state.form.live}</p>
        <p class="flow-note flow-note-line">Po potvrzení máš <b>1 hodinu</b> na zaplacení. Pak se objednávka zruší a knihy se vrátí do katalogu.</p>
      </form>`;
    };

    const payment = (list, total) => {
      const left = secondsLeft();
      const expired = left === 0;
      return html`<div class="pay" data-key="step-${PAYMENT}">
        <div class="pay-timer">
          <div class="pay-timer-top">
            <div class="pay-timer-text"><span class="field-label">ZAPLAŤ DO</span><span>Pak se objednávka zruší.</span></div>
            <span class="h-display pay-clock" role="timer" id="pay-clock">${clock(left)}</span>
          </div>
          <div class="pay-bar" aria-hidden="true"><div class="pay-bar-fill" id="pay-bar" style="width: ${Math.min(100, (left * 1000 * 100) / PAY_MS)}%"></div></div>
          <div role="alert" id="pay-warn">${
            left <= WARN_SECONDS &&
            html`<p class="pay-warn"><span>${expired ? "Rezervace vypršela, knihy se vrátily do katalogu." : "Rezervace vyprší za méně než 2 minuty."}</span><button type="button" class="link-btn link-btn-light" id="pay-extend">${expired ? "Obnovit objednávku" : "Prodloužit o 15 minut"}</button></p>`
          }</div>
        </div>
        <div class="pay-card">
          <div class="pay-card-art" aria-hidden="true"><span class="pay-card-chip"></span><span class="mono">•••• •••• •••• ••••</span></div>
          <div class="pay-card-body">
            <span class="h-display pay-card-title">Kartou, Apple Pay nebo Google Pay</span>
            <span>Platbu zpracuje zabezpečená brána Stripe. Číslo karty u nás neukládáme.</span>
            <button type="button" class="btn btn-dark btn-lg" id="pay-button"${A.attrs({ disabled: expired || list.length === 0 })}>Zaplatit <span class="no-caps">${total} Kč</span> ${A.ARROW}</button>
          </div>
        </div>
        <p class="flow-note">Potvrzení ti přijde e-mailem. Kód k vyzvednutí pošleme SMS, až prodávající vloží knihu do EVROBOXu.</p>
      </div>`;
    };

    const receipt = () =>
      html`<div class="pay" data-key="step-${RECEIPT}">
        <div class="pay-done">
          <h2 class="h-display h2">ZAPLACENO.</h2>
          <p>Platba ${state.receipt.total} Kč proběhla. Potvrzení jsme poslali na ${state.receipt.email}. Prodávající má 48 hodin na vložení knihy do EVROBOXu.</p>
          <div class="btn-row">
            <a href="ucet.html?tab=nakupy" class="btn btn-accent btn-lg">Moje nákupy ${A.ARROW}</a>
            <a href="katalog.html" class="btn btn-outline btn-lg">Do katalogu</a>
          </div>
        </div>
      </div>`;

    const view = () => {
      const list = items();
      const total = totalOf(list);
      if (state.step === CART) return html`${head()}${variant.cart(list, total)}`;
      if (state.step === CHECKOUT) return html`${head()}${flow(checkout(), list, total)}`;
      if (state.step === PAYMENT) return html`${head()}${flow(payment(list, total), list, total)}`;
      return html`${head()}${flow(receipt(), [], state.receipt.total)}`;
    };

    let timer = null;

    const render = () => {
      A.setTitle(pageTitle());
      A.morph(main, view());
      clearTimeout(timer);
      if (state.step === PAYMENT && secondsLeft() > 0) timer = setTimeout(render, (state.deadline - Date.now()) % 1000 || 1000);
    };

    const go = (step) => {
      A.pushUrl(stepUrl(step));
      Object.assign(state, { step, removed: "" });
      render();
      A.focus("page-title");
    };

    const submitCheckout = () => {
      readContact();
      const invalid = A.submitForm(state.form, checkoutErrors(state.contact));
      if (invalid) {
        render();
        return A.focus(`co-${invalid}`);
      }
      state.deadline = Date.now() + PAY_MS;
      go(PAYMENT);
    };

    const remove = (id) => {
      const list = items();
      const i = list.findIndex((b) => b.id === id);
      if (i === -1) return;
      const rest = list.filter((b) => b.id !== id);
      const target = rest[Math.min(i, rest.length - 1)];
      state.removed = `Odebráno z košíku: ${list[i].title}.`;
      A.cart.remove(id);
      A.focus(target ? `remove-${target.id}` : "cart-list-title");
    };

    A.clicks(main, {
      "[data-go-step]": (el) => go(Number(el.dataset.goStep)),
      "[data-remove]": (el) => remove(el.dataset.remove),
      "#cart-next:not([form])": () => go(CHECKOUT),
      "[data-mode]": (el) => {
        state.mode = el.dataset.mode;
        render();
      },
      "#pay-extend": () => {
        state.deadline = secondsLeft() === 0 ? Date.now() + PAY_MS : state.deadline + EXTEND_MS;
        render();
        A.focus("pay-button");
      },
      "#pay-button": () => {
        if (secondsLeft() === 0) return render();
        state.receipt = { total: totalOf(items()), email: state.contact.email };
        A.cart.clear();
        A.focus("page-title");
      },
    });

    main.addEventListener("mousedown", (e) => {
      if (e.target.closest("#cart-next")) e.preventDefault();
    });

    main.addEventListener("submit", (e) => {
      e.preventDefault();
      submitCheckout();
    });

    main.addEventListener("input", (e) => {
      if (!e.target.form || e.target.form.id !== "co-form") return;
      readContact();
      render();
    });

    main.addEventListener("focusout", (e) => {
      if (state.step !== CHECKOUT || !e.target.name || !e.target.form || e.target.form.id !== "co-form") return;
      readContact();
      state.form.touched[e.target.name] = true;
      render();
    });

    window.addEventListener("popstate", () => {
      state.removed = "";
      syncStep();
      render();
      A.focus("page-title");
    });

    A.cart.subscribe(() => {
      syncStep();
      render();
    });

    syncStep();
    render();
  });
})();
