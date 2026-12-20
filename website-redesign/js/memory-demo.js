(function () {
  function render() {
    const host = document.getElementById("memory-demo");
    if (!host || !window.AHDemo) return;
    const s = AHDemo.state;
    const apps = s.apps;
    const warm = Math.min(s.warmLimit, apps.length);
    host.innerHTML = `
      <div class="memory-dash reveal">
        <div class="controls">
          <label>Warm limit (max 7)
            <input type="range" min="1" max="7" value="${s.warmLimit}" data-warm-limit>
            <strong style="color:#fff">${s.warmLimit}</strong>
          </label>
          <label><input type="checkbox" data-lmm ${s.lowMemory ? "checked" : ""}> Low Memory Mode</label>
          <button type="button" class="btn btn-secondary" style="min-height:36px;color:#fff;background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.2)" data-hib>Hibernate background</button>
          <button type="button" class="btn btn-secondary" style="min-height:36px;color:#fff;background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.2)" data-mem-reset>Restore defaults</button>
        </div>
        <div class="mem-bars">
          ${apps
            .map((a, i) => {
              const status = i < warm ? (a.id === s.activeApp ? "Active" : "Warm") : a.warm === false ? "Hibernating" : "Idle";
              const cls = status === "Hibernating" ? "hib" : status === "Idle" ? "idle" : "";
              const w = status === "Hibernating" ? 12 : status === "Idle" ? 28 : status === "Active" ? 92 : 70;
              return `<div class="mem-row"><span>${a.name}</span><div class="mem-bar"><i class="${cls}" style="width:${w}%"></i></div><span>${status}</span></div>`;
            })
            .join("")}
        </div>
        <p style="margin:1rem 0 0;font-size:0.85rem;color:#a7b6d4">Default warm: 5 · Max warm: 7 · Max dock: 10 · Idle hibernation ≈ 45 minutes. Illustrative bars — not measured RAM.</p>
      </div>`;
    host.querySelector("[data-warm-limit]")?.addEventListener("input", (e) => {
      s.warmLimit = Number(e.target.value);
      render();
    });
    host.querySelector("[data-lmm]")?.addEventListener("change", (e) => {
      s.lowMemory = e.target.checked;
      if (s.lowMemory) s.warmLimit = Math.min(s.warmLimit, 3);
      render();
      AHDemo.toast(s.lowMemory ? "Low Memory Mode preview" : "Low Memory Mode off");
    });
    host.querySelector("[data-hib]")?.addEventListener("click", () => {
      s.apps = s.apps.map((a, i) => ({ ...a, warm: i < s.warmLimit && a.id === s.activeApp }));
      render();
      AHDemo.renderAll();
      AHDemo.toast("Background hibernated (demo)");
    });
    host.querySelector("[data-mem-reset]")?.addEventListener("click", () => {
      s.warmLimit = 5;
      s.lowMemory = false;
      s.apps = s.apps.map((a, i) => ({ ...a, warm: i < 5 }));
      render();
      AHDemo.renderAll();
    });
  }
  document.addEventListener("DOMContentLoaded", render);
  window.addEventListener("ah:reset", render);
})();
