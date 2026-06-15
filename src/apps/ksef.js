import { state } from "../state/gameState.js";
import { $, $$, rand, pick, adjust, advanceTime, toast, fmtTime } from "../core/utils.js";
import { t, L, getCurrentLang } from "../i18n/index.js";
import { questDone } from "../core/quests.js";
import { unlock } from "../core/achievements.js";
import { createWindow } from "../window/manager.js";
import { clippySay, showJavaUpdate, showWindowsError, showWindowsMessenger } from "../events/index.js";
import { showPopup } from "../core/popup.js";
import { ending } from "../core/endings.js";

export function openKsef() {
  const id = "ksef";
  const w = createWindow({
    id, title: t("win_ksef"), icon: "🏛️",
    width: 560, height: 480,
    body: `<div class="ksef-app" id="ksef-root"></div>`
  });
  renderKsefScreen();
}

function renderKsefScreen() {
  const root = $("#ksef-root");
  if (!root) return;
  if (!state.ksef.loggedIn) return renderKsefLogin();
  if (!state.ksef.invoiceSent) return renderKsefInvoice();
  renderKsefSuccess();
}

function renderKsefLogin() {
  const root = $("#ksef-root");
  root.innerHTML = `
    <div class="ksef-header">
      🏛️ KSeF Portal
      <small>${L("Krajowy System e-Faktur | Ministerstwo Finansów", "National e-Invoice System | Ministry of Finance")}</small>
    </div>
    <div class="ksef-content">
      <div id="ksef-err"></div>
      <p style="text-align:center;font-size:13px;margin:6px 0"><b>${L("KRAJOWY SYSTEM e-FAKTUR", "NATIONAL e-INVOICE SYSTEM")}</b></p>
      <p style="text-align:center;color:#666;font-size:11px">${L("Ministerstwo Finansów", "Ministry of Finance")}</p>
      <p style="text-align:center;margin:16px 0"><b>${L("Wybierz metodę logowania:", "Choose login method:")}</b></p>
      <div class="ksef-login-methods">
        <button class="ksef-btn-pz" id="login-pz">${L("Zaloguj przez Profil Zaufany", "Log in with Trusted Profile")}</button>
        <button class="ksef-btn-token" id="login-token">${L("Zaloguj przez Token / Certyfikat", "Log in with Token / Certificate")}</button>
      </div>
      <p style="text-align:center;font-size:10px;color:#666;margin-top:20px">
        © ${L("Ministerstwo Finansów 2026 | Status systemu:", "Ministry of Finance 2026 | System status:")} <b style="color:#d58">${L("CZĘŚCIOWO SPRAWNY", "PARTIALLY OPERATIONAL")}</b>
      </p>
    </div>
  `;
  $("#login-pz").addEventListener("click", () => {
    state.ksef.pzAttempts++;
    advanceTime(2);
    const attempt = state.ksef.pzAttempts;
    if (attempt === 1) {
      runKsefLoadingSteps([
        { text: L("Łączenie z pz.gov.pl", "Connecting to pz.gov.pl"), ms: 1500, fail: false },
        { text: L("Przekierowanie do ePUAP", "Redirecting to ePUAP"), ms: 1200, fail: false },
        { text: L("Weryfikacja tożsamości", "Identity verification"), ms: 1800, fail: true },
      ], () => {
        adjust("stress", +15); adjust("patience", -8);
        unlock("first_blood");
        showKsefError(L(
          "BŁĄD 429: Za dużo prób logowania!<br>System KSeF jest przeciążony. Ruch 8x większy niż planowano.<br>Profil Zaufany tymczasowo niedostępny z powodu ataku DDoS z 17 krajów.<br><br>Spróbuj ponownie za 24 godziny (lub od razu, jak chcesz).",
          "ERROR 429: Too many login attempts!<br>KSeF system overloaded. Traffic 8x higher than planned.<br>Trusted Profile temporarily unavailable due to DDoS attack from 17 countries.<br><br>Try again in 24 hours (or right now, your call)."
        ));
        clippySay(L("Hmm... 429? DDoS z 17 krajów? No to klasyka. Spróbuj jeszcze raz, czasem pomaga.", "Hmm... 429? DDoS from 17 countries? Classic. Try again, sometimes it helps."));
      });
    } else if (attempt === 2) {
      runKsefLoadingSteps([
        { text: L("Łączenie z pz.gov.pl", "Connecting to pz.gov.pl"), ms: 1200, fail: false },
        { text: L("Przekierowanie do ePUAP", "Redirecting to ePUAP"), ms: 1500, fail: false },
        { text: L("Weryfikacja tożsamości", "Identity verification"), ms: 1800, fail: false },
        { text: L("Sprawdzanie certyfikatu obywatela", "Checking citizen certificate"), ms: 2000, fail: true },
      ], () => {
        adjust("stress", +12); adjust("patience", -5);
        showKsefError(L(
          "BŁĄD 503: Usługa chwilowo niedostępna.<br>'Twoje życie zaufane jest, ale serwer chwilowo nie jest.'<br><br>Spróbuj ponownie za chwilę.",
          "ERROR 503: Service temporarily unavailable.<br>'Your life is trusted, but the server is temporarily not.'<br><br>Try again in a moment."
        ));
        clippySay(L("Do trzech razy sztuka, Janusz. Bez stresu.", "Third time's the charm, Janusz. No stress."));
      });
    } else {
      runKsefLoadingSteps([
        { text: L("Łączenie z pz.gov.pl", "Connecting to pz.gov.pl"), ms: 1000, fail: false },
        { text: L("Przekierowanie do ePUAP", "Redirecting to ePUAP"), ms: 1200, fail: false },
        { text: L("Weryfikacja tożsamości", "Identity verification"), ms: 1500, fail: false },
        { text: L("Sprawdzanie certyfikatu obywatela", "Checking citizen certificate"), ms: 1500, fail: false },
        { text: L("Logowanie do portalu KSeF", "Logging in to KSeF portal"), ms: 1200, fail: false },
      ], () => {
        state.ksef.loggedIn = true;
        adjust("stress", -8); adjust("patience", +5);
        questDone("login");
        if (state.gameMinutes < 60) unlock("speedlogin");
        toast(L("✓ Zalogowano przez Profil Zaufany.", "✓ Logged in with Trusted Profile."), "good");
        clippySay(L("Zalogowałeś się! Teraz tylko... tę fakturę. Co może pójść nie tak.", "You're logged in! Now just... that invoice. What could go wrong."));
        advanceTime(3);
        setTimeout(renderKsefScreen, 1200);
      });
    }
  });
  $("#login-token").addEventListener("click", renderKsefTokenLogin);
}

