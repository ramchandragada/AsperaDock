/** Fictional demo universe — no real customers, offices, or accounts. */
(function (global) {
  global.AH_DEMO = {
    productVersion: "9.9.9-demo",
    hubName: "Aspera Hub",
    company: {
      customer: "Lumen Fieldworks",
      customerShort: "Lumen",
      dealName: "Lumen Fieldworks — Phase 2",
      account: "Lumen Fieldworks",
      stage: "Proposal",
      created: "8 Feb 2026",
      closing: "30 Apr 2026",
      state: "Demo State",
      premises: "Riverside Campus — Block B",
      operationOwner: "J. Rivera",
      subStaff: "A. Chen",
      processMgr: "M. Okonkwo",
    },
    dockApps: [
      { id: "wa-sales", name: "Sales WA", icon: "assets/brands/whatsapp.svg", kind: "wa", unread: 3, warm: true },
      { id: "wa-support", name: "Support WA", icon: "assets/brands/whatsapp.svg", kind: "wa", unread: 1, warm: true },
      { id: "wa-02", name: "Line 02", icon: "assets/brands/whatsapp.svg", kind: "wa", unread: 0, warm: false },
      { id: "arattai", name: "Demo Chat", icon: "assets/brands/arattai.png", kind: "arattai", unread: 2, warm: true },
      { id: "gmail", name: "Work Mail", icon: "assets/brands/gmail.svg", kind: "mail", unread: 0, warm: true },
      { id: "books", name: "Ledger", icon: "assets/brands/zoho-books.svg", kind: "zoho", unread: 0, warm: false },
      { id: "zmail2", name: "Desk Mail", icon: "assets/brands/zoho-mail.png", kind: "mail", unread: 0, warm: true },
    ],
    pins: [
      { id: "p1", name: "Sam · Demo Chat", initial: "S" },
      { id: "p2", name: "Ops · Sample", initial: "O" },
    ],
    chats: [
      {
        id: "lumen",
        name: "Lumen Fieldworks",
        preview: "Hello, can you confirm the current status of Lumen Fieldworks?",
        time: "10:42",
        unread: 2,
        filter: "unread",
        draft: "i am not able to open link pls resend it before class started",
      },
      { id: "meadow", name: "Meadow Apps", preview: "Sample invoice PDF attached", time: "09:18", unread: 0, filter: "all" },
      { id: "fav", name: "Team favourites", preview: "Handover notes for demo desk", time: "Yesterday", unread: 0, filter: "favourites" },
      { id: "ops", name: "Ops sample group", preview: "Riverside campus slot confirmed", time: "Yesterday", unread: 1, filter: "groups" },
    ],
    defaultChatId: "lumen",
    thread: {
      customerAsk: "Hello, can you confirm the current status of Lumen Fieldworks?",
      agentReply: "Checking the demo deal now — one moment.",
    },
    connect: {
      contact: "Lumen Fieldworks (demo)",
      phone: "+1 (555) 014-2200",
    },
    notes: {
      title: "Campus update",
      body: "Riverside Block B confirmed in the sample CRM glance — paste into chat yourself.",
    },
    polish: {
      rough: "i am not able to open link pls resend it before class started",
    },
    catchUp: {
      English: "Lumen Fieldworks asked about deal status. Riverside campus noted in the sample glance. Send a written update before the demo class starts.",
      Hindi: "लुमेन फील्डवर्क्स ने डील की स्थिति पूछी। नमूना नज़र में रिवरसाइड कैंपस दर्शाया गया। डेमो कक्षा से पहले लिखित अपडेट भेजें।",
      Marathi: "ल्यूमेन फील्डवर्क्सने डीलची स्थिती विचारली. नमुना पहाणीत रिव्हरसाइड कॅम्पस दिसतो. डेमो वर्गाआधी लेखी अपडेट पाठवा.",
      Bengali: "লুমেন ফিল্ডওয়ার্কস ডিলের অবস্থা জিজ্ঞাসা করেছে। নমুনা গ্ল্যান্সে রিভারসাইড ক্যাম্পাস দেখানো হয়েছে। ডেমো ক্লাসের আগে লিখিত আপডেট পাঠান।",
      Telugu: "లూమెన్ ఫీల్డ్వర్క్స్ డీల్ స్థితి అడిగింది. నమూనా గ్లాన్స్‌లో రివర్‌సైడ్ క్యాంపస్ చూపబడింది. డెమో తరగతి ముందు రాతపూర్వక అప్‌డేట్ పంపండి.",
      Tamil: "லூமென் ஃபீல்ட்வொர்க்ஸ் ஒப்பந்த நிலையைக் கேட்டது. மாதிரிப் பார்வையில் ரிவர்சைட் வளாகம் காட்டப்பட்டுள்ளது. டெமோ வகுப்புக்கு முன் எழுத்துப்பூர்வ புதுப்பிப்பை அனுப்பவும்.",
      Gujarati: "લ્યુમેન ફીલ્ડવર્ક્સે ડીલની સ્થિતિ પૂછી. નમૂના ગ્લાન્સમાં રિવરસાઇડ કેમ્પસ દર્શાવ્યું. ડેમો કલાસ પહેલાં લેખિત અપડેટ મોકલો.",
      Kannada: "ಲೂಮೆನ್ ಫೀಲ್ಡ್ವರ್ಕ್ಸ್ ಡೀಲ್ ಸ್ಥಿತಿ ಕೇಳಿದೆ. ಮಾದರಿ ಗ್ಲಾನ್ಸ್‌ನಲ್ಲಿ ರಿವರ್ಸೈಡ್ ಕ್ಯಾಂಪಸ್ ತೋರಿಸಲಾಗಿದೆ. ಡೆಮೋ ತರಗತಿಗೂ ಮೊದಲು ಲಿಖಿತ ನವೀಕರಣ ಕಳುಹಿಸಿ.",
      Odia: "ଲୁମେନ ଫିଲ୍ଡୱର୍କ୍ସ ଡିଲ୍ ସ୍ଥିତି ପଚାରିଛି। ନମୁନା ଗ୍ଲାଞ୍ସରେ ରିଭରସାଇଡ୍ କ୍ୟାମ୍ପସ ଦେଖାଯାଇଛି। ଡେମୋ କ୍ଲାସ୍ ପୂର୍ବରୁ ଲିଖିତ ଅଦ୍ୟତନ ପଠାନ୍ତୁ।",
      Malayalam: "ലൂമെൻ ഫീൽഡ്വർക്സ് ഡീൽ നില ചോദിച്ചു. സാമ്പിൾ ഗ്ലാൻസിൽ റിവേഴ്സൈഡ് കാമ്പസ് കാണിച്ചിരിക്കുന്നു. ഡെമോ ക്ലാസിന് മുമ്പ് എഴുത്ത് അപ്‌ഡേറ്റ് അയയ്ക്കുക.",
    },
    summaries: {
      short:
        "Purpose: Confirm Lumen Fieldworks demo deal status. Dates: closing 30 Apr 2026. Action: send written update; confirm Riverside campus in glance.",
      replyEn:
        "Thanks for checking in — Lumen Fieldworks is in Proposal. Riverside Campus — Block B is on file. I will share a written update shortly.",
      replyHi:
        "जाँच के लिए धन्यवाद — लुमेन फील्डवर्क्स प्रस्ताव चरण में है। रिवरसाइड कैंपस — ब्लॉक B दर्ज है। शीघ्र लिखित अपडेट भेजूँगा/भेजूँगी।",
      replyMr:
        "तपासणीबद्दल धन्यवाद — ल्यूमेन फील्डवर्क्स प्रस्ताव टप्प्यात आहे. रिव्हरसाइड कॅम्पस — ब्लॉक B नोंदीवर आहे. लवकरच लेखी अपडेट पाठवतो/पाठवते.",
      pdf: "[Sample PDF] Riverside campus allocation notice for Lumen Fieldworks — demo closing 30 Apr.",
      image: "[Sample image OCR] Whiteboard: confirm Lumen status + send update before demo class.",
      customerUpdate(stage, premises) {
        return `Update on Lumen Fieldworks: stage is ${stage}. Premises: ${premises}. We will keep you posted on next steps. (Demo text — you send manually.)`;
      },
    },
    workspaceDock: [
      { id: "wa1", app: "whatsapp", name: "Sales WA", warm: true },
      { id: "wa2", app: "whatsapp", name: "Support WA", warm: true },
      { id: "ar", app: "arattai", name: "Demo Chat", warm: true },
      { id: "gm", app: "gmail", name: "Work Mail", warm: true },
    ],
    urls: {
      chat: "https://demo.asperahub.local/whatsapp",
      crmPreview: "https://demo.asperahub.local/crm/lumen-fieldworks",
      search: "https://demo.asperahub.local/search",
    },
    notifs: [
      { id: 1, app: "Sales WA", text: "Lumen Fieldworks: status?", unread: true },
      { id: 2, app: "Demo Chat", text: "Sam: file received (sample)", unread: true },
    ],
  };
})(typeof window !== "undefined" ? window : globalThis);