// ============ WINDOW SYSTEM ============
const openWindows = new Map(); // id -> {el, taskbarEl, title}

function createWindow({ id, title, icon = "📄", width = 480, height = 360, body = "", bodyClass = "", onClose }) {
  if (openWindows.has(id)) { focusWindow(id); return openWindows.get(id).el; }

  const container = $("#windows-container");
  const win = document.createElement("div");
  win.className = "xp-window";
  win.dataset.id = id;
  win.style.width = width + "px";
  win.style.height = height + "px";
  win.style.left = (60 + rand(0, 80)) + "px";
  win.style.top  = (40 + rand(0, 60)) + "px";
  win.style.zIndex = ++state.zTop;

  win.innerHTML = `
    <div class="title-bar">
      <span class="title-bar-icon">${icon}</span>
      <span class="title-bar-text">${title}</span>
      <div class="title-bar-controls">
        <button class="tb-btn" data-act="min">_</button>
        <button class="tb-btn" data-act="max">□</button>
        <button class="tb-btn close" data-act="close">✕</button>
      </div>
    </div>
    <div class="window-body ${bodyClass}">${body}</div>
  `;
  container.appendChild(win);

  // Drag
  const titleBar = $(".title-bar", win);
  let dragging = false, offX = 0, offY = 0;
  titleBar.addEventListener("mousedown", e => {
    if (e.target.closest(".tb-btn")) return;
    dragging = true;
    const rect = win.getBoundingClientRect();
    offX = e.clientX - rect.left;
    offY = e.clientY - rect.top;
    focusWindow(id);
    e.preventDefault();
  });
  document.addEventListener("mousemove", e => {
    if (!dragging) return;
    win.style.left = Math.max(0, e.clientX - offX) + "px";
    win.style.top  = Math.max(0, Math.min(window.innerHeight - 60, e.clientY - offY)) + "px";
  });
  document.addEventListener("mouseup", () => dragging = false);

  // Buttons
  $$(".tb-btn", win).forEach(btn => {
    btn.addEventListener("click", () => {
      const act = btn.dataset.act;
      if (act === "close") closeWindow(id, onClose);
      else if (act === "min") { win.style.display = "none"; updateTaskbarItem(id, false); }
      else if (act === "max") toggleMax(win);
    });
  });

  win.addEventListener("mousedown", () => focusWindow(id));

  // Taskbar
  const tb = document.createElement("div");
  tb.className = "taskbar-item active";
  tb.dataset.id = id;
  tb.innerHTML = `<span>${icon}</span><span>${title}</span>`;
  tb.addEventListener("click", () => {
    if (win.style.display === "none") { win.style.display = "flex"; focusWindow(id); }
    else if (win.style.zIndex == state.zTop) { win.style.display = "none"; updateTaskbarItem(id, false); }
    else focusWindow(id);
  });
  $("#taskbar-items").appendChild(tb);

  openWindows.set(id, { el: win, taskbarEl: tb, title });
  focusWindow(id);
  return win;
}

function toggleMax(win) {
  if (win.dataset.maxed === "1") {
    win.style.left = win.dataset.px; win.style.top = win.dataset.py;
    win.style.width = win.dataset.pw; win.style.height = win.dataset.ph;
    win.dataset.maxed = "0";
  } else {
    win.dataset.px = win.style.left; win.dataset.py = win.style.top;
    win.dataset.pw = win.style.width; win.dataset.ph = win.style.height;
    win.style.left = "0"; win.style.top = "0";
    win.style.width = "100%"; win.style.height = "calc(100% - 30px)";
    win.dataset.maxed = "1";
  }
}

function focusWindow(id) {
  const w = openWindows.get(id);
  if (!w) return;
  w.el.style.display = "flex";
  w.el.style.zIndex = ++state.zTop;
  openWindows.forEach((ww, i) => {
    ww.el.classList.toggle("inactive", i !== id);
    ww.taskbarEl.classList.toggle("active", i === id);
  });
}

