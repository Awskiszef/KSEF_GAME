// ============ WINAMP ============
// Aby dodać własną muzykę: ustaw `src` na ścieżkę do pliku MP3 (np. "music/track1.mp3").
// Bez `src` track pokaże się w playliście ale nie zagra. Zobacz MUSIC.md.
const PLAYLIST = [
  { labelPl: "DJ Januszzz - Droga do Niezalogowania (3:27)", labelEn: "DJ Januszzz - Road to Not-Logging-In (3:27)", src: "music/Track1.wav" },
  { labelPl: "KSeF Boys - Kurwa Radomia (3:08)",             labelEn: "KSeF Boys - Damn Radom (3:08)",                 src: "music/Track2.wav" },
  { labelPl: "Disco Faktura - KSeF, Ty i Ja (4:29)",         labelEn: "Disco Invoice - KSeF, You and Me (4:29)",       src: "music/Track3.wav" },
  { labelPl: "Zenek & Halinka - Żona Nad Polską (4:19)",     labelEn: "Zenek & Halinka - Wife Above Poland (4:19)",    src: "music/Track4.wav" },
];
function plLabel(t) { return currentLang === "en" ? (t.labelEn || t.labelPl) : t.labelPl; }

// Singleton audio element (przeżywa otwieranie/zamykanie okna)
let waAudio = null;
let audioCtx = null;
let audioFX = null; // { lowpass, wobbleOsc, wobbleGain, dryGain }

function getAudio() {
  if (!waAudio) {
    waAudio = new Audio();
    waAudio.volume = 0.6;
    waAudio.crossOrigin = "anonymous";
    waAudio.addEventListener("ended", () => {
      state.winamp.track = (state.winamp.track + 1) % PLAYLIST.length;
      const t = PLAYLIST[state.winamp.track];
      if (t.src) { waAudio.src = t.src; waAudio.play().catch(()=>{}); }
      const wTrack = $("#wa-track"); if (wTrack) wTrack.textContent = plLabel(t);
    });
  }
  return waAudio;
}

// Web Audio FX chain — lazy init przy pierwszym piwie
function initAudioFX() {
  if (audioFX) return audioFX;
  const audio = getAudio();
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const src = audioCtx.createMediaElementSource(audio);

    const lowpass = audioCtx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 22000;
    lowpass.Q.value = 0.7;

    // LFO modulujący wysokość (detune) → wobble jak na taśmie magnetofonowej
    const wobbleOsc = audioCtx.createOscillator();
    const wobbleGain = audioCtx.createGain();
    wobbleOsc.frequency.value = 0.001;
    wobbleGain.gain.value = 0;
    wobbleOsc.connect(wobbleGain);
    wobbleGain.connect(lowpass.detune);
    wobbleOsc.start();

    src.connect(lowpass);
    lowpass.connect(audioCtx.destination);

    audioFX = { lowpass, wobbleOsc, wobbleGain };
    return audioFX;
  } catch (e) {
    console.warn("AudioFX init failed:", e);
    return null;
  }
}

function stopAllAudio() {
  // Lokalne odtwarzanie
  try {
    if (waAudio) { waAudio.pause(); waAudio.currentTime = 0; }
    state.winamp.playing = false;
  } catch (e) {}
  // Web Audio context — zamrażamy
  try { if (audioCtx && audioCtx.state === "running") audioCtx.suspend(); } catch (e) {}
  // Spotify Web Playback SDK
  try { if (typeof spPlayer !== "undefined" && spPlayer) spPlayer.pause(); } catch (e) {}
  // Spotify polling stop (żeby nie aktualizował tytułu w martwym oknie)
  try { if (typeof spotifyPollTimer !== "undefined" && spotifyPollTimer) { clearInterval(spotifyPollTimer); spotifyPollTimer = null; } } catch (e) {}
  // Update display jeśli Winamp otwarty
  try { updateWinampDisplay(); } catch (e) {}
}

function applyDrunkAudio(level) {
  const fx = initAudioFX();
  if (!fx || !audioCtx) return;
  // level 0 = czysty, level 5 = chaos
  const t = audioCtx.currentTime;
  const cutoff = Math.max(500, 22000 - level * 4200);   // coraz bardziej "podwodne"
  const wobbleHz = Math.min(8, level * 1.4);            // szybsze drganie
  const wobbleDepth = level * 90;                       // głębsze odstrojenie (centy)
  fx.lowpass.frequency.cancelScheduledValues(t);
  fx.lowpass.frequency.linearRampToValueAtTime(cutoff, t + 0.6);
  fx.wobbleOsc.frequency.cancelScheduledValues(t);
  fx.wobbleOsc.frequency.linearRampToValueAtTime(wobbleHz, t + 0.6);
  fx.wobbleGain.gain.cancelScheduledValues(t);
  fx.wobbleGain.gain.linearRampToValueAtTime(wobbleDepth, t + 0.6);
  // Globalne zniekształcenie głośności (lekkie kołysanie volume)
  if (waAudio) {
    waAudio.playbackRate = Math.max(0.7, 1 - level * 0.06);
  }
}

function getCurrentDisplayInfo() {
  // Spotify ma priorytet jeśli aktywnie odtwarza
  if (spPlayerState && !spPlayerState.paused && spotifyCurrent) {
    return { source: "SPOTIFY", text: `${spotifyCurrent.name} — ${spotifyCurrent.artist}`, playing: true };
  }
  // Drugi wybór: pasywny "currently playing" Spotify (np. inne urządzenie)
  if (spotifyCurrent && spPlayerState === null) {
    return { source: "SPOTIFY", text: `${spotifyCurrent.name} — ${spotifyCurrent.artist}`, playing: true };
  }
  // Fallback: lokalny plik
  return { source: null, text: plLabel(PLAYLIST[state.winamp.track]), playing: state.winamp.playing };
}

