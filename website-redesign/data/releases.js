/** Demo-only release block — no live GitHub metadata on this staging site. */
(function (global) {
  var VERSION = "9.9.9-demo";
  global.ASPERA_HUB_SITE = {
    version: VERSION,
    sampleMode: true,
    demoOnly: true,
    repo: "demo/aspera-hub-sample",
    githubUrl: "#demo-source",
    releasesUrl: "#demo-releases",
    trust: {
      stars: "—",
      downloadsLabel: "Sample installers (demo)",
      officesLine: "Fictional desk scenarios only",
    },
    downloads: {
      linux: {
        file: "asperadock_" + VERSION + "_amd64.deb",
        url: "#demo-download-linux",
        label: ".deb · sample package name",
        shortLabel: "Sample .deb",
        status: "demo",
      },
      windows: {
        file: "AsperaHubSetup-" + VERSION + ".exe",
        url: "#demo-download-windows",
        label: "Setup-" + VERSION + ".exe · sample",
        shortLabel: "Sample Setup.exe",
        status: "demo",
      },
      macos: {
        file: "AsperaHub-macOS-" + VERSION + ".dmg",
        url: "#demo-download-macos",
        label: ".dmg · sample disk image",
        shortLabel: "Sample .dmg",
        status: "demo",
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