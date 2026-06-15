import { APP_CONFIG, getSpotifyRedirectUri } from "../config.js";
import { toast } from "../core/utils.js";
import { L } from "../i18n/index.js";
import { $ } from "../core/utils.js";

let spotifyPollTimer = null;
let spotifyCurrent = null;
let spPlayer = null;
let spDeviceId = null;
let spPlayerState = null;
let spPremiumError = false;
let refreshWinampHandler = null;
let updateWinampDisplayHandler = null;

export function setSpotifyWinampHandlers({ refreshWindow, updateDisplay }) {
  refreshWinampHandler = refreshWindow;
  updateWinampDisplayHandler = updateDisplay;
}

export function renderSpotifyPanel() {
  const clientId = APP_CONFIG.spotify.clientId;
  if (!clientId) {
    return `<div class="wa-spotify off">🎧 ${L("Spotify wyłączony — ustaw VITE_SPOTIFY_CLIENT_ID w .env (zobacz MUSIC.md)", "Spotify disabled — set VITE_SPOTIFY_CLIENT_ID in .env (see MUSIC.md)")}</div>`;
  }
  const token = localStorage.getItem("sp_access_token");
  if (!token) {
    return `<div class="wa-spotify"><button class="xp-button" id="wa-sp-connect">🎧 ${L("Połącz ze Spotify", "Connect to Spotify")}</button></div>`;
  }
  const cur = spotifyCurrent
    ? `<span style="opacity:0.85">🎧 ${spDeviceId ? L("podłączony", "connected") : L("podgląd", "preview")}</span>`
    : `<span style="opacity:0.7"><i>${L("Spotify połączony — nic nie gra", "Spotify connected — nothing playing")}</i></span>`;

  let controls = "";
  if (spPremiumError) {
    controls = `<div style="font-size:10px;margin-top:3px;color:#ffd">⚠ ${L("Wymaga Premium do odtwarzania w grze", "Premium required for in-game playback")}</div>`;
  } else if (spDeviceId) {
    const playing = spPlayerState && !spPlayerState.paused;
    controls = `<div class="wa-sp-controls">
      <button id="wa-sp-prev" title="${L("Poprzedni", "Previous")}">⏮</button>
      ${playing ? `<button id="wa-sp-pause" title="${L("Pauza", "Pause")}">⏸</button>` : `<button id="wa-sp-play" title="${L("Odtwarzaj", "Play")}">▶</button>`}
      <button id="wa-sp-next" title="${L("Następny", "Next")}">⏭</button>
      <button id="wa-sp-transfer" title="${L("Przenieś tu odtwarzanie", "Transfer playback here")}" style="font-size:10px">📡 ${L("Tutaj", "Here")}</button>
    </div>`;
  } else {
    controls = `<div style="font-size:10px;margin-top:3px;opacity:0.8">⏳ ${L("Inicjalizacja Web Player...", "Initializing Web Player...")}</div>`;
  }

  return `<div class="wa-spotify on">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
      <div style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">🎧 ${cur}</div>
      <button class="xp-button" id="wa-sp-logout" style="font-size:10px;padding:1px 6px">${L("Rozłącz", "Disconnect")}</button>
    </div>
    ${controls}
  </div>`;
}

function spRandStr(len) {
  const arr = new Uint8Array(len);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"[b % 62]).join("");
}

