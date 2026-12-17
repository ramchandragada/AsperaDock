(function () {
  function render() {
    const host = document.getElementById("feature-explorer");
    if (!host || !window.AH_FEATURES) return;
    const q = (document.getElementById("feat-search")?.value || "").toLowerCase();
    const cat = document.querySelector(".feat-cats .chip.active")?.dataset.cat || "all";
    const items = AH_FEATURES.filter((f) => {
      if (cat !== "all" && f.cat !== cat) return false;
      if (!q) return true;
      return (f.title + " " + f.benefit).toLowerCase().includes(q);
    });
    host.innerHTML = items
      .map(
        (f) => `
      <details class="accordion-item">
        <summary>${f.title}</summary>
        <div class="accordion-body">
          <p>${f.benefit}</p>
          <button type="button" class="btn btn-secondary" style="min-height:36px;margin-top:0.35rem" data-feat-demo="${f.demo}">Try in demo</button>
        </div>
      </details>`
      )
      .join("") || `<p class="lede">No features match.</p>`;
    host.querySelectorAll("[data-feat-demo]").forEach((b) => {
      b.addEventListener("click", () => {
        const d = b.dataset.featDemo;
        const map = {
          accounts: () => document.getElementById("workspace")?.scrollIntoView({ behavior: "smooth" }),
          notifs: () => AHDemo.openPanel("notifs"),
          focus: () => {
            AHDemo.state.focus = !AHDemo.state.focus;
            AHDemo.renderAll();
          },
          mute: () => {
            AHDemo.state.mute = !AHDemo.state.mute;
            AHDemo.renderAll();
            AHDemo.toast(AHDemo.state.mute ? "Muted" : "Unmuted");
          },
          notes: () => AHDemo.openPanel("notes"),
          pins: () => document.getElementById("demo")?.scrollIntoView({ behavior: "smooth" }),
          search: () => document.getElementById("demo")?.scrollIntoView({ behavior: "smooth" }),
          websearch: () => {
            document.getElementById("demo")?.scrollIntoView({ behavior: "smooth" });
            setTimeout(() => document.querySelector('[data-action="websearch"]')?.click(), 400);
          },
          downloads: () => AHDemo.openPanel("downloads"),
          connect: () => AHDemo.openPanel("connect"),
          polish: () => {
            AHDemo.state.polishIntent = "polish";
            AHDemo.openPanel("polish");
          },
          summarize: () => AHDemo.openPanel("ai"),
          crm: () => AHDemo.openPanel("crm"),
          memory: () => document.getElementById("idea")?.scrollIntoView({ behavior: "smooth" }),
          security: () => document.getElementById("security")?.scrollIntoView({ behavior: "smooth" }),
          settings: () => document.getElementById("settings-map")?.scrollIntoView({ behavior: "smooth" }),
        };
        (map[d] || map.pins)();
        if (["notifs", "notes", "downloads", "connect", "polish", "summarize", "crm"].includes(d)) {
          document.getElementById("demo")?.scrollIntoView({ behavior: "smooth" });
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("feat-search")?.addEventListener("input", render);
    document.querySelectorAll(".feat-cats .chip").forEach((c) => {
      c.addEventListener("click", () => {
        document.querySelectorAll(".feat-cats .chip").forEach((x) => x.classList.remove("active"));
        c.classList.add("active");
        render();
      });
    });
    render();

    // Apps catalog
    const appsHost = document.getElementById("apps-catalog");
    if (appsHost && window.AH_APPS) {
      appsHost.innerHTML = AH_APPS.map(
        (a) => `
        <article class="app-card reveal">
          <div class="top"><img src="${a.icon}" alt="" width="36" height="36" loading="lazy"><div><strong>${a.name}</strong><div class="domain">${a.domain}</div></div></div>
          <p style="margin:0 0 0.5rem;color:var(--muted);font-size:0.9rem">${a.purpose}</p>
          <ul style="margin:0;padding-left:1.1rem;font-size:0.82rem;color:var(--muted)">${a.caps.map((c) => `<li>${c}</li>`).join("")}</ul>
          <p style="font-size:0.78rem;margin:0.55rem 0 0;color:var(--muted)"><strong>Accounts:</strong> ${a.accounts}<br><strong>Memory:</strong> ${a.memory}<br><strong>Limits:</strong> ${a.limits}</p>
        </article>`
      ).join("");
    }

    // Comparison
    const cmp = document.getElementById("compare-body");
    function renderCmp() {
      if (!cmp || !window.AH_COMPARE) return;
      const cat = document.querySelector(".cmp-cats .chip.active")?.dataset.cat || "all";
      const rows = AH_COMPARE.filter((r) => cat === "all" || r.cat === cat);
      const mark = (k, note) => {
        const cls = k === "yes" ? "yes" : k === "no" ? "no" : "partial";
        const sym = k === "yes" ? "✓" : k === "no" ? "✗" : "—";
        return `<td class="${cls}"><span class="mark">${sym}</span> ${note || ""}</td>`;
      };
      cmp.innerHTML = rows
        .map(
          (r) =>
            `<tr><th scope="row">${r.name}</th>${mark(r.hub, r.hubNote)}${mark(r.browser, r.browserNote)}${mark(r.suite, r.suiteNote)}</tr>`
        )
        .join("");
    }
    document.querySelectorAll(".cmp-cats .chip").forEach((c) => {
      c.addEventListener("click", () => {
        document.querySelectorAll(".cmp-cats .chip").forEach((x) => x.classList.remove("active"));
        c.classList.add("active");
        renderCmp();
      });
    });
    renderCmp();
  });
})();