function updateTaskbarItem(id, active) {
  const w = openWindows.get(id);
  if (w) w.taskbarEl.classList.toggle("active", active);
}

function closeWindow(id, onClose) {
  const w = openWindows.get(id);
  if (!w) return;
  w.el.remove();
  w.taskbarEl.remove();
  openWindows.delete(id);
  if (onClose) onClose();
}

// ============ DESKTOP ICONS ============
const DESKTOP_ICONS = [
  { id: "ksef",       labelKey: "ic_ksef",          icon: "🏛️",  app: "ksef" },
  { id: "mojkomputer",labelKey: "ic_mojkomputer",   icon: "💻",  app: "mojkomputer" },
  { id: "mojedokumenty", labelKey: "ic_mojedokumenty", icon: "📁",  app: "mojedokumenty" },
  { id: "poczta",     labelKey: "ic_poczta",        icon: "📧",  app: "poczta" },
  { id: "ie",         labelKey: "ic_ie",            icon: "🌐",  app: "ie" },
  { id: "gg",         labelKey: "ic_gg",            icon: "☀️",  app: "gg" },
  { id: "winamp",     labelKey: "ic_winamp",        icon: "🎵",  app: "winamp" },
  // --- kolumna 2 (od góry) ---
  { id: "kawa",       labelKey: "ic_kawa",          icon: "☕",  app: "kawa" },
  { id: "notatnik",   labelKey: "ic_notatnik",      icon: "📝",  app: "notatnik" },
  { id: "kalkulator", labelKey: "ic_kalkulator",    icon: "🧮",  app: "kalkulator" },
  { id: "saper",      labelKey: "ic_saper",         icon: "💣",  app: "saper" },
  { id: "telefon",    labelKey: "ic_telefon",       icon: "📞",  app: "telefon" },
  { id: "kosz",       labelKey: "ic_kosz",          icon: "🗑️",  app: "kosz" },
];

function renderDesktopIcons() {
  const root = $("#desktop-icons");
  root.innerHTML = "";
  DESKTOP_ICONS.forEach(ic => {
    const el = document.createElement("div");
    el.className = "desktop-icon";
    el.innerHTML = `<span class="icon-img">${ic.icon}</span><span class="icon-label">${t(ic.labelKey)}</span>`;
    el.addEventListener("dblclick", () => openApp(ic.app));
    el.addEventListener("click", e => {
      $$(".desktop-icon").forEach(x => x.classList.remove("selected"));
      el.classList.add("selected");
      e.stopPropagation();
    });
    root.appendChild(el);
  });
}

// ============ START MENU ============
function renderStartMenu() {
  const root = $("#start-programs");
  root.innerHTML = "";
  DESKTOP_ICONS.forEach(ic => {
    const el = document.createElement("div");
    el.className = "start-item";
    el.innerHTML = `<span style="font-size:18px">${ic.icon}</span> ${t(ic.labelKey)}`;
    el.addEventListener("click", () => { closeStartMenu(); openApp(ic.app); });
    root.appendChild(el);
  });
}
function openStartMenu() { $("#start-menu").classList.remove("hidden"); $("#start-btn").classList.add("active"); }
function closeStartMenu() { $("#start-menu").classList.add("hidden"); $("#start-btn").classList.remove("active"); }

// ============ APP DISPATCHER ============
function openApp(name) {
  switch (name) {
    case "ksef": return openKsef();
    case "notatnik": return openNotatnik();
    case "kalkulator": return openKalkulator();
    case "ie": return openIE();
    case "poczta": return openPoczta();
    case "gg": return openGG();
    case "winamp": return openWinamp();
    case "saper": return openSaper();
    case "telefon": return openTelefon();
    case "kawa": return openKawa();
    case "kosz": return openKosz();
    case "mojkomputer":
    case "mojedokumenty": return openEksplorator(name);
    default: toast(L("Aplikacja niedostępna.","Application unavailable."));
  }
}
