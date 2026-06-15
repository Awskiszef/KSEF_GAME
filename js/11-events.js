// ============ CLIPPY ============
const CLIPPY_LINES_PL = [
  "Wygląda na to, że próbujesz wystawić fakturę. Może potrzebujesz... psychologa?",
  "Czy wiesz, że w 2003 roku ludzie wystawiali faktury na papierze? Tak po prostu?",
  "Pomogę ci! Żartowałem. Nie pomogę.",
  "Spróbuj wyłączyć i włączyć ponownie. Swoje życie, znaczy.",
  "KSeF czy zdrowie psychiczne — wybór należy do ciebie.",
  "Żona dzwoniła. Nie odebrałem. Trzymam kciuki.",
  "Pamiętaj: oddychaj. Głęboko. Jak rozdzielczość monitora.",
];
const CLIPPY_LINES_EN = [
  "Looks like you're trying to issue an invoice. Maybe you need... a therapist?",
  "Did you know in 2003 people issued invoices on paper? Just like that?",
  "I'll help you! Just kidding. I won't.",
  "Try turning it off and on again. Your life, I mean.",
  "KSeF or mental health — the choice is yours.",
  "Your wife called. I didn't pick up. Fingers crossed.",
  "Remember: breathe. Deeply. Like the monitor's resolution.",
];
function clippyLines() { return currentLang === "en" ? CLIPPY_LINES_EN : CLIPPY_LINES_PL; }
function clippySay(text) {
  const bubble = $("#clippy-bubble");
  const c = $("#clippy");
  c.classList.remove("hidden");
  bubble.textContent = text;
  clearTimeout(clippySay._t);
  clippySay._t = setTimeout(() => { bubble.textContent = ""; }, 7000);
}
let clippyClicks = 0;
$("#clippy").addEventListener("click", () => {
  clippySay(pick(clippyLines()));
  clippyClicks++;
  if (clippyClicks >= 5) unlock("clicker");
});

// ============ FAKE POPUPS (Java, Messenger, Windows Error) ============
function showJavaUpdate() {
  const v = rand(420, 487);
  showPopup({
    title: "Java Update Available",
    iconEmoji: "☕",
    cls: "java",
    body: L(
      `<b>JAVA NIE ODPUŚCI!</b><br>A new version of Java is available!<br>Java 8 Update ${v}<br><br>Na Twoim komputerze jest już ${v-1} wersji Javy.<br>Chcesz mieć ${v}?`,
      `<b>JAVA NEVER GIVES UP!</b><br>A new version of Java is available!<br>Java 8 Update ${v}<br><br>You already have ${v-1} versions of Java installed.<br>Want ${v}?`
    ),
    buttons: [
      { label: L("Zainstaluj wszędzie","Install everywhere"), primary: true, onClick: () => { adjust("patience", -8); toast(L("☕ Instaluje się 47 minut...","☕ Installing for 47 minutes..."), "bad"); advanceTime(15); }},
      { label: L("NIE. TERAZ.","NO. NOW."), onClick: () => { adjust("stress", +2); toast(L("Java pyta znowu za 4 minuty.","Java will ask again in 4 minutes."), ""); }},
    ]
  });
}

function showWindowsMessenger() {
  showPopup({
    title: "Windows Messenger",
    iconEmoji: "⚠️",
    cls: "messenger",
    body: L(
      `<b>UWAGA! Twój komputer jest zagrożony!</b><br><br>Kliknij tutaj aby naprawić:<br><a style="color:#0000ee;text-decoration:underline">www.totalnie-nie-wirus.com.pl</a><br><br><i style="font-size:11px;color:#666">(Ta wiadomość została wysłana przez Windows Messenger Service.<br>Nie mamy pojęcia dlaczego Microsoft to umożliwił.<br>Ale w sumie oni też tego nie zrobili KSeF... a nie, czekaj, to nie oni.)</i>`,
      `<b>WARNING! Your computer is at risk!</b><br><br>Click here to fix:<br><a style="color:#0000ee;text-decoration:underline">www.totally-not-a-virus.com</a><br><br><i style="font-size:11px;color:#666">(This message was sent via Windows Messenger Service.<br>We have no idea why Microsoft enabled this.<br>Then again, they didn't make KSeF either... oh wait, that wasn't them.)</i>`
    ),
    buttons: [
      { label: L("Kliknij link","Click the link"), primary: true, onClick: () => { adjust("stress", +20); toast(L("💥 Wirus zainstalowany. Komputer zwalnia.","💥 Virus installed. Computer slowing down."), "bad"); state.tickRate = 2200; }},
      { label: t("btn_close"), onClick: () => adjust("patience", +1) },
    ]
  });
}

