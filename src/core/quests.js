import { getCurrentLang, L } from "../i18n/index.js";
import { state } from "../state/gameState.js";
import { toast } from "./utils.js";

export const QUESTS = [
  { id: "login", textPl: "Zaloguj się do KSeF", textEn: "Log in to KSeF" },
  { id: "readmail", textPl: "Sprawdź pocztę", textEn: "Check your email" },
  { id: "findnip", textPl: "Znajdź NIP nabywcy", textEn: "Find the buyer's Tax ID" },
  { id: "fillinvoice", textPl: "Wypełnij dane faktury", textEn: "Fill in invoice data" },
  { id: "sendinvoice", textPl: "Wyślij fakturę do KSeF", textEn: "Send invoice to KSeF" },
  { id: "calmdown", textPl: "Nie zwariuj do 17:00", textEn: "Don't go insane by 5 PM" },
];

export function questText(q) {
  return getCurrentLang() === "en" ? q.textEn : q.textPl;
}

export function initQuests() {
  state.quests = QUESTS.map((q) => ({ ...q, done: false }));
  renderQuests();
}

export function questDone(id) {
  const q = state.quests.find((x) => x.id === id);
  if (q && !q.done) {
    q.done = true;
    renderQuests();
    toast(`✓ <b>${L("Zadanie wykonane", "Quest complete")}:</b> ${questText(q)}`, "good");
  }
}

export function renderQuests() {
  const root = document.getElementById("quest-list");
  if (!root) return;
  root.innerHTML = state.quests
    .map((q) => `<div class="quest-item ${q.done ? "done" : ""}">${questText(q)}</div>`)
    .join("");
}
