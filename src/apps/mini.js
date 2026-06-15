import { $, $$, adjust, advanceTime, toast } from "../core/utils.js";
import { t, L, getCurrentLang } from "../i18n/index.js";
import { unlock } from "../core/achievements.js";
import { createWindow } from "../window/manager.js";
import { clippySay, showWindowsMessenger } from "../events/index.js";

export function openNotatnik() {
  createWindow({
    id: "notatnik", title: t("win_notatnik"), icon: "📝",
    width: 420, height: 300,
    body: `
      <div class="menu-bar"><span>${L("Plik","File")}</span><span>${L("Edycja","Edit")}</span><span>${L("Format","Format")}</span><span>${L("Widok","View")}</span><span>${L("Pomoc","Help")}</span></div>
      <div class="notepad-body" style="flex:1"><textarea spellcheck="false" placeholder="${L("Notatki Janusza...","Janusz's notes...")}"></textarea></div>
    `,
    bodyClass: ""
  });
}

// ============ KALKULATOR ============
export function openKalkulator() {
  const body = `
    <div class="calc-body">
      <input class="calc-display" id="calc-disp" value="0" readonly />
      <div class="calc-grid">
        ${["MC","MR","MS","M+",
            "C","CE","±","/",
            "7","8","9","*",
            "4","5","6","-",
            "1","2","3","+",
            "0",".","="].map((v,i)=>{
              const op = "/*-+=".includes(v) ? "op" : "";
              const eq = v === "=" ? "eq" : "";
              const wide = v === "0" ? "wide" : "";
              return `<button class="calc-btn ${op} ${eq} ${wide}" data-v="${v}">${v}</button>`;
          }).join("")}
      </div>
    </div>`;
  createWindow({ id: "kalkulator", title: t("win_kalkulator"), icon: "🧮", width: 220, height: 280, body });
  let disp = "0", prev = null, op = null, reset = false;
  const d = $("#calc-disp");
  $$(".calc-btn", $(".xp-window[data-id='kalkulator']")).forEach(b => {
    b.addEventListener("click", () => {
      const v = b.dataset.v;
      if (/[0-9]/.test(v)) { disp = reset || disp === "0" ? v : disp + v; reset = false; }
      else if (v === ".") { if (!disp.includes(".")) disp += "."; }
      else if (v === "C" || v === "CE") { disp = "0"; prev = null; op = null; }
      else if (v === "±") { disp = String(-parseFloat(disp)); }
      else if ("+-*/".includes(v)) { prev = parseFloat(disp); op = v; reset = true; }
      else if (v === "=") {
        if (op && prev !== null) {
          const b = parseFloat(disp);
          const r = op === "+"?prev+b:op==="-"?prev-b:op==="*"?prev*b:prev/b;
          disp = String(Math.round(r*1e8)/1e8);
          op = null; prev = null; reset = true;
          if (Math.random() < 0.05) { disp = String(parseFloat(disp) + 0.01); toast(L("Kalkulator: lekki błąd zaokrąglenia 🤷","Calculator: minor rounding error 🤷")); }
        }
      }
      d.value = disp;
    });
  });
}

