(function () {
  "use strict";

  var KEY = "inzertio-ab-kosik";
  var valid = function (value) {
    return value === "a" || value === "b";
  };
  var forced = new URLSearchParams(location.search).get("varianta");
  var variant = valid(forced) ? forced : null;

  try {
    if (!variant) variant = localStorage.getItem(KEY);
    if (!valid(variant)) variant = Math.random() < 0.5 ? "a" : "b";
    localStorage.setItem(KEY, variant);
  } catch (e) {
    console.error("Variantu košíku se nepodařilo uložit, platí jen pro toto načtení.", e);
    if (!valid(variant)) variant = Math.random() < 0.5 ? "a" : "b";
  }

  document.documentElement.dataset.abKosik = variant;
})();
