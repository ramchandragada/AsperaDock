(function () {
  let active = "general";
  const values = {};

  function render() {
    const host = document.getElementById("settings-demo");
    if (!host || !window.AH_SETTINGS) return;
    const panel = AH_SETTINGS.find((p) => p.id === active) || AH_SETTINGS[0];
    host.innerHTML = `
      <div class="settings-shell" role="dialog" aria-label="Settings demonstration">
        <div class="settings-hd">
          <div class="title">⚙ Settings <span style="opacity:.7;font-weight:500;font-size:0.8rem">v${(ASPERA_HUB_SITE && ASPERA_HUB_SITE.version) || ""}</span></div>
          <div style="display:flex;gap:0.4rem">
            <button type="button" class="save" data-apply>Save</button>
            <button type="button" style="color:#fff" data-close-settings aria-label="Close">×</button>
          </div>
        </div>
        <nav class="settings-nav" aria-label="Settings categories">
          ${AH_SETTINGS.map((p) => `<button type="button" class="${p.id === active ? "active" : ""}" data-set-nav="${p.id}">${p.title}</button>`).join("")}
        </nav>
        <div class="settings-main">
          <h3 style="margin:0 0 0.75rem;font-size:1.05rem">${panel.title}</h3>
          <p class="sim-badge" style="margin-bottom:0.75rem">Illustrative demo — not your real settings</p>
          ${panel.fields
            .map((f) => {
              const key = panel.id + "." + (f.id || f.label);
              const val = values[key] !== undefined ? values[key] : f.value;
              if (f.type === "note") return `<div class="settings-field note">${f.label}: ${f.value}</div>`;
              if (f.type === "check")
                return `<div class="settings-field"><label for="${key}">${f.label}</label><input id="${key}" type="checkbox" data-key="${key}" ${val ? "checked" : ""}></div>`;
              if (f.type === "select")
                return `<div class="settings-field"><label for="${key}">${f.label}</label><select id="${key}" data-key="${key}">${f.options.map((o) => `<option ${o === val ? "selected" : ""}>${o}</option>`).join("")}</select></div>`;
              if (f.type === "number")
                return `<div class="settings-field"><label for="${key}">${f.label}</label><input id="${key}" type="number" data-key="${key}" value="${val}" min="${f.min || 0}" max="${f.max || 999}"></div>`;
              return `<div class="settings-field"><label for="${key}">${f.label}</label><input id="${key}" type="text" data-key="${key}" value="${val}"></div>`;
            })
            .join("")}
          <div class="settings-actions">
            <button type="button" class="btn btn-violet" data-apply style="min-height:36px">Apply</button>
            <button type="button" class="btn btn-secondary" data-reset-settings style="min-height:36px">Reset</button>
            <button type="button" class="btn btn-ghost" data-return-ws>Return to workspace</button>
          </div>
        </div>
      </div>`;

    host.querySelectorAll("[data-set-nav]").forEach((b) =>
      b.addEventListener("click", () => {
        active = b.dataset.setNav;
        render();
      })
    );
    host.querySelectorAll("[data-key]").forEach((el) => {
      el.addEventListener("change", () => {
        values[el.dataset.key] = el.type === "checkbox" ? el.checked : el.value;
        if (el.dataset.key === "security.safeMode" && window.AHDemo) {
          AHDemo.state.safeMode = el.checked;
          AHDemo.renderAll();
        }
        if (el.dataset.key === "performance.warm" && window.AHDemo) {
          AHDemo.state.warmLimit = Math.min(7, Number(el.value) || 5);
        }
      });
    });
    host.querySelectorAll("[data-apply]").forEach((b) =>
      b.addEventListener("click", () => AHDemo?.toast("Demo settings applied locally"))
    );
    host.querySelector("[data-reset-settings]")?.addEventListener("click", () => {
      Object.keys(values).forEach((k) => delete values[k]);
      render();
      AHDemo?.toast("Demo settings reset");
    });
    host.querySelector("[data-return-ws]")?.addEventListener("click", () => {
      document.getElementById("demo")?.scrollIntoView({ behavior: "smooth" });
    });
    host.querySelector("[data-close-settings]")?.addEventListener("click", () => {
      document.getElementById("demo")?.scrollIntoView({ behavior: "smooth" });
    });
  }

  document.addEventListener("DOMContentLoaded", render);
})();
