import { APP_CONFIG } from "../config.js";

/** Centralny stan gry — w React zamienisz na Zustand/Context/Redux. */
export const state = {
  stress: 20,
  patience: 80,
  money: 2400,
  gameMinutes: 0,
  tickRate: APP_CONFIG.tickRateMs,
  startedAt: null,
  running: false,
  ksef: {
    loginAttempts: 0,
    loggedIn: false,
    captchaTries: 0,
    invoiceFilled: false,
    invoiceSent: false,
    expectedCaptcha: "",
    sessionExpires: null,
    invoiceAttempts: 0,
    pzAttempts: 0,
    sendAttempts: 0,
  },
  winamp: { playing: false, track: 0 },
  events: { fired: new Set() },
  gameOver: false,
  zTop: 100,
  clippyLast: 0,
  coffeeCount: 0,
  alcoholCount: 0,
  quests: [],
  achievements: new Set(),
};

export const DEADLINE_MIN = APP_CONFIG.deadlineHours * 60;
