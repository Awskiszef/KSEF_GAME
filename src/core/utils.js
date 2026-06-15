import { DEADLINE_MIN, state } from "../state/gameState.js";

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export function fmtTime(min) {
  const h = 8 + Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function fmtMoney(v) {
  return `${v.toLocaleString("pl-PL")} zł`;
}

let onStateChange = () => {};

export function setStateChangeHandler(fn) {
  onStateChange = fn;
}

export function adjust(key, delta) {
  state[key] = Math.max(0, Math.min(100, state[key] + delta));
  onStateChange();
}

export function spend(v) {
  state.money -= v;
  onStateChange();
}

export function advanceTime(min) {
  state.gameMinutes += min;
  onStateChange();
}

export function toast(msg, cls = "") {
  const el = document.createElement("div");
  el.className = `toast ${cls}`;
  el.innerHTML = msg;
  $("#toasts")?.appendChild(el);
  setTimeout(() => el.remove(), 5000);
}

export function refreshHUD() {
  const time = fmtTime(state.gameMinutes);
  const hudTime = $("#hud-time");
  const clock = $("#clock");
  if (hudTime) hudTime.textContent = time;
  if (clock) clock.textContent = time;
  const stressBar = $("#hud-stress");
  const patienceBar = $("#hud-patience");
  const moneyEl = $("#hud-money");
  if (stressBar) stressBar.style.width = state.stress + "%";
  if (patienceBar) patienceBar.style.width = state.patience + "%";
  if (moneyEl) moneyEl.textContent = fmtMoney(state.money);
  const rem = Math.max(0, DEADLINE_MIN - state.gameMinutes);
  const dl = $("#hud-deadline");
  if (dl) dl.textContent = `${Math.floor(rem / 60)}h ${String(rem % 60).padStart(2, "0")}min`;
}
