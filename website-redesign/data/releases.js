/** Staging release config — real installer links; chat/CRM demo content stays fictional. */
(function (global) {
  var VERSION = "0.5.116";
  var REPO = "ramchandragada/AsperaDock";
  var BASE = "https://github.com/" + REPO + "/releases/download/v" + VERSION + "/";

  global.ASPERA_HUB_SITE = {
    version: VERSION,
    sampleMode: true,
    demoOnly: false,
    repo: REPO,
    githubUrl: "https://github.com/" + REPO,
    releasesUrl: "https://github.com/" + REPO + "/releases",
    trust: {
      stars: "—",
      downloadsLabel: "GitHub Releases",
      officesLine: "Interactive demo uses fictional desk scenarios",
    },
    downloads: {
      linux: {
        file: "asperadock_" + VERSION + "_amd64.deb",
        url: BASE + "asperadock_" + VERSION + "_amd64.deb",
        label: ".deb · Mint · Ubuntu · Debian",
        shortLabel: "Download .deb",
        status: "primary",
      },
      windows: {
        file: "AsperaHubSetup-" + VERSION + ".exe",
        url: BASE + "AsperaHubSetup-" + VERSION + ".exe",
        label: "Setup-" + VERSION + ".exe · 64-bit",
        shortLabel: "Download Setup.exe",
        status: "available",
      },
      macos: {
        file: "AsperaHub-macOS-" + VERSION + ".dmg",
        url: BASE + "AsperaHub-macOS-" + VERSION + ".dmg",
        label: ".dmg · Apple Silicon · Install Aspera Hub",
        shortLabel: "Download .dmg",
        status: "available",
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
