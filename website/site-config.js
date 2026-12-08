/**
 * Single source of truth for Aspera Hub marketing site version + download URLs.
 * Update `version` here when shipping; displayed filenames and hrefs are derived.
 * site.js also refreshes from GitHub Releases/latest when the network is available.
 */
(function (global) {
  // Last verified GitHub Release assets. site.js upgrades from /releases/latest when newer.
  var VERSION = "0.5.116";
  var REPO = "ramchandragada/AsperaDock";
  var BASE = "https://github.com/" + REPO + "/releases/download/v" + VERSION + "/";

  var linuxFile = "asperadock_" + VERSION + "_amd64.deb";
  var windowsFile = "AsperaHubSetup-" + VERSION + ".exe";
  var macFile = "AsperaHub-macOS-" + VERSION + ".dmg";

  global.ASPERA_HUB_SITE = {
    version: VERSION,
    repo: REPO,
    githubUrl: "https://github.com/" + REPO,
    releasesUrl: "https://github.com/" + REPO + "/releases",
    trust: {
      // Static fallbacks — site.js overwrites stars / latest tag from the public API.
      stars: "—",
      downloadsLabel: "GitHub Releases",
      officesLine: "Used across Aspera's own offices",
      // TODO: wire download_count aggregation if Release asset stats are needed live.
    },
    downloads: {
      linux: {
        file: linuxFile,
        url: BASE + linuxFile,
        label: ".deb · Mint · Ubuntu · Debian",
        shortLabel: "Download .deb",
      },
      windows: {
        file: windowsFile,
        url: BASE + windowsFile,
        label: "Setup-" + VERSION + ".exe · 64-bit",
        shortLabel: "Download Setup.exe",
      },
      macos: {
        file: macFile,
        url: BASE + macFile,
        label: ".dmg · Apple Silicon · Install Aspera Hub",
        shortLabel: "Download .dmg",
      },
    },
    aiFailoverOrder: [
      "Gemini",
      "Sarvam",
      "Grok",
      "DeepSeek",
      "SambaNova",
      "OpenRouter",
      "Anthropic",
    ],
    zohoDCs: ["in", "com", "eu", "com.au", "jp", "ca"],
  };
})(typeof window !== "undefined" ? window : globalThis);
