import { APP_CONFIG, getSpotifyRedirectUri } from "../config.js";

const lang = localStorage.getItem(APP_CONFIG.langStorageKey) === "en" ? "en" : "pl";
document.documentElement.lang = lang;

function L(pl, en) {
  return lang === "en" ? en : pl;
}

const $title = document.getElementById("title");
const $desc = document.getElementById("desc");
const $msg = document.getElementById("msg");
const $status = document.getElementById("status");
const $spinner = document.getElementById("spinner");
const $countdown = document.getElementById("countdown");
const $redirectNote = document.getElementById("redirect-note");
const $btnBack = document.getElementById("btn-back");

$title.textContent = L("Łączenie ze Spotify…", "Connecting to Spotify…");
$desc.textContent = L("Przetwarzam odpowiedź autoryzacji. Za chwilę wrócisz do gry.", "Processing authorization response. You will return to the game shortly.");
$msg.textContent = L("Wymiana kodu na token…", "Exchanging code for token…");
$btnBack.textContent = L("← Wróć do gry", "← Back to game");

window.goBack = function () {
  window.location.href = "/";
};

function setOk(text) {
  $status.classList.add("ok");
  $spinner.textContent = "✓";
  $msg.textContent = text;
}

function setError(text) {
  $status.classList.add("error");
  $spinner.textContent = "✕";
  $msg.textContent = text;
  $redirectNote.style.display = "none";
}

function startCountdown(seconds, onDone) {
  $countdown.textContent = String(seconds);
  const t = setInterval(() => {
    seconds--;
    if (seconds <= 0) {
      clearInterval(t);
      onDone();
    } else $countdown.textContent = String(seconds);
  }, 1000);
}

const params = new URLSearchParams(window.location.search);
const code = params.get("code");
const error = params.get("error");

if (error) {
  setError(L("Błąd autoryzacji: ", "Authorization error: ") + error);
} else if (!code) {
  setError(
    L("Brak parametru 'code' w URL. Otwórz tę stronę poprzez Spotify Login.", "Missing 'code' parameter in URL. Open this page via Spotify Login.")
  );
} else {
  const verifier = localStorage.getItem("sp_verifier");
  if (!verifier) {
    setError(
      L("Brak code_verifier w localStorage. Rozpocznij logowanie ponownie z poziomu gry.", "Missing code_verifier in localStorage. Start login again from the game.")
    );
  } else {
    const clientId = APP_CONFIG.spotify.clientId;
    const body = new URLSearchParams({
      client_id: clientId,
      grant_type: "authorization_code",
      code,
      redirect_uri: getSpotifyRedirectUri(),
      code_verifier: verifier,
    });

    fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.access_token) {
          localStorage.setItem("sp_access_token", data.access_token);
          localStorage.setItem("sp_refresh_token", data.refresh_token || "");
          localStorage.setItem("sp_token_expires", String(Date.now() + data.expires_in * 1000));
          localStorage.removeItem("sp_verifier");
          localStorage.setItem("sp_just_connected", "1");
          setOk(L("✓ Połączono ze Spotify!", "✓ Connected to Spotify!"));
          startCountdown(3, () => {
            window.location.href = "/";
          });
        } else {
          setError("Spotify: " + (data.error_description || data.error || "unknown"));
        }
      })
      .catch((e) => {
        setError(L("Błąd sieci: ", "Network error: ") + (e?.message || "unknown"));
      });
  }
}