const SPOTIFY_LOGO_SVG = `<svg class="wa-spotify-logo" viewBox="0 0 168 168" width="13" height="13" aria-label="Spotify"><circle cx="84" cy="84" r="84" fill="#1DB954"/><path fill="#000" d="M119.5 119.4c-1.4 2.3-4.5 3.1-6.8 1.7-18.6-11.4-42-13.9-69.6-7.7-2.7.6-5.4-1.1-6-3.7-.6-2.7 1.1-5.4 3.7-6 30.2-6.9 56-4 76.9 8.7 2.4 1.5 3.2 4.5 1.8 7zm9.4-21.1c-1.8 2.9-5.6 3.8-8.5 2-21.3-13.1-53.7-16.9-78.9-9.2-3.3 1-6.7-.9-7.7-4.1-1-3.3.9-6.7 4.1-7.7 28.8-8.7 64.5-4.5 88.9 10.5 2.9 1.8 3.8 5.6 2 8.5zm.8-22c-25.5-15.2-67.7-16.6-92.1-9.2-3.9 1.2-8-1-9.2-4.9-1.2-3.9 1-8 4.9-9.2 28-8.5 74.6-6.9 104 10.6 3.6 2.1 4.7 6.7 2.6 10.3-2.1 3.5-6.8 4.7-10.2 2.5z"/></svg>`;

function renderWinampDisplay() {
  const info = getCurrentDisplayInfo();
  const tag = info.source === "SPOTIFY" ? SPOTIFY_LOGO_SVG : "";
  const body = `${tag} ♪ ${info.text} ${info.playing?"▶":"⏸"}`;
  // Marquee threshold — jeśli za długie, użyj animacji
  const isLong = body.length > 40;
  return isLong
    ? `<span class="wa-marquee">${body}</span>`
    : `<span class="wa-display-static">${body}</span>`;
}

function updateWinampDisplay() {
  const el = $("#wa-track-line");
  if (el) el.innerHTML = renderWinampDisplay();
}

function openWinamp() {
  const tracks = PLAYLIST.map((t,i) =>
    `<div class="winamp-track ${state.winamp.track===i&&state.winamp.playing?'playing':''}" data-i="${i}">
       ${String(i+1).padStart(2,"0")}. ${plLabel(t)} ${t.src?'':`<span style="color:#888">${L("[brak pliku]","[no file]")}</span>`}
     </div>`).join("");
  const spotifyPanel = renderSpotifyPanel();
  const body = `
    <div class="winamp-body">
      <div class="winamp-display" id="wa-track-line">${renderWinampDisplay()}</div>
      <div id="wa-spotify-panel">${spotifyPanel}</div>
      <div class="winamp-controls">
        <button data-a="prev">⏮</button>
        <button data-a="play">▶</button>
        <button data-a="pause">⏸</button>
        <button data-a="next">⏭</button>
      </div>
      <div class="winamp-playlist">${tracks}</div>
    </div>`;
  createWindow({ id: "winamp", title: t("win_winamp"), icon: "🎵", width: 360, height: 360, body });
  const win = $(".xp-window[data-id='winamp']");

  $$(".winamp-controls button", win).forEach(b => b.addEventListener("click", () => {
    const a = b.dataset.a;
    const audio = getAudio();
    if (a === "play") {
      const t = PLAYLIST[state.winamp.track];
      state.winamp.playing = true;
      adjust("stress", -8); adjust("patience", +3); unlock("disco");
      if (t.src) {
        if (audio.src !== new URL(t.src, window.location.href).href) audio.src = t.src;
        audio.play().then(() => toast(L("🎶 Disco polo leci!","🎶 Disco polo is on!"), "good")).catch(err => {
          toast(L(`⚠ Nie można odtworzyć pliku: ${t.src}`,`⚠ Cannot play file: ${t.src}`), "bad");
          state.winamp.playing = false;
        });
      } else {
        toast(L("🎶 Disco polo leci! (tryb wyobraźni — brak pliku, zobacz MUSIC.md)","🎶 Disco polo is on! (imagination mode — no file, see MUSIC.md)"), "good");
      }
      clippySay(L("Bayer Full? Janusz, szanuję klasykę.","Bayer Full? Janusz, I respect the classics."));
    }
    if (a === "pause") { state.winamp.playing = false; audio.pause(); }
    if (a === "next") { state.winamp.track = (state.winamp.track + 1) % PLAYLIST.length; if (state.winamp.playing) { audio.src = PLAYLIST[state.winamp.track].src||""; audio.play().catch(()=>{}); } }
    if (a === "prev") { state.winamp.track = (state.winamp.track - 1 + PLAYLIST.length) % PLAYLIST.length; if (state.winamp.playing) { audio.src = PLAYLIST[state.winamp.track].src||""; audio.play().catch(()=>{}); } }
    updateWinampDisplay();
    // odśwież podświetloną listę bez burzenia całego okna
    $$(".winamp-track", win).forEach((el, idx) => {
      el.classList.toggle("playing", idx === state.winamp.track && state.winamp.playing);
    });
  }));

  // Spotify buttons (bind via shared helper)
  bindSpotifyPanel();
}
