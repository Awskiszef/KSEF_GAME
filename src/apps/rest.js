import { state } from "../state/gameState.js";
import { $, $$, rand, pick, adjust, spend, advanceTime, toast, fmtMoney } from "../core/utils.js";
import { t, L, getCurrentLang } from "../i18n/index.js";
import { unlock } from "../core/achievements.js";
import { createWindow, closeWindow } from "../window/manager.js";
import { ending } from "../core/endings.js";
import { clippySay, showJavaUpdate, showWindowsError, showWindowsMessenger } from "../events/index.js";
import { openWinamp, applyDrunkAudio } from "./winamp.js";

export function openSaper() {
  const W = 9, H = 9, MINES = 10;
  const body = `
    <div class="saper-body">
      <div class="saper-header">
        <div class="saper-counter" id="sp-mines">${String(MINES).padStart(3,"0")}</div>
        <button class="xp-button" id="sp-reset">🙂</button>
        <div class="saper-counter" id="sp-time">000</div>
      </div>
      <div class="saper-grid" id="sp-grid" style="grid-template-columns:repeat(${W},20px)"></div>
    </div>`;
  createWindow({ id: "saper", title: t("win_saper"), icon: "💣", width: 220, height: 260, body });

  const grid = $("#sp-grid");
  let cells = [];
  function init() {
    cells = Array.from({length:W*H}, () => ({mine:false, rev:false, n:0}));
    // place mines
    let placed = 0;
    while (placed < MINES) {
      const i = rand(0, W*H-1);
      if (!cells[i].mine) { cells[i].mine = true; placed++; }
    }
    // count neighbors
    for (let y=0;y<H;y++) for (let x=0;x<W;x++) {
      let n = 0;
      for (let dy=-1;dy<=1;dy++) for (let dx=-1;dx<=1;dx++) {
        const nx=x+dx, ny=y+dy;
        if (nx<0||nx>=W||ny<0||ny>=H) continue;
        if (cells[ny*W+nx].mine) n++;
      }
      cells[y*W+x].n = n;
    }
    render();
  }
  function render() {
    grid.innerHTML = "";
    cells.forEach((c,i) => {
      const el = document.createElement("div");
      el.className = "saper-cell";
      if (c.rev) {
        el.classList.add("revealed");
        if (c.mine) { el.classList.add("mine"); el.textContent = "💣"; }
        else if (c.n > 0) { el.textContent = c.n; el.dataset.n = c.n; }
      }
      el.addEventListener("click", () => reveal(i));
      grid.appendChild(el);
    });
  }
  function reveal(i) {
    if (cells[i].rev) return;
    cells[i].rev = true;
    if (cells[i].mine) {
      cells.forEach(c => { if (c.mine) c.rev = true; });
      adjust("stress", +10);
      unlock("saper_boom");
      toast(L("💥 Boom. Saper znowu wygrał.","💥 Boom. Minesweeper wins again."), "bad");
    } else if (cells[i].n === 0) {
      // flood
      const x=i%W, y=Math.floor(i/W);
      for (let dy=-1;dy<=1;dy++) for (let dx=-1;dx<=1;dx++) {
        const nx=x+dx, ny=y+dy;
        if (nx<0||nx>=W||ny<0||ny>=H) continue;
        reveal(ny*W+nx);
      }
    }
    render();
  }
  $("#sp-reset").addEventListener("click", init);
  init();
}

// ============ TELEFON / INFOLINIA ============
export function openTelefon() {
  const body = `
    <div class="dialog-body">
      <div class="dialog-icon">📞</div>
      <p><b>${L("Infolinia KSeF: 222-333-444", "KSeF Helpline: 222-333-444")}</b></p>
      <p style="font-size:11px;color:#666">${L("Opłata wg cennika operatora", "Charged at operator's standard rate")}</p>
      <div class="dialog-buttons">
        <button class="xp-button primary" id="tel-call">${L("Zadzwoń", "Call")}</button>
        <button class="xp-button" onclick="closeWindow('telefon')">${t("btn_cancel")}</button>
      </div>
    </div>`;
  createWindow({ id: "telefon", title: t("win_telefon"), icon: "📞", width: 300, height: 200, body });
  $("#tel-call").addEventListener("click", () => {
    closeWindow("telefon");
    unlock("phone_hell");
    toast(L("📞 Łączenie z infolinią...", "📞 Connecting to helpline..."), "");
    advanceTime(2);
    setTimeout(() => {
      toast(L("🎵 Proszę czekać na połączenie z konsultantem. Szacowany czas: 47 minut.", "🎵 Please wait to be connected with a consultant. Estimated time: 47 minutes."), "");
      adjust("patience", -15);
      advanceTime(30);
    }, 1500);
    setTimeout(() => {
      toast(L("☎️ 'Numer, z którym próbujesz się połączyć jest chwilowo niedostępny.' *klik*", "☎️ 'The number you are trying to reach is temporarily unavailable.' *click*"), "bad");
      adjust("stress", +15); adjust("patience", -10);
      clippySay(L("Infolinia KSeF? Odwaga, Janusz. Prawdziwa odwaga.", "KSeF helpline? Brave, Janusz. Truly brave."));
    }, 5000);
  });
}

