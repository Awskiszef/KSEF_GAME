/* ========================================================================
   KSeF — Symulator Biurokracji
   Wstępna wersja gry (single-file silnik pulpitu Windows XP)
   ======================================================================== */

// ============ SPOTIFY CONFIG ============
// Aby włączyć integrację Spotify, wklej swoje Client ID poniżej.
// Instrukcja: zobacz MUSIC.md
const SPOTIFY_CLIENT_ID = "d9d2ed27996c445e81499292b5db282b"; // <-- wklej tutaj swoje Client ID ze https://developer.spotify.com/dashboard
// Dedykowana podstrona callback — musi być dodana jako Redirect URI
// w Spotify Developer Dashboard: https://ksef.atlashc.pl/spotify-callback.html
const SPOTIFY_REDIRECT_URI = window.location.origin + "/spotify-callback.html";
const SPOTIFY_SCOPES = "user-read-currently-playing user-read-playback-state user-modify-playback-state streaming user-read-email user-read-private";