import { state } from "../state/gameState.js";
import { $, rand } from "./utils.js";

export function showPopup({ title, iconEmoji = "ℹ️", body, buttons, cls = "" }) {
  const pop = document.createElement("div");
  pop.className = `popup-dialog ${cls}`;
  pop.style.left = window.innerWidth / 2 - 200 + rand(-60, 60) + "px";
  pop.style.top = window.innerHeight / 2 - 100 + rand(-40, 40) + "px";
  pop.style.zIndex = ++state.zTop;
  pop.innerHTML = `
    <div class="title-bar">
      <span class="title-bar-text">${title}</span>
      <div class="title-bar-controls"><button class="tb-btn close">✕</button></div>
    </div>
    <div class="popup-content">
      <div class="popup-icon">${iconEmoji}</div>
      <div class="popup-text">${body}</div>
    </div>
    <div class="popup-buttons"></div>
  `;
  const btnRow = $(".popup-buttons", pop);
  (buttons || [{ label: "OK" }]).forEach((b) => {
    const btn = document.createElement("button");
    btn.className = "xp-button" + (b.primary ? " primary" : "");
    btn.textContent = b.label;
    btn.addEventListener("click", () => {
      pop.remove();
      b.onClick?.();
    });
    btnRow.appendChild(btn);
  });
  $(".tb-btn.close", pop)?.addEventListener("click", () => pop.remove());

  const tb = $(".title-bar", pop);
  let dragging = false;
  let offX = 0;
  let offY = 0;
  tb?.addEventListener("mousedown", (e) => {
    dragging = true;
    const r = pop.getBoundingClientRect();
    offX = e.clientX - r.left;
    offY = e.clientY - r.top;
    pop.style.zIndex = ++state.zTop;
  });
  document.addEventListener("mousemove", (e) => {
    if (!dragging) return;
    pop.style.left = Math.max(0, e.clientX - offX) + "px";
    pop.style.top = Math.max(0, e.clientY - offY) + "px";
  });
  document.addEventListener("mouseup", () => {
    dragging = false;
  });

  document.body.appendChild(pop);
  return pop;
}
