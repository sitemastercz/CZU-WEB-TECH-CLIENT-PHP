(function () {
  "use strict";

  const CONSENT_KEY = "inzertio-consent";
  const BANNER = `<div class="cookie-banner" role="dialog" aria-modal="false" aria-labelledby="cookie-title" aria-describedby="cookie-desc">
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
  </div>`;

  const storage = (action, fallback) => {
    try {
      return action();
    } catch (e) {
      console.error("Volbu cookies se nepodařilo přečíst nebo uložit.", e);
      return fallback;
    }
  };

  const show = () => {
    const skip = document.querySelector(".skip-link");
    if (!skip || document.querySelector(".cookie-banner:not([data-leaving])")) return;
    skip.insertAdjacentHTML("afterend", BANNER);
    const banner = document.querySelector(".cookie-banner:not([data-leaving])");
    const root = document.documentElement;
    const observer = new ResizeObserver(() => root.style.setProperty("--cookie-banner-h", `${banner.offsetHeight}px`));

    const choose = (choice) => {
      storage(() => localStorage.setItem(CONSENT_KEY, choice));
      document.removeEventListener("keydown", onKey);
      observer.disconnect();
      root.style.removeProperty("--cookie-banner-h");
      banner.setAttribute("data-leaving", "true");
      banner.inert = true;
      setTimeout(() => banner.remove(), 250);
    };
    const onKey = (e) => {
      if (e.key === "Escape" && !e.defaultPrevented) choose("rejected");
    };

    document.addEventListener("keydown", onKey);
    banner.addEventListener("click", (e) => {
      const button = e.target.closest("[data-consent]");
      if (button) choose(button.dataset.consent);
    });
    observer.observe(banner);
  };

  document.addEventListener("click", (e) => {
    if (!e.target.closest("[data-consent-reset]")) return;
    storage(() => localStorage.removeItem(CONSENT_KEY));
    show();
    const first = document.querySelector(".cookie-banner [data-consent]");
    if (first) first.focus();
  });

  if (!storage(() => localStorage.getItem(CONSENT_KEY), null)) show();
})();