function runKsefLoadingSteps(steps, onDone) {
  const err = $("#ksef-err");
  err.innerHTML = `<div class="ksef-steps" id="ksef-steps-box"></div>
    <div class="progress-bar"><div class="progress-bar-fill" id="ksef-pbar" style="width:0%"></div>
    <div class="progress-bar-label" id="ksef-pbar-label">0%</div></div>`;
  const box = $("#ksef-steps-box");
  let idx = 0, totalTime = steps.reduce((a,s)=>a+s.ms,0), elapsed = 0;
  function nextStep() {
    if (idx >= steps.length) { onDone && onDone(); return; }
    const s = steps[idx];
    const line = document.createElement("div");
    line.className = "step wait";
    line.textContent = `⏳ ${s.text}...`;
    box.appendChild(line);
    setTimeout(() => {
      line.className = "step " + (s.fail ? "fail" : "ok");
      line.textContent = (s.fail?"✗ ":"✓ ") + s.text + (s.fail?" FAIL":" OK");
      elapsed += s.ms;
      const pct = Math.round(elapsed/totalTime*100);
      $("#ksef-pbar").style.width = pct + "%";
      $("#ksef-pbar-label").textContent = pct + "%";
      idx++;
      if (s.fail) { onDone && onDone(); return; }
      nextStep();
    }, s.ms);
  }
  nextStep();
}

function renderKsefTokenLogin() {
  const root = $("#ksef-root");
  const chars = "ABCDEFGHKMNPRSTUWX23456789";
  state.ksef.expectedCaptcha = Array.from({length:6}, () => pick(chars.split(""))).join("");
  root.innerHTML = `
    <div class="ksef-header">🏛️ ${L("KSeF — Logowanie przez Token", "KSeF — Token Login")}<small>${L("Metoda: Certyfikat kwalifikowany", "Method: Qualified certificate")}</small></div>
    <div class="ksef-content">
      <div id="ksef-err"></div>
      <div class="ksef-field"><label>${L("NIP:", "Tax ID:")}</label><input type="text" id="ksef-nip" value="7771234567" maxlength="10" /></div>
      <div class="ksef-field"><label>${L("Hasło jednorazowe (token z USB):", "One-time password (USB token):")}</label><input type="password" id="ksef-pwd" placeholder="••••••••" /></div>
      <div class="ksef-field">
        <label>${L("Wpisz kod z obrazka:", "Enter code from image:")}</label>
        <div class="ksef-captcha">${state.ksef.expectedCaptcha}</div>
        <input type="text" id="ksef-captcha" maxlength="6" />
      </div>
      <button class="xp-button primary" id="ksef-login-btn">${t("btn_login")}</button>
      <button class="xp-button" id="ksef-back">← ${L("Inna metoda", "Different method")}</button>
    </div>`;
  $("#ksef-login-btn").addEventListener("click", doKsefLogin);
  $("#ksef-back").addEventListener("click", renderKsefLogin);
}