function showWindowsError(msg) {
  const codes = ["KSEF_IS_A_DUMPSTER_FIRE", "STACK_OVERFLOW_AT_DEDLINE", "INVOICE_NOT_FOUND", "PROFIL_ZAUFANY_NOT_TAKE_TRUST", "URZAD.DLL_MISSING"];
  showPopup({
    title: "Microsoft Windows",
    iconEmoji: "❌",
    cls: "error",
    body: L(
      `<b>Program KSeF.exe wykonał niedozwoloną operację i zostanie zamknięty.</b><br><br>Jeśli problem będzie się powtarzał, skontaktuj się z Ministerstwem Finansów (czas oczekiwania: 247 minut).<br><br><span style="font-family:monospace;font-size:11px">Kod błędu: ${pick(codes)}<br>Moduł: faktura.dll<br>Offset: 0xDEAD</span>`,
      `<b>Program KSeF.exe performed an illegal operation and will be shut down.</b><br><br>If this problem persists, contact the Ministry of Finance (wait time: 247 minutes).<br><br><span style="font-family:monospace;font-size:11px">Error code: ${pick(codes)}<br>Module: invoice.dll<br>Offset: 0xDEAD</span>`
    ),
    buttons: [
      { label: "OK", primary: true, onClick: () => { adjust("stress", +12); }},
      { label: t("btn_close"), onClick: () => adjust("stress", +5) },
    ]
  });
}

// ============ RANDOM EVENTS ============
const EVENTS = [
  { min: 15, fn: () => { toast(L("🔔 <b>Aktualizacje systemu Windows</b><br>Zainstalować teraz? (potrwa 47 minut)","🔔 <b>Windows Updates</b><br>Install now? (will take 47 minutes)"), "bad"); adjust("patience", -3); } },
  { min: 30, fn: () => { toast(L("📞 <b>Telemarketer:</b> Witam, dzwonię w sprawie pożyczki...","📞 <b>Telemarketer:</b> Hello, calling about a loan..."), ""); adjust("stress", +5); adjust("patience", -5); } },
  { min: 45, fn: () => { toast(L("🚪 <b>Sąsiad puka:</b> 'Panie Januszu, a pan ma może śrubokręt?'","🚪 <b>Neighbor knocks:</b> 'Mr. Janusz, do you happen to have a screwdriver?'"), ""); adjust("patience", -4); } },
  { min: 70, fn: () => { toast(L("👦 <b>Syn:</b> 'TATA DAJ NA ROBUKSY!!! WSZYSCY MAJĄ!'","👦 <b>Son:</b> 'DAD GIMME ROBUX!!! EVERYONE HAS THEM!'"), ""); adjust("stress", +6); } },
  { min: 90, fn: () => { toast(L("📬 <b>ZUS</b> przysłał kolejne pismo. Otwórz pocztę.","📬 <b>Social Security</b> sent another letter. Check your email."), "bad"); adjust("stress", +8); MAIL_INBOX[3].unread = true; } },
  { min: 110, fn: () => { toast(L("💾 <b>Dysk C: 98% pełny.</b> System może działać wolniej.","💾 <b>Disk C: 98% full.</b> System may run slower."), "bad"); adjust("patience", -3); } },
  { min: 130, fn: () => { toast(L("🐛 <b>Wykryto wirusa:</b> NIE_KLIKAJ.exe. Antywirus pyta co robić.","🐛 <b>Virus detected:</b> DO_NOT_CLICK.exe. Antivirus asks what to do."), "bad"); adjust("stress", +8); } },
  { min: 160, fn: () => { clippySay(L("Wygląda na to, że czas mija. A ty... dalej tu siedzisz.","Looks like time is passing. And you... are still sitting here.")); adjust("stress", +3); } },
  { min: 200, fn: () => { toast(L("☎️ <b>Żona dzwoni po raz 7.</b>","☎️ <b>Wife calling for the 7th time.</b>"), "bad"); adjust("stress", +10); adjust("patience", -5); } },
  { min: 250, fn: () => { toast(L("⚡ <b>Blackout!</b> Prąd mignął. Niezapisane dane... no cóż.","⚡ <b>Blackout!</b> Power flickered. Unsaved data... oh well."), "bad"); adjust("stress", +15); } },
  { min: 25,  fn: () => showJavaUpdate() },
  { min: 80,  fn: () => showJavaUpdate() },
  { min: 140, fn: () => showWindowsMessenger() },
  { min: 175, fn: () => showWindowsError() },
  { min: 220, fn: () => showJavaUpdate() },
];

function processEvents() {
  EVENTS.forEach((e, i) => {
    if (state.gameMinutes >= e.min && !state.events.fired.has(i)) {
      state.events.fired.add(i);
      e.fn();
    }
  });
  // Random clippy
  if (Date.now() - state.clippyLast > 45000 && Math.random() < 0.3) {
    state.clippyLast = Date.now();
    clippySay(pick(clippyLines()));
  }
}
