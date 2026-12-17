(function () {
  function detectOs() {
    const ua = navigator.userAgent || "";
    if (/Windows/i.test(ua)) return "windows";
    if (/Mac OS|Macintosh/i.test(ua)) return "macos";
    if (/Linux|X11/i.test(ua) && !/Android/i.test(ua)) return "linux";
    return "linux";
  }

  function apply() {
    const site = window.ASPERA_HUB_SITE;
    if (!site) return;
    document.querySelectorAll("[data-version]").forEach((el) => {
      el.textContent = "v" + site.version;
    });
    const os = detectOs();
    document.querySelectorAll("[data-dl-card]").forEach((card) => {
      card.classList.toggle("recommended", card.dataset.dlCard === os);
    });
    ["linux", "windows", "macos"].forEach((key) => {
      const d = site.downloads[key];
      if (!d) return;
      document.querySelectorAll(`[data-dl="${key}"]`).forEach((a) => {
        a.href = d.url;
        if (!site.demoOnly) a.setAttribute("download", "");
        else a.removeAttribute("download");
      });
      document.querySelectorAll(`[data-dl-file="${key}"]`).forEach((el) => {
        el.textContent = d.file;
      });
      document.querySelectorAll(`[data-dl-label="${key}"]`).forEach((el) => {
        el.textContent = d.label;
      });
    });
    const apt = document.querySelector("[data-apt-cmd]");
    if (apt) {
      apt.textContent = `sudo apt install ./${site.downloads.linux.file}`;
    }
  }

  async function tryLive() {
    const site = window.ASPERA_HUB_SITE;
    if (!site || site.sampleMode === false || site.demoOnly) return;
    try {
      const res = await fetch(`https://api.github.com/repos/${site.repo}/releases/latest`, {
        headers: { Accept: "application/vnd.github+json" },
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.tag_name) {
        const v = String(data.tag_name).replace(/^v/, "");
        // Keep staging usable offline; only refresh labels if newer tag found
        if (v && v !== site.version) {
          site.trust.stars = site.trust.stars;
        }
      }
    } catch {
      /* offline sample mode */
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    apply();
    tryLive();
    document.querySelectorAll("[data-copy-cmd]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sel = btn.dataset.copyCmd;
        const el = document.querySelector(sel);
        if (el && window.AHDemo) window.AHDemo.copyText(el.textContent);
      });
    });
  });
})();
