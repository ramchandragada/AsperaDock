(function () {
  const POLISH = {
    polish: {
      en: "I am unable to open the link. Please resend it before the class begins.",
      hi: "मैं लिंक खोलने में असमर्थ हूँ। कृपया कक्षा शुरू होने से पहले इसे पुनः भेज दें।",
      mr: "मला लिंक उघडता येत नाही. कृपया वर्ग सुरू होण्यापूर्वी ती पुन्हा पाठवावी.",
      label: "Fix grammar & clarity",
    },
    grammar: {
      en: "I am not able to open the link. Please resend it before class started.",
      hi: "मैं लिंक नहीं खोल पा रहा/रही हूँ। कृपया कक्षा शुरू होने से पहले इसे फिर से भेजें।",
      mr: "मला लिंक उघडता येत नाही. कृपया वर्ग सुरू होण्यापूर्वी ती पुन्हा पाठवा.",
      label: "Grammar & spelling only",
    },
    shorter: {
      en: "Can't open the link — please resend before class.",
      hi: "लिंक नहीं खुल रहा। कक्षा से पहले फिर भेज दें।",
      mr: "लिंक उघडत नाही — वर्ग सुरू होण्यापूर्वी पुन्हा पाठवा.",
      label: "Make shorter",
    },
    polite: {
      en: "Sorry, I'm unable to open the link. Could you please resend it before the class begins?",
      hi: "क्षमा करें, मैं लिंक नहीं खोल पा रहा/रही हूँ। क्या आप कक्षा शुरू होने से पहले इसे पुनः भेज सकते हैं?",
      mr: "माफ करा, मला लिंक उघडता येत नाही. कृपया वर्ग सुरू होण्यापूर्वी ती पुन्हा पाठवाल का?",
      label: "More polite",
    },
    formal: {
      en: "I am presently unable to access the link. Kindly resend it prior to the commencement of class.",
      hi: "वर्तमान में मैं लिंक खोलने में असमर्थ हूँ। कृपया कक्षा आरंभ होने से पूर्व इसे पुनः प्रेषित करें।",
      mr: "सध्या मी लिंक उघडण्यास असमर्थ आहे. कृपया वर्ग सुरू होण्यापूर्वी ती पुन्हा पाठवावी.",
      label: "More formal",
    },
  };

  const CATCHUP = {
    English: "Northstar Studio asked about deal status. Premises allocated on MG Road. Follow up with a written update today.",
    Hindi: "Northstar Studio ने डील की स्थिति पूछी। परिसर MG Road पर आवंटित। आज लिखित अपडेट भेजें।",
    Marathi: "Northstar Studio ने डीलची स्थिती विचारली. परिसर MG Road वर वाटप. आज लेखी अपडेट पाठवा.",
    Bengali: "Northstar Studio ডিলের অবস্থা জিজ্ঞাসা করেছে। প্রাঙ্গণ MG Road-এ বরাদ্দ। আজ লিখিত আপডেট পাঠান।",
    Telugu: "Northstar Studio డీల్ స్థితి అడిగింది. ప్రాంగణం MG Roadలో కేటాయించబడింది. ఈరోజు రాతపూర్వక అప్‌డేట్ పంపండి.",
    Tamil: "Northstar Studio ஒப்பந்த நிலையைக் கேட்டது. வளாகம் MG Road-இல் ஒதுக்கப்பட்டது. இன்று எழுத்துப்பூர்வ புதுப்பிப்பை அனுப்பவும்.",
    Gujarati: "Northstar Studioએ ડીલની સ્થિતિ પૂછી. પરિસર MG Road પર ફાળવ્યું. આજે લેખિત અપડેટ મોકલો.",
    Kannada: "Northstar Studio ಡೀಲ್ ಸ್ಥಿತಿ ಕೇಳಿದೆ. ಆವರಣ MG Roadನಲ್ಲಿ ನಿಯೋಜನೆ. ಇಂದು ಲಿಖಿತ ನವೀಕರಣ ಕಳುಹಿಸಿ.",
    Odia: "Northstar Studio ଡିଲ୍ ସ୍ଥିତି ପଚାରିଛି। ପ୍ରାଙ୍ଗଣ MG Roadରେ ବଣ୍ଟନ। ଆଜି ଲିଖିତ ଅଦ୍ୟତନ ପଠାନ୍ତୁ।",
    Malayalam: "Northstar Studio ഡീൽ നില ചോദിച്ചു. പരിസരം MG Road-ൽ അനുവദിച്ചു. ഇന്ന് എഴുത്ത് അപ്‌ഡേറ്റ് അയയ്ക്കുക.",
  };

  function clone(v) {
    return typeof structuredClone === "function" ? structuredClone(v) : JSON.parse(JSON.stringify(v));
  }

  const DEFAULT_CHATS = [
    { id: "ns", name: "Northstar Studio", preview: "Hello, can you confirm the current status of Northstar Studio?", time: "10:42", unread: 2, filter: "unread", draft: "i am not able to open link pls resend it before class started" },
    { id: "ay", name: "Ayush Logistics", preview: "Invoice PDF shared", time: "09:18", unread: 0, filter: "all" },
    { id: "team", name: "Ops Favourites", preview: "Shift handover notes", time: "Yesterday", unread: 0, filter: "favourites" },
    { id: "grp", name: "Chandralok Desk", preview: "MG Road premises ready", time: "Yesterday", unread: 1, filter: "groups" },
  ];

  const DEFAULT_PINS = [
    { id: "p1", name: "Priya · Arattai", initial: "P" },
    { id: "p2", name: "Desk · Ops", initial: "D" },
  ];

  const DEFAULT_APPS = [
    { id: "airtel", name: "Airtel", icon: "assets/brands/whatsapp.svg", kind: "wa", unread: 3, warm: true },
    { id: "idea", name: "Idea", icon: "assets/brands/whatsapp.svg", kind: "wa", unread: 1, warm: true },
    { id: "7020", name: "7020", icon: "assets/brands/whatsapp.svg", kind: "wa", unread: 0, warm: false },
    { id: "arattai", name: "Arattai", icon: "assets/brands/arattai.png", kind: "arattai", unread: 2, warm: true },
    { id: "gmail", name: "Gmail", icon: "assets/brands/gmail.svg", kind: "mail", unread: 0, warm: true },
    { id: "accounts", name: "Accounts", icon: "assets/brands/zoho-books.svg", kind: "zoho", unread: 0, warm: false },
    { id: "zmail2", name: "ZMail 2", icon: "assets/brands/zoho-mail.png", kind: "mail", unread: 0, warm: true },
  ];

  const DEAL = {
    name: "Northstar Studio — Annual",
    stage: "Negotiation",
    created: "12 Jan 2026",
    closing: "28 Mar 2026",
    state: "Maharashtra",
    owner: "R. Mehta",
    subStaff: "S. Kulkarni",
    processMgr: "A. Desai",
    premises: "MG Road — Allocated",
    account: "Northstar Studio",
  };

  function toast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("show"), 1800);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      toast("Copied");
      return true;
    } catch {
      toast("Copy unavailable — select and copy manually");
      return false;
    }
  }

  const state = {
    activeApp: "airtel",
    layout: "top",
    zoom: 100,
    zooms: {},
    filter: "all",
    query: "",
    chats: clone(DEFAULT_CHATS),
    selectedChat: "ns",
    pins: clone(DEFAULT_PINS),
    apps: clone(DEFAULT_APPS),
    focus: false,
    mute: false,
    safeMode: true,
    composer: "",
    history: ["gmail", "sheets", "gmail"],
    histIdx: 2,
    currentUrl: "https://web.whatsapp.com/",
    warmLimit: 5,
    lowMemory: false,
    providerIdx: 0,
    providerFailed: [],
    crmStep: 1,
    panel: null,
    polishIntent: "polish",
    catchLang: "English",
    notifs: [
      { id: 1, app: "Airtel", text: "Northstar Studio: status?", unread: true },
      { id: 2, app: "Arattai", text: "Priya: file received", unread: true },
    ],
  };

  window.AHDemo = {
    state,
    toast,
    copyText,
    POLISH,
    CATCHUP,
    DEAL,
    reset() {
      Object.assign(state, {
        activeApp: "airtel",
        layout: "top",
        zoom: 100,
        zooms: {},
        filter: "all",
        query: "",
        chats: clone(DEFAULT_CHATS),
        selectedChat: "ns",
        pins: clone(DEFAULT_PINS),
        apps: clone(DEFAULT_APPS),
        focus: false,
        mute: false,
        safeMode: true,
        composer: "",
        history: ["gmail", "sheets", "gmail"],
        histIdx: 2,
        currentUrl: "https://web.whatsapp.com/",
        warmLimit: 5,
        lowMemory: false,
        providerIdx: 0,
        providerFailed: [],
        crmStep: 1,
        panel: null,
        polishIntent: "polish",
        catchLang: "English",
        notifs: [
          { id: 1, app: "Airtel", text: "Northstar Studio: status?", unread: true },
          { id: 2, app: "Arattai", text: "Priya: file received", unread: true },
        ],
      });
      document.querySelectorAll("[data-hub-root]").forEach(renderHub);
      toast("Demo reset");
      window.dispatchEvent(new CustomEvent("ah:reset"));
    },
  };

  function filteredChats() {
    return state.chats.filter((c) => {
      if (state.filter === "unread" && !c.unread) return false;
      if (state.filter === "favourites" && c.filter !== "favourites") return false;
      if (state.filter === "groups" && c.filter !== "groups") return false;
      if (state.query && !c.name.toLowerCase().includes(state.query.toLowerCase())) return false;
      return true;
    });
  }

  function selected() {
    return state.chats.find((c) => c.id === state.selectedChat) || state.chats[0];
  }

  function iconSvg(name) {
    const icons = {
      list: "☰",
      search: "⌕",
      back: "←",
      forward: "→",
      reload: "↻",
      link: "⧉",
      phone: "☎",
      minus: "−",
      plus: "+",
      lock: "🔒",
      add: "+",
      dl: "↓",
      ext: "▦",
      bell: "🔔",
      menu: "⋯",
      gear: "⚙",
      keys: "⌨",
      close: "×",
    };
    return icons[name] || "•";
  }

  function renderHub(root) {
    if (!root) return;
    const compact = root.dataset.compact === "1";
    const zoom = (state.zooms[state.activeApp] || state.zoom) / 100;
    const chat = selected();
    const unreadTotal = state.focus
      ? 0
      : state.apps.reduce((n, a) => n + (a.unread || 0), 0);

    root.innerHTML = `
      <div class="hub-window" role="region" aria-label="Aspera Hub interactive demo">
        <div class="hub-titlebar">
          <div class="hub-titlebar-left">
            <img src="assets/images/icon.png" alt="" width="14" height="14">
            <span>Aspera Hub</span>
            <span class="ver">v${(window.ASPERA_HUB_SITE && ASPERA_HUB_SITE.version) || "0.5.116"}</span>
            ${unreadTotal ? `<span class="sim-badge" style="background:#e11d48;color:#fff">${unreadTotal}</span>` : ""}
          </div>
          <div class="hub-win-controls" aria-hidden="true"><span class="min"></span><span class="max"></span><span class="close"></span></div>
        </div>
        <div class="hub-chrome ${state.layout === "left" ? "layout-left" : ""}">
          <div class="hub-dock ${state.layout === "left" ? "vertical" : ""}" role="tablist" aria-label="Applications">
            ${state.apps
              .map(
                (a) => `
              <button type="button" class="dock-app ${a.id === state.activeApp ? "active" : ""} ${a.warm ? "warm" : ""}" data-app="${a.id}" role="tab" aria-selected="${a.id === state.activeApp}" title="${a.name}">
                <img class="ico" src="${a.icon}" alt="" width="22" height="22">
                <span class="lbl">${a.name}</span>
                ${!state.focus && a.unread ? `<span class="badge ${state.mute ? "" : "pulse-badge"}">${a.unread}</span>` : ""}
              </button>`
              )
              .join("")}
          </div>
          <div class="hub-toolbar" role="toolbar" aria-label="Hub tools">
            <button type="button" class="tb-ai" data-action="ai" title="Aspera AI" aria-label="Open Aspera AI"><span>ASPERA</span><span class="ai-mark">AI</span></button>
            <button type="button" class="tb-btn" data-action="notes" title="Notes" aria-label="Notes">${iconSvg("list")}</button>
            <button type="button" class="tb-btn" data-action="websearch" title="Web search (Ctrl+E)" aria-label="Web search">${iconSvg("search")}</button>
            <button type="button" class="tb-btn" data-action="back" title="Back" aria-label="Back" ${state.histIdx <= 0 ? "disabled" : ""}>${iconSvg("back")}</button>
            <button type="button" class="tb-btn" data-action="forward" title="Forward" aria-label="Forward" ${state.histIdx >= state.history.length - 1 ? "disabled" : ""}>${iconSvg("forward")}</button>
            <button type="button" class="tb-btn" data-action="reload" title="Reload" aria-label="Reload">${iconSvg("reload")}</button>
            <button type="button" class="tb-btn" data-action="copyurl" title="Copy current page URL" aria-label="Copy URL">${iconSvg("link")}</button>
            <button type="button" class="tb-btn" data-action="connect" title="Aspera Connect" aria-label="Aspera Connect">${iconSvg("phone")}</button>
            <span class="tb-zoom" role="group" aria-label="Zoom">
              <button type="button" class="tb-btn" data-action="zoomout" aria-label="Zoom out">${iconSvg("minus")}</button>
              <button type="button" class="tb-btn" data-action="zoomreset" aria-label="Reset zoom">${state.zooms[state.activeApp] || state.zoom}%</button>
              <button type="button" class="tb-btn" data-action="zoomin" aria-label="Zoom in">${iconSvg("plus")}</button>
            </span>
            <button type="button" class="tb-btn ${state.focus ? "active" : ""}" data-action="lock" title="Workspace lock / focus" aria-label="Lock">${iconSvg("lock")}</button>
            <button type="button" class="tb-btn" data-action="addapp" title="Add application" aria-label="Add app">${iconSvg("add")}</button>
            <button type="button" class="tb-btn" data-action="downloads" title="Downloads" aria-label="Downloads">${iconSvg("dl")}</button>
            <button type="button" class="tb-btn" data-action="extensions" title="Extensions" aria-label="Extensions">${iconSvg("ext")}</button>
            <button type="button" class="tb-btn" data-action="notifs" title="Notifications" aria-label="Notifications">${iconSvg("bell")}${!state.focus && state.notifs.some((n) => n.unread) ? '<span class="badge" style="position:absolute;top:2px;right:2px;width:7px;height:7px;background:#e11d48;border-radius:50%"></span>' : ""}</button>
            <button type="button" class="tb-btn" data-action="menu" title="Hub menu" aria-label="Menu">${iconSvg("menu")}</button>
            <button type="button" class="tb-btn" data-action="settings" title="Settings" aria-label="Settings">${iconSvg("gear")}</button>
            <button type="button" class="tb-btn" data-action="shortcuts" title="Keyboard shortcuts" aria-label="Shortcuts">${iconSvg("keys")}</button>
          </div>
        </div>
        <div class="hub-pins" aria-label="Pinned conversations">
          <span class="pin-label">PINNED</span>
          ${
            state.pins.length
              ? state.pins
                  .map(
                    (p) => `
            <button type="button" class="pin-chip" data-pin="${p.id}" title="Open ${p.name}">
              <span class="av">${p.initial}</span>${p.name}
              <span class="x" data-unpin="${p.id}" title="Unpin" aria-label="Unpin">×</span>
            </button>`
                  )
                  .join("")
              : `<span style="font-size:11px;color:#a7b6d4">No Hub pins — Arattai only while WhatsApp Safe Mode is on</span>`
          }
        </div>
        <div class="hub-body" style="--hub-zoom:${zoom};font-size:${13 * zoom}px">
          ${
            compact
              ? ""
              : `<div class="hub-rail" aria-hidden="true"><span></span><span></span><span></span></div>
          <div class="hub-chats">
            <div class="chat-search"><input type="search" placeholder="Search conversations" value="${state.query.replace(/"/g, "&quot;")}" data-chat-search aria-label="Search conversations"></div>
            <div class="chat-filters">
              ${["all", "unread", "favourites", "groups"]
                .map(
                  (f) =>
                    `<button type="button" class="${state.filter === f ? "active" : ""}" data-filter="${f}">${f[0].toUpperCase() + f.slice(1)}</button>`
                )
                .join("")}
            </div>
            <div class="chat-list" role="listbox" aria-label="Conversations">
              ${filteredChats()
                .map(
                  (c) => `
                <button type="button" class="chat-item ${c.id === state.selectedChat ? "active" : ""}" data-chat="${c.id}" role="option" aria-selected="${c.id === state.selectedChat}">
                  <span class="av">${c.name.slice(0, 1)}</span>
                  <span class="meta"><div class="name">${c.name}</div><div class="prev">${c.preview}</div></span>
                  <span><div class="time">${c.time}</div>${c.unread && !state.focus ? `<div class="unread">${c.unread}</div>` : ""}</span>
                </button>`
                )
                .join("")}
            </div>
          </div>`
          }
          <div class="hub-thread">
            <div class="thread-head">
              <span class="av">${chat.name.slice(0, 1)}</span>
              <div>
                <div style="font-weight:700">${chat.name}</div>
                <div style="font-size:11px;color:#667781">Simulated · fictional sample</div>
              </div>
            </div>
            <div class="thread-msgs" data-thread>
              <div class="bubble in" data-msg="m1">Hello, can you confirm the current status of <mark data-crm-term style="background:#fef08a;cursor:pointer">Northstar Studio</mark>?<span class="t">10:41</span></div>
              <div class="bubble out">Checking the deal now — one moment.<span class="t">10:41</span></div>
              <div class="bubble in" data-msg="draft-src" data-selectable>${chat.draft || "Thanks — also the class link is broken"}<span class="t">10:42</span></div>
            </div>
            <div class="thread-compose">
              <button type="button" aria-label="Attach" title="Attach">＋</button>
              <input type="text" placeholder="Type a message" value="${(state.composer || "").replace(/"/g, "&quot;")}" data-composer aria-label="Message composer">
              <button type="button" data-action="send-demo" title="Demo only — never auto-sends" aria-label="Send (demo)">➤</button>
            </div>
          </div>
          <div class="hub-panel ${state.panel ? "open" : ""}" data-panel aria-live="polite"></div>
          <div class="ctx-menu" data-ctx role="menu"></div>
          <div class="floating-search" data-websearch>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-weight:750">Web search
              <button type="button" data-action="close-websearch" aria-label="Close">×</button></div>
            <div style="display:flex;gap:6px">
              <input type="search" placeholder="Search Google" data-web-q aria-label="Search Google" style="flex:1;border:1px solid #e5e7eb;border-radius:8px;padding:8px">
              <button type="button" class="btn btn-violet" style="min-height:36px;padding:0 12px" data-action="run-websearch">Search</button>
            </div>
          </div>
        </div>
      </div>`;

    if (state.panel) fillPanel(root.querySelector("[data-panel]"), state.panel);
    wireHub(root);
  }

  function fillPanel(el, kind) {
    if (!el) return;
    if (kind === "ai") {
      el.innerHTML = `
        <div class="hub-panel-hd">Aspera AI <button type="button" data-action="close-panel" aria-label="Close">×</button></div>
        <div class="hub-panel-bd">
          <p style="font-size:12px;color:#64748b;margin:0 0 8px">Demo uses sample text — no API keys required. Optional BYOK in the real app.</p>
          <textarea data-ai-input style="width:100%;min-height:90px;border:1px solid #e5e7eb;border-radius:8px;padding:8px;font-family:inherit">i am not able to open link pls resend it before class started</textarea>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0">
            <button type="button" class="chip" data-ai-skill="summarize">Summarize</button>
            <button type="button" class="chip" data-ai-skill="polish">Polish draft</button>
            <button type="button" class="chip" data-ai-skill="reply">Suggest reply</button>
            <button type="button" class="chip" data-ai-sample="pdf">Sample PDF</button>
            <button type="button" class="chip" data-ai-sample="image">Sample image</button>
          </div>
          <button type="button" class="btn btn-violet" style="width:100%" data-action="run-ai">Run Aspera AI</button>
          <div data-ai-out style="margin-top:10px"></div>
        </div>`;
    } else if (kind === "notifs") {
      el.innerHTML = `
        <div class="hub-panel-hd">Notifications <button type="button" data-action="close-panel">×</button></div>
        <div class="hub-panel-bd">
          <div style="display:flex;gap:6px;margin-bottom:8px">
            <button type="button" class="chip" data-action="mark-all">Mark all read</button>
            <button type="button" class="chip" data-action="clear-notifs">Clear</button>
          </div>
          ${
            state.notifs.length
              ? state.notifs
                  .map(
                    (n) =>
                      `<button type="button" style="display:block;width:100%;text-align:left;padding:8px;border-radius:8px;margin-bottom:4px;background:${n.unread ? "#f8fafc" : "#fff"};border:1px solid #e5e7eb" data-jump-notif="${n.id}"><strong>${n.app}</strong><div style="font-size:12px;color:#64748b">${n.text}</div></button>`
                  )
                  .join("")
              : "<p style='color:#64748b;font-size:13px'>No notifications</p>"
          }
        </div>`;
    } else if (kind === "crm") {
      el.innerHTML = `
        <div class="hub-panel-hd">Zoho CRM glance <button type="button" data-action="close-panel">×</button></div>
        <div class="hub-panel-bd">
          <div class="deal-card" style="box-shadow:none;padding:0;border:none">
            <div style="display:flex;justify-content:space-between;gap:8px;align-items:start">
              <strong>${DEAL.name}</strong>
              <span class="stage">${DEAL.stage}</span>
            </div>
            <dl class="deal-grid">
              <div><dt>Created</dt><dd>${DEAL.created}</dd></div>
              <div><dt>Closing</dt><dd>${DEAL.closing}</dd></div>
              <div><dt>State</dt><dd>${DEAL.state}</dd></div>
              <div><dt>Account</dt><dd>${DEAL.account}</dd></div>
              <div><dt>Operation Owner</dt><dd>${DEAL.owner}</dd></div>
              <div><dt>Sub Staff</dt><dd>${DEAL.subStaff}</dd></div>
              <div><dt>Process Manager Assigned</dt><dd>${DEAL.processMgr}</dd></div>
              <div><dt>Premises</dt><dd>${DEAL.premises}</dd></div>
            </dl>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">
              <button type="button" class="btn btn-violet" style="min-height:36px" data-action="crm-copy">Copy message</button>
              <button type="button" class="btn btn-secondary" style="min-height:36px" data-action="crm-prepare">Prepare customer update</button>
              <button type="button" class="btn btn-ghost" data-action="crm-browser">Open in browser preview</button>
            </div>
          </div>
        </div>`;
    } else if (kind === "connect") {
      el.innerHTML = `
        <div class="hub-panel-hd">Aspera Connect <button type="button" data-action="close-panel">×</button></div>
        <div class="hub-panel-bd">
          <p style="margin:0 0 8px">Optional companion app for click-to-call.</p>
          <p><strong>Contact:</strong> Northstar Studio<br><strong>Number:</strong> +91 98XXX XX210</p>
          <button type="button" class="btn btn-violet" data-action="prep-call">Prepare call (demo)</button>
          <p style="font-size:12px;color:#64748b;margin-top:10px">No real call is placed. Install Aspera Connect separately for live use.</p>
        </div>`;
    } else if (kind === "notes") {
      el.innerHTML = `
        <div class="hub-panel-hd">Aspera Notes <button type="button" data-action="close-panel">×</button></div>
        <div class="hub-panel-bd">
          <input data-note-title placeholder="Title" style="width:100%;margin-bottom:6px;border:1px solid #e5e7eb;border-radius:8px;padding:8px" value="MG Road update">
          <textarea data-note-body style="width:100%;min-height:100px;border:1px solid #e5e7eb;border-radius:8px;padding:8px">Premises allocated — share status with customer.</textarea>
          <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
            <button type="button" class="chip" data-action="copy-note-title">Copy title</button>
            <button type="button" class="chip" data-action="copy-note-body">Copy body</button>
          </div>
          <p style="font-size:12px;color:#64748b">Ctrl+Shift+N · Hub never sends from Notes.</p>
        </div>`;
    } else if (kind === "downloads") {
      el.innerHTML = `
        <div class="hub-panel-hd">Downloads <button type="button" data-action="close-panel">×</button></div>
        <div class="hub-panel-bd">
          <div style="border:1px solid #e5e7eb;border-radius:8px;padding:10px;margin-bottom:8px">
            <strong>proposal.pdf</strong>
            <div style="font-size:12px;color:#64748b">Completed · ~/Downloads</div>
            <div style="display:flex;gap:6px;margin-top:6px">
              <button type="button" class="chip" data-action="dl-open">Open</button>
              <button type="button" class="chip" data-action="dl-replace">Replace</button>
              <button type="button" class="chip" data-action="dl-both">Keep both</button>
            </div>
          </div>
          <p style="font-size:12px;color:#64748b">Simulated shelf — no files written.</p>
        </div>`;
    } else if (kind === "polish") {
      const p = POLISH[state.polishIntent] || POLISH.polish;
      el.innerHTML = `
        <div class="hub-panel-hd">Aspera AI · ${p.label} <button type="button" data-action="close-panel">×</button></div>
        <div class="hub-panel-bd">
          <div style="font-size:11px;color:#64748b;margin-bottom:8px">Example · Gemini · gemini-2.0-flash · EN · HI · MR</div>
          <div class="ai-result">
            ${["en", "hi", "mr"]
              .map(
                (lang) => `
              <div class="lang-block ${lang}">
                <div class="lang">${lang === "en" ? "ENGLISH" : lang === "hi" ? "HINDI" : "MARATHI"}</div>
                <textarea class="deva" data-polish-lang="${lang}">${p[lang]}</textarea>
                <div class="lang-actions">
                  <button type="button" data-copy-lang="${lang}">Copy</button>
                  <button type="button" data-use-lang="${lang}">Use in chat</button>
                </div>
              </div>`
              )
              .join("")}
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">
            <button type="button" class="chip" data-action="copy-all-polish">Copy all</button>
            <button type="button" class="chip" data-action="polish-again">Polish again</button>
            <button type="button" class="chip" data-action="new-paste">New paste</button>
          </div>
        </div>`;
    } else {
      el.innerHTML = `<div class="hub-panel-hd">${kind} <button type="button" data-action="close-panel">×</button></div><div class="hub-panel-bd"><p class="sim-badge">Simulated</p><p>Demo panel for ${kind}.</p></div>`;
    }
  }

  function openPanel(kind) {
    state.panel = kind;
    document.querySelectorAll("[data-hub-root]").forEach(renderHub);
  }

  function wireHub(root) {
    root.querySelectorAll("[data-app]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeApp = btn.dataset.app;
        state.apps = state.apps.map((a) =>
          a.id === state.activeApp ? { ...a, warm: true } : a
        );
        renderHub(root);
        toast(`Switched to ${btn.dataset.app}`);
      });
    });

    root.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.filter = btn.dataset.filter;
        renderHub(root);
      });
    });

    root.querySelectorAll("[data-chat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedChat = btn.dataset.chat;
        renderHub(root);
      });
      btn.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        showCtx(root, e.clientX, e.clientY, "chat");
      });
    });

    const search = root.querySelector("[data-chat-search]");
    if (search) {
      search.addEventListener("input", () => {
        state.query = search.value;
        renderHub(root);
        const again = root.querySelector("[data-chat-search]");
        if (again) {
          again.focus();
          again.setSelectionRange(state.query.length, state.query.length);
        }
      });
    }

    const composer = root.querySelector("[data-composer]");
    if (composer) {
      composer.addEventListener("input", () => {
        state.composer = composer.value;
      });
    }

    root.querySelectorAll("[data-msg]").forEach((msg) => {
      msg.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        showCtx(root, e.clientX, e.clientY, "msg");
      });
    });

    const crmTerm = root.querySelector("[data-crm-term]");
    if (crmTerm) {
      crmTerm.addEventListener("click", () => {
        state.crmStep = 2;
        openPanel("crm");
        window.dispatchEvent(new CustomEvent("ah:crm", { detail: { step: 2 } }));
      });
    }

    root.querySelectorAll("[data-unpin]").forEach((x) => {
      x.addEventListener("click", (e) => {
        e.stopPropagation();
        state.pins = state.pins.filter((p) => p.id !== x.dataset.unpin);
        renderHub(root);
        toast("Pin removed (demo)");
      });
    });

    root.querySelectorAll("[data-action]").forEach((btn) => {
      btn.addEventListener("click", () => handleAction(root, btn.dataset.action));
    });

    root.querySelectorAll("[data-ai-skill]").forEach((btn) => {
      btn.addEventListener("click", () => runAiSkill(root, btn.dataset.aiSkill));
    });
    root.querySelectorAll("[data-ai-sample]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const input = root.querySelector("[data-ai-input]");
        if (!input) return;
        input.value =
          btn.dataset.aiSample === "pdf"
            ? "[Sample PDF] Q4 premises allocation notice for Northstar Studio — MG Road, closing 28 Mar."
            : "[Sample image OCR] Whiteboard: confirm Northstar status + send update before class.";
        toast("Sample loaded");
      });
    });

    root.querySelectorAll("[data-copy-lang]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const panel = root.querySelector("[data-panel]");
        const ta = panel?.querySelector(`[data-polish-lang="${btn.dataset.copyLang}"]`);
        if (ta) copyText(ta.value);
      });
    });
    root.querySelectorAll("[data-use-lang]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const panel = root.querySelector("[data-panel]");
        const ta = panel?.querySelector(`[data-polish-lang="${btn.dataset.useLang}"]`);
        const text = (ta && ta.value) || "";
        if (!text) return;
        state.composer = text;
        state.panel = "polish";
        document.querySelectorAll("[data-hub-root]").forEach(renderHub);
        toast("Inserted into composer — you send");
      });
    });

    root.querySelectorAll("[data-jump-notif]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedChat = "ns";
        state.notifs = state.notifs.map((n) =>
          String(n.id) === btn.dataset.jumpNotif ? { ...n, unread: false } : n
        );
        state.panel = null;
        renderHub(root);
        toast("Jumped to conversation");
      });
    });
  }

  function showCtx(root, x, y, kind) {
    const menu = root.querySelector("[data-ctx]");
    if (!menu) return;
    const rect = root.getBoundingClientRect();
    menu.style.left = Math.min(x - rect.left, rect.width - 220) + "px";
    menu.style.top = Math.min(y - rect.top, rect.height - 180) + "px";
    menu.classList.add("open");
    menu.innerHTML = `
      <button type="button" role="menuitem" data-ctx-act="summarize">Summarize with Aspera AI</button>
      <button type="button" role="menuitem" data-ctx-act="polish-root">Polish with Aspera AI ▸</button>
      <div class="sub" data-polish-sub hidden>
        <button type="button" data-polish="polish">Fix grammar and clarity</button>
        <button type="button" data-polish="grammar">Grammar and spelling only</button>
        <button type="button" data-polish="shorter">Make shorter</button>
        <button type="button" data-polish="polite">More polite</button>
        <button type="button" data-polish="formal">More formal</button>
      </div>
      <button type="button" role="menuitem" data-ctx-act="crm">Lookup in Zoho CRM</button>
      ${kind === "chat" && !state.safeMode ? '<button type="button" data-ctx-act="pin">Pin with Aspera Hub</button>' : '<button type="button" disabled title="Arattai only while Safe Mode on">Pin (Safe Mode limits)</button>'}
    `;
    menu.querySelector('[data-ctx-act="polish-root"]').addEventListener("click", () => {
      menu.querySelector("[data-polish-sub]").hidden = false;
    });
    menu.querySelectorAll("[data-polish]").forEach((b) => {
      b.addEventListener("click", () => {
        state.polishIntent = b.dataset.polish;
        menu.classList.remove("open");
        openPanel("polish");
      });
    });
    menu.querySelector('[data-ctx-act="summarize"]').addEventListener("click", () => {
      menu.classList.remove("open");
      openPanel("ai");
      setTimeout(() => runAiSkill(root, "summarize"), 50);
    });
    menu.querySelector('[data-ctx-act="crm"]').addEventListener("click", () => {
      menu.classList.remove("open");
      state.crmStep = 2;
      openPanel("crm");
      window.dispatchEvent(new CustomEvent("ah:crm", { detail: { step: 2 } }));
    });
    const onDoc = (ev) => {
      if (!menu.contains(ev.target)) {
        menu.classList.remove("open");
        document.removeEventListener("click", onDoc);
      }
    };
    setTimeout(() => document.addEventListener("click", onDoc), 0);
  }

  function runAiSkill(root, skill) {
    const out = root.querySelector("[data-ai-out]");
    if (!out) return;
    out.innerHTML = `<p style="font-size:13px"><span class="spin-soft" style="display:inline-block">⟳</span> Running sample…</p>`;
    setTimeout(() => {
      if (skill === "summarize") {
        out.innerHTML = `
          <div class="ai-result" style="box-shadow:none">
            <div class="ai-result-hd"><strong>Summary</strong><span class="sim-badge">Sample</span></div>
            <div style="padding:10px;font-size:13px">
              <p><strong>Purpose:</strong> Confirm Northstar Studio deal status.</p>
              <p><strong>Dates:</strong> Closing 28 Mar 2026 · Created 12 Jan 2026</p>
              <p><strong>Action items:</strong> Send written update; confirm MG Road premises.</p>
              <p><strong>Next steps:</strong> Prepare customer-ready message from CRM glance.</p>
            </div>
            <div style="padding:8px;display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="chip" data-action="copy-summary">Copy result</button>
            </div>
          </div>`;
        out.querySelector('[data-action="copy-summary"]')?.addEventListener("click", () =>
          copyText("Purpose: Confirm Northstar Studio deal status. Closing 28 Mar 2026. Action: send written update; confirm MG Road premises.")
        );
      } else if (skill === "polish") {
        openPanel("polish");
      } else if (skill === "reply") {
        out.innerHTML = `
          <div class="lang-block en"><div class="lang">ENGLISH</div><textarea data-reply-en>Thanks for checking in — Northstar Studio is in Negotiation. Premises on MG Road are allocated. I will share a written update shortly.</textarea><div class="lang-actions"><button type="button" data-use-reply="en">Use in chat</button></div></div>
          <div class="lang-block hi"><div class="lang">HINDI</div><textarea class="deva" data-reply-hi>जाँच के लिए धन्यवाद — Northstar Studio बातचीत के चरण में है। MG Road परिसर आवंटित है। शीघ्र लिखित अपडेट भेजूँगा/भेजूँगी।</textarea><div class="lang-actions"><button type="button" data-use-reply="hi">Use in chat</button></div></div>
          <div class="lang-block mr"><div class="lang">MARATHI</div><textarea class="deva" data-reply-mr>तपासणीबद्दल धन्यवाद — Northstar Studio वाटाघाटीच्या टप्प्यात आहे. MG Road परिसर वाटप झाले आहे. लवकरच लेखी अपडेट पाठवतो/पाठवते.</textarea><div class="lang-actions"><button type="button" data-use-reply="mr">Use in chat</button></div></div>`;
        out.querySelectorAll("[data-use-reply]").forEach((b) => {
          b.addEventListener("click", () => {
            const ta = out.querySelector(`[data-reply-${b.dataset.useReply}]`);
            if (ta) {
              state.composer = ta.value;
              renderHub(root);
              openPanel("ai");
              toast("Reply inserted — you send");
            }
          });
        });
      }
    }, 450);
  }

  function handleAction(root, action) {
    const z = state.zooms[state.activeApp] || state.zoom;
    switch (action) {
      case "ai":
        openPanel("ai");
        break;
      case "notes":
        openPanel("notes");
        break;
      case "websearch":
        root.querySelector("[data-websearch]")?.classList.add("open");
        root.querySelector("[data-web-q]")?.focus();
        break;
      case "close-websearch":
        root.querySelector("[data-websearch]")?.classList.remove("open");
        break;
      case "run-websearch": {
        const q = root.querySelector("[data-web-q]")?.value || "Aspera Hub";
        state.history = state.history.slice(0, state.histIdx + 1).concat(["search:" + q]);
        state.histIdx = state.history.length - 1;
        state.currentUrl = "https://www.google.com/search?q=" + encodeURIComponent(q);
        root.querySelector("[data-websearch]")?.classList.remove("open");
        toast("Opened simulated Hub tab: " + q);
        break;
      }
      case "back":
        if (state.histIdx > 0) {
          state.histIdx--;
          toast("Back → " + state.history[state.histIdx]);
          renderHub(root);
        }
        break;
      case "forward":
        if (state.histIdx < state.history.length - 1) {
          state.histIdx++;
          toast("Forward → " + state.history[state.histIdx]);
          renderHub(root);
        }
        break;
      case "reload":
        toast("Reloaded (demo)");
        break;
      case "copyurl":
        copyText(state.currentUrl);
        break;
      case "connect":
        openPanel("connect");
        break;
      case "zoomout":
        state.zooms[state.activeApp] = Math.max(75, z - 10);
        renderHub(root);
        break;
      case "zoomin":
        state.zooms[state.activeApp] = Math.min(150, z + 10);
        renderHub(root);
        break;
      case "zoomreset":
        state.zooms[state.activeApp] = 100;
        renderHub(root);
        break;
      case "lock":
        state.focus = !state.focus;
        renderHub(root);
        toast(state.focus ? "Focus / lock preview on" : "Focus off");
        break;
      case "addapp":
        toast("Catalog max 10 apps — open Apps section");
        document.getElementById("apps")?.scrollIntoView({ behavior: "smooth" });
        break;
      case "downloads":
        openPanel("downloads");
        break;
      case "extensions":
        toast("Paste a Chrome Web Store URL in the real app");
        break;
      case "notifs":
        openPanel("notifs");
        break;
      case "menu":
        toast("Hub menu — Settings, Catch me up, About");
        break;
      case "settings":
        document.getElementById("settings-map")?.scrollIntoView({ behavior: "smooth" });
        break;
      case "shortcuts":
        document.getElementById("shortcuts")?.scrollIntoView({ behavior: "smooth" });
        break;
      case "close-panel":
        state.panel = null;
        renderHub(root);
        break;
      case "mark-all":
        state.notifs = state.notifs.map((n) => ({ ...n, unread: false }));
        state.apps = state.apps.map((a) => ({ ...a, unread: 0 }));
        renderHub(root);
        toast("Marked all read");
        break;
      case "clear-notifs":
        state.notifs = [];
        renderHub(root);
        toast("Notifications cleared");
        break;
      case "crm-copy":
      case "crm-prepare": {
        const msg = `Update on Northstar Studio: stage is ${DEAL.stage}. Premises: ${DEAL.premises}. We will keep you posted on next steps.`;
        state.composer = msg;
        state.crmStep = 3;
        state.panel = null;
        renderHub(root);
        window.dispatchEvent(new CustomEvent("ah:crm", { detail: { step: 3 } }));
        if (action === "crm-copy") copyText(msg);
        else toast("Customer update ready in composer");
        break;
      }
      case "crm-browser":
        toast("Browser preview: crm.zoho.in/deal/northstar (simulated)");
        break;
      case "prep-call":
        toast("Call prepared — Connect companion would dial");
        break;
      case "copy-note-title":
        copyText(root.querySelector("[data-note-title]")?.value || "");
        break;
      case "copy-note-body":
        copyText(root.querySelector("[data-note-body]")?.value || "");
        break;
      case "dl-open":
        toast("Would open proposal.pdf");
        break;
      case "dl-replace":
        toast("Replace chosen (demo)");
        break;
      case "dl-both":
        toast("Keep both → proposal (1).pdf");
        break;
      case "run-ai":
        runAiSkill(root, "summarize");
        break;
      case "copy-all-polish": {
        const parts = ["en", "hi", "mr"].map((l) => root.querySelector(`[data-polish-lang="${l}"]`)?.value || "");
        copyText(parts.join("\n\n"));
        break;
      }
      case "polish-again":
        openPanel("polish");
        toast("Polished again (sample)");
        break;
      case "new-paste":
        openPanel("ai");
        break;
      case "send-demo":
        toast("Demo never sends — you stay in control");
        break;
      default:
        break;
    }
  }

  window.AHDemo.renderAll = function () {
    document.querySelectorAll("[data-hub-root]").forEach(renderHub);
  };
  window.AHDemo.openPanel = openPanel;
  window.AHDemo.setLayout = function (layout) {
    state.layout = layout;
    window.AHDemo.renderAll();
  };

  document.addEventListener("DOMContentLoaded", () => {
    window.AHDemo.renderAll();
  });
})();
