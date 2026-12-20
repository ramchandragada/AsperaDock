window.AH_SETTINGS = [
  {
    id: "general",
    title: "General",
    fields: [
      { type: "select", id: "theme", label: "Theme", options: ["Light", "Dark", "Darkest", "Glossy", "Mint"], value: "Light" },
      { type: "select", id: "spacing", label: "App spacing", options: ["Comfortable", "Compact", "Ultra"], value: "Compact" },
      { type: "select", id: "iconSize", label: "Icon size", options: ["Small", "Medium", "Large"], value: "Small" },
      { type: "check", id: "hideLabels", label: "Hide app labels", value: false },
      { type: "check", id: "wrapApps", label: "Wrap apps onto a second row", value: false },
      { type: "check", id: "titleActive", label: "Active app in window title", value: true },
      { type: "check", id: "autoHideMenu", label: "Auto-hide menu bar", value: false },
      { type: "check", id: "focusBadges", label: "Remove badges in Focus mode", value: true },
    ],
  },
  {
    id: "downloads",
    title: "Downloads",
    fields: [
      { type: "text", id: "folder", label: "Download folder", value: "~/Downloads" },
      { type: "check", id: "openFolder", label: "Open folder after completion", value: false },
      { type: "check", id: "openFile", label: "Open file after completion", value: false },
      { type: "select", id: "dup", label: "Duplicate filename", options: ["Ask", "Replace", "Keep both"], value: "Ask" },
    ],
  },
  {
    id: "startup",
    title: "Startup & window",
    fields: [
      { type: "check", id: "autostart", label: "Autostart", value: false },
      { type: "select", id: "taskTray", label: "Taskbar / tray", options: ["Taskbar", "Tray", "Both"], value: "Both" },
      { type: "select", id: "close", label: "Close behavior", options: ["Close to tray", "Quit"], value: "Close to tray" },
      { type: "check", id: "aot", label: "Always on top", value: false },
      { type: "check", id: "trayBadges", label: "Tray unread badges", value: true },
      { type: "check", id: "flash", label: "Flash taskbar", value: true },
      { type: "check", id: "confirmQuit", label: "Confirm quit", value: true },
    ],
  },
  {
    id: "security",
    title: "Security",
    fields: [
      { type: "check", id: "pwLock", label: "Workspace password lock", value: false },
      { type: "check", id: "lockSleep", label: "Lock on sleep", value: true },
      { type: "check", id: "safeMode", label: "WhatsApp Safe Mode", value: true },
    ],
  },
  {
    id: "ai",
    title: "Aspera AI",
    fields: [
      { type: "check", id: "aiOn", label: "Enable AI", value: true },
      { type: "select", id: "catchLang", label: "Catch me up language", options: ["English", "Hindi", "Marathi", "Bengali", "Telugu", "Tamil", "Gujarati", "Kannada", "Odia", "Malayalam"], value: "English" },
      { type: "note", label: "Extra languages", value: "Summarize / Polish / Suggest: English plus up to two selected Indian languages (default Hindi + Marathi)." },
      { type: "text", id: "provider", label: "Primary provider (demo)", value: "Gemini" },
      { type: "note", label: "Failover order", value: "Gemini → Sarvam → Grok → DeepSeek → SambaNova → OpenRouter → Anthropic" },
    ],
  },
  {
    id: "integrations",
    title: "Integrations",
    fields: [
      { type: "check", id: "crm", label: "Zoho CRM lookup", value: true },
      { type: "select", id: "dc", label: "Data center", options: ["India (in)", "US (com)", "Europe (eu)", "Australia (com.au)", "Japan (jp)", "Canada (ca)"], value: "India (in)" },
      { type: "note", label: "Demo note", value: "Illustrative only — no real credentials collected." },
      { type: "check", id: "fleet", label: "Company fleet configuration preview", value: false },
    ],
  },
  {
    id: "proxy",
    title: "Proxy",
    fields: [
      { type: "select", id: "proxyMode", label: "Proxy", options: ["None", "System", "Manual"], value: "System" },
      { type: "text", id: "bypass", label: "Bypass list", value: "localhost, 127.0.0.1" },
    ],
  },
  {
    id: "performance",
    title: "Performance",
    fields: [
      { type: "check", id: "lmm", label: "Low Memory Mode", value: false },
      { type: "number", id: "idle", label: "Idle hibernation (minutes)", value: 45 },
      { type: "number", id: "warm", label: "Maximum warm apps", value: 5, min: 1, max: 7 },
      { type: "note", label: "Monitor", value: "Per-app memory monitor available in the desktop app." },
    ],
  },
  {
    id: "errors",
    title: "Error reporting",
    fields: [
      { type: "select", id: "err", label: "Destination", options: ["Sentry", "GitHub Issues", "Custom", "Local only"], value: "Sentry" },
    ],
  },
  {
    id: "updates",
    title: "Updates",
    fields: [
      { type: "check", id: "autoCheck", label: "Automatic checks", value: true },
      { type: "check", id: "bgDl", label: "Background download", value: true },
      { type: "check", id: "installQuit", label: "Install on quit", value: true },
      { type: "note", label: "Feed", value: "GitHub Releases feed with SHA-256 verification." },
    ],
  },
  {
    id: "compat",
    title: "Compatibility",
    fields: [
      { type: "check", id: "hw", label: "Hardware acceleration", value: false },
      { type: "note", label: "Linux note", value: "Hardware acceleration defaults off on Linux so Hub starts reliably on Mint." },
      { type: "check", id: "hidpi", label: "HiDPI", value: true },
      { type: "check", id: "media", label: "Media keys", value: true },
      { type: "select", id: "links", label: "Link handling", options: ["Hub tab", "Default browser", "Ask", "Block"], value: "Ask" },
      { type: "check", id: "spell", label: "Spell checker", value: true },
      { type: "check", id: "hideNotif", label: "Hide notification content", value: false },
    ],
  },
  {
    id: "addapps",
    title: "Add apps",
    fields: [
      { type: "note", label: "Catalog", value: "WhatsApp, Arattai, Gmail, Zoho Mail, Zoho CRM, Zoho Books, Zoho WorkDrive, Zoho One — max 10 dock apps, named profiles supported." },
    ],
  },
];
