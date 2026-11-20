(function () {
  "use strict";

  const catalog = window.CATALOG || null;
  const SITE_NAME = "inzertio";
  const main = () => document.getElementById("obsah");

  const esc = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

  const countBooks = (n) => {
    if (n === 1) return "1 kniha";
    if (n >= 2 && n <= 4) return `${n} knihy`;
    return `${n} knih`;
  };

  const bookUrl = (id) => `kniha.html?id=${encodeURIComponent(id)}`;
  const facultyUrl = (code) => `katalog.html?fakulta=${encodeURIComponent(code)}`;
  const findBook = (id) => (catalog ? catalog.books.find((b) => b.id === id) : undefined);

  const CONDITIONS = ["Jako nová", "Zachovalá", "Používaná", "Poškozená"];
  const SELLERS = ["Tereza N.", "Jakub K.", "Anna S.", "Martin D.", "Eliška V."];
  const offer = (book) => {
    const i = Math.max(0, catalog.books.indexOf(book));
    return { condition: CONDITIONS[i % CONDITIONS.length], seller: SELLERS[i % SELLERS.length] };
  };

  const PERKS = [
    { title: "Bezpečná platba", text: "Prodávající dostane peníze až po vyzvednutí." },
    { title: "EVROBOX", text: "Vyzvedneš kódem z SMS do 3 dnů." },
    { title: "Bez registrace", text: "Stačí e-mail a telefon." },
  ];

  const FEE_RATE = 0.05;
  const fee = (price) => Math.round(price * FEE_RATE);
  const payout = (price) => price - fee(price);
  const sanitizePrice = (value) => value.replace(/\D/g, "").slice(0, 5);

  const coverImg = (src, cls, alt, priority) =>
    `<img class="${cls}" src="${esc(src)}" alt="${esc(alt || "")}"${alt ? "" : ' aria-hidden="true"'}${priority ? ' fetchpriority="high"' : ' loading="lazy"'} width="570" height="829">`;

  const cover = (book, size) => {
    if (size === "thumb") {
      return book.cover
        ? coverImg(book.cover, "book-thumb book-thumb-img")
        : `<span class="book-thumb cover-accent" aria-hidden="true"><span class="book-thumb-title">${esc(book.title)}</span><span class="book-thumb-fac">${esc(book.fac)}</span></span>`;
    }
    const inner = book.cover
      ? coverImg(book.cover, "book-cover book-cover-img")
      : `<span class="book-cover cover-accent"><span class="h-display book-cover-title">${esc(book.title)}</span><span class="book-cover-meta">${esc(book.fac)}</span></span>`;
    return `<span class="book-frame" aria-hidden="true">${inner}</span>`;
  };

  const bookMeta = (...parts) =>
    `<span class="book-meta">${parts.filter((p) => p !== null && p !== undefined && p !== "").map((p) => `<span>${esc(p)}</span>`).join("")}</span>`;

  const bookCard = (book) =>
    `<a href="${bookUrl(book.id)}" class="book">${cover(book)}<span class="book-title" title="${esc(book.title)}">${esc(book.title)}</span>${bookMeta(book.code, book.fac)}<span class="h-display book-price">${book.price} Kč</span></a>`;

  const bookGrid = (books) => `<ul class="books books-cat">${books.map((b) => `<li>${bookCard(b)}</li>`).join("")}</ul>`;

  const bookRow = (book, { href, meta, children = "", aside = "" } = {}) => {
    const thumb = cover(book, "thumb");
    const title = href ? `<a href="${href}" class="row-title">${esc(book.title)}</a>` : `<span class="row-title">${esc(book.title)}</span>`;
    return `<div class="row">${href ? `<a href="${href}" tabindex="-1" aria-hidden="true">${thumb}</a>` : thumb}<div class="row-body">${title}${meta || bookMeta(book.code, book.fac)}<span class="h-display row-price-sm">${book.price} Kč</span>${children}</div>${aside}</div>`;
  };

  const emptyShelf = ({ title = "Polička je prázdná", text, action }) =>
    `<div class="empty"><h2 class="h-display empty-title">${esc(title)}</h2><span>${esc(text)}</span>${action}</div>`;

  const crumbs = (items, small) =>
    `<nav aria-label="Drobečková navigace" class="${small ? "crumbs crumbs-sm" : "crumbs"}"><ol>${items
      .map((c, i) => {
        const sep = i > 0 ? '<span aria-hidden="true">›</span>' : "";
        if (c.href) return `<li>${sep}<a href="${c.href}">${esc(c.label)}</a></li>`;
        if (c.step !== undefined) return `<li>${sep}<button type="button" class="crumb-btn" data-go-step="${c.step}">${esc(c.label)}</button></li>`;
        return `<li>${sep}<span class="accent"${i === items.length - 1 ? ' aria-current="page"' : ""}>${esc(c.label)}</span></li>`;
      })
      .join("")}</ol></nav>`;

  const pageHead = ({ crumbs: items, title, aside }) =>
    `<section class="page-head rule"><div class="page-head-main">${crumbs(items)}<h1 id="page-title" class="h-display page-title" tabindex="-1">${esc(title)}</h1></div>${aside ? `<div class="page-head-aside">${aside}</div>` : ""}</section>`;

  const PREV_CHIP = '<span class="step-chip-n" aria-hidden="true">←</span><span class="step-chip-label">Zpět</span>';

  const steps = ({ labels, current, back, prev }) => {
    const list = `<ol class="steps-nav" aria-label="Kroky">${labels
      .map((label, i) => {
        const state = i === current ? "now" : i < current ? "done" : "todo";
        const content = `<span class="step-chip-n">0${i + 1}</span><span class="step-chip-label">${esc(label)}</span>`;
        if (back && i < current) return `<li><button type="button" class="step-chip step-chip-${state}" data-go-step="${i}" aria-label="Zpět na krok ${i + 1}: ${esc(label)}">${content}</button></li>`;
        return `<li><span class="step-chip step-chip-${state}"${i === current ? ' aria-current="step"' : ""}>${content}</span></li>`;
      })
      .join("")}</ol>`;
    if (!prev) return list;
    const prevChip = prev.href
      ? `<a href="${prev.href}" class="step-chip step-chip-back">${PREV_CHIP}</a>`
      : `<button type="button" class="step-chip step-chip-back" data-go-step="${prev.step}">${PREV_CHIP}</button>`;
    return `<div class="steps-wrap">${prevChip}${list}</div>`;
  };

  const stepCrumbs = (labels, current, back) => [
    { label: "Úvod", href: "index.html" },
    ...labels.slice(0, current + 1).map((label, i) => (back && i < current ? { label, step: i } : { label })),
  ];

  const PRICE_CLS = {
    card: { row: "calc-row", rowLast: "calc-row calc-row-last", label: "", dots: "dots", val: "calc-val", total: "calc-total", totalVal: "h-display calc-payout", input: "calc-input" },
    panel: { row: "sum-row", rowLast: "sum-row", label: "sum-label", dots: "dots dots-light", val: "sum-val", total: "sum-total", totalVal: "h-display sum-total-val", input: "price-input" },
  };

  const priceRow = (variant, label, value, { htmlFor, last, valAttr = "" } = {}) => {
    const c = PRICE_CLS[variant];
    const cls = c.label ? ` class="${c.label}"` : "";
    const labelHtml = htmlFor ? `<label for="${htmlFor}"${cls}>${label}</label>` : `<span${cls}>${label}</span>`;
    return `<div class="${last ? c.rowLast : c.row}">${labelHtml}<span class="${c.dots}" aria-hidden="true"></span><span class="${c.val}"${valAttr}>${value}</span></div>`;
  };

  const priceTotal = (variant, label, value, { live, valAttr = "" } = {}) => {
    const c = PRICE_CLS[variant];
    return `<div class="${c.total}"${live ? ' aria-live="polite"' : ""}><span class="h-display">${esc(label)}</span><span class="${c.totalVal}"${valAttr}>${value} Kč</span></div>`;
  };

  const payoutRows = ({ variant, inputId, price, totalLabel, withMeetings, placeholder }) => {
    const p = Number(price);
    const input = `<input id="${inputId}" inputmode="numeric" autocomplete="off" value="${esc(price)}"${placeholder ? ` placeholder="${esc(placeholder)}"` : ""} class="${PRICE_CLS[variant].input}"> Kč`;
    return (
      priceRow(variant, "Kupující zaplatí", input, { htmlFor: inputId }) +
      priceRow(variant, "Provize webu (5 %)", `−${fee(p)} Kč`, { valAttr: " data-fee" }) +
      priceRow(variant, "Poštovné", "0 Kč") +
      (withMeetings ? priceRow(variant, "Schůzky s kupujícím", "0", { last: true }) : "") +
      priceTotal(variant, totalLabel, payout(p), { live: true, valAttr: " data-payout" })
    );
  };

  const bindPayout = (root, inputId, onChange) => {
    const input = root.querySelector(`#${inputId}`);
    input.addEventListener("input", () => {
      input.value = sanitizePrice(input.value);
      const p = Number(input.value);
      root.querySelector("[data-fee]").textContent = `−${fee(p)} Kč`;
      root.querySelector("[data-payout]").textContent = `${payout(p)} Kč`;
      if (onChange) onChange(input.value);
    });
    return input;
  };

  const nextButton = ({ id, dark, disabled, label }) =>
    `<button type="button" id="${id}" class="btn ${dark ? "btn-dark" : "btn-accent"} btn-lg btn-block"${disabled ? " disabled" : ""}><span>${esc(label)}</span><span aria-hidden="true">→</span></button>`;

  const CART_KEY = "inzertio-cart";
  const LOAD_ERROR = "Uložený košík se nepodařilo načíst. Přidej knihy znovu.";
  const SAVE_ERROR = "Košík se nepodařilo uložit. Zkontroluj, jestli prohlížeč povoluje ukládání dat webů.";

  const cart = (() => {
    const listeners = new Set();
    let cache = null;
    let loadError = "";
    let saveError = "";
    const notify = () => listeners.forEach((l) => l());

    const read = () => {
      if (cache) return cache;
      try {
        const parsed = JSON.parse(localStorage.getItem(CART_KEY) ?? "[]");
        if (!Array.isArray(parsed)) throw new Error("Košík v prohlížeči není pole.");
        const ids = parsed.filter((x) => typeof x === "string");
        if (ids.length !== parsed.length) console.error(`Košík v prohlížeči obsahoval ${parsed.length - ids.length} neplatných položek, zahozeny.`);
        cache = ids;
      } catch (e) {
        console.error("Košík se nepodařilo načíst z prohlížeče.", e);
        cache = [];
        loadError = LOAD_ERROR;
      }
      return cache;
    };

    const write = (ids) => {
      cache = ids;
      try {
        localStorage.setItem(CART_KEY, JSON.stringify(ids));
        saveError = "";
        loadError = "";
      } catch (e) {
        console.error("Košík se nepodařilo uložit do prohlížeče.", e);
        saveError = SAVE_ERROR;
      }
      notify();
    };

    window.addEventListener("pageshow", (e) => {
      if (!e.persisted) return;
      const before = JSON.stringify(read());
      cache = null;
      loadError = "";
      if (JSON.stringify(read()) !== before) notify();
    });

    window.addEventListener("storage", (e) => {
      if (e.key !== null && e.key !== CART_KEY) return;
      cache = null;
      loadError = "";
      notify();
    });

    return {
      ids: read,
      add: (id) => {
        if (!read().includes(id)) write([...read(), id]);
      },
      remove: (id) => write(read().filter((x) => x !== id)),
      keep: (isKnown) => {
        const known = read().filter(isKnown);
        if (known.length !== read().length) write(known);
      },
      clear: () => write([]),
      error: () => saveError || loadError,
      subscribe: (l) => listeners.add(l),
    };
  })();

  const cartError = () => {
    const message = cart.error();
    return message ? `<p class="field-error">Chyba: ${esc(message)}</p>` : "";
  };

  const initCartBadge = () => {
    const link = document.querySelector("[data-cart-link]");
    if (!link) return;
    const countItems = () => cart.ids().filter((id) => !catalog || findBook(id)).length;
    let last = countItems();
    const paint = (pulse) => {
      const count = countItems();
      const old = link.querySelector(".badge");
      if (old) old.remove();
      if (count > 0) link.insertAdjacentHTML("beforeend", `<span class="${pulse ? "badge m-pulse" : "badge"}">${count}<span class="sr-only"> v košíku</span></span>`);
    };
    paint(false);
    cart.subscribe(() => {
      const count = countItems();
      paint(count > last);
      last = count;
    });
  };

  const fieldErrors = ({ fields, getErrors, live }) => {
    const shown = {};
    let submitted = false;

    const paint = () => {
      const errors = getErrors();
      fields.forEach((f) => {
        const input = document.getElementById(f.input);
        if (!input) return;
        const errId = `${f.input}-err`;
        const message = submitted || shown[f.key] ? errors[f.key] : undefined;
        const old = document.getElementById(errId);
        if (old) old.remove();
        if (message) {
          const span = document.createElement("span");
          span.id = errId;
          span.className = "field-error";
          span.textContent = `Chyba: ${message}`;
          document.querySelector(f.after).insertAdjacentElement("afterend", span);
          input.setAttribute("aria-invalid", "true");
        } else {
          input.removeAttribute("aria-invalid");
        }
        const described = [message ? errId : "", f.hint || ""].filter(Boolean).join(" ");
        if (described) input.setAttribute("aria-describedby", described);
        else input.removeAttribute("aria-describedby");
      });
    };

    return {
      paint,
      show: (key) => {
        shown[key] = true;
        paint();
      },
      validate: () => {
        const errors = getErrors();
        const keys = fields.map((f) => f.key).filter((k) => errors[k]);
        const liveEl = document.querySelector(live);
        if (keys.length === 0) {
          if (liveEl) liveEl.textContent = "";
          return true;
        }
        submitted = true;
        paint();
        const text = `Formulář obsahuje ${keys.length === 1 ? "chybu" : "chyby"}: ${keys.map((k) => errors[k]).join(" ")}`;
        if (liveEl) liveEl.textContent = liveEl.textContent === text ? `${text} ` : text;
        document.getElementById(fields.find((f) => f.key === keys[0]).input).focus();
        return false;
      },
      reset: () => {
        Object.keys(shown).forEach((k) => delete shown[k]);
        submitted = false;
        const liveEl = document.querySelector(live);
        if (liveEl) liveEl.textContent = "";
      },
    };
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
    main().innerHTML =
      pageHead({ crumbs: [{ label: "Úvod", href: "index.html" }, { label: "Nenalezeno" }], title: "Stránka nenalezena" }) +
      '<div class="prose"><p class="lead">Tahle kniha nebo stránka neexistuje. Možná už byla prodaná, nebo je v adrese překlep.</p><a href="katalog.html" class="btn btn-dark">Zpět do katalogu <span aria-hidden="true">→</span></a></div>';
  };

  const renderError = () => {
    setTitle("Chyba");
    noIndex();
    main().innerHTML =
      pageHead({ crumbs: [{ label: "Úvod", href: "index.html" }, { label: "Chyba" }], title: "Něco se pokazilo" }) +
      '<div class="prose" role="alert"><p class="lead">Stránku se teď nepodařilo načíst. Zkus to prosím znovu za chvíli.</p><button type="button" class="btn btn-dark" id="error-retry">Zkusit znovu</button></div>';
    document.getElementById("error-retry").addEventListener("click", () => location.reload());
  };

  const boot = (render, { needsData = true } = {}) => {
    try {
      if (needsData && !catalog) throw new Error("Data katalogu se nenačetla.");
      render(main());
    } catch (e) {
      console.error("Chyba stránky", e);
      renderError();
    }
  };

  const still = (mode) => {
    if (mode) main().dataset.still = mode;
    else delete main().dataset.still;
  };

  const setUrl = (method, url) => {
    try {
      history[method](null, "", url);
    } catch (e) {
      console.error("Adresu se nepodařilo upravit.", e);
    }
  };
  const replaceUrl = (url) => setUrl("replaceState", url);
  const pushUrl = (url) => setUrl("pushState", url);

  const CONSENT_KEY = "inzertio-consent";

  const initCookieBanner = () => {
    const readChoice = () => {
      try {
        return localStorage.getItem(CONSENT_KEY);
      } catch (e) {
        console.error("Volbu cookies se nepodařilo načíst.", e);
        return null;
      }
    };

    const close = (banner, observer) => {
      observer.disconnect();
      document.documentElement.style.removeProperty("--cookie-banner-h");
      banner.setAttribute("data-leaving", "true");
      banner.inert = true;
      setTimeout(() => banner.remove(), 250);
    };

    const show = () => {
      if (document.querySelector(".cookie-banner")) return;
      const skip = document.querySelector(".skip-link");
      if (!skip) return;
      skip.insertAdjacentHTML(
        "afterend",
        `<div class="cookie-banner" role="dialog" aria-modal="false" aria-labelledby="cookie-title" aria-describedby="cookie-desc">
          <div class="cookie-banner-card">
            <div class="cookie-banner-head">
              <h2 id="cookie-title" class="cookie-banner-title">Cookies na inzertiu</h2>
              <p id="cookie-desc" class="cookie-banner-desc">Košík a tvoje nastavení ukládáme do úložiště prohlížeče. Analytické nástroje zapneme jen s tvým souhlasem, v této verzi webu zatím žádné neběží.</p>
            </div>
            <div class="cookie-banner-actions">
              <button type="button" class="btn btn-dark btn-sm" data-consent="rejected">Odmítnout vše</button>
              <button type="button" class="btn btn-dark btn-sm" data-consent="accepted">Přijmout vše</button>
              <a href="cookies.html" class="btn btn-outline btn-sm">Více o cookies</a>
            </div>
          </div>
        </div>`,
      );
      const banner = document.querySelector(".cookie-banner");
      const observer = new ResizeObserver(() => document.documentElement.style.setProperty("--cookie-banner-h", `${banner.offsetHeight}px`));
      observer.observe(banner);

      const choose = (choice) => {
        try {
          localStorage.setItem(CONSENT_KEY, choice);
        } catch (e) {
          console.error("Volbu cookies se nepodařilo uložit, lišta se příště zobrazí znovu.", e);
        }
        document.removeEventListener("keydown", onKey);
        close(banner, observer);
      };
      const onKey = (e) => {
        if (e.key === "Escape" && !e.defaultPrevented) choose("rejected");
      };
      document.addEventListener("keydown", onKey);
      banner.addEventListener("click", (e) => {
        const button = e.target.closest("[data-consent]");
        if (button) choose(button.dataset.consent);
      });
    };

    if (!readChoice()) show();

    document.addEventListener("click", (e) => {
      if (!e.target.closest("[data-consent-reset]")) return;
      try {
        localStorage.removeItem(CONSENT_KEY);
      } catch (err) {
        console.error("Volbu cookies se nepodařilo smazat.", err);
      }
      show();
      const first = document.querySelector(".cookie-banner [data-consent]");
      if (first) first.focus();
    });
  };

  try {
    initCartBadge();
  } catch (e) {
    console.error("Odznak košíku se nepodařilo vykreslit.", e);
  }

  try {
    initCookieBanner();
  } catch (e) {
    console.error("Lištu cookies se nepodařilo připravit.", e);
  }

  window.App = {
    catalog,
    PERKS,
    esc,
    countBooks,
    bookUrl,
    facultyUrl,
    findBook,
    offer,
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
    bindPayout,
    nextButton,
    cart,
    cartError,
    fieldErrors,
    setTitle,
    renderNotFound,
    boot,
    still,
    replaceUrl,
    pushUrl,
  };
})();
