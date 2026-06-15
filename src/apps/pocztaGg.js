import { MAIL_INBOX } from "../data/mail.js";
import { $, $$, rand, pick, adjust, toast } from "../core/utils.js";
import { t, L, getCurrentLang } from "../i18n/index.js";
import { questDone } from "../core/quests.js";
import { unlock } from "../core/achievements.js";
import { createWindow } from "../window/manager.js";
import { clippySay } from "../events/index.js";

export { MAIL_INBOX } from "../data/mail.js";

function mailFrom(m) { return getCurrentLang() === "en" ? m.fromEn : m.fromPl; }
function mailSubj(m) { return getCurrentLang() === "en" ? m.subjEn : m.subjPl; }
function mailBody(m) { return getCurrentLang() === "en" ? m.bodyEn : m.bodyPl; }
export function openPoczta() {
  let selected = null;
  function render() {
    const rows = MAIL_INBOX.map((m,i) => `
      <div class="mail-row ${m.unread?'unread':''}" data-i="${i}">
        <span>${m.unread?'✉':'📭'}</span><span>${mailFrom(m)}</span><span>${mailSubj(m)}</span><span>08:${rand(10,59)}</span>
      </div>`).join("");
    const body = `
      <div class="menu-bar"><span>${L("Plik","File")}</span><span>${L("Edycja","Edit")}</span><span>${L("Widok","View")}</span><span>${L("Narzędzia","Tools")}</span><span>${L("Pomoc","Help")}</span></div>
      <div class="mail-body">
        <div class="mail-list">${rows}</div>
        <div class="mail-view" id="mail-view"><i>${L("Wybierz wiadomość z listy.","Select a message from the list.")}</i></div>
      </div>
      <div class="status-bar">${L("Wiadomości","Messages")}: ${MAIL_INBOX.length} | ${L("Nieprzeczytane","Unread")}: ${MAIL_INBOX.filter(m=>m.unread).length}</div>`;
    createWindow({ id: "poczta", title: L("Outlok Ekspress - Skrzynka odbiorcza","Outlok Ekspress - Inbox"), icon: "📧", width: 560, height: 400, body });
    $$(".mail-row", $(".xp-window[data-id='poczta']")).forEach(r => {
      r.addEventListener("click", () => {
        const i = +r.dataset.i;
        const m = MAIL_INBOX[i];
        m.unread = false;
        r.classList.remove("unread");
        $("#mail-view").innerHTML = `<b>${L("Od","From")}:</b> ${mailFrom(m)}<br><b>${L("Temat","Subject")}:</b> ${mailSubj(m)}<br><hr style="margin:6px 0">${mailBody(m)}`;
        questDone("readmail");
        if (m.id === "acct") {
          questDone("findnip");
          clippySay(L("PHU Wędlinka, NIP 9512784631. Zapisz to. Albo przepisz. KSeF nie ma copy-paste.","ACME Sausages, Tax ID 9512784631. Write it down. Or copy by hand. KSeF has no copy-paste."));
        }
        if (m.id === "tax" || m.id === "zus") adjust("stress", +10);
        if (m.id === "wife") { adjust("stress", +8); adjust("patience", -5); }
        if (MAIL_INBOX.every(x => !x.unread)) unlock("mail_hoarder");
      });
    });
  }
  render();
}

