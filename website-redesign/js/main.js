(function () {
  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("reset-demo")?.addEventListener("click", () => {
      window.AHDemo?.reset();
    });

    document.querySelectorAll("[data-layout]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-layout]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        AHDemo?.setLayout(btn.dataset.layout);
        const note = document.getElementById("layout-note");
        if (note) {
          note.textContent =
            btn.dataset.layout === "left"
              ? "Left dock is a proposed layout preview — not a released feature."
              : "Top dock matches the current Aspera Hub release.";
        }
      });
    });

    // Audience selector
    const audiences = {
      individuals: {
        title: "For individuals",
        items: ["Personal and work WhatsApp", "Multiple email accounts", "Local Notes", "AI writing assistance", "Focus mode", "Workspace lock", "Free use"],
      },
      sales: {
        title: "For sales and support",
        items: ["Chat-native CRM lookup", "Customer-ready updates", "Multilingual communication", "Aspera Connect", "Quick account switching"],
      },
      office: {
        title: "For office operations",
        items: ["Multiple Zoho applications", "Zoho Books", "Zoho WorkDrive", "Notifications", "Reusable Notes"],
      },
      it: {
        title: "For IT administrators",
        items: ["Company fleet management", "Per-device enrollment", "Access revocation", "Centralized CRM credentials", "Low-memory environments", "Linux desktop deployments"],
      },
    };
    function showAudience(id) {
      const panel = document.getElementById("audience-panel");
      if (!panel) return;
      const a = audiences[id];
      panel.innerHTML = `<h3 style="margin-top:0">${a.title}</h3><ul>${a.items.map((i) => `<li>${i}</li>`).join("")}</ul>`;
      document.querySelectorAll(".audience-tabs .chip").forEach((c) => c.classList.toggle("active", c.dataset.audience === id));
    }
    document.querySelectorAll(".audience-tabs .chip").forEach((c) => {
      c.addEventListener("click", () => showAudience(c.dataset.audience));
    });
    showAudience("individuals");

    // Security explorer
    const trust = [
      { id: "sessions", title: "Login sessions", body: "Hub does not require its own cloud account. You sign into the services you add. Session data is stored locally on the device." },
      { id: "isolation", title: "Separate account sessions", body: "Named profiles keep WhatsApp numbers and mail logins isolated. Zoho apps follow shared Zoho link behavior where applicable." },
      { id: "lock", title: "Password lock", body: "Optional workspace password. Lock on sleep is available in Settings → Security." },
      { id: "safe", title: "WhatsApp Safe Mode", body: "On by default. Limits scrape/search, Hub pins on WhatsApp, and quick-reply send. Clipboard AI summarize still works. Cross-app Forward is unavailable." },
      { id: "ai", title: "AI provider processing", body: "Optional. Selected content goes to your configured provider. Keys stay local. Hub never auto-sends generated text." },
      { id: "fleet", title: "Fleet CRM secrets", body: "Company fleets can keep Zoho credentials on a server-side proxy. Devices enroll with one-time invites and can be revoked." },
      { id: "updates", title: "Update integrity", body: "Updates verify with SHA-256. Installer signing is a separate platform consideration. Hub can jump directly to latest." },
      { id: "errors", title: "Error reporting", body: "Defaults follow the app implementation (Sentry available). Local-only reporting is available in Settings." },
      { id: "oss", title: "Open-source transparency", body: "The real Hub ships under MIT. This localhost page uses #demo-source placeholders instead of live repository links." },
    ];
    const grid = document.getElementById("security-grid");
    const detail = document.getElementById("security-detail");
    if (grid) {
      grid.innerHTML = trust
        .map((t, i) => `<button type="button" class="security-tile ${i === 0 ? "active" : ""}" data-trust="${t.id}"><strong>${t.title}</strong></button>`)
        .join("");
      function show(id) {
        const t = trust.find((x) => x.id === id) || trust[0];
        detail.innerHTML = `<h3 style="margin:0 0 0.4rem">${t.title}</h3><p style="margin:0;color:var(--muted)">${t.body}</p>`;
        grid.querySelectorAll(".security-tile").forEach((b) => b.classList.toggle("active", b.dataset.trust === id));
      }
      grid.querySelectorAll("[data-trust]").forEach((b) => b.addEventListener("click", () => show(b.dataset.trust)));
      show("sessions");
    }

    // Build tabs
    document.querySelectorAll("[data-build-os]").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll("[data-build-os]").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        const os = tab.dataset.buildOs;
        const pre = document.getElementById("build-cmd");
        if (!pre) return;
        const common = `# Sample commands — fictional repo URL for this staging demo
git clone https://demo.asperahub.local/sample/aspera-hub.git
cd aspera-hub

# Install deps and run in development
npm ci
npm start
`;
        const pack =
          os === "windows"
            ? "\n# Package on Windows\nnpm run make:windows\n"
            : os === "macos"
              ? "\n# Package on macOS\nnpm run make:macos\n"
              : "\n# Package on Linux\nnpm run make:linux\n";
        pre.textContent = common + pack;
      });
    });
    document.querySelector('[data-build-os="linux"]')?.click();
  });
})();
