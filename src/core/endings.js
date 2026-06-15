import { getCurrentLang, L } from "../i18n/index.js";
import { DEADLINE_MIN, state } from "../state/gameState.js";
import { unlock } from "./achievements.js";
import { $, fmtTime } from "./utils.js";

let stopAllAudioHandler = () => {};

export function setStopAllAudioHandler(fn) {
  stopAllAudioHandler = fn;
}

export function checkEndConditions() {
  if (state.gameOver) return;
  if (state.stress >= 100)
    return ending("rage", L("Stres osiągnął 100%. Janusz wyciągnął komputer z okna. Koniec.", "Stress hit 100%. Janusz threw the computer out the window. The end."));
  if (state.patience <= 0)
    return ending("rage", L("Cierpliwość zeszła do 0%. Janusz pojechał do Niemiec. Trwale.", "Patience dropped to 0%. Janusz left for Germany. Permanently."));
  if (state.money < 0) return ending("broke", L("Skończyła się kasa. Komornik puka do drzwi.", "Out of cash. The bailiff is knocking."));
  if (state.gameMinutes >= DEADLINE_MIN && !state.ksef.invoiceSent)
    return ending("late", L("Godzina 17:00. KSeF zamknięty. Faktury nie wysłałeś. Urząd Skarbowy już się cieszy.", "5:00 PM. KSeF closed. You didn't send the invoice. The Tax Office is rejoicing."));
}

export function ending(type, reason) {
  state.gameOver = true;
  state.running = false;
  stopAllAudioHandler();
  if (type === "bsod") {
    unlock("lol");
    const reasonEl = $("#bsod-reason");
    if (reasonEl) reasonEl.textContent = "*** " + reason;
    $("#bsod")?.classList.remove("hidden");
    return;
  }
  if (type === "rage") unlock("rage_quit");
  const overlay = document.createElement("div");
  overlay.className = "win-overlay";
  const titles =
    getCurrentLang() === "en"
      ? { rage: "😡 Rage Quit", late: "⏰ Too Late", broke: "💸 Bankrupt", success: "🎉 Success!", zen: "🧘 Zen" }
      : { rage: "😡 Rage Quit", late: "⏰ Za późno", broke: "💸 Bankructwo", success: "🎉 Sukces!", zen: "🧘 Zen" };
  overlay.innerHTML = `
    <div class="win-box">
      <h1>${titles[type] || L("Koniec gry", "Game Over")}</h1>
      <p>${reason}</p>
      <p style="color:#666;font-size:11px">${L("Czas gry", "Play time")}: ${fmtTime(state.gameMinutes)} &middot;
      ${L("Stres", "Stress")}: ${Math.round(state.stress)}% &middot; ${L("Cierpliwość", "Patience")}: ${Math.round(state.patience)}%</p>
      <button class="xp-button primary" onclick="location.reload()">${L("Zagraj jeszcze raz", "Play again")}</button>
    </div>`;
  document.body.appendChild(overlay);
}
