/** Fictional demo universe — not real office accounts or customers. */
(function (global) {
  global.AH_DEMO = {
    productVersion: "0.5.116",
    hubName: "Aspera Hub",
    company: {
      customer: "Lumen Fieldworks",
      customerShort: "Lumen",
      dealName: "Lumen Fieldworks — Phase 2",
      account: "Lumen Fieldworks",
      stage: "Proposal",
      created: "8 Feb 2026",
      closing: "30 Apr 2026",
      state: "Karnataka",
      premises: "Riverside Campus — Block B",
      operationOwner: "J. Rivera",
      subStaff: "A. Chen",
      processMgr: "M. Okonkwo",
    },
    /* Dock labels styled like a real multi-account Hub desk — all fictional. */
    dockApps: [
      { id: "wa-retail", name: "Horizon", icon: "assets/brands/whatsapp.svg", kind: "wa", unread: 3, warm: true },
      { id: "wa-support", name: "Nimbus", icon: "assets/brands/whatsapp.svg", kind: "wa", unread: 1, warm: true },
      { id: "wa-line", name: "4488", icon: "assets/brands/whatsapp.svg", kind: "wa", unread: 0, warm: false },
      { id: "arattai", name: "Arattai", icon: "assets/brands/arattai.png", kind: "arattai", unread: 2, warm: true },
      { id: "gmail", name: "Gmail", icon: "assets/brands/gmail.svg", kind: "mail", unread: 0, warm: true },
      { id: "books", name: "Books", icon: "assets/brands/zoho-books.svg", kind: "zoho", unread: 0, warm: false },
      { id: "zmail", name: "Zoho Mail", icon: "assets/brands/zoho-mail.png", kind: "mail", unread: 0, warm: true },
    ],
    pins: [
      { id: "p1", name: "Sam · Arattai", initial: "S" },
      { id: "p2", name: "Ops desk", initial: "O" },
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
      agentReply: "Checking the deal now — one moment.",
    },
    connect: {
      contact: "Lumen Fieldworks",
      phone: "+91 90000 44821",
    },
    notes: {
      title: "Campus update",
      body: "Riverside Block B confirmed in CRM glance — paste into chat yourself.",
    },
    polish: {
      rough: "i am not able to open link pls resend it before class started",
    },
    catchUp: {
      English: "Lumen Fieldworks asked about deal status. Riverside campus is on the glance. Send a written update before the class starts.",
      Hindi: "लुमेन फील्डवर्क्स ने डील की स्थिति पूछी। नज़र में रिवरसाइड कैंपस है। कक्षा से पहले लिखित अपडेट भेजें।",
      Marathi: "ल्यूमेन फील्डवर्क्सने डीलची स्थिती विचारली. पहाणीत रिव्हरसाइड कॅम्पस आहे. वर्गाआधी लेखी अपडेट पाठवा.",
      Bengali: "লুমেন ফিল্ডওয়ার্কস ডিলের অবস্থা জিজ্ঞাসা করেছে। গ্ল্যান্সে রিভারসাইড ক্যাম্পাস আছে। ক্লাসের আগে লিখিত আপডেট পাঠান।",
      Telugu: "లూమెన్ ఫీల్డ్వర్క్స్ డీల్ స్థితి అడిగింది. గ్లాన్స్‌లో రివర్‌సైడ్ క్యాంపస్ ఉంది. తరగతి ముందు రాతపూర్వక అప్‌డేట్ పంపండి.",
      Tamil: "லூமென் ஃபீல்ட்வொர்க்ஸ் ஒப்பந்த நிலையைக் கேட்டது. பார்வையில் ரிவர்சைட் வளாகம் உள்ளது. வகுப்புக்கு முன் எழுத்துப்பூர்வ புதுப்பிப்பை அனுப்பவும்.",
      Gujarati: "લ્યુમેન ફીલ્ડવર્ક્સે ડીલની સ્થિતિ પૂછી. ગ્લાન્સમાં રિવરસાઇડ કેમ્પસ છે. કલાસ પહેલાં લેખિત અપડેટ મોકલો.",
      Kannada: "ಲೂಮೆನ್ ಫೀಲ್ಡ್ವರ್ಕ್ಸ್ ಡೀಲ್ ಸ್ಥಿತಿ ಕೇಳಿದೆ. ಗ್ಲಾನ್ಸ್‌ನಲ್ಲಿ ರಿವರ್ಸೈಡ್ ಕ್ಯಾಮ್ಪಸ್ ಇದೆ. ತರಗತಿಗೂ ಮೊದಲು ಲಿಖಿತ ನವೀಕರಣ ಕಳುಹಿಸಿ.",
      Odia: "ଲୁମେନ ଫିଲ୍ଡୱର୍କ୍ସ ଡିଲ୍ ସ୍ଥିତି ପଚାରିଛି। ଗ୍ଲାଞ୍ସରେ ରିଭରସାଇଡ୍ କ୍ୟାମ୍ପସ ଅଛି। କ୍ଲାସ୍ ପୂର୍ବରୁ ଲିଖିତ ଅଦ୍ୟତନ ପଠାନ୍ତୁ।",
      Malayalam: "ലൂമെൻ ഫീൽഡ്വർക്സ് ഡീൽ നില ചോദിച്ചു. ഗ്ലാൻസിൽ റിവേഴ്സൈഡ് കാമ്പസ് ഉണ്ട്. ക്ലാസിന് മുമ്പ് എഴുത്ത് അപ്‌ഡേറ്റ് അയയ്ക്കുക.",
    },
    summaries: {
      short:
        "Purpose: Confirm Lumen Fieldworks deal status. Dates: closing 30 Apr 2026. Action: send written update; confirm Riverside campus in glance.",
      replyEn:
        "Thanks for checking in — Lumen Fieldworks is in Proposal. Riverside Campus — Block B is on file. I will share a written update shortly.",
      replyHi:
        "जाँच के लिए धन्यवाद — लुमेन फील्डवर्क्स प्रस्ताव चरण में है। रिवरसाइड कैंपस — ब्लॉक B दर्ज है। शीघ्र लिखित अपडेट भेजूँगा/भेजूँगी।",
      replyMr:
        "तपासणीबद्दल धन्यवाद — ल्यूमेन फील्डवर्क्स प्रस्ताव टप्प्यात आहे. रिव्हरसाइड कॅम्पस — ब्लॉक B नोंदीवर आहे. लवकरच लेखी अपडेट पाठवतो/पाठवते.",
      pdf: "[Sample PDF] Riverside campus allocation notice for Lumen Fieldworks — closing 30 Apr.",
      image: "[Sample image OCR] Whiteboard: confirm Lumen status + send update before class.",
      customerUpdate(stage, premises) {
        return `Update on Lumen Fieldworks: stage is ${stage}. Premises: ${premises}. We will keep you posted on next steps.`;
      },
    },
    workspaceDock: [
      { id: "wa1", app: "whatsapp", name: "Horizon", warm: true },
      { id: "wa2", app: "whatsapp", name: "Nimbus", warm: true },
      { id: "ar", app: "arattai", name: "Arattai", warm: true },
      { id: "gm", app: "gmail", name: "Gmail", warm: true },
    ],
    urls: {
      chat: "https://web.whatsapp.com/",
      crmPreview: "https://crm.zoho.in/",
      search: "https://www.google.com/",
    },
    notifs: [
      { id: 1, app: "Horizon", text: "Lumen Fieldworks: status?", unread: true },
      { id: 2, app: "Arattai", text: "Sam: file received", unread: true },
    ],
  };
})(typeof window !== "undefined" ? window : globalThis);
