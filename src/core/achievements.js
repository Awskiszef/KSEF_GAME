import { getCurrentLang, L } from "../i18n/index.js";
import { state } from "../state/gameState.js";
import { $ } from "./utils.js";

export const ACHIEVEMENTS = {
  first_blood: { titlePl: "Pierwszy błąd", titleEn: "First Blood", descPl: "Otrzymałeś pierwszy błąd od KSeF", descEn: "Got your first KSeF error" },
  kawa_3: { titlePl: "Kofeinowy Janusz", titleEn: "Caffeinated Janusz", descPl: "Wypiłeś 3 kawy", descEn: "Drank 3 coffees" },
  alcoholic: { titlePl: "Nietypowe rozwiązanie", titleEn: "Unconventional Solution", descPl: "Napiłeś się w pracy", descEn: "Drank alcohol at work" },
  drunkard: { titlePl: "Pijaczyna", titleEn: "Drunkard", descPl: "Wypiłeś 5 piw — zasnąłeś przy biurku", descEn: "Had 5 beers — fell asleep at the desk" },
  lol: { titlePl: "BSOD", titleEn: "BSOD", descPl: "Zobaczyłeś Blue Screen of Death", descEn: "Saw the Blue Screen of Death" },
  scam: { titlePl: "Naiwny Janusz", titleEn: "Gullible Janusz", descPl: "Kliknąłeś w 'wygraj iPhone'", descEn: "Clicked on 'win an iPhone'" },
  saper_boom: { titlePl: "Saper amator", titleEn: "Amateur Sapper", descPl: "Trafiłeś na minę", descEn: "Hit a mine" },
  disco: { titlePl: "Disco Polo Fan", titleEn: "Disco Polo Fan", descPl: "Uruchomiłeś Winamp", descEn: "Started Winamp" },
  speedlogin: { titlePl: "Speedrun Logowania", titleEn: "Login Speedrun", descPl: "Zalogowałeś się przed 09:00", descEn: "Logged in before 9 AM" },
  zen: { titlePl: "Zen Master", titleEn: "Zen Master", descPl: "Stres poniżej 10% przez dłuższą chwilę", descEn: "Stress below 10% for a while" },
  rage_quit: { titlePl: "Rage Quit", titleEn: "Rage Quit", descPl: "Pękłeś psychicznie", descEn: "Mentally cracked" },
  ksef_god: { titlePl: "Mistrz KSeF", titleEn: "KSeF Master", descPl: "Wysłałeś fakturę przed 14:00", descEn: "Sent the invoice before 2 PM" },
  clicker: { titlePl: "Paranoik", titleEn: "Paranoid", descPl: "Kliknąłeś Clippy'ego 5 razy", descEn: "Clicked Clippy 5 times" },
  phone_hell: { titlePl: "Infolinia Życia", titleEn: "Helpline of Doom", descPl: "Zadzwoniłeś na infolinię", descEn: "Called the helpline" },
  mail_hoarder: { titlePl: "Skrzynka pełna", titleEn: "Inbox Zero", descPl: "Otworzyłeś każdą wiadomość", descEn: "Opened every email" },
};

function achTitle(a) {
  return getCurrentLang() === "en" ? a.titleEn : a.titlePl;
}

function achDesc(a) {
  return getCurrentLang() === "en" ? a.descEn : a.descPl;
}

export function unlock(id) {
  if (state.achievements.has(id)) return;
  state.achievements.add(id);
  const a = ACHIEVEMENTS[id];
  if (!a) return;
  const el = document.createElement("div");
  el.className = "toast achievement-toast";
  el.innerHTML = `<div class="ach-title">🏆 ${L("Osiągnięcie odblokowane!", "Achievement unlocked!")}</div><div class="ach-name">${achTitle(a)} — ${achDesc(a)}</div>`;
  $("#toasts")?.appendChild(el);
  setTimeout(() => el.remove(), 6000);
}
