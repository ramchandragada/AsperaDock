/**
 * Applies ASPERA_HUB_SITE to the page, refreshes from GitHub Releases,
 * drives the Warm vs Cold RAM demo, and fills the trust bar.
 */
(function () {
  var cfg = window.ASPERA_HUB_SITE;
  if (!cfg) return;

  var reduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function setText(sel, text) {
    document.querySelectorAll(sel).forEach(function (el) {
      el.textContent = text;
    });
  }

  function applyDownloads(d, version) {
    var v = version || cfg.version;
    var linux = d.linux || cfg.downloads.linux;
    var win = d.windows || cfg.downloads.windows;
    var mac = d.macos || cfg.downloads.macos;

    document.querySelectorAll("[data-download]").forEach(function (a) {
      a.setAttribute("href", linux.url);
      var f = a.querySelector(".os-file");
      if (f && a.classList.contains("os-dl")) {
        f.textContent = a.closest(".cta") ? linux.shortLabel : linux.label;
      }
    });
    document.querySelectorAll("[data-win-download]").forEach(function (a) {
      a.setAttribute("href", win.url);
      var f = a.querySelector(".os-file");
      if (f && a.classList.contains("os-dl")) {
        f.textContent = a.closest(".cta") ? win.shortLabel : win.label;
      }
    });
    document.querySelectorAll("[data-mac-download]").forEach(function (a) {
      a.setAttribute("href", mac.url);
      var f = a.querySelector(".os-file");
      if (f && a.classList.contains("os-dl")) {
        f.textContent = a.closest(".cta") ? mac.shortLabel : mac.label;
      }
    });

    setText("[data-version]", "v" + v);
    setText("[data-file-linux]", linux.file);
    setText("[data-file-windows]", win.file);
    setText("[data-file-macos]", mac.file);
    setText("#deb-ver, [data-deb-ver]", v);

    document.querySelectorAll('script[type="application/ld+json"]').forEach(function (el) {
      try {
        var data = JSON.parse(el.textContent);
        var graph = data["@graph"] || (Array.isArray(data) ? data : [data]);
        graph.forEach(function (node) {
          if (node && node["@type"] === "SoftwareApplication") {
            node.softwareVersion = v;
          }
        });
        if (data["@graph"]) data["@graph"] = graph;
        el.textContent = JSON.stringify(data);
      } catch (err) {}
    });
  }

  applyDownloads({
    linux: cfg.downloads.linux,
    windows: cfg.downloads.windows,
    macos: cfg.downloads.macos,
  }, cfg.version);

  /* ── GitHub latest (hrefs + trust bar) ── */
  function preferVersioned(list) {
    if (!list || !list.length) return null;
    return list.slice().sort(function (a, b) {
      var av = /-\d+\.\d+/.test(a.name || "") ? 1 : 0;
      var bv = /-\d+\.\d+/.test(b.name || "") ? 1 : 0;
      return bv - av;
    })[0];
  }
  function pickDeb(list) {
    var debs = (list || []).filter(function (a) {
      return /\.deb$/i.test(a.name || "");
    });
    var amd = debs.filter(function (a) {
      return /amd64/i.test(a.name || "");
    });
    return amd[0] || debs[0] || null;
  }
  function pickWin(list) {
    return preferVersioned(
      (list || []).filter(function (a) {
        return /^AsperaHubSetup(-[\d.]+)?\.exe$/i.test(a.name || "");
      })
    );
  }
  function pickMac(list) {
    // Public install asset is always .dmg (zip may exist for updater only).
    return preferVersioned(
      (list || []).filter(function (a) {
        return /^AsperaHub-macOS(-[\d.]+)?\.dmg$/i.test(a.name || "");
      })
    );
  }
  function assetToDl(a, fallback) {
    if (!a || !a.browser_download_url) return fallback;
    return {
      file: a.name,
      url: a.browser_download_url,
      label: fallback.label,
      shortLabel: fallback.shortLabel,
    };
  }

  function fillTrust(meta) {
    var starsEl = document.querySelector("[data-trust-stars]");
    var relEl = document.querySelector("[data-trust-release]");
    var dlEl = document.querySelector("[data-trust-downloads]");
    var officeEl = document.querySelector("[data-trust-offices]");
    if (starsEl && meta.stars != null) starsEl.textContent = meta.stars;
    if (relEl && meta.release) relEl.textContent = meta.release;
    if (dlEl) dlEl.textContent = meta.downloadsLabel || cfg.trust.downloadsLabel;
    if (officeEl) officeEl.textContent = cfg.trust.officesLine;
  }

  fillTrust({
    stars: cfg.trust.stars,
    release: "v" + cfg.version,
    downloadsLabel: cfg.trust.downloadsLabel,
  });

  try {
    var headers = { Accept: "application/vnd.github+json" };
    Promise.all([
      fetch("https://api.github.com/repos/" + cfg.repo, { headers: headers }).then(
        function (r) {
          return r.ok ? r.json() : null;
        }
      ),
      fetch(
        "https://api.github.com/repos/" + cfg.repo + "/releases/latest",
        { headers: headers }
      ).then(function (r) {
        return r.ok ? r.json() : null;
      }),
    ])
      .then(function (pair) {
        var repo = pair[0];
        var rel = pair[1];
        var stars =
          repo && typeof repo.stargazers_count === "number"
            ? String(repo.stargazers_count)
            : cfg.trust.stars;
        if (!rel) {
          fillTrust({
            stars: stars,
            release: "v" + cfg.version,
            downloadsLabel: cfg.trust.downloadsLabel,
          });
          return;
        }
        var tag = String(rel.tag_name || "").replace(/^v/, "");
        var assets = rel.assets || [];
        var linuxA = pickDeb(assets);
        var winA = pickWin(assets);
        var macA = pickMac(assets);

        function finish(l, w, m) {
          var linux = assetToDl(l, cfg.downloads.linux);
          var win = assetToDl(w, cfg.downloads.windows);
          var mac = assetToDl(m, cfg.downloads.macos);
          if (linux === cfg.downloads.linux && l && l.name) {
            linux = {
              file: l.name,
              url: l.browser_download_url,
              label: cfg.downloads.linux.label.replace(cfg.version, tag),
              shortLabel: cfg.downloads.linux.shortLabel,
            };
          }
          if (w) {
            win = {
              file: w.name,
              url: w.browser_download_url,
              label: "Setup-" + tag + ".exe · 64-bit",
              shortLabel: cfg.downloads.windows.shortLabel,
            };
          }
          if (m) {
            mac = {
              file: m.name,
              url: m.browser_download_url,
              label: cfg.downloads.macos.label,
              shortLabel: cfg.downloads.macos.shortLabel,
            };
          }
          applyDownloads({ linux: linux, windows: win, macos: mac }, tag || cfg.version);

          var dlCount = 0;
          (assets || []).forEach(function (a) {
            if (typeof a.download_count === "number") dlCount += a.download_count;
          });
          fillTrust({
            stars: stars,
            release: rel.tag_name || "v" + tag,
            downloadsLabel:
              dlCount > 0
                ? dlCount.toLocaleString() + "+ downloads"
                : cfg.trust.downloadsLabel,
          });
        }

        if (!winA || !macA || !linuxA) {
          fetch(
            "https://api.github.com/repos/" + cfg.repo + "/releases?per_page=8",
            { headers: headers }
          )
            .then(function (r) {
              return r.ok ? r.json() : [];
            })
            .then(function (rels) {
              if (!Array.isArray(rels)) rels = [];
              for (var i = 0; i < rels.length; i++) {
                var more = rels[i].assets || [];
                if (!linuxA) linuxA = pickDeb(more);
                if (!winA) winA = pickWin(more);
                if (!macA) macA = pickMac(more);
                if (linuxA && winA && macA) break;
              }
              finish(linuxA, winA, macA);
            })
            .catch(function () {
              finish(linuxA, winA, macA);
            });
        } else {
          finish(linuxA, winA, macA);
        }
      })
      .catch(function () {});
  } catch (e) {}

  /* ── Hero media: respect reduced motion; still if no real capture yet ── */
  document.querySelectorAll("[data-hero-demo]").forEach(function (wrap) {
    var video = wrap.querySelector("video");
    if (!video) return;
    var hasSrc =
      !!video.getAttribute("src") ||
      !!video.querySelector("source[src]");
    if (!hasSrc || reduced) {
      video.removeAttribute("autoplay");
      try {
        video.pause();
      } catch (e) {}
      wrap.classList.add("is-still");
      return;
    }
    video.setAttribute("muted", "");
    video.muted = true;
    var p = video.play();
    if (p && p.catch) p.catch(function () {});
  });

  /* ── Warm vs Cold RAM interactive ── */
  var ram = document.getElementById("ram-demo");
  if (ram) {
    var mode = "hub";
    var hubPath = ram.querySelector("[data-ram-hub]");
    var suitePath = ram.querySelector("[data-ram-suite]");
    var label = ram.querySelector("[data-ram-label]");
    var toggles = ram.querySelectorAll("[data-ram-mode]");

    function paint() {
      ram.setAttribute("data-active", mode);
      toggles.forEach(function (btn) {
        var on = btn.getAttribute("data-ram-mode") === mode;
        btn.setAttribute("aria-pressed", on ? "true" : "false");
        btn.classList.toggle("on", on);
      });
      if (label) {
        label.textContent =
          mode === "hub"
            ? "Hub keeps warm apps flat — cold apps hibernate."
            : "A heavy suite / forever-open browsers keep climbing.";
      }
      if (reduced) {
        if (hubPath) hubPath.style.transition = "none";
        if (suitePath) suitePath.style.transition = "none";
      }
    }

    toggles.forEach(function (btn) {
      btn.addEventListener("click", function () {
        mode = btn.getAttribute("data-ram-mode") || "hub";
        paint();
      });
    });

    // Auto-demo: briefly flip once if motion is OK
    paint();
    if (!reduced) {
      var flips = 0;
      var timer = setInterval(function () {
        mode = mode === "hub" ? "suite" : "hub";
        paint();
        flips += 1;
        if (flips >= 4) clearInterval(timer);
      }, 3200);
      ram.addEventListener(
        "pointerdown",
        function () {
          clearInterval(timer);
        },
        { once: true }
      );
    }
  }

  /* ── Shared UI helpers (moved from inline) ── */
  window.copyText = function (text, btn, label) {
    function ok() {
      btn.textContent = "✓ Copied";
      setTimeout(function () {
        btn.textContent = label;
      }, 1600);
    }
    function fail() {
      btn.textContent = "Copy failed";
      setTimeout(function () {
        btn.textContent = label;
      }, 1600);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(ok).catch(function () {
        try {
          var ta = document.createElement("textarea");
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          document.body.removeChild(ta);
          ok();
        } catch (e) {
          fail();
        }
      });
      return;
    }
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      ok();
    } catch (e) {
      fail();
    }
  };

  window.toggleM = function () {
    var m = document.getElementById("mob");
    var b = document.getElementById("hb");
    var open = m.classList.toggle("open");
    b.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      var first = m.querySelector("a");
      if (first) first.focus();
    } else {
      b.focus();
    }
  };

  window.closeM = function () {
    var m = document.getElementById("mob");
    var b = document.getElementById("hb");
    if (!m.classList.contains("open")) return;
    m.classList.remove("open");
    b.setAttribute("aria-expanded", "false");
    b.focus();
  };

  document.addEventListener("click", function (e) {
    var n = document.querySelector(".nav");
    if (n && !n.contains(e.target)) {
      var m = document.getElementById("mob");
      if (m.classList.contains("open")) {
        m.classList.remove("open");
        document.getElementById("hb").setAttribute("aria-expanded", "false");
      }
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") window.closeM();
  });

  var io = new IntersectionObserver(
    function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("vis");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.08 }
  );
  document.querySelectorAll(".fade").forEach(function (el) {
    io.observe(el);
  });
  document.querySelectorAll("svg:not([aria-hidden])").forEach(function (s) {
    if (!s.closest("a[aria-label],button[aria-label]")) {
      s.setAttribute("aria-hidden", "true");
      s.setAttribute("focusable", "false");
    }
  });

  function scrollHash() {
    if (!location.hash) return;
    var t = document.querySelector(location.hash);
    if (t) t.scrollIntoView({ behavior: "auto", block: "start" });
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(scrollHash);
  } else {
    window.addEventListener("load", scrollHash);
  }

  var copyBtn = document.getElementById("copyBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var ver =
        (document.getElementById("deb-ver") || {}).textContent || cfg.version;
      window.copyText(
        "sudo apt install ./asperadock_" + ver + "_amd64.deb",
        copyBtn,
        "📋 Copy"
      );
    });
  }

  var cloneBtn = document.getElementById("cloneBtn");
  if (cloneBtn) {
    var text = [
      "git clone https://github.com/ramchandragada/AsperaDock.git",
      "cd AsperaDock",
      "npm install",
      "npm start",
    ].join("\n");
    cloneBtn.addEventListener("click", function () {
      window.copyText(text, cloneBtn, "📋 Copy");
    });
  }
})();