function showKsefError(msg) {
  const err = $("#ksef-err");
  if (err) err.innerHTML = `<div class="ksef-error">⚠ ${msg}</div>`;
}
function showKsefOk(msg) {
  const err = $("#ksef-err");
  if (err) err.innerHTML = `<div class="ksef-ok">✓ ${msg}</div>`;
}

function doKsefLogin() {
  const nip = $("#ksef-nip").value.trim();
  const pwd = $("#ksef-pwd").value.trim();
  const cap = $("#ksef-captcha").value.trim().toUpperCase();

  state.ksef.loginAttempts++;
  advanceTime(2);

  if (!pwd) { adjust("patience", -3); return showKsefError(L("Pole hasło nie może być puste. (Błąd: ERR_NULL_PWD_17B)", "Password field cannot be empty. (Error: ERR_NULL_PWD_17B)")); }
  if (cap !== state.ksef.expectedCaptcha) {
    adjust("stress", +8); adjust("patience", -6);
    renderKsefTokenLogin();
    showKsefError(L("Nieprawidłowy kod z obrazka. Wygenerowano nowy.", "Wrong captcha code. New one generated."));
    return;
  }

  // Scripted failures on early attempts
  if (state.ksef.loginAttempts === 1) {
    adjust("stress", +10);
    showKsefError(L("Błąd autoryzacji. System przeciążony. Spróbuj ponownie za chwilę. (ERR_503_OVERLOAD)", "Authorization error. System overloaded. Try again in a moment. (ERR_503_OVERLOAD)"));
    clippySay(L("Wygląda na to, że próbujesz zalogować się do KSeF. Powodzenia! 😏", "Looks like you're trying to log in to KSeF. Good luck! 😏"));
    return;
  }
  if (state.ksef.loginAttempts === 2) {
    adjust("stress", +12); adjust("patience", -8);
    simulateLoading("ksef-err", L("Weryfikacja certyfikatu", "Certificate verification"), () => {
      showKsefError(L("Certyfikat podpisu kwalifikowanego wygasł o 03:47. Prosimy zalogować się ponownie za 15 sekund.", "Qualified signature certificate expired at 03:47. Please log in again in 15 seconds."));
    }, 2500);
    return;
  }
  if (state.ksef.loginAttempts === 3 && Math.random() < 0.5) {
    adjust("stress", +8);
    showKsefError(L("Sesja wygasła przed zalogowaniem. Nietypowe, ale się zdarza. Spróbuj ponownie.", "Session expired before login. Unusual but it happens. Try again."));
    return;
  }

  // Success
  simulateLoading("ksef-err", L("Logowanie", "Logging in"), () => {
    state.ksef.loggedIn = true;
    toast(L("✓ Zalogowano do KSeF.", "✓ Logged in to KSeF."), "good");
    clippySay(L("O, zalogowałeś się! To była tylko część łatwa. 😈", "Oh, you logged in! That was the easy part. 😈"));
    questDone("login");
    if (state.gameMinutes < 60) unlock("speedlogin");
    advanceTime(3);
    renderKsefScreen();
  }, 3000);
}

function simulateLoading(errId, label, cb, ms) {
  const err = document.getElementById(errId);
  if (err) err.innerHTML = `<div class="ksef-ok">⏳ ${label}<span class="loading-dots"></span></div>`;
  setTimeout(cb, ms);
}

