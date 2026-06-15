// ============ GAME STATE ============
const state = {
  stress: 20,
  patience: 80,
  money: 2400,
  // Time in in-game minutes since 08:00
  gameMinutes: 0,
  tickRate: 3000,   // ms per in-game minute
  startedAt: null,
  running: false,
  ksef: {
    loginAttempts: 0,
    loggedIn: false,
    captchaTries: 0,
    invoiceFilled: false,
    invoiceSent: false,
    expectedCaptcha: "",
    sessionExpires: null,
    invoiceAttempts: 0,
    pzAttempts: 0,
    sendAttempts: 0,
  },
  winamp: { playing: false, track: 0 },
  events: { fired: new Set() },
  gameOver: false,
  // Window z-index stacker
  zTop: 100,
  clippyLast: 0,
  coffeeCount: 0,
  alcoholCount: 0,
  quests: [],
  achievements: new Set(),
};

const DEADLINE_MIN = 9 * 60; // 17:00 - 08:00 = 9h = 540 min

// ============ UTILITIES ============
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
function fmtTime(min) {
  const h = 8 + Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}`;
}
function fmtMoney(v) { return `${v.toLocaleString("pl-PL")} zł`; }

function adjust(key, delta) {
  state[key] = Math.max(0, Math.min(100, state[key] + delta));
  refreshHUD();
  checkEndConditions();
}
function spend(v) { state.money -= v; refreshHUD(); checkEndConditions(); }
function advanceTime(min) {
  state.gameMinutes += min;
  refreshHUD();
  checkEndConditions();
}

function toast(msg, cls = "") {
  const el = document.createElement("div");
  el.className = `toast ${cls}`;
  el.innerHTML = msg;
  $("#toasts").appendChild(el);
  setTimeout(() => el.remove(), 5000);
}

function refreshHUD() {
  $("#hud-time").textContent = fmtTime(state.gameMinutes);
  $("#clock").textContent = fmtTime(state.gameMinutes);
  $("#hud-stress").style.width = state.stress + "%";
  $("#hud-patience").style.width = state.patience + "%";
  $("#hud-money").textContent = fmtMoney(state.money);
  const rem = Math.max(0, DEADLINE_MIN - state.gameMinutes);
  const dl = $("#hud-deadline");
  if (dl) dl.textContent = `${Math.floor(rem/60)}h ${String(rem%60).padStart(2,"0")}min`;
}

// ============ QUEST LOG ============
const QUESTS = [
  { id: "login",       textPl: "Zaloguj się do KSeF",       textEn: "Log in to KSeF" },
  { id: "readmail",    textPl: "Sprawdź pocztę",            textEn: "Check your email" },
  { id: "findnip",     textPl: "Znajdź NIP nabywcy",        textEn: "Find the buyer's Tax ID" },
  { id: "fillinvoice", textPl: "Wypełnij dane faktury",     textEn: "Fill in invoice data" },
  { id: "sendinvoice", textPl: "Wyślij fakturę do KSeF",    textEn: "Send invoice to KSeF" },
  { id: "calmdown",    textPl: "Nie zwariuj do 17:00",      textEn: "Don't go insane by 5 PM" },
];
function questText(q) { return currentLang === "en" ? q.textEn : q.textPl; }
function initQuests() {
  state.quests = QUESTS.map(q => ({ ...q, done: false }));
  renderQuests();
}
function questDone(id) {
  const q = state.quests.find(x => x.id === id);
  if (q && !q.done) {
    q.done = true;
    renderQuests();
    toast(`✓ <b>${L("Zadanie wykonane","Quest complete")}:</b> ${questText(q)}`, "good");
  }
}
function renderQuests() {
  const root = $("#quest-list");
  if (!root) return;
  root.innerHTML = state.quests.map(q =>
    `<div class="quest-item ${q.done?'done':''}">${questText(q)}</div>`
  ).join("");
}

// ============ ACHIEVEMENTS ============
const ACHIEVEMENTS = {
  first_blood: { titlePl: "Pierwszy błąd",          titleEn: "First Blood",         descPl: "Otrzymałeś pierwszy błąd od KSeF",        descEn: "Got your first KSeF error" },
  kawa_3:      { titlePl: "Kofeinowy Janusz",       titleEn: "Caffeinated Janusz",  descPl: "Wypiłeś 3 kawy",                          descEn: "Drank 3 coffees" },
  alcoholic:   { titlePl: "Nietypowe rozwiązanie",  titleEn: "Unconventional Solution", descPl: "Napiłeś się w pracy",                    descEn: "Drank alcohol at work" },
  drunkard:    { titlePl: "Pijaczyna",              titleEn: "Drunkard",            descPl: "Wypiłeś 5 piw — zasnąłeś przy biurku",    descEn: "Had 5 beers — fell asleep at the desk" },
  lol:         { titlePl: "BSOD",                   titleEn: "BSOD",                descPl: "Zobaczyłeś Blue Screen of Death",         descEn: "Saw the Blue Screen of Death" },
  scam:        { titlePl: "Naiwny Janusz",          titleEn: "Gullible Janusz",     descPl: "Kliknąłeś w 'wygraj iPhone'",            descEn: "Clicked on 'win an iPhone'" },
  saper_boom:  { titlePl: "Saper amator",           titleEn: "Amateur Sapper",      descPl: "Trafiłeś na minę",                        descEn: "Hit a mine" },
  disco:       { titlePl: "Disco Polo Fan",         titleEn: "Disco Polo Fan",      descPl: "Uruchomiłeś Winamp",                     descEn: "Started Winamp" },
  speedlogin:  { titlePl: "Speedrun Logowania",     titleEn: "Login Speedrun",      descPl: "Zalogowałeś się przed 09:00",             descEn: "Logged in before 9 AM" },
  zen:         { titlePl: "Zen Master",             titleEn: "Zen Master",          descPl: "Stres poniżej 10% przez dłuższą chwilę",   descEn: "Stress below 10% for a while" },
  rage_quit:   { titlePl: "Rage Quit",              titleEn: "Rage Quit",           descPl: "Pękłeś psychicznie",                      descEn: "Mentally cracked" },
  ksef_god:    { titlePl: "Mistrz KSeF",            titleEn: "KSeF Master",         descPl: "Wysłałeś fakturę przed 14:00",            descEn: "Sent the invoice before 2 PM" },
  clicker:     { titlePl: "Paranoik",               titleEn: "Paranoid",            descPl: "Kliknąłeś Clippy'ego 5 razy",            descEn: "Clicked Clippy 5 times" },
  phone_hell:  { titlePl: "Infolinia Życia",        titleEn: "Helpline of Doom",    descPl: "Zadzwoniłeś na infolinię",                descEn: "Called the helpline" },
  mail_hoarder:{ titlePl: "Skrzynka pełna",         titleEn: "Inbox Zero",          descPl: "Otworzyłeś każdą wiadomość",                descEn: "Opened every email" },
};
function achTitle(a) { return currentLang === "en" ? a.titleEn : a.titlePl; }
function achDesc(a) { return currentLang === "en" ? a.descEn : a.descPl; }
function unlock(id) {
  if (state.achievements.has(id)) return;
  state.achievements.add(id);
  const a = ACHIEVEMENTS[id];
  if (!a) return;
  const el = document.createElement("div");
  el.className = "toast achievement-toast";
  el.innerHTML = `<div class="ach-title">🏆 ${L("Osiągnięcie odblokowane!","Achievement unlocked!")}</div><div class="ach-name">${achTitle(a)} — ${achDesc(a)}</div>`;
  $("#toasts").appendChild(el);
  setTimeout(() => el.remove(), 6000);
}

// ============ GENERIC POPUP DIALOG ============
function showPopup({ title, icon = "ℹ", iconEmoji = "ℹ️", body, buttons, cls = "" }) {
  const pop = document.createElement("div");
  pop.className = `popup-dialog ${cls}`;
  pop.style.left = (window.innerWidth/2 - 200 + rand(-60,60)) + "px";
  pop.style.top  = (window.innerHeight/2 - 100 + rand(-40,40)) + "px";
  pop.style.zIndex = ++state.zTop;
  pop.innerHTML = `
    <div class="title-bar">
      <span class="title-bar-text">${title}</span>
      <div class="title-bar-controls"><button class="tb-btn close">✕</button></div>
    </div>
    <div class="popup-content">
      <div class="popup-icon">${iconEmoji}</div>
      <div class="popup-text">${body}</div>
    </div>
    <div class="popup-buttons"></div>
  `;
  const btnRow = $(".popup-buttons", pop);
  (buttons || [{label:"OK"}]).forEach(b => {
    const btn = document.createElement("button");
    btn.className = "xp-button" + (b.primary?" primary":"");
    btn.textContent = b.label;
    btn.addEventListener("click", () => { pop.remove(); b.onClick && b.onClick(); });
    btnRow.appendChild(btn);
  });
  $(".tb-btn.close", pop).addEventListener("click", () => pop.remove());

  // Drag
  const tb = $(".title-bar", pop);
  let dragging = false, offX = 0, offY = 0;
  tb.addEventListener("mousedown", e => {
    dragging = true;
    const r = pop.getBoundingClientRect();
    offX = e.clientX - r.left; offY = e.clientY - r.top;
    pop.style.zIndex = ++state.zTop;
  });
  document.addEventListener("mousemove", e => {
    if (!dragging) return;
    pop.style.left = Math.max(0, e.clientX - offX) + "px";
    pop.style.top = Math.max(0, e.clientY - offY) + "px";
  });
  document.addEventListener("mouseup", () => dragging = false);

  document.body.appendChild(pop);
  return pop;
}

// ============ ENDINGS ============
function checkEndConditions() {
  if (state.gameOver) return;
  if (state.stress >= 100) return ending("rage", L("Stres osiągnął 100%. Janusz wyciągnął komputer z okna. Koniec.","Stress hit 100%. Janusz threw the computer out the window. The end."));
  if (state.patience <= 0) return ending("rage", L("Cierpliwość zeszła do 0%. Janusz pojechał do Niemiec. Trwale.","Patience dropped to 0%. Janusz left for Germany. Permanently."));
  if (state.money < 0) return ending("broke", L("Skończyła się kasa. Komornik puka do drzwi.","Out of cash. The bailiff is knocking."));
  if (state.gameMinutes >= DEADLINE_MIN && !state.ksef.invoiceSent)
    return ending("late", L("Godzina 17:00. KSeF zamknięty. Faktury nie wysłałeś. Urząd Skarbowy już się cieszy.","5:00 PM. KSeF closed. You didn't send the invoice. The Tax Office is rejoicing."));
}

function ending(type, reason) {
  state.gameOver = true;
  state.running = false;
  // Wycisz wszelką muzykę przy zakończeniu (BSOD też = śmierć dźwięku)
  stopAllAudio();
  if (type === "bsod") {
    unlock("lol");
    $("#bsod-reason").textContent = "*** " + reason;
    $("#bsod").classList.remove("hidden");
    return;
  }
  if (type === "rage") unlock("rage_quit");
  const overlay = document.createElement("div");
  overlay.className = "win-overlay";
  const titles = currentLang === "en" ? {
    rage: "😡 Rage Quit",
    late: "⏰ Too Late",
    broke: "💸 Bankrupt",
    success: "🎉 Success!",
    zen:  "🧘 Zen",
  } : {
    rage: "😡 Rage Quit",
    late: "⏰ Za późno",
    broke: "💸 Bankructwo",
    success: "🎉 Sukces!",
    zen:  "🧘 Zen",
  };
  overlay.innerHTML = `
    <div class="win-box">
      <h1>${titles[type] || L("Koniec gry","Game Over")}</h1>
      <p>${reason}</p>
      <p style="color:#666;font-size:11px">${L("Czas gry","Play time")}: ${fmtTime(state.gameMinutes)} &middot;
      ${L("Stres","Stress")}: ${Math.round(state.stress)}% &middot; ${L("Cierpliwość","Patience")}: ${Math.round(state.patience)}%</p>
      <button class="xp-button primary" onclick="location.reload()">${L("Zagraj jeszcze raz","Play again")}</button>
    </div>`;
  document.body.appendChild(overlay);
}