import { MAIL_INBOX } from "../data/mail.js";
import { unlock } from "../core/achievements.js";
import { showPopup } from "../core/popup.js";
import { $, adjust, advanceTime, pick, toast } from "../core/utils.js";
import { getCurrentLang, L, t } from "../i18n/index.js";
import { state } from "../state/gameState.js";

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

function clippyLines() {
  return getCurrentLang() === "en" ? CLIPPY_LINES_EN : CLIPPY_LINES_PL;
}

export function clippySay(text) {
  const bubble = $("#clippy-bubble");
  const c = $("#clippy");
  c?.classList.remove("hidden");
  if (bubble) bubble.textContent = text;
  clearTimeout(clippySay._t);
  clippySay._t = setTimeout(() => {
    if (bubble) bubble.textContent = "";
  }, 7000);
}

let clippyClicks = 0;

export function initClippy() {
  document.getElementById("clippy")?.addEventListener("click", () => {
    clippySay(pick(clippyLines()));
    clippyClicks++;
    if (clippyClicks >= 5) unlock("clicker");
  });
}

export function showJavaUpdate() {
  const v = rand(420, 487);
  showPopup({
    title: "Java Update Available",
    iconEmoji: "☕",
    cls: "java",
    body: L(
      `<b>JAVA NIE ODPUŚCI!</b><br>A new version of Java is available!<br>Java 8 Update ${v}<br><br>Na Twoim komputerze jest już ${v - 1} wersji Javy.<br>Chcesz mieć ${v}?`,
      `<b>JAVA NEVER GIVES UP!</b><br>A new version of Java is available!<br>Java 8 Update ${v}<br><br>You already have ${v - 1} versions of Java installed.<br>Want ${v}?`
    ),
    buttons: [
      {
        label: L("Zainstaluj wszędzie", "Install everywhere"),
        primary: true,
        onClick: () => {
          adjust("patience", -8);
          toast(L("☕ Instaluje się 47 minut...", "☕ Installing for 47 minutes..."), "bad");
          advanceTime(15);
        },
      },
      {
        label: L("NIE. TERAZ.", "NO. NOW."),
        onClick: () => {
          adjust("stress", +2);
          toast(L("Java pyta znowu za 4 minuty.", "Java will ask again in 4 minutes."), "");
        },
      },
    ],
  });
}

export function showWindowsMessenger() {
  showPopup({
    title: "Windows Messenger",
    iconEmoji: "⚠️",
    cls: "messenger",
    body: L(
      `<b>UWAGA! Twój komputer jest zagrożony!</b><br><br>Kliknij tutaj aby naprawić:<br><a style="color:#0000ee;text-decoration:underline">www.totalnie-nie-wirus.com.pl</a>`,
      `<b>WARNING! Your computer is at risk!</b><br><br>Click here to fix:<br><a style="color:#0000ee;text-decoration:underline">www.totally-not-a-virus.com</a>`
    ),
    buttons: [
      {
        label: L("Kliknij link", "Click the link"),
        primary: true,
        onClick: () => {
          adjust("stress", +20);
          toast(L("💥 Wirus zainstalowany. Komputer zwalnia.", "💥 Virus installed. Computer slowing down."), "bad");
          state.tickRate = 2200;
        },
      },
      { label: t("btn_close"), onClick: () => adjust("patience", +1) },
    ],
  });
}

export function showWindowsError() {
  const codes = ["KSEF_IS_A_DUMPSTER_FIRE", "STACK_OVERFLOW_AT_DEDLINE", "INVOICE_NOT_FOUND", "PROFIL_ZAUFANY_NOT_TAKE_TRUST", "URZAD.DLL_MISSING"];
  showPopup({
    title: "Microsoft Windows",
    iconEmoji: "❌",
    cls: "error",
    body: L(
      `<b>Program KSeF.exe wykonał niedozwoloną operację i zostanie zamknięty.</b><br><br><span style="font-family:monospace;font-size:11px">Kod błędu: ${pick(codes)}<br>Moduł: faktura.dll<br>Offset: 0xDEAD</span>`,
      `<b>Program KSeF.exe performed an illegal operation and will be shut down.</b><br><br><span style="font-family:monospace;font-size:11px">Error code: ${pick(codes)}<br>Module: invoice.dll<br>Offset: 0xDEAD</span>`
    ),
    buttons: [
      { label: "OK", primary: true, onClick: () => adjust("stress", +12) },
      { label: t("btn_close"), onClick: () => adjust("stress", +5) },
    ],
  });
}

const EVENTS = [
  { min: 15, fn: () => { toast(L("🔔 <b>Aktualizacje systemu Windows</b>", "🔔 <b>Windows Updates</b>"), "bad"); adjust("patience", -3); } },
  { min: 30, fn: () => { adjust("stress", +5); adjust("patience", -5); } },
  { min: 45, fn: () => adjust("patience", -4) },
  { min: 70, fn: () => adjust("stress", +6) },
  { min: 90, fn: () => { toast(L("📬 <b>ZUS</b> przysłał kolejne pismo.", "📬 <b>Social Security</b> sent another letter."), "bad"); adjust("stress", +8); MAIL_INBOX[3].unread = true; } },
  { min: 110, fn: () => adjust("patience", -3) },
  { min: 130, fn: () => adjust("stress", +8) },
  { min: 160, fn: () => { clippySay(L("Wygląda na to, że czas mija.", "Looks like time is passing.")); adjust("stress", +3); } },
  { min: 200, fn: () => { adjust("stress", +10); adjust("patience", -5); } },
  { min: 250, fn: () => adjust("stress", +15) },
  { min: 25, fn: () => showJavaUpdate() },
  { min: 80, fn: () => showJavaUpdate() },
  { min: 140, fn: () => showWindowsMessenger() },
  { min: 175, fn: () => showWindowsError() },
  { min: 220, fn: () => showJavaUpdate() },
];

export function processEvents() {
  EVENTS.forEach((e, i) => {
    if (state.gameMinutes >= e.min && !state.events.fired.has(i)) {
      state.events.fired.add(i);
      e.fn();
    }
  });
  if (Date.now() - state.clippyLast > 45000 && Math.random() < 0.3) {
    state.clippyLast = Date.now();
    clippySay(pick(clippyLines()));
  }
}
