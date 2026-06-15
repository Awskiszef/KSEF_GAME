// ============ MICROPHONE (optional detection) ============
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
      const avg = data.reduce((a,b)=>a+b,0)/data.length;
      if (avg > 60) {
        adjust("stress", +2);
        if (Math.random() < 0.3) clippySay(L("Krzyczysz na komputer? Nie pomoże. Ale rozumiem.","Yelling at the computer? Won't help. But I understand."));
      }
    }, 2000);
  } catch (e) {
    // silently ignore
  }
}

// ============ GAME LOOP ============
let zenTicks = 0;
function gameTick() {
  if (!state.running || state.gameOver) return;
  advanceTime(1);
  // natural drift
  if (Math.random() < 0.3) adjust("patience", -1);
  if (Math.random() < 0.2) adjust("stress", +1);
  if (state.stress < 10) { zenTicks++; if (zenTicks >= 10) unlock("zen"); }
  else zenTicks = 0;
  processEvents();
}

// ============ START SEQUENCE ============
function startGame() {
  $("#intro-screen").classList.add("hidden");
  $("#desktop").classList.remove("hidden");
  renderDesktopIcons();
  renderStartMenu();
  initQuests();
  refreshHUD();
  state.running = true;
  state.startedAt = Date.now();
  setInterval(gameTick, state.tickRate);
  setTimeout(() => {
    $("#clippy").classList.remove("hidden");
    clippySay(L("Witaj w Windows XP! Wygląda na to, że próbujesz ogarnąć KSeF. Powodzenia — będzie ci potrzebne.","Welcome to Windows XP! Looks like you're trying to deal with KSeF. Good luck — you'll need it."));
  }, 1500);
  setTimeout(() => toast(L("💬 <b>Żona:</b> 'Pamiętaj o fakturze. I o mleku.'","💬 <b>Wife:</b> 'Remember the invoice. And the milk.'")), 8000);
}

// ============ BOOT FLOW ============
window.addEventListener("DOMContentLoaded", () => {
  // Apply saved language to static elements
  applyStaticTranslations();

  // Language switcher (intro + start menu)
  $$("[data-lang-btn]").forEach(b => {
    b.addEventListener("click", () => setLanguage(b.dataset.langBtn));
  });
  const langItem = document.getElementById("sm-lang");
  if (langItem) langItem.addEventListener("click", () => {
    setLanguage(currentLang === "pl" ? "en" : "pl");
    closeStartMenu();
  });

  // Boot sequence
  setTimeout(() => {
    $("#boot-screen").classList.add("hidden");
    $("#intro-screen").classList.remove("hidden");
  }, 2200);

  $("#start-game-btn").addEventListener("click", () => {
    startGame();
    setupMic();
  });

  // Start menu
  $("#start-btn").addEventListener("click", e => {
    e.stopPropagation();
    $("#start-menu").classList.contains("hidden") ? openStartMenu() : closeStartMenu();
  });
  document.addEventListener("click", e => {
    if (!e.target.closest("#start-menu") && !e.target.closest("#start-btn")) closeStartMenu();
  });

  // Start menu right column actions
  $$(".start-column.right .start-item").forEach(it => {
    it.addEventListener("click", () => {
      if (it.dataset.app) { closeStartMenu(); openApp(it.dataset.app); }
    });
  });
  $("#shutdown-btn").addEventListener("click", () => ending("bsod", L("PLANOWANE_ZAMKNIECIE_SYSTEMU_PRZEZ_UZYTKOWNIKA","PLANNED_USER_INITIATED_SHUTDOWN")));
  $("#logoff-btn").addEventListener("click", () => { closeStartMenu(); toast(L("System: Nie ma takiej opcji. Musisz skończyć fakturę.","System: Not an option. You have to finish the invoice."), "bad"); });

  $("#bsod-restart").addEventListener("click", () => location.reload());

  // Desktop click clears selection
  $("#desktop").addEventListener("click", e => {
    if (e.target.id === "desktop" || e.target.classList.contains("desktop-icons")) {
      $$(".desktop-icon").forEach(x => x.classList.remove("selected"));
    }
  });
});