// ============ AUTOMAT Z KAWĄ ============
const DRINKS = [
  { id: "esp",  namePl: "Espresso",                namePl2: "Espresso",            nameEn: "Espresso",                  notePl: "Mocna. Budzi z martwych.",                                            noteEn: "Strong. Wakes the dead.",                            icon: "☕", price: 3.50,  stress: -8,  patience: +5,  alco: false },
  { id: "cap",  namePl: "Cappuccino",              nameEn: "Cappuccino",                                                                                                                                                                                                                          notePl: "Z pianką. Na którą stać tylko w dobre dni.",                            noteEn: "With foam. Affordable only on good days.",          icon: "☕", price: 5.00,  stress: -12, patience: +8,  alco: false },
  { id: "latte",namePl: "Kawa z mlekiem",          nameEn: "Latte",                                                                                                                                                                                                                                notePl: "Bezpieczna opcja. Jak kodeks pracy.",                                  noteEn: "Safe choice. Like the labor code.",                 icon: "🥛", price: 4.00,  stress: -10, patience: +6,  alco: false },
  { id: "piwo", namePl: "Piwo (pod ladą)",         nameEn: "Beer (under the counter)",                                                                                                                                                                                                            notePl: "Pani Halinka patrzy krzywo. Ale się nie odezwie.",                     noteEn: "Mrs. Halinka frowns. But won't say a word.",        icon: "🍺", price: 8.00,  stress: -25, patience: +15, alco: true },
  { id: "wod",  namePl: "Wódeczka (z szufladki)",   nameEn: "Vodka (from the drawer)",                                                                                                                                                                                                              notePl: "Nielegalne w pracy. Ale KSeF też nielegalny moralnie.",               noteEn: "Illegal at work. But KSeF is morally illegal too.", icon: "🍶", price: 12.00, stress: -40, patience: +25, alco: true },
];
function drinkName(d) { return getCurrentLang() === "en" ? d.nameEn : d.namePl; }
function drinkNote(d) { return getCurrentLang() === "en" ? d.noteEn : d.notePl; }
export function openKawa() {
  const rows = DRINKS.map(d => `
    <div class="vending-drink" data-id="${d.id}">
      <span class="vd-icon">${d.icon}</span>
      <span class="vd-name">${drinkName(d)}</span>
      <span class="vd-price">${d.price.toFixed(2).replace(".",",")} ${L("zł","PLN")}</span>
    </div>`).join("");
  const body = `
    <div class="vending-body">
      <div class="vending-header">
        <h2>${L("☕ AUTOMAT Z KAWĄ","☕ COFFEE VENDING MACHINE")}</h2>
        <small>${L("Model: JURA KSeF-Proof 3000","Model: JURA KSeF-Proof 3000")}</small>
      </div>
      ${rows}
      <div class="vending-footer">${L("Wybierz napój. Twoje saldo:","Choose a drink. Your balance:")} <b>${fmtMoney(state.money)}</b></div>
    </div>`;
  createWindow({ id: "kawa", title: t("win_kawa"), icon: "☕", width: 340, height: 360, body });
  $$(".vending-drink", $(".xp-window[data-id='kawa']")).forEach(row => {
    row.addEventListener("click", () => {
      const d = DRINKS.find(x => x.id === row.dataset.id);
      if (state.money < d.price) return toast(L("Brak gotówki.","Out of cash."), "bad");
      spend(d.price);
      state.coffeeCount++;
      let stressDelta = d.stress, patienceDelta = d.patience;
      // Za dużo kofeiny
      if (!d.alco && state.coffeeCount >= 4) {
        stressDelta = +12; patienceDelta = -5;
        toast(`${d.icon} ${L("Za dużo kofeiny. Ręce drżą. Widzisz piksele między pikselami.","Too much caffeine. Hands shaking. You see pixels between pixels.")}`, "bad");
      } else if (d.alco) {
        state.alcoholCount++;
        unlock("alcoholic");
        toast(`${d.icon} ${drinkNote(d)}`, "");
        clippySay(pick(getCurrentLang() === "en" ? [
          "Janusz... at work? Seriously?",
          "I get it. I really do.",
          "Peter from IT used to do this too. He's gone now.",
        ] : [
          "Janusz... w pracy? Serio?",
          "Rozumiem. Naprawdę rozumiem.",
          "Piotr z IT też tak robił. Teraz go nie ma.",
        ]));
        // Progresywne zbugowanie systemu
        applyDrunkLevel(state.alcoholCount);
      } else {
        toast(`${d.icon} ${drinkNote(d)}`, "good");
      }
      adjust("stress", stressDelta);
      adjust("patience", patienceDelta);
      if (state.coffeeCount >= 3) unlock("kawa_3");
      // refresh saldo
      closeWindow("kawa"); openKawa();
    });
  });
}