// ============ INTERNET EKSPLORATOR ============
function getIEPages() {
  if (getCurrentLang() === "en") return {
    "start":    { title: "Start - Virtual Pole", html: `<h1>Welcome to the Internet!</h1>
      <p>We recommend: <a data-go="juttjub">JuTube</a> | <a data-go="gugle">Goggle</a> | <a data-go="alledrogo">Alldear</a> | <a data-go="wykopki">Diggs</a> | <a data-go="ksef-info">What is KSeF?</a></p>
      <p style="margin-top:10px;color:#c00">⚡ Win an iPhone 3G! <a data-go="scam">Click here!</a></p>` },
    "juttjub":  { title: "JuTube - Video", html: `
      <div class="jutjub-brand">JuTube <span style="color:#888;font-size:11px;font-weight:normal">Trending | Gaming | Music | Education</span></div>
      <div class="jutjub-video"><div class="play-overlay">▶</div></div>
      <div class="jutjub-title">Pole in USA feeds an alligator 🐊</div>
      <div class="jutjub-meta">👍 421K · 👎 47 · Share · Save · 12 days ago</div>
      <div class="jutjub-comments">
        <h3>COMMENTS · 12,847</h3>
        <div class="jutjub-comment"><span class="user">@JanuszFromRadom</span> <span class="time">· 2h ago</span><br>I'd teach that alligator KSeF, now THAT would be hardcore 👍 2.1K</div>
        <div class="jutjub-comment"><span class="user">@BozenaAccountant</span> <span class="time">· 3 days ago</span><br>I'd rather feed an alligator than file an invoice in KSeF. At least the alligator is honest. 👍 4.7K</div>
        <div class="jutjub-comment"><span class="user">@EmigrantInDublin</span> <span class="time">· 1h ago</span><br>In Ireland there are no alligators AND no KSeF. Heaven on earth. 👍 891</div>
        <div class="jutjub-comment"><span class="user">@MinistryOfFinance</span> <span class="time">· 3h ago (verified)</span><br>Reminder: alligator stomach stones are subject to e-invoicing obligation under KSeF. 👍 12 👎 8,471</div>
        <div class="jutjub-comment"><span class="user">@ITExpert</span> <span class="time">· 1 day ago</span><br>This alligator has better UX than the KSeF website 👍 15K</div>
      </div>
      <p style="margin-top:14px"><a data-go="start">← back</a></p>` },
    "gugle":    { title: "Goggle - Search", html: `<h1>Goggle 🔍</h1>
      <input style="width:300px" placeholder="Enter your query..." />
      <button class="xp-button">Search Goggle</button>
      <p style="margin-top:14px">Feeling lucky? <a data-go="start">Click</a></p>` },
    "alledrogo":{ title: "Alldear - Auctions", html: `<h1>Alldear 📦</h1>
      <p><b>Current auctions:</b></p>
      <ul style="margin-left:20px">
        <li>USB token for KSeF — 1,199 PLN <a data-go="scam">[Buy now]</a></li>
        <li>Used Pentium 4 — 89 PLN</li>
        <li>Course 'Master KSeF in 48h' — 2,499 PLN</li>
      </ul>` },
    "wykopki": { title: "Diggs - Portal", html: `<h1>Diggs 🔥</h1>
      <p><b>Hot finds:</b></p>
      <ul style="margin-left:20px">
        <li>[POLITICS] KSeF crashed again (2,847 comments)</li>
        <li>[JOBS] I made 10k overnight — SEE HOW <a data-go="scam">click</a></li>
        <li>[LOL] Janusz vs. bureaucracy (thread of the year)</li>
      </ul>` },
    "ksef-info":{ title: "What is KSeF? — help.gov.pl", html: `<h1>National e-Invoice System</h1>
      <p>It's a system where you can issue an e-invoice in just 47 simple steps.</p>
      <p>To start, all you need: a USB token, a qualified certificate, ePUAP, IBAN, an ERP-class software license, patience and a strong psyche.</p>
      <p><a data-go="start">← Back</a></p>` },
    "scam":    { title: "CONGRATULATIONS!!!", html: `<h1 style="color:red">🎉 YOU ARE OUR 1,000,000th VISITOR! 🎉</h1>
      <p>Click HERE to claim your prize!</p>
      <p><a data-go="start">[Close this circus]</a></p>` },
  };
  return {
    "start":    { title: "Start - Wirtualny Polka", html: `<h1>Witaj w Internecie!</h1>
      <p>Polecamy: <a data-go="juttjub">JuTjub</a> | <a data-go="gugle">Gugle</a> | <a data-go="alledrogo">Alledrogo</a> | <a data-go="wykopki">Wykopki</a> | <a data-go="ksef-info">Co to jest KSeF?</a></p>
      <p style="margin-top:10px;color:#c00">⚡ Wygraj iPhone 3G! <a data-go="scam">Kliknij tutaj!</a></p>` },
    "juttjub":  { title: "JuTjub - Wideo", html: `
      <div class="jutjub-brand">JuTjub <span style="color:#888;font-size:11px;font-weight:normal">Trending | Gaming | Muzyka | Nauka</span></div>
      <div class="jutjub-video"><div class="play-overlay">▶</div></div>
      <div class="jutjub-title">Polak w USA karmi aligatora 🐊</div>
      <div class="jutjub-meta">👍 421K · 👎 47 · Udostępnij · Zapisz · 12 dni temu</div>
      <div class="jutjub-comments">
        <h3>KOMENTARZE · 12 847</h3>
        <div class="jutjub-comment"><span class="user">@JanuszZRadomia</span> <span class="time">· 2h temu</span><br>Ja bym tego aligatora nauczył KSeF to by dopiero był hardcore 👍 2.1K</div>
        <div class="jutjub-comment"><span class="user">@BozenaKsiegowa</span> <span class="time">· 3 dni temu</span><br>Wolę karmić aligatora niż wystawiać fakturę w KSeF. Przynajmniej aligator jest szczery. 👍 4.7K</div>
        <div class="jutjub-comment"><span class="user">@EmigrantWDublinie</span> <span class="time">· 1 godz. temu</span><br>W Irlandii nie ma ani aligatorów ani KSeF. Raj na ziemi. 👍 891</div>
        <div class="jutjub-comment"><span class="user">@MinisterstwoFinansow</span> <span class="time">· 3 godz. temu (zweryfikowany)</span><br>Przypominamy, że w kamieniach żołądkowych aligatora są obowiązku wystawiania e-faktur w KSeF. 👍 12 👎 8 471</div>
        <div class="jutjub-comment"><span class="user">@ITEkspert</span> <span class="time">· 1 dzień temu</span><br>Ten aligator ma lepszy UX niż strona KSeF 👍 15K</div>
      </div>
      <p style="margin-top:14px"><a data-go="start">← wstecz</a></p>` },
    "gugle":    { title: "Gugle - Szukaj", html: `<h1>Gugle 🔍</h1>
      <input style="width:300px" placeholder="Wpisz frazę..." />
      <button class="xp-button">Szukaj w Gugle</button>
      <p style="margin-top:14px">Szczęśliwy traf? <a data-go="start">Kliknij</a></p>` },
    "alledrogo":{ title: "Alledrogo - Aukcje", html: `<h1>Alledrogo 📦</h1>
      <p><b>Aktualne aukcje:</b></p>
      <ul style="margin-left:20px">
        <li>Token USB do KSeF — 1 199 zł <a data-go="scam">[Kup teraz]</a></li>
        <li>Używany Pentium 4 — 89 zł</li>
        <li>Kurs 'Jak ogarnąć KSeF w 48h' — 2 499 zł</li>
      </ul>` },
    "wykopki": { title: "Wykopki - Portal", html: `<h1>Wykopki 🔥</h1>
      <p><b>Gorące znaleziska:</b></p>
      <ul style="margin-left:20px">
        <li>[POLITYKA] KSeF padł znowu (komentarzy: 2847)</li>
        <li>[PRACA] Zarobiłem 10k od ręki — ZOBACZ JAK <a data-go="scam">kliknij</a></li>
        <li>[HAHAHA] Janusz vs. biurokracja (wątek roku)</li>
      </ul>` },
    "ksef-info":{ title: "Co to jest KSeF? — help.gov.pl", html: `<h1>Krajowy System e-Faktur</h1>
      <p>To system, w którym wystawisz e-fakturę w zaledwie 47 prostych krokach.</p>
      <p>Aby zacząć, wystarczy mieć: token USB, certyfikat kwalifikowany, ePUAP, numer IBAN, licencję na oprogramowanie klasy ERP, cierpliwość i silną psychikę.</p>
      <p><a data-go="start">← Wstecz</a></p>` },
    "scam":    { title: "GRATULACJE!!!", html: `<h1 style="color:red">🎉 JESTEŚ NASZYM 1 000 000 GOŚCIEM! 🎉</h1>
      <p>Kliknij TUTAJ żeby odebrać nagrodę!</p>
      <p><a data-go="start">[Zamknij ten cyrk]</a></p>` },
  };
}
export function openIE() {
  const body = `
    <div class="menu-bar"><span>${L("Plik","File")}</span><span>${L("Edycja","Edit")}</span><span>${L("Widok","View")}</span><span>${L("Ulubione","Favorites")}</span><span>${L("Narzędzia","Tools")}</span><span>${L("Pomoc","Help")}</span></div>
    <div class="ie-toolbar">
      <button class="xp-button" id="ie-back">◀ ${L("Wstecz","Back")}</button>
      <button class="xp-button" id="ie-home">🏠 ${L("Start","Home")}</button>
      <input type="text" id="ie-url" value="http://www.wirtualnypolka.pl" />
      <button class="xp-button">${L("Przejdź","Go")}</button>
    </div>
    <div class="ie-favbar">
      <b style="margin-right:6px">${L("Ulubione","Favorites")}:</b>
      <span data-go="start">Onet.pl</span><span data-go="alledrogo">${L("Alledrogo","Alldear")}</span><span data-go="wykopki">${L("Wykopki","Diggs")}</span>
      <span data-go="start">OLX</span><span data-go="scam">Pudel</span><span data-go="start">Pracuj.pl</span>
      <span data-go="start">WeFit.pl</span><span data-go="juttjub">${L("JuTjub","JuTube")}</span><span data-go="ksef-info">KSeF</span><span data-go="gugle">${L("Gugle","Goggle")}</span>
    </div>
    <div class="ie-page" id="ie-page"></div>`;
  createWindow({ id: "ie", title: t("win_ie"), icon: "🌐", width: 600, height: 460, body, bodyClass: "ie-body" });

  let hist = ["start"];
  function go(key) {
    const pages = getIEPages();
    if (!pages[key]) key = "start";
    hist.push(key);
    const p = pages[key];
    $("#ie-page").innerHTML = p.html;
    $("#ie-url").value = `http://www.${key}.pl`;
    advanceTime(1);
    adjust("stress", -1); // distracting but relieving
    adjust("patience", -1); // but wastes time
    $$("#ie-page a").forEach(a => a.addEventListener("click", () => go(a.dataset.go)));
    if (key === "scam") {
      adjust("stress", +5);
      unlock("scam");
      showWindowsMessenger();
    }
    if (key === "juttjub") clippySay(L("Polak karmi aligatora? Janusz, masz fakturę do zrobienia.","A guy feeding an alligator? Janusz, you have an invoice to do."));
  }
  $("#ie-back").addEventListener("click", () => { if (hist.length > 1) { hist.pop(); go(hist.pop()); } });
  $("#ie-home").addEventListener("click", () => go("start"));
  $$(".ie-favbar span", $(".xp-window[data-id='ie']")).forEach(s => {
    s.addEventListener("click", () => go(s.dataset.go));
  });
  go("start");
}
