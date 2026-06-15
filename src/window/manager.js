import { state } from "../state/gameState.js";
import { $, $$, rand } from "../core/utils.js";

export const openWindows = new Map();

export function createWindow({ id, title, icon = "📄", width = 480, height = 360, body = "", bodyClass = "", onClose }) {
  if (openWindows.has(id)) {
    focusWindow(id);
    return openWindows.get(id).el;
  }

  const container = $("#windows-container");
  const win = document.createElement("div");
  win.className = "xp-window";
  win.dataset.id = id;
  win.style.width = width + "px";
  win.style.height = height + "px";
  win.style.left = 60 + rand(0, 80) + "px";
  win.style.top = 40 + rand(0, 60) + "px";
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

  const titleBar = $(".title-bar", win);
  let dragging = false;
  let offX = 0;
  let offY = 0;
  titleBar.addEventListener("mousedown", (e) => {
    if (e.target.closest(".tb-btn")) return;
    dragging = true;
    const rect = win.getBoundingClientRect();
    offX = e.clientX - rect.left;
    offY = e.clientY - rect.top;
    focusWindow(id);
    e.preventDefault();
  });
  document.addEventListener("mousemove", (e) => {
    if (!dragging) return;
    win.style.left = Math.max(0, e.clientX - offX) + "px";
    win.style.top = Math.max(0, Math.min(window.innerHeight - 60, e.clientY - offY)) + "px";
  });
  document.addEventListener("mouseup", () => {
    dragging = false;
  });

  $$(".tb-btn", win).forEach((btn) => {
    btn.addEventListener("click", () => {
      const act = btn.dataset.act;
      if (act === "close") closeWindow(id, onClose);
      else if (act === "min") {
        win.style.display = "none";
        updateTaskbarItem(id, false);
      } else if (act === "max") toggleMax(win);
    });
  });

  win.addEventListener("mousedown", () => focusWindow(id));

  const tb = document.createElement("div");
  tb.className = "taskbar-item active";
  tb.dataset.id = id;
  tb.innerHTML = `<span>${icon}</span><span>${title}</span>`;
  tb.addEventListener("click", () => {
    if (win.style.display === "none") {
      win.style.display = "flex";
      focusWindow(id);
    } else if (win.style.zIndex == state.zTop) {
      win.style.display = "none";
      updateTaskbarItem(id, false);
    } else focusWindow(id);
  });
  $("#taskbar-items").appendChild(tb);

  openWindows.set(id, { el: win, taskbarEl: tb, title });
  focusWindow(id);
  return win;
}

export function toggleMax(win) {
  if (win.dataset.maxed === "1") {
    win.style.left = win.dataset.px;
    win.style.top = win.dataset.py;
    win.style.width = win.dataset.pw;
    win.style.height = win.dataset.ph;
    win.dataset.maxed = "0";
  } else {
    win.dataset.px = win.style.left;
    win.dataset.py = win.style.top;
    win.dataset.pw = win.style.width;
    win.dataset.ph = win.style.height;
    win.style.left = "0";
    win.style.top = "0";
    win.style.width = "100%";
    win.style.height = "calc(100% - 30px)";
    win.dataset.maxed = "1";
  }
}

export function focusWindow(id) {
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

export function closeWindow(id, onClose) {
  const w = openWindows.get(id);
  if (!w) return;
  w.el.remove();
  w.taskbarEl.remove();
  openWindows.delete(id);
  onClose?.();
}