// ============ STAN UPOJENIA (progresywne bugi) ============
function applyDrunkLevel(n) {
  const desktop = $("#desktop");
  if (!desktop) return;
  // Modulacja dźwięku — coraz bardziej zniekształcony
  applyDrunkAudio(n);
  // Stopień 1: tilt + lekkie chwianie
  if (n >= 1) {
    desktop.classList.add("drunk-1");
    toast(L("🍺 Świat się trochę przekrzywił...","🍺 The world tilted a bit..."), "");
  }
  // Stopień 2: rozmycie i zwolnienie czasu
  if (n >= 2) {
    desktop.classList.add("drunk-2");
    state.tickRate = 4500;
    clippySay(L("Janusz, mrugasz nierówno. Jesteś w porządku?","Janusz, you're blinking unevenly. Are you OK?"));
  }
  // Stopień 3: podwojenie widzenia (text-shadow)
  if (n >= 3) {
    desktop.classList.add("drunk-3");
    toast(L("🥴 Widzisz dwa kursory. Który jest prawdziwy?","🥴 You see two cursors. Which one is real?"), "bad");
    // Losowe popupy z bełkotem
    setTimeout(() => showWindowsError(), 1500);
  }
  // Stopień 4: ekran wiruje, bełkot Clippy
  if (n >= 4) {
    desktop.classList.add("drunk-4");
    clippySay(L("Jhanusz... jhak ty się czujsesszsz... ksef.. fakturra... Halinkaaa...","Jhanusz... how do youu feeel... ksef.. invoiccce... Halinkaaa..."));
    // Random crash popups
    for (let i = 0; i < 3; i++) {
      setTimeout(() => showWindowsError(), 1000 + i*1500);
    }
  }
  // Stopień 5: ZAŚNIĘCIE — system się wywala
  if (n >= 5) {
    unlock("drunkard");
    fallAsleep();
  }
}

function fallAsleep() {
  if (state.gameOver) return;
  // Łańcuch katastrof
  toast(L("💬 Janusz... zasypia... przy biurku...","💬 Janusz... is falling asleep... at his desk..."), "bad");
  clippySay(L("Jhanusz? Halooo... Janusz?? *chrapanie*","Jhanusz? Hellooo... Janusz?? *snoring*"));

  // Otwórz losowe okna jako "halucynacje"
  setTimeout(() => { try { showJavaUpdate(); } catch(e){} }, 400);
  setTimeout(() => { try { showWindowsError(); } catch(e){} }, 900);
  setTimeout(() => { try { showWindowsMessenger(); } catch(e){} }, 1400);
  setTimeout(() => { try { showWindowsError(); } catch(e){} }, 1900);

  // Ekran zaczyna fadować i drżeć
  const desktop = $("#desktop");
  if (desktop) {
    desktop.classList.add("falling-asleep");
  }

  // Po 4s — totalny crash
  setTimeout(() => {
    if (state.gameOver) return;
    // BSOD ze specjalnym powodem
    ending("bsod", L(
      "FATAL_EXCEPTION_NOT_HANDLED — KSEF.SYS\n*** Janusz zasnął przy biurku ***\nFaktura niewysłana. Halinka czeka.\n5 piw to za dużo nawet na Janusza.",
      "FATAL_EXCEPTION_NOT_HANDLED — KSEF.SYS\n*** Janusz fell asleep at his desk ***\nInvoice not sent. Halinka is waiting.\n5 beers is too much even for Janusz."
    ));
  }, 4500);
}

