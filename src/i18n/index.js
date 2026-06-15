import { APP_CONFIG } from "../config.js";
import { LANG } from "./translations.js";

let currentLang = localStorage.getItem(APP_CONFIG.langStorageKey) || APP_CONFIG.defaultLang;

/** Callbacki odświeżania UI po zmianie języka — rejestrowane z main.js / React root. */
const refreshHandlers = {
  desktop: null,
  startMenu: null,
  quests: null,
  hud: null,
  windows: null,
  toast: null,
};

export function getCurrentLang() {
  return currentLang;
}

export function registerI18nHandlers(handlers) {
  Object.assign(refreshHandlers, handlers);
}

export function t(key) {
  const dict = LANG[currentLang] || LANG.pl;
  return dict[key] !== undefined ? dict[key] : (LANG.pl[key] !== undefined ? LANG.pl[key] : key);
}

export function L(pl, en) {
  return currentLang === "en" ? en : pl;
}

export function setLanguage(lang) {
  if (!LANG[lang]) {
    console.warn("[i18n] unknown lang:", lang);
    return;
  }
  currentLang = lang;
  localStorage.setItem(APP_CONFIG.langStorageKey, lang);
  applyStaticTranslations();
  const desk = document.getElementById("desktop");
  if (desk && !desk.classList.contains("hidden")) {
    refreshHandlers.desktop?.();
    refreshHandlers.startMenu?.();
    refreshHandlers.quests?.();
    refreshHandlers.hud?.();
    try {
      refreshHandlers.windows?.();
    } catch (e) {
      console.error("[i18n] window refresh failed:", e);
    }
    refreshHandlers.toast?.(L("🌐 Język: Polski", "🌐 Language: English"), "good");
  }
}

export function applyStaticTranslations() {
  const map = {
    "intro-title": "intro_title",
    "intro-subtitle": "intro_subtitle",
    "intro-p1": "intro_p1",
    "intro-mission": "intro_mission",
    "intro-p2": "intro_p2",
    "intro-warning": "intro_warning",
    "start-game-btn": "intro_start_btn",
    "intro-lang-label": "intro_lang_label",
    "hud-title": "hud_title",
    "hud-stress-lbl": "hud_stress",
    "hud-patience-lbl": "hud_patience",
    "hud-money-lbl": "hud_money",
    "hud-time-lbl": "hud_time",
    "hud-deadline-lbl": "hud_deadline",
    "quest-title": "quest_title",
    "bsod-p1": "bsod_p1",
    "bsod-code": "bsod_code",
    "bsod-p2": "bsod_p2",
    "bsod-tech": "bsod_tech",
    "bsod-dump": "bsod_dump",
    "bsod-restart": "btn_restart",
    "start-username": "start_user",
    "sm-mojedokumenty": "start_mojedokumenty",
    "sm-mojkomputer": "start_mojkomputer",
    "sm-drukarki": "start_drukarki",
    "sm-pomoc": "start_pomoc",
    "sm-szukaj": "start_szukaj",
    "sm-uruchom": "start_uruchom",
    "logoff-btn": "start_logoff",
    "shutdown-btn": "start_shutdown",
    "sm-lang": "start_lang",
  };
  for (const id in map) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = t(map[id]);
  }
  document.documentElement.lang = currentLang;
  document.querySelectorAll("[data-lang-btn]").forEach((b) => {
    b.classList.toggle("active", b.dataset.langBtn === currentLang);
  });
}
