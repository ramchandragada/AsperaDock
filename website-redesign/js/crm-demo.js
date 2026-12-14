(function () {
  function setStep(n) {
    document.querySelectorAll("[data-crm-step]").forEach((el) => {
      el.classList.toggle("active", Number(el.dataset.crmStep) === n);
    });
    if (window.AHDemo) AHDemo.state.crmStep = n;
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-crm-goto]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const step = Number(btn.dataset.crmGoto);
        setStep(step);
        if (step === 1) {
          document.getElementById("demo")?.scrollIntoView({ behavior: "smooth" });
        }
        if (step === 2 && window.AHDemo) {
          AHDemo.openPanel("crm");
          document.querySelector("#crm-desk [data-hub-root]") && AHDemo.renderAll();
        }
        if (step === 3 && window.AHDemo) {
          const deal = AHDemo.getDeal ? AHDemo.getDeal() : AHDemo.DEAL;
          const msg =
            (window.AH_DEMO?.summaries?.customerUpdate &&
              AH_DEMO.summaries.customerUpdate(deal.stage, deal.premises)) ||
            `Update on Lumen Fieldworks: stage is ${deal.stage}. Premises: ${deal.premises}. (Demo)`;
          AHDemo.state.composer = msg;
          AHDemo.state.panel = null;
          AHDemo.renderAll();
          AHDemo.toast("Customer update in composer");
        }
      });
    });
    window.addEventListener("ah:crm", (e) => setStep(e.detail?.step || 1));
  });
})();
