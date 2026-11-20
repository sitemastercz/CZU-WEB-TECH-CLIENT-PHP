(function () {
  "use strict";

  const A = window.App;
  const { html, attrs } = A;
  const catalog = window.CATALOG || null;
  const SITE_NAME = "inzertio";
  const ARROW = html`<span aria-hidden="true">→</span>`;
  const main = () => document.getElementById("obsah");

  const PERKS = [
    { title: "Bezpečná platba", text: "Prodávající dostane peníze až po vyzvednutí." },
    { title: "EVROBOX", text: "Vyzvedneš kódem z SMS do 3 dnů." },
    { title: "Bez registrace", text: "Stačí e-mail a telefon." },
  ];

  const countBooks = (n) => {
    if (n === 1) return "1 kniha";
    if (n >= 2 && n <= 4) return `${n} knihy`;
    return `${n} knih`;
  };

  const bookUrl = (id) => `kniha.html?id=${encodeURIComponent(id)}`;
  const facultyUrl = (code) => `katalog.html?fakulta=${encodeURIComponent(code)}`;
  const findBook = (id) => (catalog ? catalog.books.find((b) => b.id === id) : undefined);

  const FEE_RATE = 0.05;
  const fee = (price) => Math.round(price * FEE_RATE);
  const payout = (price) => price - fee(price);
  const sanitizePrice = (value) => value.replace(/\D/g, "").slice(0, 5);

  const coverImg = (src, cls, { alt = "", priority = false } = {}) =>
    html`<img class="${cls}" src="${src}" alt="${alt}"${attrs({ "aria-hidden": !alt && "true", fetchpriority: priority && "high", loading: !priority && "lazy" })} width="570" height="829">`;

  const cover = (book, size) => {
    if (size === "thumb") {
      return book.cover
        ? coverImg(book.cover, "book-thumb book-thumb-img")
        : html`<span class="book-thumb cover-accent" aria-hidden="true"><span class="book-thumb-title">${book.title}</span><span class="book-thumb-fac">${book.fac}</span></span>`;
    }
    const inner = book.cover
      ? coverImg(book.cover, "book-cover book-cover-img")
      : html`<span class="book-cover cover-accent"><span class="h-display book-cover-title">${book.title}</span><span class="book-cover-meta">${book.fac}</span></span>`;
    return html`<span class="book-frame" aria-hidden="true">${inner}</span>`;
  };

  const bookMeta = (...parts) => html`<span class="book-meta">${parts.filter((p) => p !== null && p !== undefined && p !== "").map((p) => html`<span>${p}</span>`)}</span>`;

  const bookCard = (book) =>
    html`<a href="${bookUrl(book.id)}" class="book">${cover(book)}<span class="book-title" title="${book.title}">${book.title}</span>${bookMeta(book.code, book.fac)}<span class="h-display book-price">${book.price} Kč</span></a>`;

  const bookGrid = (books) => html`<ul class="books books-cat">${books.map((b) => html`<li data-key="book-${b.id}">${bookCard(b)}</li>`)}</ul>`;

  const bookRow = (book, { href, meta, children, aside } = {}) => {
    const thumb = cover(book, "thumb");
    return html`<div class="row">${href ? html`<a href="${href}" tabindex="-1" aria-hidden="true">${thumb}</a>` : thumb}<div class="row-body">${
      href ? html`<a href="${href}" class="row-title">${book.title}</a>` : html`<span class="row-title">${book.title}</span>`
    }${meta || bookMeta(book.code, book.fac)}<span class="h-display row-price-sm">${book.price} Kč</span>${children}</div>${aside}</div>`;
  };

  const emptyShelf = ({ title = "Polička je prázdná", text, action }) => html`<div class="empty"><h2 class="h-display empty-title">${title}</h2><span>${text}</span>${action}</div>`;

  const crumbs = (items, small) =>
    html`<nav aria-label="Drobečková navigace" class="${small ? "crumbs crumbs-sm" : "crumbs"}"><ol>${items.map((c, i) => {
      const sep = i > 0 && html`<span aria-hidden="true">›</span>`;
      if (c.href) return html`<li>${sep}<a href="${c.href}">${c.label}</a></li>`;
      if (c.step !== undefined) return html`<li>${sep}<button type="button" class="crumb-btn" data-go-step="${c.step}">${c.label}</button></li>`;
      return html`<li>${sep}<span class="accent"${attrs({ "aria-current": i === items.length - 1 && "page" })}>${c.label}</span></li>`;
    })}</ol></nav>`;

  const pageHead = ({ crumbs: items, title, aside }) =>
    html`<section class="page-head rule"><div class="page-head-main">${crumbs(items)}<h1 id="page-title" class="h-display page-title" tabindex="-1">${title}</h1></div>${
      aside && html`<div class="page-head-aside">${aside}</div>`
    }</section>`;

  const PREV_CHIP = html`<span class="step-chip-n" aria-hidden="true">←</span><span class="step-chip-label">Zpět</span>`;

  const steps = ({ labels, current, back, prev }) => {
    const list = html`<ol class="steps-nav" aria-label="Kroky">${labels.map((label, i) => {
      const cls = `step-chip step-chip-${i === current ? "now" : i < current ? "done" : "todo"}`;
      const content = html`<span class="step-chip-n">0${i + 1}</span><span class="step-chip-label">${label}</span>`;
      if (back && i < current) return html`<li><button type="button" class="${cls}" data-go-step="${i}" aria-label="Zpět na krok ${i + 1}: ${label}">${content}</button></li>`;
      return html`<li><span class="${cls}"${attrs({ "aria-current": i === current && "step" })}>${content}</span></li>`;
    })}</ol>`;
    if (!prev) return list;
    const prevChip = prev.href
      ? html`<a href="${prev.href}" class="step-chip step-chip-back">${PREV_CHIP}</a>`
      : html`<button type="button" class="step-chip step-chip-back" data-go-step="${prev.step}">${PREV_CHIP}</button>`;
    return html`<div class="steps-wrap">${prevChip}${list}</div>`;
  };

  const stepCrumbs = (labels, current, back) => [
    { label: "Úvod", href: "index.html" },
    ...labels.slice(0, current + 1).map((label, i) => (back && i < current ? { label, step: i } : { label })),
  ];

  const PRICE_CLS = {
    card: { row: "calc-row", rowLast: "calc-row calc-row-last", label: "", dots: "dots", val: "calc-val", total: "calc-total", totalVal: "h-display calc-payout", input: "calc-input" },
    panel: { row: "sum-row", rowLast: "sum-row", label: "sum-label", dots: "dots dots-light", val: "sum-val", total: "sum-total", totalVal: "h-display sum-total-val", input: "price-input" },
  };

  const priceRow = (variant, label, value, { htmlFor, last } = {}) => {
    const c = PRICE_CLS[variant];
    const labelAttrs = attrs({ class: c.label, for: htmlFor });
    return html`<div class="${last ? c.rowLast : c.row}">${htmlFor ? html`<label${labelAttrs}>${label}</label>` : html`<span${labelAttrs}>${label}</span>`}<span class="${c.dots}" aria-hidden="true"></span><span class="${c.val}">${value}</span></div>`;
  };

  const priceTotal = (variant, label, value, { live, payout: isPayout } = {}) => {
    const c = PRICE_CLS[variant];
    return html`<div class="${c.total}"${attrs({ "aria-live": live && "polite" })}><span class="h-display">${label}</span><span class="${c.totalVal}"${attrs({ "data-payout": isPayout })}>${value} Kč</span></div>`;
  };

  const fieldAttrs = (id, error, hint) => attrs({ "aria-invalid": error && "true", "aria-describedby": [error && `${id}-err`, hint && `${id}-hint`].filter(Boolean).join(" ") });

  const fieldError = (id, error) => error && html`<span id="${id}-err" class="field-error">Chyba: ${error}</span>`;

  const payoutRows = ({ variant, inputId, price, totalLabel, withMeetings, placeholder, error }) => {
    const p = Number(price);
    const input = html`<input id="${inputId}" inputmode="numeric" autocomplete="off" value="${price}" class="${PRICE_CLS[variant].input}" data-price${attrs({ placeholder })}${fieldAttrs(inputId, error)}> Kč`;
    return html`${priceRow(variant, "Kupující zaplatí", input, { htmlFor: inputId })}${priceRow(variant, "Provize webu (5 %)", `−${fee(p)} Kč`)}${priceRow(variant, "Poštovné", "0 Kč")}${
      withMeetings && priceRow(variant, "Schůzky s kupujícím", "0", { last: true })
    }${priceTotal(variant, totalLabel, payout(p), { live: true, payout: true })}`;
  };

  const readPrice = (input) => {
    input.value = sanitizePrice(input.value);
    return input.value;
  };

  const nextButton = ({ id, dark, disabled, label, form }) =>
    html`<button type="${form ? "submit" : "button"}" id="${id}" data-key="${id}-${form || "button"}" class="btn ${dark ? "btn-dark" : "btn-accent"} btn-lg btn-block"${attrs({ form, disabled })}><span>${label}</span>${ARROW}</button>`;

  const cartError = () => {
    const message = A.cart.error();
    return message && html`<p class="field-error">Chyba: ${message}</p>`;
  };

  const formState = () => ({ touched: {}, submitted: false, live: "" });

  const shownErrors = (form, errors) => Object.fromEntries(Object.entries(errors).filter(([key]) => form.submitted || form.touched[key]));

  const submitForm = (form, errors) => {
    const messages = Object.values(errors);
    if (messages.length === 0) {
      form.live = "";
      return null;
    }
    const text = `Formulář obsahuje ${messages.length === 1 ? "chybu" : "chyby"}: ${messages.join(" ")}`;
    form.submitted = true;
    form.live = form.live === text ? `${text} ` : text;
    return Object.keys(errors)[0];
  };

  const setTitle = (title) => {
    document.title = `${title} – ${SITE_NAME}`;
  };

  const noIndex = () => {
    if (document.querySelector('meta[name="robots"]')) return;
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex";
    document.head.append(meta);
  };

  const renderNotFound = () => {
    setTitle("Stránka nenalezena");
    noIndex();
    A.morph(
      main(),
      html`${pageHead({ crumbs: [{ label: "Úvod", href: "index.html" }, { label: "Nenalezeno" }], title: "Stránka nenalezena" })}
        <div class="prose">
          <p class="lead">Tahle kniha nebo stránka neexistuje. Možná už byla prodaná, nebo je v adrese překlep.</p>
          <a href="katalog.html" class="btn btn-dark">Zpět do katalogu ${ARROW}</a>
        </div>`,
    );
  };

  const renderError = () => {
    setTitle("Chyba");
    noIndex();
    A.morph(
      main(),
      html`${pageHead({ crumbs: [{ label: "Úvod", href: "index.html" }, { label: "Chyba" }], title: "Něco se pokazilo" })}
        <div class="prose" role="alert">
          <p class="lead">Stránku se teď nepodařilo načíst. Zkus to prosím znovu za chvíli.</p>
          <button type="button" class="btn btn-dark" id="error-retry">Zkusit znovu</button>
        </div>`,
    );
    document.getElementById("error-retry").addEventListener("click", () => location.reload());
  };

  const boot = (start, { needsData = true } = {}) => {
    try {
      if (needsData && !catalog) throw new Error("Data katalogu se nenačetla.");
      start(main());
    } catch (e) {
      console.error("Chyba stránky", e);
      renderError();
    }
  };

  const setUrl = (method, url) => {
    try {
      history[method](null, "", url);
    } catch (e) {
      console.error("Adresu se nepodařilo upravit.", e);
    }
  };

  Object.assign(A, {
    catalog,
    ARROW,
    PERKS,
    countBooks,
    bookUrl,
    facultyUrl,
    findBook,
    payout,
    coverImg,
    cover,
    bookMeta,
    bookGrid,
    bookRow,
    emptyShelf,
    crumbs,
    pageHead,
    steps,
    stepCrumbs,
    priceRow,
    priceTotal,
    payoutRows,
    readPrice,
    nextButton,
    cartError,
    formState,
    shownErrors,
    submitForm,
    fieldAttrs,
    fieldError,
    setTitle,
    renderNotFound,
    boot,
    replaceUrl: (url) => setUrl("replaceState", url),
    pushUrl: (url) => setUrl("pushState", url),
  });
})();
