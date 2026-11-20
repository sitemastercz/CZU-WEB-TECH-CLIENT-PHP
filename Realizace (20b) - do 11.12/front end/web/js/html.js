(function () {
  "use strict";

  const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  const esc = (value) => String(value).replace(/[&<>"']/g, (ch) => ENTITIES[ch]);

  class Markup {
    constructor(text) {
      this.text = text;
    }

    toString() {
      return this.text;
    }
  }

  const raw = (text) => new Markup(String(text));

  const toMarkup = (value) => {
    if (value instanceof Markup) return value.text;
    if (Array.isArray(value)) return value.map(toMarkup).join("");
    if (value === null || value === undefined || value === false) return "";
    return esc(value);
  };

  const html = (strings, ...values) => raw(strings.reduce((out, part, i) => out + part + (i < values.length ? toMarkup(values[i]) : ""), ""));

  const attrs = (map) =>
    raw(
      Object.entries(map)
        .filter(([, value]) => value !== false && value !== null && value !== undefined && value !== "")
        .map(([name, value]) => {
          if (!/^[a-z][a-z0-9-]*$/.test(name)) throw new Error(`Neplatný název atributu: ${name}`);
          return value === true ? ` ${name}` : ` ${name}="${esc(value)}"`;
        })
        .join(""),
    );

  const keyOf = (node) => (node.nodeType === 1 ? node.getAttribute("data-key") || node.getAttribute("id") || null : null);
  const sameKind = (a, b) => a.nodeType === b.nodeType && a.nodeName === b.nodeName;

  const INITIAL_ONLY = new Set(["value", "checked"]);
  const keepsOwnValue = (el, name) => el.nodeName === "INPUT" && INITIAL_ONLY.has(name);

  const syncAttributes = (el, next) => {
    for (const { name } of [...el.attributes]) {
      if (!next.hasAttribute(name) && !keepsOwnValue(el, name)) el.removeAttribute(name);
    }
    for (const { name, value } of [...next.attributes]) {
      if (el.getAttribute(name) !== value && !keepsOwnValue(el, name)) el.setAttribute(name, value);
    }
  };

  const syncNode = (node, next) => {
    if (node.nodeType !== 1) {
      if (node.nodeValue !== next.nodeValue) node.nodeValue = next.nodeValue;
      return;
    }
    if (node.isEqualNode(next)) return;
    syncAttributes(node, next);
    if (node.nodeName !== "TEXTAREA") syncChildren(node, next);
  };

  const syncChildren = (parent, nextParent) => {
    const keyed = new Map();
    for (const child of parent.children) {
      const key = keyOf(child);
      if (key) keyed.set(key, child);
    }
    const nextKeys = new Set([...nextParent.children].map(keyOf));
    const dropGone = (node) => {
      let kept = node;
      while (kept && keyOf(kept) && !nextKeys.has(keyOf(kept))) {
        const gone = kept;
        kept = kept.nextSibling;
        parent.removeChild(gone);
      }
      return kept;
    };
    let current = dropGone(parent.firstChild);
    for (const next of [...nextParent.childNodes]) {
      const key = keyOf(next);
      let match = null;
      if (key) {
        const candidate = keyed.get(key);
        if (candidate && sameKind(candidate, next)) match = candidate;
        keyed.delete(key);
      } else {
        let probe = current;
        while (probe && keyOf(probe)) probe = probe.nextSibling;
        if (probe && sameKind(probe, next)) match = probe;
      }
      if (!match) {
        parent.insertBefore(next, current);
      } else {
        if (match === current) current = dropGone(current.nextSibling);
        else parent.insertBefore(match, current);
        syncNode(match, next);
      }
    }
    while (current) {
      const rest = current.nextSibling;
      parent.removeChild(current);
      current = rest;
    }
  };

  const pending = [];
  let morphing = false;

  const morph = (root, markup) => {
    if (!(markup instanceof Markup)) throw new TypeError("morph čeká výsledek šablony html.");
    if (morphing) {
      pending.push([root, markup]);
      return;
    }
    morphing = true;
    try {
      const template = document.createElement("template");
      template.innerHTML = markup.text;
      syncChildren(root, template.content);
    } catch (e) {
      pending.length = 0;
      throw e;
    } finally {
      morphing = false;
    }
    if (pending.length > 0) morph(...pending.shift());
  };

  const clicks = (root, handlers) => {
    root.addEventListener("click", (e) => {
      for (const [selector, handler] of Object.entries(handlers)) {
        const el = e.target.closest(selector);
        if (el && root.contains(el)) return handler(el, e);
      }
    });
  };

  const focus = (id) => {
    const el = document.getElementById(id);
    if (el) el.focus();
  };

  window.App = Object.assign(window.App || {}, { html, attrs, morph, clicks, focus });
})();
