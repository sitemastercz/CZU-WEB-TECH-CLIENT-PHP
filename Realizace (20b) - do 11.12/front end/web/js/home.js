(function () {
  "use strict";

  const A = window.App;

  A.boot(
    () => {
      const body = document.querySelector(".calc-body");
      if (!body) return;
      body.innerHTML = A.payoutRows({ variant: "card", inputId: "calc-price", price: "300", totalLabel: "DOSTANEŠ", withMeetings: true });
      A.bindPayout(body, "calc-price");
    },
    { needsData: false },
  );
})();
