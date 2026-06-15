/** Konfiguracja gry — jedno źródło prawdy (Vite / React / Electron). */
export const APP_CONFIG = {
  name: "KSeF — Symulator Biurokracji",
  version: "1.0.0",
  defaultLang: "pl",
  langStorageKey: "ksef_lang",
  deadlineHours: 9,
  tickRateMs: 3000,
  spotify: {
    clientId: import.meta.env.VITE_SPOTIFY_CLIENT_ID || "",
    redirectPath: "/spotify-callback.html",
    scopes:
      "user-read-currently-playing user-read-playback-state user-modify-playback-state streaming user-read-email user-read-private",
  },
};

export function getSpotifyRedirectUri() {
  if (typeof window === "undefined") return APP_CONFIG.spotify.redirectPath;
  return `${window.location.origin}${APP_CONFIG.spotify.redirectPath}`;
}
