// ============ I18N ============
let currentLang = localStorage.getItem("ksef_lang") || "pl";

const LANG = {
  pl: {
    // Boot / Intro
    intro_title: "KSeF — Symulator Biurokracji",
    intro_subtitle: "Poniedziałek, 8:00 rano. Radom.",
    intro_p1: "Jesteś <b>Januszem Kowalskim</b>, 47 lat. Masz jedno zadanie:",
    intro_mission: "Wystawić <b>JEDNĄ</b> e-fakturę przez KSeF przed godziną <b>17:00</b>.",
    intro_p2: "Żona już trzy razy dzwoniła. Syn chce Robuksy. ZUS czeka. Kawa stygnie.",
    intro_warning: "Powodzenia.",
    intro_start_btn: "Kliknij, żeby zacząć koszmar",
    intro_lang_label: "Język / Language:",

    // HUD
    hud_title: "Nerwy Janusza",
    hud_stress: "😰 Stres",
    hud_patience: "🧘 Cierpl.",
    hud_money: "💰 Kasa",
    hud_time: "⏰ Czas",
    hud_deadline: "⏳ Deadline",
    quest_title: "📋 Lista Zadań Janusza",

    // Desktop icon labels
    ic_ksef: "KSeF 2.0",
    ic_mojkomputer: "Mój komputer",
    ic_mojedokumenty: "Moje dokumenty",
    ic_poczta: "Outlok Ekspress",
    ic_ie: "Internet Eksplorator",
    ic_gg: "GaduGadu",
    ic_winamp: "Winamp",
    ic_kawa: "Ekspres do kawy",
    ic_notatnik: "Notatnik",
    ic_kalkulator: "Kalkulator",
    ic_saper: "Saper",
    ic_telefon: "Telefon",
    ic_kosz: "Kosz",

    // Start menu
    start_user: "Janusz Kowalski",
    start_mojedokumenty: "📁 Moje dokumenty",
    start_mojkomputer: "💻 Mój komputer",
    start_drukarki: "🖨️ Drukarki i faksy",
    start_pomoc: "❓ Pomoc i obsługa techniczna",
    start_szukaj: "🔎 Wyszukaj...",
    start_uruchom: "▶️ Uruchom...",
    start_logoff: "🔒 Wyloguj",
    start_shutdown: "⏻ Wyłącz komputer",
    start_lang: "🌐 Język / Language",

    // Window titles
    win_ksef: "KSeF - Krajowy System e-Faktur 2.0",
    win_mojkomputer: "Mój komputer",
    win_mojedokumenty: "Moje dokumenty",
    win_poczta: "Outlok Ekspress",
    win_ie: "Internet Eksplorator",
    win_gg: "Gadu-Gadu 7.7",
    win_winamp: "Winamp 5.66 - Disco Polo Edition",
    win_notatnik: "Bez tytułu - Notatnik",
    win_kalkulator: "Kalkulator",
    win_saper: "Saper",
    win_telefon: "Telefon - Połączenia",
    win_kawa: "Automat z Kawą",
    win_kosz: "Kosz",

    // Common
    btn_ok: "OK",
    btn_cancel: "Anuluj",
    btn_close: "Zamknij",
    btn_send: "Wyślij",
    btn_login: "Zaloguj",
    btn_yes: "Tak",
    btn_no: "Nie",
    btn_restart: "Uruchom ponownie",

    // BSOD
    bsod_p1: "Wystąpił błąd i system Windows został wyłączony, aby zapobiec uszkodzeniu komputera.",
    bsod_code: "KSEF_SYSTEM_OVERLOAD",
    bsod_p2: "Jeśli widzisz ten ekran po raz pierwszy, uruchom ponownie komputer.",
    bsod_tech: "Informacje techniczne:",
    bsod_dump: "Rozpoczynam zrzut pamięci fizycznej...",
  },
  en: {
    // Boot / Intro
    intro_title: "KSeF — Bureaucracy Simulator",
    intro_subtitle: "Monday, 8:00 AM. Radom, Poland.",
    intro_p1: "You are <b>Janusz Kowalski</b>, 47 years old. You have one task:",
    intro_mission: "Submit <b>ONE</b> e-invoice through KSeF before <b>5:00 PM</b>.",
    intro_p2: "Your wife has called three times. Your son wants Robux. The Tax Office is waiting. Coffee is getting cold.",
    intro_warning: "Good luck.",
    intro_start_btn: "Click to start the nightmare",
    intro_lang_label: "Język / Language:",

    // HUD
    hud_title: "Janusz's Nerves",
    hud_stress: "😰 Stress",
    hud_patience: "🧘 Patience",
    hud_money: "💰 Cash",
    hud_time: "⏰ Time",
    hud_deadline: "⏳ Deadline",
    quest_title: "📋 Janusz's To-Do List",

    // Desktop icon labels
    ic_ksef: "KSeF 2.0",
    ic_mojkomputer: "My Computer",
    ic_mojedokumenty: "My Documents",
    ic_poczta: "Outlok Ekspress",
    ic_ie: "Internet Eksplorer",
    ic_gg: "GaduGadu",
    ic_winamp: "Winamp",
    ic_kawa: "Coffee Machine",
    ic_notatnik: "Notepad",
    ic_kalkulator: "Calculator",
    ic_saper: "Minesweeper",
    ic_telefon: "Phone",
    ic_kosz: "Recycle Bin",

    // Start menu
    start_user: "Janusz Kowalski",
    start_mojedokumenty: "📁 My Documents",
    start_mojkomputer: "💻 My Computer",
    start_drukarki: "🖨️ Printers and Faxes",
    start_pomoc: "❓ Help and Support",
    start_szukaj: "🔎 Search...",
    start_uruchom: "▶️ Run...",
    start_logoff: "🔒 Log Off",
    start_shutdown: "⏻ Turn Off Computer",
    start_lang: "🌐 Language / Język",

    // Window titles
    win_ksef: "KSeF - National e-Invoice System 2.0",
    win_mojkomputer: "My Computer",
    win_mojedokumenty: "My Documents",
    win_poczta: "Outlok Ekspress",
    win_ie: "Internet Eksplorer",
    win_gg: "Gadu-Gadu 7.7",
    win_winamp: "Winamp 5.66 - Disco Polo Edition",
    win_notatnik: "Untitled - Notepad",
    win_kalkulator: "Calculator",
    win_saper: "Minesweeper",
    win_telefon: "Phone - Calls",
    win_kawa: "Coffee Vending Machine",
    win_kosz: "Recycle Bin",

    // Common
    btn_ok: "OK",
    btn_cancel: "Cancel",
    btn_close: "Close",
    btn_send: "Send",
    btn_login: "Log In",
    btn_yes: "Yes",
    btn_no: "No",
    btn_restart: "Restart",

    // BSOD
    bsod_p1: "A problem has been detected and Windows has been shut down to prevent damage to your computer.",
    bsod_code: "KSEF_SYSTEM_OVERLOAD",
    bsod_p2: "If this is the first time you've seen this Stop error screen, restart your computer.",
    bsod_tech: "Technical information:",
    bsod_dump: "Beginning dump of physical memory...",
  },
};

