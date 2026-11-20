(function () {
  "use strict";

  const A = window.App;

  A.boot(
    () => {
      const body = document.querySelector(".calc-body");
      if (!body) return;
      let price = "300";
      const render = () => A.morph(body, A.payoutRows({ variant: "card", inputId: "calc-price", price, totalLabel: "DOSTANEŠ", withMeetings: true }));
      body.addEventListener("input", (e) => {
        if (!e.target.matches("[data-price]")) return;
        price = A.readPrice(e.target);
        render();
      });
      render();
    },
    { needsData: false },
  );
})();