function renderKsefInvoice() {
  const root = $("#ksef-root");
  root.innerHTML = `
    <div class="ksef-header">🏛️ ${L("KSeF — Wystaw nową fakturę (formularz FA(2).v1.0.14)", "KSeF — Issue new invoice (form FA(2).v1.0.14)")}
      <small>${L("Zalogowany: 7771234567 | Sesja wygasa za 4:58", "Logged in: 7771234567 | Session expires in 4:58")}</small>
    </div>
    <div class="ksef-content">
      <div id="ksef-err"></div>
      <div class="ksef-field">
        <label>${L("Nabywca — nazwa firmy:", "Buyer — company name:")}</label>
        <input type="text" id="fv-buyer" placeholder="${L("np. PHU 'Krzyś' Spółka z o.o.", "e.g. ACME Inc.")}" />
      </div>
      <div class="ksef-field">
        <label>${L("NIP nabywcy (10 cyfr):", "Buyer Tax ID (10 digits):")}</label>
        <input type="text" id="fv-nip" maxlength="10" placeholder="1234567890" />
      </div>
      <div class="ksef-field">
        <label>${L("Przedmiot sprzedaży:", "Item description:")}</label>
        <input type="text" id="fv-item" value="${L("Usługa konsultingowa", "Consulting service")}" />
      </div>
      <div class="ksef-field">
        <label>${L("Kwota netto (zł):", "Net amount (PLN):")}</label>
        <input type="number" id="fv-net" value="1000" />
      </div>
      <div class="ksef-field">
        <label>${L("Stawka VAT:", "VAT rate:")}</label>
        <select id="fv-vat">
          <option value="23">23%</option>
          <option value="8">8%</option>
          <option value="5">5%</option>
          <option value="0">${L("0% (wymaga 14 załączników)", "0% (requires 14 attachments)")}</option>
          <option value="zw">${L("zw.", "exempt")}</option>
        </select>
      </div>
      <div class="ksef-field">
        <label>${L("Kod GTU (pole obowiązkowe, jeśli dotyczy — ale i tak wpisz coś):", "GTU code (mandatory if applicable — but enter something anyway):")}</label>
        <select id="fv-gtu">
          <option value="">${L("— brak —", "— none —")}</option>
          <option value="GTU_10">${L("GTU_10 (budynki)", "GTU_10 (buildings)")}</option>
          <option value="GTU_12">${L("GTU_12 (usługi niematerialne)", "GTU_12 (intangible services)")}</option>
          <option value="GTU_XX">${L("GTU_XX (na wszelki wypadek)", "GTU_XX (just in case)")}</option>
        </select>
      </div>
      <p style="font-size:10px;color:#666;margin:8px 0">
        ${L("Oświadczam, że dane są zgodne z prawdą, a w razie czego to wina księgowej.", "I declare that the data is true, and if not, it's the accountant's fault.")}
      </p>
      <button class="xp-button primary" id="fv-send">${L("Podpisz i wyślij", "Sign and send")}</button>
      <button class="xp-button" id="fv-draft">${L("Zapisz szkic (nie działa)", "Save draft (broken)")}</button>
    </div>
  `;
  $("#fv-send").addEventListener("click", submitInvoice);
  $("#fv-draft").addEventListener("click", () => {
    adjust("patience", -2);
    showKsefError(L("Funkcja zapisu szkicu jest w fazie testów od 2019 roku. Prosimy o cierpliwość.", "Draft save feature has been in beta since 2019. Please be patient."));
  });
}