// ============ KOSZ ============
const TRASH_FILES = [
  { id: "hope",   namePl: "nadzieja.exe",                namePl2: "nadzieja.exe",     nameEn: "hope.exe",                       size: "4 KB",   datePl: "usunięte wczoraj",     dateEn: "deleted yesterday",          notePl: "Plik niemożliwy do odzyskania.",                                          noteEn: "File impossible to recover." },
  { id: "pat",    namePl: "cierpliwosc_janusza.dll",     nameEn: "janusz_patience.dll",                                                       size: "12 KB",  datePl: "usunięte 2 goń. temu",  dateEn: "deleted 2 hrs ago",          notePl: "Konflikt z kseF.sys.",                                                    noteEn: "Conflict with kseF.sys." },
  { id: "backup", namePl: "kopia_kopia_FINAL(2).zip",   nameEn: "backup_backup_FINAL(2).zip",                                                size: "847 KB", datePl: "usunięte w 2024",      dateEn: "deleted in 2024",            notePl: "Nikt już nie wie co jest w środku.",                                       noteEn: "Nobody knows what's inside anymore." },
  { id: "plan",   namePl: "plan_na_zycie_v3.doc",        nameEn: "life_plan_v3.doc",                                                          size: "15 KB",  datePl: "usunięte rok temu",    dateEn: "deleted a year ago",         notePl: "Punkt 1: Przeżyć do emerytury. Punkt 2: — brak —",                          noteEn: "Point 1: Survive until retirement. Point 2: — none —" },
  { id: "manual", namePl: "KSeF_instrukcja_v1.pdf",      nameEn: "KSeF_manual_v1.pdf",                                                        size: "47 MB",  datePl: "usunięte z wściekłości",dateEn: "deleted in rage",            notePl: "Zbędny. Nic się z niego nie dowiedziałeś.",                                  noteEn: "Useless. Learned nothing from it." },
  { id: "photos", namePl: "zdjecia_z_wakacji_2019.jpg",  nameEn: "vacation_photos_2019.jpg",                                                  size: "32 MB", datePl: "usunięte dla miejsca",  dateEn: "deleted for space",          notePl: "Pamiątka z lepszych czasów.",                                              noteEn: "Souvenir from better times." },
  { id: "motiv",  namePl: "motywacja_do_pracy.txt",      nameEn: "work_motivation.txt",                                                       size: "0 B",    datePl: "usunięte 815 razy",    dateEn: "deleted 815 times",          notePl: "Plik pusty. Jak zwykle.",                                                 noteEn: "Empty file. As usual." },
  { id: "emig",   namePl: "projekt_emigracja_v47.xlsx",  nameEn: "emigration_project_v47.xlsx",                                              size: "284 KB", datePl: "usunięte chwilę temu", dateEn: "deleted a moment ago",       notePl: "ID dzieci, numer paszportu, bilet Lot → BER. Tylko na wszelki wypadek.", noteEn: "Kids' IDs, passport number, LOT → BER ticket. Just in case." },
];
function trashName(f) { return getCurrentLang() === "en" ? f.nameEn : f.namePl; }
function trashDate(f) { return getCurrentLang() === "en" ? f.dateEn : f.datePl; }
function trashNote(f) { return getCurrentLang() === "en" ? f.noteEn : f.notePl; }
export function openKosz() {
  const rows = TRASH_FILES.map((f,i)=>`
    <div class="mail-row" data-i="${i}">
      <span>🗑️</span><span>${trashName(f)}</span><span>${trashDate(f)}</span><span>${f.size}</span>
    </div>`).join("");
  const body = `
    <div class="menu-bar"><span>${L("Plik","File")}</span><span>${L("Edycja","Edit")}</span><span>${L("Widok","View")}</span><span>${L("Pomoc","Help")}</span></div>
    <div class="mail-body">
      <div style="background:#ece9d8;padding:4px 8px;font-size:11px;border-bottom:1px solid #aca899"><b>${L("Opróżnij Kosz","Empty Recycle Bin")}</b></div>
      <div class="mail-list">${rows}</div>
      <div class="mail-view" id="kosz-view" style="min-height:80px"><i>${L("Wybierz plik aby zobaczyć szczegóły.","Select a file to see details.")}</i></div>
    </div>
    <div class="status-bar">${L("8 obiektów | Rozmiar: 854 MB | Nie da się usunąć","8 items | Size: 854 MB | Cannot be deleted")}</div>`;
  createWindow({ id: "kosz", title: t("win_kosz"), icon: "🗑️", width: 520, height: 360, body });
  const win = $(".xp-window[data-id='kosz']");
  $$(".mail-row", win).forEach(r => r.addEventListener("click", () => {
    const f = TRASH_FILES[+r.dataset.i];
    $("#kosz-view").innerHTML = `<b>${trashName(f)}</b><br><span style="color:#666">${trashDate(f)} · ${f.size}</span><hr style="margin:6px 0">${trashNote(f)}`;
    if (f.id === "emig") {
      clippySay(L("Projekt emigracji? Janusz, wszystko u ciebie w porządku?","Emigration project? Janusz, are you OK?"));
      adjust("stress", +3);
    }
  }));
}

