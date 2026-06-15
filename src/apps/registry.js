import { DESKTOP_ICONS } from "../data/desktopIcons.js";
import { L, t } from "../i18n/index.js";
import { $, $$, toast } from "../core/utils.js";
import { closeWindow } from "../window/manager.js";

const appHandlers = new Map();

/** Rejestr aplikacji — w React zamienisz na mapę komponentów <App id="ksef" />. */
export function registerApp(id, opener) {
  appHandlers.set(id, opener);
}

export function openApp(name) {
  const handler = appHandlers.get(name);
  if (handler) return handler();
  toast(L("Aplikacja niedostępna.", "Application unavailable."));
}

export function renderDesktopIcons() {
  const root = $("#desktop-icons");
  if (!root) return;
  root.innerHTML = "";
  DESKTOP_ICONS.forEach((ic) => {
    const el = document.createElement("div");
    el.className = "desktop-icon";
    el.innerHTML = `<span class="icon-img">${ic.icon}</span><span class="icon-label">${t(ic.labelKey)}</span>`;
    el.addEventListener("dblclick", () => openApp(ic.app));
    el.addEventListener("click", (e) => {
      $$(".desktop-icon").forEach((x) => x.classList.remove("selected"));
      el.classList.add("selected");
      e.stopPropagation();
    });
    root.appendChild(el);
  });
}

export function renderStartMenu() {
  const root = $("#start-programs");
  if (!root) return;
  root.innerHTML = "";
  DESKTOP_ICONS.forEach((ic) => {
    const el = document.createElement("div");
    el.className = "start-item";
    el.innerHTML = `<span style="font-size:18px">${ic.icon}</span> ${t(ic.labelKey)}`;
    el.addEventListener("click", () => {
      closeStartMenu();
      openApp(ic.app);
    });
    root.appendChild(el);
  });
}

export function openStartMenu() {
  $("#start-menu")?.classList.remove("hidden");
  $("#start-btn")?.classList.add("active");
}

export function closeStartMenu() {
  $("#start-menu")?.classList.add("hidden");
  $("#start-btn")?.classList.remove("active");
}

/** Odśwież otwarte okna po zmianie języka. */
export function refreshOpenWindows() {
  const refreshMap = [
    ["ksef", "ksef"],
    ["winamp", "winamp"],
    ["kawa", "kawa"],
    ["gg", "gg"],
    ["poczta", "poczta"],
    ["kosz", "kosz"],
    ["ie", "ie"],
    ["telefon", "telefon"],
    ["saper", "saper"],
    ["kalkulator", "kalkulator"],
    ["notatnik", "notatnik"],
  ];
  for (const [winId, appId] of refreshMap) {
    if (document.querySelector(`.xp-window[data-id='${winId}']`)) {
      closeWindow(winId);
      openApp(appId);
    }
  }
  if (document.querySelector(".xp-window[data-id='eksplorator']")) {
    closeWindow("eksplorator");
    openApp("mojkomputer");
  }
}
