(function () {
  let editing = null;
  let local = null;

  function keysHtml(keys) {
    return String(keys)
      .split(/(\+|,|–|-)/)
      .filter(Boolean)
      .map((p) => {
        if (["+", ",", "–", "-"].includes(p)) return `<span style="margin:0 2px;opacity:.5">${p}</span>`;
        return `<span class="keycap">${p.trim()}</span>`;
      })
      .join("");
  }

  function render() {
    const host = document.getElementById("shortcuts-list");
    if (!host || !window.AH_SHORTCUTS) return;
    if (!local) local = AH_SHORTCUTS.map((s) => ({ ...s, enabled: true }));
    const q = (document.getElementById("shortcut-search")?.value || "").toLowerCase();
    const group = document.querySelector(".shortcut-cats .chip.active")?.dataset.group || "all";
    const items = local.filter((s) => {
      if (group !== "all" && s.group !== group) return false;
      if (!q) return true;
      return (s.action + " " + s.keys).toLowerCase().includes(q);
    });
    host.innerHTML = items
      .map(
        (s, i) => `
      <div class="shortcut-row" data-idx="${local.indexOf(s)}">
        <div>
          <strong>${s.action}</strong>
          ${!s.enabled ? '<span class="sim-badge" style="margin-left:6px">Disabled</span>' : ""}
        </div>
        <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap">
          <span>${keysHtml(s.keys)}</span>
          ${
            s.editable
              ? `<button type="button" class="chip" data-edit="${local.indexOf(s)}">${editing === local.indexOf(s) ? "Press keys…" : "Edit"}</button>
                 <button type="button" class="chip" data-toggle="${local.indexOf(s)}">${s.enabled ? "Disable" : "Enable"}</button>`
              : `<span class="sim-badge">Reserved</span>`
          }
        </div>
      </div>`
      )
      .join("") || `<p class="lede">No shortcuts match.</p>`;

    host.querySelectorAll("[data-edit]").forEach((b) => {
      b.addEventListener("click", () => {
        editing = Number(b.dataset.edit);
        render();
        AHDemo?.toast("Press a key combo (demo capture only while editing)");
        const handler = (e) => {
          e.preventDefault();
          const parts = [];
          if (e.ctrlKey || e.metaKey) parts.push("Ctrl");
          if (e.shiftKey) parts.push("Shift");
          if (e.altKey) parts.push("Alt");
          const key = e.key.length === 1 ? e.key.toUpperCase() : e.key;
          if (!["Control", "Shift", "Alt", "Meta"].includes(e.key)) parts.push(key);
          if (parts.length >= 2) {
            local[editing].keys = parts.join("+");
            editing = null;
            document.removeEventListener("keydown", handler, true);
            render();
            AHDemo?.toast("Demo shortcut updated");
          }
        };
        document.addEventListener("keydown", handler, true);
      });
    });
    host.querySelectorAll("[data-toggle]").forEach((b) => {
      b.addEventListener("click", () => {
        const i = Number(b.dataset.toggle);
        local[i].enabled = !local[i].enabled;
        render();
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("shortcut-search")?.addEventListener("input", render);
    document.querySelectorAll(".shortcut-cats .chip").forEach((c) => {
      c.addEventListener("click", () => {
        document.querySelectorAll(".shortcut-cats .chip").forEach((x) => x.classList.remove("active"));
        c.classList.add("active");
        render();
      });
    });
    document.getElementById("shortcut-reset")?.addEventListener("click", () => {
      local = AH_SHORTCUTS.map((s) => ({ ...s, enabled: true }));
      editing = null;
      render();
      AHDemo?.toast("Shortcuts reset to defaults");
    });
    document.getElementById("shortcut-save")?.addEventListener("click", () => {
      AHDemo?.toast("Demo shortcut configuration saved locally");
    });
    render();
  });
})();