function t(key) {
  const dict = LANG[currentLang] || LANG.pl;
  return dict[key] !== undefined ? dict[key] : (LANG.pl[key] !== undefined ? LANG.pl[key] : key);
}
// Inline helper dla długich zdań które nie warto wrzucać do LANG
function L(pl, en) { return currentLang === "en" ? en : pl; }

function setLanguage(lang) {
  if (!LANG[lang]) { console.warn("[i18n] unknown lang:", lang); return; }
  console.log("[i18n] switching to:", lang);
  currentLang = lang;
  localStorage.setItem("ksef_lang", lang);
  applyStaticTranslations();
  // Re-render dynamic UI if game is running (no silent swallow)
  const desk = document.getElementById("desktop");
  if (desk && !desk.classList.contains("hidden")) {
    if (typeof renderDesktopIcons === "function") renderDesktopIcons();
    if (typeof renderStartMenu === "function") renderStartMenu();
    if (typeof renderQuests === "function") renderQuests();
    if (typeof refreshHUD === "function") refreshHUD();
    // Refresh open windows that have translatable content
    try {
      if (document.querySelector(".xp-window[data-id='ksef']")) { closeWindow("ksef"); openKsef(); }
      if (document.querySelector(".xp-window[data-id='winamp']")) { closeWindow("winamp"); openWinamp(); }
      if (document.querySelector(".xp-window[data-id='kawa']")) { closeWindow("kawa"); openKawa(); }
      if (document.querySelector(".xp-window[data-id='gg']")) { closeWindow("gg"); openGG(); }
      if (document.querySelector(".xp-window[data-id='poczta']")) { closeWindow("poczta"); openPoczta(); }
      if (document.querySelector(".xp-window[data-id='kosz']")) { closeWindow("kosz"); openKosz(); }
      if (document.querySelector(".xp-window[data-id='ie']")) { closeWindow("ie"); openIE(); }
      if (document.querySelector(".xp-window[data-id='telefon']")) { closeWindow("telefon"); openTelefon(); }
      if (document.querySelector(".xp-window[data-id='saper']")) { closeWindow("saper"); openSaper(); }
      if (document.querySelector(".xp-window[data-id='kalkulator']")) { closeWindow("kalkulator"); openKalkulator(); }
      if (document.querySelector(".xp-window[data-id='notatnik']")) { closeWindow("notatnik"); openNotatnik(); }
      if (document.querySelector(".xp-window[data-id='eksplorator']")) {
        closeWindow("eksplorator");
        openEksplorator("mojkomputer");
      }
    } catch (e) { console.error("[i18n] window refresh failed:", e); }
    if (typeof toast === "function") toast(L("🌐 Język: Polski","🌐 Language: English"), "good");
  }
}