// ============ GADUGADU ============
const GG_CONTACTS = [
  { id: "wife", namePl: "Żona (Krysia) 💔",  nameEn: "Wife (Krysia) 💔",      status: "online" },
  { id: "acct", namePl: "Księgowa Grażyna",   nameEn: "Accountant Grażyna",    status: "away" },
  { id: "son",  namePl: "Syn (Robuksy)",      nameEn: "Son (Robux)",           status: "online" },
  { id: "boss", namePl: "Szef Zbyszek",       nameEn: "Boss Zbyszek",          status: "online" },
  { id: "bro",  namePl: "Kumpel Mirek",       nameEn: "Buddy Mirek",           status: "away" },
];
function ggName(c) { return getCurrentLang() === "en" ? c.nameEn : c.namePl; }
export function openGG() {
  const list = GG_CONTACTS.map((c,i)=>`
    <div class="gg-contact" data-i="${i}"><span class="gg-status ${c.status}"></span><span>${ggName(c)}</span></div>
  `).join("");
  const body = `
    <div class="gg-header">☀️ ${L("GaduGadu 6.1 — Janusz [online]","GaduGadu 6.1 — Janusz [online]")}</div>
    <div class="gg-list">${list}</div>
    <div class="gg-chat" id="gg-chat"><i style="color:#888">${L("Wybierz kontakt aby rozpocząć rozmowę.","Select a contact to start a conversation.")}</i></div>
    <div class="gg-input">
      <input type="text" id="gg-msg" placeholder="${L("Wpisz wiadomość...","Type a message...")}" disabled />
      <button class="xp-button" id="gg-send" disabled>${t("btn_send")}</button>
    </div>`;
  createWindow({ id: "gg", title: t("win_gg"), icon: "☀️", width: 360, height: 440, body, bodyClass: "gg-body" });

  let active = null;
  const chat = $("#gg-chat");
  $$(".gg-contact").forEach(c => c.addEventListener("click", () => {
    active = GG_CONTACTS[+c.dataset.i];
    chat.innerHTML = `<div class="msg"><i style="color:#888">-- ${L("rozmowa z","conversation with")} ${ggName(active)} --</i></div>`;
    $("#gg-msg").disabled = false;
    $("#gg-send").disabled = false;
    // Auto message from żona
    if (active.id === "wife") {
      setTimeout(() => addMsg(ggName(active), L("MASZ WRACAĆ DO DOMU. NIE OBCHODZI MNIE TWOJ KSEF!!!", "GET HOME NOW. I DON'T CARE ABOUT YOUR KSEF!!!")), 500);
      setTimeout(() => { addMsg(ggName(active), L("ODPISZ NATYCHMIAST","REPLY IMMEDIATELY")); adjust("stress", +8); }, 2500);
    }
    if (active.id === "son") {
      setTimeout(() => addMsg(ggName(active), L("tata daj 50zl na robuksy","dad gimme 50 bucks for robux")), 500);
    }
    if (active.id === "boss") {
      setTimeout(() => addMsg(ggName(active), L("Janusz. Faktura. Dziś. 17:00. Bez gadania.","Janusz. Invoice. Today. 5 PM. No excuses.")), 500);
    }
  }));
  function addMsg(who, text) {
    const d = document.createElement("div");
    d.className = "msg";
    d.innerHTML = `<span class="who">${who}:</span> ${text}`;
    chat.appendChild(d); chat.scrollTop = chat.scrollHeight;
  }
  $("#gg-send").addEventListener("click", () => {
    const v = $("#gg-msg").value.trim();
    if (!v || !active) return;
    addMsg(L("Ja","Me"), v);
    $("#gg-msg").value = "";
    adjust("patience", +1);
    // Auto-reply
    setTimeout(() => {
      let reply = pick(getCurrentLang() === "en"
        ? ["uh huh", "yeah yeah", "so what", "I don't care"]
        : ["aha", "no no", "i co z tego", "nie obchodzi mnie to"]);
      if (active.id === "wife") reply = pick(getCurrentLang() === "en"
        ? ["THIS IS UNACCEPTABLE", "GET HOME NOW", "don't think I'm letting this slide"]
        : ["TO JEST NIEPOWAŻNE", "WRACAJ NATYCHMIAST", "niech ci się nie wydaje że z tym się pogodzę"]);
      if (active.id === "son") reply = L("noooo tata no prosze","cmoooon dad pleeease");
      addMsg(ggName(active), reply);
    }, 800);
  });
  $("#gg-msg").addEventListener("keypress", e => { if (e.key === "Enter") $("#gg-send").click(); });
}