function submitInvoice() {
  const buyer = $("#fv-buyer").value.trim();
  const nip = $("#fv-nip").value.trim();
  const net = parseFloat($("#fv-net").value);
  const gtu = $("#fv-gtu").value;

  // Collect ALL errors at once (jak w prawdziwym KSeF)
  const errs = [];
  if (!buyer) errs.push(L("Nazwa Nabywcy jest wymagana", "Buyer name is required"));
  else if (buyer.length < 5) errs.push(L("Nazwa Nabywcy za krótka (min. 5 znaków)", "Buyer name too short (min. 5 chars)"));
  if (!/^\d{10}$/.test(nip)) errs.push(L("NIP Nabywcy jest wymagany (sprawdź poczty lub Notatnik)", "Buyer Tax ID is required (check email or Notepad)"));
  if (!(net > 0)) errs.push(L("Kwota netto musi być dodatnia", "Net amount must be positive"));
  // Randomly insert fake errors for drama
  const phantomErrs = getCurrentLang() === "en" ? [
    "Issue date is required",
    "Invoice number is required",
    "Item/service description is required",
    "Missing GTU code (mandatory for counterparties from Radom)",
    "Element <Counterparty> expected attribute 'grandmotherBirthDate' (ERR_XSD_8841)",
    "Field 'Number of employed accountants' must be >= 1",
    "Missing criminal record statement",
  ] : [
    "Data wystawienia jest wymagana",
    "Numer faktury jest wymagany",
    "Opis towaru/usługi jest wymagany",
    "Brak kodu GTU (pole wymagane w przypadku kontrahenta z Radomia)",
    "Element <Kontrahent> oczekiwał atrybutu 'dataUrodzeniaBabci' (ERR_XSD_8841)",
    "Pole 'Liczba zatrudnionych księgowych' musi być >= 1",
    "Brak oświadczenia o niekaralności",
  ];
  state.ksef.invoiceAttempts++;
  // Phantom errors only on first 2 attempts (decreasing)
  const phantomCount = Math.max(0, 4 - state.ksef.invoiceAttempts * 2);
  if (phantomCount > 0) {
    const extras = phantomErrs.slice(0, phantomCount);
    errs.push(...extras);
  }
  if (errs.length === 0) questDone("fillinvoice");

  if (errs.length > 0) {
    adjust("stress", +10); adjust("patience", -8);
    unlock("first_blood");
    const err = $("#ksef-err");
    err.innerHTML = `<div class="ksef-errors"><h4>${L("BŁĘDY WALIDACJI", "VALIDATION ERRORS")} (${errs.length}):</h4>
      <ol>${errs.map(e => `<li>${e}</li>`).join("")}</ol></div>`;
    clippySay(pick(getCurrentLang() === "en" ? [
      `${errs.length} errors? That's not many for KSeF.`,
      "'grandmotherBirthDate' attribute? First I've heard of it, but I'm not gonna argue.",
      "Try again. Each time there are fewer errors. On average."
    ] : [
      `${errs.length} błędów? To mało jak na KSeF.`,
      "Atrybut 'dataUrodzeniaBabci'? Pierwszy raz o nim słyszę, ale nie będę z nim dyskutować.",
      "Spróbuj jeszcze raz. Każdy raz jest mniej błędów. Średnio."
    ]));
    return;
  }

  advanceTime(4);
  state.ksef.sendAttempts++;
  const att = state.ksef.sendAttempts;

  // First attempts: KSeF się wypierdala (crash kaskada)
  if (att === 1) {
    simulateLoading("ksef-err", L("Podpisywanie i wysyłka faktury", "Signing and sending invoice"), () => {
      adjust("stress", +20); adjust("patience", -10);
      showKsefError(L("Błąd walidacji XML: element &lt;Kontrahent&gt; oczekiwał atrybutu 'dataUrodzeniaBabci'. (ERR_XSD_8841)", "XML validation error: element &lt;Counterparty&gt; expected attribute 'grandmotherBirthDate'. (ERR_XSD_8841)"));
      showWindowsError();
      clippySay(L("Atrybut 'dataUrodzeniaBabci'? Pierwszy raz o nim słyszę, ale nie będę z nim dyskutować.", "'grandmotherBirthDate' attribute? First I've heard, but I won't argue."));
    }, 2500);
    return;
  }
  if (att === 2) {
    simulateLoading("ksef-err", L("Wysyłka faktury (próba 2)", "Sending invoice (attempt 2)"), () => {
      adjust("stress", +25); adjust("patience", -12);
      showKsefError(L("Sesja wygasła w trakcie wysyłki!<br>Faktura nie została zapisana. Zaloguj się ponownie.<br>(ERR_SESSION_EXPIRED_DURING_SEND)", "Session expired during sending!<br>Invoice not saved. Log in again.<br>(ERR_SESSION_EXPIRED_DURING_SEND)"));
      // Cascade of disasters
      setTimeout(() => showJavaUpdate(), 600);
      setTimeout(() => showWindowsError(), 1300);
      clippySay(L("Sesja wygasła W TRAKCIE wysyłki?! To nie błąd, to art performance.", "Session expired DURING sending?! That's not a bug, that's performance art."));
      // Re-login required
      state.ksef.loggedIn = false;
      state.ksef.pzAttempts = 2; // shortcut, jedna próba PZ wystarczy
      setTimeout(renderKsefScreen, 2500);
    }, 3000);
    return;
  }
  if (att === 3) {
    // Najgorszy crash — popup KSeF.exe + BSOD warning
    simulateLoading("ksef-err", L("Wysyłka faktury (próba 3) — to musi się udać", "Sending invoice (attempt 3) — this MUST work"), () => {
      adjust("stress", +35); adjust("patience", -15);
      showWindowsError();
      setTimeout(() => showWindowsError(), 800);
      setTimeout(() => {
        showPopup({
          title: L("Microsoft Windows — Krytyczny błąd", "Microsoft Windows — Critical Error"),
          iconEmoji: "💀",
          cls: "error",
          body: L(
            `<b>System KSeF zgłosił poważny błąd i może spowodować restart komputera.</b><br><br>Niezapisane dane mogą zostać utracone.<br>Faktura nie została wysłana.<br><br><span style="font-family:monospace;font-size:11px">Stack trace:<br>at faktura.dll!sendInvoice+0x47<br>at ksef.exe!main+0xDEAD<br>at WindowsLife.kernel!hope+0x0</span>`,
            `<b>KSeF system reported a critical error and may cause computer restart.</b><br><br>Unsaved data may be lost.<br>Invoice not sent.<br><br><span style="font-family:monospace;font-size:11px">Stack trace:<br>at invoice.dll!sendInvoice+0x47<br>at ksef.exe!main+0xDEAD<br>at WindowsLife.kernel!hope+0x0</span>`
          ),
          buttons: [
            { label: L("Wyślij raport", "Send report"), primary: true, onClick: () => { adjust("stress", +5); toast(L("Raport wysłany. Nikt go nigdy nie przeczyta.", "Report sent. Nobody will ever read it."), "bad"); }},
            { label: L("Nie wysyłaj", "Don't send"), onClick: () => adjust("patience", +1) },
          ]
        });
      }, 1500);
      showKsefError(L("KRYTYCZNY BŁĄD: KSeF.exe wykonał niedozwoloną operację.<br>Faktura odrzucona. Spróbuj ponownie (system się stabilizuje).", "CRITICAL ERROR: KSeF.exe performed an illegal operation.<br>Invoice rejected. Try again (system is stabilizing)."));
      clippySay(L("Janusz... wytrzymaj. Jeszcze raz. Czuję, że tym razem się uda. Może.", "Janusz... hang in there. One more time. I feel it'll work this time. Maybe."));
    }, 3500);
    return;
  }

  // 4. próba (i kolejne) — sukces
  simulateLoading("ksef-err", L("Podpisywanie i wysyłka faktury", "Signing and sending invoice"), () => {
    state.ksef.invoiceSent = true;
    adjust("stress", -30); adjust("patience", +15);
    clippySay(L("UDAŁO CI SIĘ! Naprawdę?! Gratulacje, jesteś w 3% podatników w Polsce. 🎉", "YOU DID IT! Really?! Congrats, you're in the top 3% of Polish taxpayers. 🎉"));
    questDone("sendinvoice");
    questDone("calmdown");
    if (state.gameMinutes < 6 * 60) unlock("ksef_god");
    advanceTime(5);
    renderKsefScreen();
    setTimeout(() => ending("success", L(
      `Po ${att} próbach faktura wysłana o ${fmtTime(state.gameMinutes)}. Stres: ${Math.round(state.stress)}%. Janusz odetchnął. Żona dalej wkurzona, ale to inna historia.`,
      `After ${att} attempts, invoice sent at ${fmtTime(state.gameMinutes)}. Stress: ${Math.round(state.stress)}%. Janusz exhaled. Wife still angry, but that's another story.`
    )), 2000);
  }, 4000);
}

function renderKsefSuccess() {
  const root = $("#ksef-root");
  root.innerHTML = `
    <div class="ksef-header">🏛️ ${L("KSeF — Potwierdzenie wysyłki", "KSeF — Send confirmation")}</div>
    <div class="ksef-content">
      <div class="ksef-ok">
        ✓ ${L("Faktura została przyjęta przez system.", "Invoice has been accepted by the system.")}<br>
        ${L("Numer KSeF", "KSeF Number")}: <b>7771234567/12/2025/${rand(100000,999999)}</b><br>
        Status: <b>${L("PRZYJĘTA", "ACCEPTED")}</b>
      </div>
      <p style="margin-top:12px">${L("Dziękujemy za skorzystanie z Krajowego Systemu e-Faktur.", "Thank you for using the National e-Invoice System.")}</p>
      <p style="color:#666;font-size:10px;margin-top:20px">
        ${L("P.S. Za 3 miesiące przyślemy ci pismo o korektę. Nie martw się — to normalne.", "P.S. In 3 months we'll send you a correction notice. Don't worry — it's normal.")}
      </p>
    </div>
  `;
}
