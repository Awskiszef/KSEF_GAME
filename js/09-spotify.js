// ============ SPOTIFY (PKCE OAuth + currently playing) ============
let spotifyPollTimer = null;
let spotifyCurrent = null; // { name, artist }

function renderSpotifyPanel() {
  if (!SPOTIFY_CLIENT_ID) {
    return `<div class="wa-spotify off">🎧 ${L("Spotify wyłączony — wklej Client ID w game.js (zobacz MUSIC.md)", "Spotify disabled — paste Client ID in game.js (see MUSIC.md)")}</div>`;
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
      <button id="wa-sp-prev" title="${L("Poprzedni","Previous")}">⏮</button>
      ${playing
        ? `<button id="wa-sp-pause" title="${L("Pauza","Pause")}">⏸</button>`
        : `<button id="wa-sp-play" title="${L("Odtwarzaj","Play")}">▶</button>`}
      <button id="wa-sp-next" title="${L("Następny","Next")}">⏭</button>
      <button id="wa-sp-transfer" title="${L("Przenieś tu odtwarzanie","Transfer playback here")}" style="font-size:10px">📡 ${L("Tutaj","Here")}</button>
    </div>`;
  } else {
    controls = `<div style="font-size:10px;margin-top:3px;opacity:0.8">⏳ ${L("Inicjalizacja Web Player...", "Initializing Web Player...")}</div>`;
  }

  return `<div class="wa-spotify on">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
      <div style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">🎧 ${cur}</div>
      <button class="xp-button" id="wa-sp-logout" style="font-size:10px;padding:1px 6px">${L("Rozłącz","Disconnect")}</button>
    </div>
    ${controls}
  </div>`;
}

// PKCE helpers
function spRandStr(len) {
  const arr = new Uint8Array(len);
  crypto.getRandomValues(arr);
  return Array.from(arr, b => "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"[b%62]).join("");
}
async function spSha256B64(s) {
  const data = new TextEncoder().encode(s);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return btoa(String.fromCharCode(...new Uint8Array(buf)))
    .replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}

async function spotifyLogin() {
  if (!SPOTIFY_CLIENT_ID) return toast("Wklej Client ID w game.js (zobacz MUSIC.md)", "bad");
  const verifier = spRandStr(64);
  const challenge = await spSha256B64(verifier);
  localStorage.setItem("sp_verifier", verifier);
  const url = new URL("https://accounts.spotify.com/authorize");
  url.searchParams.set("client_id", SPOTIFY_CLIENT_ID);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("redirect_uri", SPOTIFY_REDIRECT_URI);
  url.searchParams.set("scope", SPOTIFY_SCOPES);
  url.searchParams.set("code_challenge_method", "S256");
  url.searchParams.set("code_challenge", challenge);
  window.location.href = url.toString();
}

function spotifyLogout() {
  localStorage.removeItem("sp_access_token");
  localStorage.removeItem("sp_refresh_token");
  localStorage.removeItem("sp_token_expires");
  if (spotifyPollTimer) clearInterval(spotifyPollTimer);
  spotifyCurrent = null;
  if ($(".xp-window[data-id='winamp']")) { closeWindow("winamp"); openWinamp(); }
  toast(L("Rozłączono ze Spotify.","Disconnected from Spotify."), "");
}

async function spotifyExchangeCode(code) {
  const verifier = localStorage.getItem("sp_verifier");
  if (!verifier) return;
  const body = new URLSearchParams({
    client_id: SPOTIFY_CLIENT_ID,
    grant_type: "authorization_code",
    code, redirect_uri: SPOTIFY_REDIRECT_URI,
    code_verifier: verifier,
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
      localStorage.setItem("sp_refresh_token", data.refresh_token || "");
      localStorage.setItem("sp_token_expires", String(Date.now() + (data.expires_in*1000)));
      localStorage.removeItem("sp_verifier");
      toast(L("✓ Połączono ze Spotify!","✓ Connected to Spotify!"), "good");
      spotifyStartPolling();
    } else {
      toast("⚠ Spotify: " + (data.error_description||data.error||"unknown"), "bad");
    }
  } catch (e) { toast("⚠ Spotify: błąd sieci", "bad"); }
  // Clean URL
  const url = new URL(window.location);
  url.searchParams.delete("code"); url.searchParams.delete("state");
  window.history.replaceState({}, "", url.pathname);
}

async function spotifyRefresh() {
  const rt = localStorage.getItem("sp_refresh_token");
  if (!rt) return false;
  const body = new URLSearchParams({
    client_id: SPOTIFY_CLIENT_ID,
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
      localStorage.setItem("sp_token_expires", String(Date.now() + (data.expires_in*1000)));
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
      headers: { "Authorization": "Bearer " + token },
    });
    if (r.status === 204) { spotifyCurrent = null; }
    else if (r.ok) {
      const data = await r.json();
      if (data && data.item) {
        spotifyCurrent = {
          name: data.item.name,
          artist: (data.item.artists||[]).map(a=>a.name).join(", "),
        };
      } else spotifyCurrent = null;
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

// On page load: resume session if token already exists.
// Token exchange is handled by /spotify-callback.html (dedicated subpage).
(function spotifyBoot() {
  if (!SPOTIFY_CLIENT_ID) return;
  // Toast po świeżym połączeniu (flag ustawiany przez spotify-callback.html)
  if (localStorage.getItem("sp_just_connected") === "1") {
    localStorage.removeItem("sp_just_connected");
    setTimeout(() => {
      if (typeof toast === "function") toast(L("✓ Połączono ze Spotify!","✓ Connected to Spotify!"), "good");
    }, 800);
  }
  if (localStorage.getItem("sp_access_token")) {
    spotifyStartPolling();
    loadSpotifySDK();
  }
})();

// ============ SPOTIFY WEB PLAYBACK SDK (Premium only) ============
let spPlayer = null;
let spDeviceId = null;
let spPlayerState = null; // { paused, track }
let spPremiumError = false;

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
    getOAuthToken: cb => cb(localStorage.getItem("sp_access_token")),
    volume: 0.5,
  });

  spPlayer.addListener("ready", ({ device_id }) => {
    spDeviceId = device_id;
    toast(L("🎧 Winamp gotowy jako urządzenie Spotify","🎧 Winamp ready as a Spotify device"), "good");
    refreshSpotifyPanel();
  });
  spPlayer.addListener("not_ready", () => { spDeviceId = null; });
  spPlayer.addListener("player_state_changed", state => {
    if (!state) { spPlayerState = null; return; }
    spPlayerState = {
      paused: state.paused,
      track: state.track_window.current_track,
    };
    spotifyCurrent = {
      name: spPlayerState.track.name,
      artist: spPlayerState.track.artists.map(a=>a.name).join(", "),
    };
    refreshSpotifyPanel();
  });
  spPlayer.addListener("initialization_error", ({message}) => { console.error("SP init", message); });
  spPlayer.addListener("authentication_error", ({message}) => { console.error("SP auth", message); spotifyLogout(); });
  spPlayer.addListener("account_error", ({message}) => {
    spPremiumError = true;
    toast(L("⚠ Spotify SDK wymaga konta Premium do odtwarzania.","⚠ Spotify SDK requires a Premium account for playback."), "bad");
    refreshSpotifyPanel();
  });

  spPlayer.connect();
}

async function spotifyTransferPlayback() {
  if (!spDeviceId) return toast(L("Urządzenie nie gotowe.","Device not ready."), "bad");
  const token = localStorage.getItem("sp_access_token");
  await fetch("https://api.spotify.com/v1/me/player", {
    method: "PUT",
    headers: { "Authorization": "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify({ device_ids: [spDeviceId], play: true }),
  });
  toast(L("🎶 Przeniesiono odtwarzanie do Winampa.","🎶 Playback transferred to Winamp."), "good");
}

async function spotifyPlay() {
  if (spPremiumError) return toast(L("Wymagane konto Spotify Premium.","Spotify Premium account required."), "bad");
  if (!spPlayer) return toast(L("Player nie zainicjalizowany.","Player not initialized."), "bad");
  // If nothing playing on this device, transfer first
  const s = await spPlayer.getCurrentState();
  if (!s) {
    await spotifyTransferPlayback();
  } else {
    await spPlayer.resume();
  }
}
async function spotifyPause() { if (spPlayer) await spPlayer.pause(); }
async function spotifyNext() { if (spPlayer) await spPlayer.nextTrack(); }
async function spotifyPrev() { if (spPlayer) await spPlayer.previousTrack(); }

function refreshSpotifyPanel() {
  const panel = $("#wa-spotify-panel");
  if (panel) { panel.innerHTML = renderSpotifyPanel(); bindSpotifyPanel(); }
  updateWinampDisplay();
}

function bindSpotifyPanel() {
  const sBtn = $("#wa-sp-connect"); if (sBtn) sBtn.addEventListener("click", spotifyLogin);
  const sLogout = $("#wa-sp-logout"); if (sLogout) sLogout.addEventListener("click", spotifyLogout);
  const sPlay = $("#wa-sp-play"); if (sPlay) sPlay.addEventListener("click", spotifyPlay);
  const sPause = $("#wa-sp-pause"); if (sPause) sPause.addEventListener("click", spotifyPause);
  const sNext = $("#wa-sp-next"); if (sNext) sNext.addEventListener("click", spotifyNext);
  const sPrev = $("#wa-sp-prev"); if (sPrev) sPrev.addEventListener("click", spotifyPrev);
  const sTransfer = $("#wa-sp-transfer"); if (sTransfer) sTransfer.addEventListener("click", spotifyTransferPlayback);
}
