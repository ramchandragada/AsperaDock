(function () {
  function renderProviders() {
    const host = document.getElementById("provider-demo");
    if (!host || !window.ASPERA_HUB_SITE || !window.AHDemo) return;
    const order = ASPERA_HUB_SITE.aiFailoverOrder;
    const s = AHDemo.state;
    host.innerHTML = `
      <div class="provider-rail" role="list">
        ${order
          .map((p, i) => {
            let cls = "provider-pill";
            if (s.providerFailed.includes(i)) cls += " fail";
            else if (i === s.providerIdx) cls += " active";
            else if (i === s.providerIdx + 1) cls += " standby";
            return `<span class="${cls}" role="listitem">${p}</span>`;
          })
          .join("")}
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-top:0.85rem">
        <button type="button" class="btn btn-secondary" id="fail-provider">Simulate provider failure</button>
        <button type="button" class="btn btn-ghost" id="reset-providers">Reset demonstration</button>
      </div>
      <p class="lede" style="margin-top:0.85rem" id="provider-status"></p>`;
    const status = host.querySelector("#provider-status");
    status.textContent = s.providerFailed.length
      ? `Fell back to ${order[s.providerIdx]} after ${s.providerFailed.length} failure(s).`
      : `Active: ${order[s.providerIdx]}. Standby: ${order[s.providerIdx + 1] || "—"}.`;
    host.querySelector("#fail-provider")?.addEventListener("click", () => {
      if (s.providerIdx >= order.length - 1) {
        AHDemo.toast("All providers exhausted (demo)");
        return;
      }
      s.providerFailed.push(s.providerIdx);
      s.providerIdx += 1;
      renderProviders();
      AHDemo.toast("Failover → " + order[s.providerIdx]);
    });
    host.querySelector("#reset-providers")?.addEventListener("click", () => {
      s.providerIdx = 0;
      s.providerFailed = [];
      renderProviders();
    });
  }

  function renderCatchup() {
    const sel = document.getElementById("catch-lang");
    const out = document.getElementById("catch-out");
    if (!sel || !out || !window.AHDemo) return;
    const lang = sel.value;
    AHDemo.state.catchLang = lang;
    out.textContent = AHDemo.CATCHUP[lang] || AHDemo.CATCHUP.English;
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderProviders();
    const sel = document.getElementById("catch-lang");
    if (sel) {
      Object.keys(window.AHDemo?.CATCHUP || {}).forEach((lang) => {
        const opt = document.createElement("option");
        opt.value = lang;
        opt.textContent = lang;
        sel.appendChild(opt);
      });
      sel.addEventListener("change", renderCatchup);
      renderCatchup();
    }
    document.getElementById("open-ai-demo")?.addEventListener("click", () => {
      AHDemo?.openPanel("ai");
      document.getElementById("demo")?.scrollIntoView({ behavior: "smooth" });
    });
    document.querySelectorAll("[data-polish-demo]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!AHDemo) return;
        AHDemo.state.polishIntent = btn.dataset.polishDemo;
        AHDemo.openPanel("polish");
        document.getElementById("demo")?.scrollIntoView({ behavior: "smooth" });
      });
    });
    window.addEventListener("ah:reset", () => {
      renderProviders();
      renderCatchup();
    });
  });
})();
