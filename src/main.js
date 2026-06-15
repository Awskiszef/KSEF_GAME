import "../styles.css";

import { unlock } from "./core/achievements.js";
import { checkEndConditions, ending, setStopAllAudioHandler } from "./core/endings.js";
import { initQuests, renderQuests } from "./core/quests.js";
import { refreshHUD, setStateChangeHandler, toast, $, $$, adjust, advanceTime } from "./core/utils.js";
import { applyStaticTranslations, registerI18nHandlers, setLanguage, L } from "./i18n/index.js";
import { APP_CONFIG } from "./config.js";
import { state } from "./state/gameState.js";

import { openKsef } from "./apps/ksef.js";
import { openNotatnik, openKalkulator, openIE } from "./apps/mini.js";
import { openPoczta, openGG } from "./apps/pocztaGg.js";
import { openWinamp, stopAllAudio, reopenWinampWindow, updateWinampDisplay } from "./apps/winamp.js";
import { openSaper, openTelefon, openKawa, openKosz, openEksplorator } from "./apps/rest.js";
import {
  registerApp,
  renderDesktopIcons,
  renderStartMenu,
  refreshOpenWindows,
  openStartMenu,
  closeStartMenu,
  openApp,
} from "./apps/registry.js";

import { spotifyBoot, setSpotifyWinampHandlers } from "./spotify/index.js";
import { clippySay, initClippy, processEvents } from "./events/index.js";

setStateChangeHandler(() => {
  refreshHUD();
  checkEndConditions();
});

setStopAllAudioHandler(stopAllAudio);

setSpotifyWinampHandlers({
  refreshWindow: reopenWinampWindow,
  updateDisplay: updateWinampDisplay,
});

registerApp("ksef", openKsef);
registerApp("notatnik", openNotatnik);
registerApp("kalkulator", openKalkulator);
registerApp("ie", openIE);
registerApp("poczta", openPoczta);
registerApp("gg", openGG);
registerApp("winamp", openWinamp);
registerApp("saper", openSaper);
registerApp("telefon", openTelefon);
registerApp("kawa", openKawa);
registerApp("kosz", openKosz);
registerApp("mojkomputer", () => openEksplorator("mojkomputer"));
registerApp("mojedokumenty", () => openEksplorator("mojedokumenty"));

registerI18nHandlers({
  desktop: renderDesktopIcons,
  startMenu: renderStartMenu,
  quests: renderQuests,
  hud: refreshHUD,
  windows: refreshOpenWindows,
  toast,
});

async function setupMic() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const ctx = new AudioContext();
    const src = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    src.connect(analyser);
    const data = new Uint8Array(analyser.frequencyBinCount);
    setInterval(() => {
      analyser.getByteFrequencyData(data);
      const avg = data.reduce((a, b) => a + b, 0) / data.length;
      if (avg > 60) {
        adjust("stress", +2);
        if (Math.random() < 0.3)
          clippySay(L("Krzyczysz na komputer? Nie pomoże. Ale rozumiem.", "Yelling at the computer? Won't help. But I understand."));
      }
    }, 2000);
  } catch (e) {}
}

let zenTicks = 0;

function gameTick() {
  if (!state.running || state.gameOver) return;
  advanceTime(1);
  if (Math.random() < 0.3) adjust("patience", -1);
  if (Math.random() < 0.2) adjust("stress", +1);
  if (state.stress < 10) {
    zenTicks++;
    if (zenTicks >= 10) unlock("zen");
  } else zenTicks = 0;
  processEvents();
}

function startGame() {
  $("#intro-screen")?.classList.add("hidden");
  $("#desktop")?.classList.remove("hidden");
  renderDesktopIcons();
  renderStartMenu();
  initQuests();
  refreshHUD();
  state.running = true;
  state.startedAt = Date.now();
  setInterval(gameTick, state.tickRate);
  setTimeout(() => {
    $("#clippy")?.classList.remove("hidden");
    clippySay(L("Witaj w Windows XP! Wygląda na to, że próbujesz ogarnąć KSeF. Powodzenia — będzie ci potrzebne.", "Welcome to Windows XP! Looks like you're trying to deal with KSeF. Good luck — you'll need it."));
  }, 1500);
}

window.addEventListener("DOMContentLoaded", () => {
  applyStaticTranslations();
  initClippy();
  spotifyBoot();

  $$("[data-lang-btn]").forEach((b) => {
    b.addEventListener("click", () => setLanguage(b.dataset.langBtn));
  });

  document.getElementById("sm-lang")?.addEventListener("click", () => {
    setLanguage(localStorage.getItem(APP_CONFIG.langStorageKey) === "en" ? "pl" : "en");
    closeStartMenu();
  });

  setTimeout(() => {
    $("#boot-screen")?.classList.add("hidden");
    $("#intro-screen")?.classList.remove("hidden");
  }, 2200);

  $("#start-game-btn")?.addEventListener("click", () => {
    startGame();
    setupMic();
  });

  $("#start-btn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    $("#start-menu")?.classList.contains("hidden") ? openStartMenu() : closeStartMenu();
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest("#start-menu") && !e.target.closest("#start-btn")) closeStartMenu();
  });

  $$(".start-column.right .start-item").forEach((it) => {
    it.addEventListener("click", () => {
      if (it.dataset.app) {
        closeStartMenu();
        openApp(it.dataset.app);
      }
    });
  });

  $("#shutdown-btn")?.addEventListener("click", () =>
    ending("bsod", L("PLANOWANE_ZAMKNIECIE_SYSTEMU_PRZEZ_UZYTKOWNIKA", "PLANNED_USER_INITIATED_SHUTDOWN"))
  );
  $("#logoff-btn")?.addEventListener("click", () => {
    closeStartMenu();
    toast(L("System: Nie ma takiej opcji. Musisz skończyć fakturę.", "System: Not an option. You have to finish the invoice."), "bad");
  });
  $("#bsod-restart")?.addEventListener("click", () => location.reload());

  $("#desktop")?.addEventListener("click", (e) => {
    if (e.target.id === "desktop" || e.target.classList.contains("desktop-icons")) {
      $$(".desktop-icon").forEach((x) => x.classList.remove("selected"));
    }
  });
});