// ============ EKSPLORATOR PLIKÓW ============
const FILES = [
  { namePl: "faktura_wzor_2019.doc",                  nameEn: "invoice_template_2019.doc",         icon: "📄", onOpen: () => toast(L("Plik uszkodzony. Microsoft Word nie mógł go otworzyć. Prawdopodobnie wirus.","File corrupted. Microsoft Word couldn't open it. Probably a virus."), "bad") },
  { namePl: "zdjecia_z_majowki.zip",                  nameEn: "may_picnic_photos.zip",             icon: "🗜️", onOpen: () => toast(L("Zdjęcia z majówki 2004. Nie chcesz tego oglądać.","May picnic 2004 photos. You don't want to see this."), "") },
  { namePl: "hasla.txt",                              nameEn: "passwords.txt",                     icon: "📝", onOpen: () => { clippySay(L("Trzymasz hasła w pliku hasla.txt? Janusz... 🤦","Storing passwords in passwords.txt? Janusz... 🤦")); adjust("stress", -3); } },
  { namePl: "PIT-37_v28_FINAL_OSTATECZNA_naprawde.pdf", nameEn: "PIT-37_v28_FINAL_FOR-REAL.pdf",      icon: "📕", onOpen: () => toast(L("Plik wymaga Acrobat Reader 4.0.","File requires Acrobat Reader 4.0."), "") },
  { namePl: "DISCO_POLO_2003.mp3",                    nameEn: "DISCO_POLO_2003.mp3",               icon: "🎵", onOpen: () => { openWinamp(); state.winamp.playing = true; } },
  { namePl: "KSeF_instrukcja.pdf (47 MB)",            nameEn: "KSeF_manual.pdf (47 MB)",           icon: "📕", onOpen: () => toast(L("Otwieranie... (to może zająć 14 minut)","Opening... (this may take 14 minutes)"), "") },
  { namePl: "deklaracja_milosci_do_krysi.txt",        nameEn: "love_letter_to_krysia.txt",         icon: "💌", onOpen: () => { clippySay(L("Awww 🥺","Awww 🥺")); adjust("stress", -5); } },
];
function fileName(f) { return getCurrentLang() === "en" ? f.nameEn : f.namePl; }
export function openEksplorator(which) {
  const title = which === "mojkomputer" ? t("win_mojkomputer") : t("win_mojedokumenty");
  const body = `
    <div class="menu-bar"><span>${L("Plik","File")}</span><span>${L("Edycja","Edit")}</span><span>${L("Widok","View")}</span><span>${L("Ulubione","Favorites")}</span><span>${L("Narzędzia","Tools")}</span><span>${L("Pomoc","Help")}</span></div>
    <div class="fe-body">
      <div class="fe-sidebar">
        <h4>${L("Zadania systemu","System Tasks")}</h4>
        <div>🖥️ ${L("Wyświetl informacje o systemie","View system information")}</div>
        <div>➕ ${L("Dodaj lub usuń programy","Add or remove programs")}</div>
        <div>⚙️ ${L("Zmień ustawienie","Change a setting")}</div>
      </div>
      <div class="fe-list" id="fe-list"></div>
    </div>
    <div class="status-bar">${L("Obiektów","Items")}: ${FILES.length}</div>`;
  createWindow({ id: "eksplorator", title, icon: "📁", width: 560, height: 400, body });
  const list = $("#fe-list");
  FILES.forEach((f,i) => {
    const el = document.createElement("div");
    el.className = "fe-file";
    el.innerHTML = `<span class="fe-icon">${f.icon}</span><span class="fe-name">${fileName(f)}</span>`;
    el.addEventListener("dblclick", () => f.onOpen && f.onOpen());
    list.appendChild(el);
  });
}