function applyStaticTranslations() {
  // index.html elements
  const map = {
    "intro-title": "intro_title",
    "intro-subtitle": "intro_subtitle",
    "intro-p1": "intro_p1",
    "intro-mission": "intro_mission",
    "intro-p2": "intro_p2",
    "intro-warning": "intro_warning",
    "start-game-btn": "intro_start_btn",
    "intro-lang-label": "intro_lang_label",
    "hud-title": "hud_title",
    "hud-stress-lbl": "hud_stress",
    "hud-patience-lbl": "hud_patience",
    "hud-money-lbl": "hud_money",
    "hud-time-lbl": "hud_time",
    "hud-deadline-lbl": "hud_deadline",
    "quest-title": "quest_title",
    "bsod-p1": "bsod_p1",
    "bsod-code": "bsod_code",
    "bsod-p2": "bsod_p2",
    "bsod-tech": "bsod_tech",
    "bsod-dump": "bsod_dump",
    "bsod-restart": "btn_restart",
    "start-username": "start_user",
    "sm-mojedokumenty": "start_mojedokumenty",
    "sm-mojkomputer": "start_mojkomputer",
    "sm-drukarki": "start_drukarki",
    "sm-pomoc": "start_pomoc",
    "sm-szukaj": "start_szukaj",
    "sm-uruchom": "start_uruchom",
    "logoff-btn": "start_logoff",
    "shutdown-btn": "start_shutdown",
    "sm-lang": "start_lang",
  };
  for (const id in map) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = t(map[id]);
  }
  // Update <html lang>
  document.documentElement.lang = currentLang;
  // Update language toggle UI state
  document.querySelectorAll("[data-lang-btn]").forEach(b => {
    b.classList.toggle("active", b.dataset.langBtn === currentLang);
  });
}