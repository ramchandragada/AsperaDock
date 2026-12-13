(function () {
  const PRESETS = {
    personal: ["whatsapp", "arattai", "gmail", "zmail"],
    sales: ["whatsapp", "whatsapp2", "arattai", "gmail", "zcrm", "zmail"],
    office: ["whatsapp", "gmail", "zmail", "zcrm", "zbooks", "zdrive", "zone"],
    lowmem: ["whatsapp", "gmail", "zcrm"],
  };

  let dock = [
    { id: "wa1", app: "whatsapp", name: "Airtel", warm: true },
    { id: "wa2", app: "whatsapp", name: "Idea", warm: true },
    { id: "ar", app: "arattai", name: "Arattai", warm: true },
    { id: "gm", app: "gmail", name: "Gmail", warm: true },
  ];

  function meta(id) {
    return (window.AH_APPS || []).find((a) => a.id === id) || AH_APPS[0];
  }

  function render() {
    const host = document.getElementById("workspace-builder");
    if (!host) return;
    host.innerHTML = `
      <div class="explorer-bar">
        <span class="sim-badge">Illustrative presets</span>
        <div class="chip-row">
          <button type="button" class="chip" data-preset="personal">Personal</button>
          <button type="button" class="chip" data-preset="sales">Sales team</button>
          <button type="button" class="chip" data-preset="office">Office operations</button>
          <button type="button" class="chip" data-preset="lowmem">Low-memory desktop</button>
        </div>
        <button type="button" class="btn btn-secondary" data-restore style="min-height:36px">Restore example</button>
      </div>
      <p style="color:var(--muted);font-size:0.9rem;margin:0 0 0.75rem">Dock apps: <strong>${dock.length}</strong> / 10</p>
      <div class="apps-catalog" id="dock-list">
        ${dock
          .map((d) => {
            const m = meta(d.app === "whatsapp2" ? "whatsapp" : d.app);
            return `<article class="app-card">
              <div class="top"><img src="${m.icon}" alt="" width="36" height="36"><div><strong contenteditable="true" data-rename="${d.id}">${d.name}</strong><div class="domain">${m.domain}</div></div></div>
              <p style="font-size:0.85rem;color:var(--muted);margin:0 0 0.5rem">${m.purpose}</p>
              <label style="font-size:0.8rem;display:flex;gap:0.35rem;align-items:center"><input type="checkbox" data-warm="${d.id}" ${d.warm ? "checked" : ""}> Keep warm</label>
              <div style="display:flex;gap:0.35rem;margin-top:0.5rem">
                <button type="button" class="chip" data-remove="${d.id}">Remove</button>
              </div>
            </article>`;
          })
          .join("")}
      </div>
      <div style="margin-top:1rem" class="chip-row">
        ${(window.AH_APPS || [])
          .map((a) => `<button type="button" class="chip" data-add="${a.id}">+ ${a.name}</button>`)
          .join("")}
      </div>`;

    host.querySelectorAll("[data-preset]").forEach((b) =>
      b.addEventListener("click", () => {
        const ids = PRESETS[b.dataset.preset] || [];
        dock = ids.slice(0, 10).map((id, i) => ({
          id: id + "-" + i,
          app: id.replace("2", ""),
          name: id === "whatsapp2" ? "Work WA" : meta(id.replace("2", "")).name,
          warm: i < (b.dataset.preset === "lowmem" ? 2 : 5),
        }));
        render();
        AHDemo?.toast("Preset applied (illustrative)");
      })
    );
    host.querySelector("[data-restore]")?.addEventListener("click", () => {
      dock = [
        { id: "wa1", app: "whatsapp", name: "Airtel", warm: true },
        { id: "wa2", app: "whatsapp", name: "Idea", warm: true },
        { id: "ar", app: "arattai", name: "Arattai", warm: true },
        { id: "gm", app: "gmail", name: "Gmail", warm: true },
      ];
      render();
    });
    host.querySelectorAll("[data-remove]").forEach((b) =>
      b.addEventListener("click", () => {
        dock = dock.filter((d) => d.id !== b.dataset.remove);
        render();
      })
    );
    host.querySelectorAll("[data-add]").forEach((b) =>
      b.addEventListener("click", () => {
        if (dock.length >= 10) {
          AHDemo?.toast("Maximum 10 dock applications");
          return;
        }
        const m = meta(b.dataset.add);
        dock.push({ id: m.id + "-" + Date.now(), app: m.id, name: m.name, warm: false });
        render();
      })
    );
    host.querySelectorAll("[data-warm]").forEach((c) =>
      c.addEventListener("change", () => {
        const item = dock.find((d) => d.id === c.dataset.warm);
        if (item) item.warm = c.checked;
      })
    );
  }

  document.addEventListener("DOMContentLoaded", render);
})();
