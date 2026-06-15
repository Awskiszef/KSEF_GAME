// ============ POCZTA ============
const MAIL_INBOX = [
  { id: "acct", fromPl: "Księgowa Grażyna", fromEn: "Accountant Grażyna", subjPl: "Dane nabywcy do faktury — PILNE!", subjEn: "Buyer details for invoice — URGENT!", unread: true,
    bodyPl: "Cześć Januszu,<br><br>Wysyłam dane nabywcy:<br><br><b>Firma:</b> PHU Wędlinka sp. z o.o.<br><b>NIP:</b> <b style='color:#a00'>9512784631</b><br><b>Adres:</b> ul. Kolejowa 47, Radom<br><br>Faktura na 1500 zł netto, 23% VAT, GTU_12.<br>Wystaw to dziś, klient grozi że zmieni dostawcę.<br><br>Pozdrawiam,<br>Grażyna",
    bodyEn: "Hi Janusz,<br><br>Sending buyer details:<br><br><b>Company:</b> ACME Sausages Ltd.<br><b>Tax ID:</b> <b style='color:#a00'>9512784631</b><br><b>Address:</b> 47 Railway St., Radom<br><br>Invoice for 1500 PLN net, 23% VAT, GTU_12.<br>Issue today, the client threatens to switch supplier.<br><br>Regards,<br>Grażyna" },
  { id: "wife", fromPl: "Halinka (żona)", fromEn: "Halinka (wife)", subjPl: "JANUSZ!!! Obiad i imieniny TEŚCIOWEJ!!!", subjEn: "JANUSZ!!! Dinner and MOTHER-IN-LAW's name day!!!", unread: true,
    bodyPl: "JANUSZ!!!<br><br>Nie zapomnij:<br>1. Gołąbki na obiad o 15:00!!!<br>2. IMIENINY TEŚCIOWEJ o 18:00!!!<br>3. Kup: jogurt naturalny, masło, chleb tostowy<br>4. Kwiaty dla teściowej (NIE STOKROTKI jak ostatnio!!!)<br><br>Jak nie przyjdziesz, to kurwa nie wracaj w ogóle.<br><br>I nie mów mi, że 'KSeF nie działa' bo to nie wytłumaczenie.<br>Moja mama mówiła, żeby nie wychodzić za informatyka.<br><br>Buziaki<br><br>P.S. Prokop znowu olbrzymi. Obczaj jak wróciłeś.<br>P.P.S Twój syn dostał jedynkę z matmy.<br>P.P.P.S Kot zrzucił TV z półki.",
    bodyEn: "JANUSZ!!!<br><br>Don't forget:<br>1. Cabbage rolls for dinner at 3 PM!!!<br>2. MOTHER-IN-LAW's NAME DAY at 6 PM!!!<br>3. Buy: plain yogurt, butter, toast bread<br>4. Flowers for mother-in-law (NOT DAISIES like last time!!!)<br><br>If you don't show up, just don't fucking come home at all.<br><br>And don't tell me 'KSeF isn't working' — that's no excuse.<br>My mother said never marry an IT guy.<br><br>Kisses<br><br>P.S. Prokop is huge again. Watch when you're back.<br>P.P.S. Your son got an F in math.<br>P.P.P.S. The cat knocked the TV off the shelf." },
  { id: "tax", fromPl: "Urząd Skarbowy", fromEn: "Tax Office", subjPl: "Wezwanie do złożenia wyjaśnień", subjEn: "Summons to provide explanations", unread: true,
    bodyPl: "Uprzejmie informujemy, że termin na złożenie deklaracji upłynął. Prosimy o stawiennictwo w dniu wczorajszym o godzinie 09:00.",
    bodyEn: "We hereby inform you that the deadline for filing has passed. Please appear yesterday at 9:00 AM." },
  { id: "zus", fromPl: "ZUS", fromEn: "Social Security (ZUS)", subjPl: "Zaległości w opłatach ZUS — UPOMNIENIE", subjEn: "Overdue social security payments — REMINDER", unread: true,
    bodyPl: "W związku z niezłożeniem JPK_V7M za okres poprzedzający okres sprawozdawczy, prosimy o niezwłoczne złożenie wyjaśnień. Niedopełnienie obowiązku skutkuje karą do 720 stawek dziennych.",
    bodyEn: "Due to failure to submit JPK_V7M for the period preceding the reporting period, please provide explanations immediately. Failure may result in a fine of up to 720 daily rates." },
  { id: "spam1", fromPl: "prince mubaraki", fromEn: "prince mubaraki", subjPl: "URGENT: $4,500,000 USD dla Janus...", subjEn: "URGENT: $4,500,000 USD for Janus...", unread: true,
    bodyPl: "DEAR FRIEND, I AM PRINCE KOFI. I HAVE $4,500,000 USD THAT I NEED TO TRANSFER. SEND ME YOUR BANK NIP NUMBER AND...",
    bodyEn: "DEAR FRIEND, I AM PRINCE KOFI. I HAVE $4,500,000 USD THAT I NEED TO TRANSFER. SEND ME YOUR BANK NIP NUMBER AND..." },
  { id: "downtime", fromPl: "korepty", fromEn: "korepty", subjPl: "KSeF — Informacja o planowanej prze...", subjEn: "KSeF — Notice of planned outag...", unread: true,
    bodyPl: "Szanowni Państwo, informujemy o planowanej przerwie technicznej w dniu wczorajszym w godzinach 06:00-23:59. Przepraszamy za utrudnienia.",
    bodyEn: "Dear Sirs/Madams, we hereby announce a planned technical outage yesterday between 06:00-23:59. We apologize for the inconvenience." },
  { id: "buddy", fromPl: "Mirek (kumpel)", fromEn: "Mirek (buddy)", subjPl: "Pwd: Pwd: Pwd: HAHAHA ZOBACZ TO", subjEn: "Fwd: Fwd: Fwd: HAHAHA CHECK THIS", unread: true,
    bodyPl: "ten obrazek to legenda <br><br><pre>     /\\_/\\\n  ( o.o ) \n   > ^ <</pre>",
    bodyEn: "this image is a legend <br><br><pre>     /\\_/\\\n  ( o.o ) \n   > ^ <</pre>" },
  { id: "newsletter", fromPl: "newsletter", fromEn: "newsletter", subjPl: "KSeF Newsletter #47 — 'Nowe funkcje s...", subjEn: "KSeF Newsletter #47 — 'New features ar...", unread: true,
    bodyPl: "Drogi Podatniku, w tym numerze: jak przyjąć z radością wprowadzenie 47 nowych pól obowiązkowych w formularzu FA(2)...",
    bodyEn: "Dear Taxpayer, in this issue: how to joyfully embrace 47 new mandatory fields in the FA(2) form..." },
  { id: "recruiter", fromPl: "recruiter@dublin", fromEn: "recruiter@dublin", subjPl: "Job offer: Senior Accountant — Berl...", subjEn: "Job offer: Senior Accountant — Berl...", unread: true,
    bodyPl: "Dear Janusz, we noticed your profile. We have an opening in Dublin/Berlin/Anywhere-Without-KSeF. Salary: 4500 EUR. Reply ASAP.",
    bodyEn: "Dear Janusz, we noticed your profile. We have an opening in Dublin/Berlin/Anywhere-Without-KSeF. Salary: 4500 EUR. Reply ASAP." },
  { id: "shipping", fromPl: "info", fromEn: "info", subjPl: "Twoja zamówienie #ABC-2026-997 zost...", subjEn: "Your order #ABC-2026-997 has been...", unread: true,
    bodyPl: "Twoje zamówienie 'Książka: KSeF dla Bystrzaków v47' zostało wysłane.",
    bodyEn: "Your order 'Book: KSeF for Dummies v47' has been shipped." },
  { id: "lawyer", fromPl: "biuro@kancelaria-j", fromEn: "office@law-firm-j", subjPl: "Re: Fw: Fw: faktura nr nie wiem ja...", subjEn: "Re: Fw: Fw: invoice no. don't kno...", unread: false,
    bodyPl: "Janusz, to jakaś pomyłka. Ja nie wystawiałem takiej faktury. Pozdrawiam.",
    bodyEn: "Janusz, this is some mistake. I didn't issue such an invoice. Regards." },
  { id: "healer", fromPl: "zbychu.szymanski", fromEn: "zbychu.szymanski", subjPl: "Propozycja współpracy — uzdrawia...", subjEn: "Cooperation proposal — energy heal...", unread: true,
    bodyPl: "Witam, jestem uzdrawiaczem energetycznym. Pomagam księgowym i przedsiębiorcom radzić sobie ze stresem KSeF. Pierwsza sesja 200 zł.",
    bodyEn: "Hello, I am an energy healer. I help accountants and entrepreneurs cope with KSeF stress. First session 200 PLN." },
];
function mailFrom(m) { return currentLang === "en" ? m.fromEn : m.fromPl; }
function mailSubj(m) { return currentLang === "en" ? m.subjEn : m.subjPl; }
function mailBody(m) { return currentLang === "en" ? m.bodyEn : m.bodyPl; }
function openPoczta() {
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
function ggName(c) { return currentLang === "en" ? c.nameEn : c.namePl; }
function openGG() {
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
      let reply = pick(currentLang === "en"
        ? ["uh huh", "yeah yeah", "so what", "I don't care"]
        : ["aha", "no no", "i co z tego", "nie obchodzi mnie to"]);
      if (active.id === "wife") reply = pick(currentLang === "en"
        ? ["THIS IS UNACCEPTABLE", "GET HOME NOW", "don't think I'm letting this slide"]
        : ["TO JEST NIEPOWAŻNE", "WRACAJ NATYCHMIAST", "niech ci się nie wydaje że z tym się pogodzę"]);
      if (active.id === "son") reply = L("noooo tata no prosze","cmoooon dad pleeease");
      addMsg(ggName(active), reply);
    }, 800);
  });
  $("#gg-msg").addEventListener("keypress", e => { if (e.key === "Enter") $("#gg-send").click(); });
}
