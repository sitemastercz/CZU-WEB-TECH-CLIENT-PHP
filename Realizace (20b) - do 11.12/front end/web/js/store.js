(function () {
  "use strict";

  const CART_KEY = "inzertio-cart";
  const LOAD_ERROR = "Uložený košík se nepodařilo načíst. Přidej knihy znovu.";
  const SAVE_ERROR = "Košík se nepodařilo uložit. Zkontroluj, jestli prohlížeč povoluje ukládání dat webů.";

  const listeners = new Set();
  let cache = null;
  let loadError = "";
  let saveError = "";
  const notify = () =>
    listeners.forEach((listener) => {
      try {
        listener();
      } catch (e) {
        console.error("Změnu košíku se nepodařilo vykreslit.", e);
      }
    });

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

  const reload = () => {
    const before = JSON.stringify([read(), loadError]);
    cache = null;
    loadError = "";
    if (JSON.stringify([read(), loadError]) !== before) notify();
  };

  window.addEventListener("pageshow", (e) => {
    if (e.persisted) reload();
  });

  window.addEventListener("storage", (e) => {
    if (e.key === null || e.key === CART_KEY) reload();
  });

  const cart = {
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
    subscribe: (listener) => listeners.add(listener),
  };

  const initBadge = () => {
    const link = document.querySelector("[data-cart-link]");
    if (!link) return;
    const books = window.CATALOG ? window.CATALOG.books : null;
    const countItems = () => read().filter((id) => !books || books.some((b) => b.id === id)).length;
    let last = countItems();
    const paint = (pulse) => {
      const count = countItems();
      const badge = link.querySelector(".badge");
      if (badge) badge.remove();
      if (count === 0) return;
      const next = document.createElement("span");
      next.className = pulse ? "badge m-pulse" : "badge";
      next.textContent = String(count);
      const label = document.createElement("span");
      label.className = "sr-only";
      label.textContent = " v košíku";
      next.append(label);
      link.append(next);
    };
    paint(false);
    listeners.add(() => {
      const count = countItems();
      paint(count > last);
      last = count;
    });
  };

  try {
    initBadge();
  } catch (e) {
    console.error("Odznak košíku se nepodařilo vykreslit.", e);
  }

  window.App = Object.assign(window.App || {}, { cart });
})();