async function spSha256B64(s) {
  const data = new TextEncoder().encode(s);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function spotifyLogin() {
  const clientId = APP_CONFIG.spotify.clientId;
  if (!clientId) return toast(L("Ustaw VITE_SPOTIFY_CLIENT_ID w .env", "Set VITE_SPOTIFY_CLIENT_ID in .env"), "bad");
  const verifier = spRandStr(64);
  const challenge = await spSha256B64(verifier);
  localStorage.setItem("sp_verifier", verifier);
  const url = new URL("https://accounts.spotify.com/authorize");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("redirect_uri", getSpotifyRedirectUri());
  url.searchParams.set("scope", APP_CONFIG.spotify.scopes);
  url.searchParams.set("code_challenge_method", "S256");
  url.searchParams.set("code_challenge", challenge);
  window.location.href = url.toString();
}

export function spotifyLogout() {
  localStorage.removeItem("sp_access_token");
  localStorage.removeItem("sp_refresh_token");
  localStorage.removeItem("sp_token_expires");
  if (spotifyPollTimer) clearInterval(spotifyPollTimer);
  spotifyCurrent = null;
  refreshWinampHandler?.();
  toast(L("Rozłączono ze Spotify.", "Disconnected from Spotify."), "");
}

async function spotifyRefresh() {
  const rt = localStorage.getItem("sp_refresh_token");
  if (!rt) return false;
  const body = new URLSearchParams({
    client_id: APP_CONFIG.spotify.clientId,
    grant_type: "refresh_token",
    refresh_token: rt,
  });
  try {
    const r = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    const data = await r.json();
    if (data.access_token) {
      localStorage.setItem("sp_access_token", data.access_token);
      if (data.refresh_token) localStorage.setItem("sp_refresh_token", data.refresh_token);
      localStorage.setItem("sp_token_expires", String(Date.now() + data.expires_in * 1000));
      return true;
    }
  } catch (e) {}
  return false;
}

async function spotifyFetchCurrent() {
  let token = localStorage.getItem("sp_access_token");
  if (!token) return;
  const exp = +localStorage.getItem("sp_token_expires") || 0;
  if (Date.now() > exp - 30000) {
    const ok = await spotifyRefresh();
    if (!ok) return;
    token = localStorage.getItem("sp_access_token");
  }
  try {
    const r = await fetch("https://api.spotify.com/v1/me/player/currently-playing", {
      headers: { Authorization: "Bearer " + token },
    });
    if (r.status === 204) spotifyCurrent = null;
    else if (r.ok) {
      const data = await r.json();
      spotifyCurrent = data?.item
        ? { name: data.item.name, artist: (data.item.artists || []).map((a) => a.name).join(", ") }
        : null;
    } else if (r.status === 401) {
      const ok = await spotifyRefresh();
      if (!ok) spotifyLogout();
    }
  } catch (e) {}
  refreshSpotifyPanel();
}

function spotifyStartPolling() {
  if (spotifyPollTimer) clearInterval(spotifyPollTimer);
  spotifyFetchCurrent();
  spotifyPollTimer = setInterval(spotifyFetchCurrent, 15000);
}

function loadSpotifySDK() {
  if (window.Spotify || document.getElementById("spotify-sdk")) {
    if (window.Spotify) initSpotifyPlayer();
    return;
  }
  window.onSpotifyWebPlaybackSDKReady = initSpotifyPlayer;
  const s = document.createElement("script");
  s.id = "spotify-sdk";
  s.src = "https://sdk.scdn.co/spotify-player.js";
  document.head.appendChild(s);
}

function initSpotifyPlayer() {
  const token = localStorage.getItem("sp_access_token");
  if (!token || !window.Spotify) return;
  spPlayer = new window.Spotify.Player({
    name: "Winamp - KSeF Game",
    getOAuthToken: (cb) => cb(localStorage.getItem("sp_access_token")),
    volume: 0.5,
  });
  spPlayer.addListener("ready", ({ device_id }) => {
    spDeviceId = device_id;
    toast(L("🎧 Winamp gotowy jako urządzenie Spotify", "🎧 Winamp ready as a Spotify device"), "good");
    refreshSpotifyPanel();
  });
  spPlayer.addListener("not_ready", () => {
    spDeviceId = null;
  });
  spPlayer.addListener("player_state_changed", (playerState) => {
    if (!playerState) {
      spPlayerState = null;
      return;
    }
    spPlayerState = { paused: playerState.paused, track: playerState.track_window.current_track };
    spotifyCurrent = {
      name: spPlayerState.track.name,
      artist: spPlayerState.track.artists.map((a) => a.name).join(", "),
    };
    refreshSpotifyPanel();
  });
  spPlayer.addListener("authentication_error", () => spotifyLogout());
  spPlayer.addListener("account_error", () => {
    spPremiumError = true;
    toast(L("⚠ Spotify SDK wymaga konta Premium.", "⚠ Spotify SDK requires Premium."), "bad");
    refreshSpotifyPanel();
  });
  spPlayer.connect();
}

async function spotifyTransferPlayback() {
  if (!spDeviceId) return toast(L("Urządzenie nie gotowe.", "Device not ready."), "bad");
  const token = localStorage.getItem("sp_access_token");
  await fetch("https://api.spotify.com/v1/me/player", {
    method: "PUT",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify({ device_ids: [spDeviceId], play: true }),
  });
  toast(L("🎶 Przeniesiono odtwarzanie do Winampa.", "🎶 Playback transferred to Winamp."), "good");
}

async function spotifyPlay() {
  if (spPremiumError) return toast(L("Wymagane konto Spotify Premium.", "Spotify Premium required."), "bad");
  if (!spPlayer) return toast(L("Player nie zainicjalizowany.", "Player not initialized."), "bad");
  const s = await spPlayer.getCurrentState();
  if (!s) await spotifyTransferPlayback();
  else await spPlayer.resume();
}

export function refreshSpotifyPanel() {
  const panel = $("#wa-spotify-panel");
  if (panel) {
    panel.innerHTML = renderSpotifyPanel();
    bindSpotifyPanel();
  }
  updateWinampDisplayHandler?.();
}

export function bindSpotifyPanel() {
  $("#wa-sp-connect")?.addEventListener("click", spotifyLogin);
  $("#wa-sp-logout")?.addEventListener("click", spotifyLogout);
  $("#wa-sp-play")?.addEventListener("click", spotifyPlay);
  $("#wa-sp-pause")?.addEventListener("click", () => spPlayer?.pause());
  $("#wa-sp-next")?.addEventListener("click", () => spPlayer?.nextTrack());
  $("#wa-sp-prev")?.addEventListener("click", () => spPlayer?.previousTrack());
  $("#wa-sp-transfer")?.addEventListener("click", spotifyTransferPlayback);
}

export function spotifyBoot() {
  if (!APP_CONFIG.spotify.clientId) return;
  if (localStorage.getItem("sp_just_connected") === "1") {
    localStorage.removeItem("sp_just_connected");
    setTimeout(() => toast(L("✓ Połączono ze Spotify!", "✓ Connected to Spotify!"), "good"), 800);
  }
  if (localStorage.getItem("sp_access_token")) {
    spotifyStartPolling();
    loadSpotifySDK();
  }
}

export function pauseSpotifyPlayer() {
  try {
    spPlayer?.pause();
  } catch (e) {}
}

export function getSpotifyPlayerState() {
  return { spPlayerState, spotifyCurrent, spDeviceId };
}
