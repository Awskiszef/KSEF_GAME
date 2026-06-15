# 🎵 Muzyka w KSeF: Symulator Biurokracji

Masz dwie opcje. Możesz użyć obu naraz — Spotify ma priorytet, gdy podłączony.

---

## Opcja A: Lokalne pliki MP3 (5 minut, bez konta)

### Krok 1 — przygotuj pliki

Stwórz folder `music/` w katalogu gry:

```powershell
mkdir c:\Users\Awski\Desktop\KSEF_GAME\music
```

Wrzuć tam pliki MP3 (lub OGG/WAV). Nazwy nie mają znaczenia — wskażesz je w kodzie.

### Krok 2 — wskaż pliki w kodzie

Otwórz `game.js`, znajdź `const PLAYLIST = [` (sekcja **WINAMP**, ok. linii 1003) i ustaw `src`:

```js
const PLAYLIST = [
  { label: "DJ Januszzz - Droga do Niezalogowania (1:00)", src: "music/track1.mp3" },
  { label: "KSeF Boys - Kurwa Radomia (2:15)",             src: "music/track2.mp3" },
  { label: "Disco Faktura - KSeF, Ty i Ja (3:30)",         src: "music/track3.mp3" },
  { label: "Zenek & Halinka - Żona Nad Polską (3:09)",     src: "music/track4.mp3" },
];
```

Pliki bez `src` po prostu pokażą się w playliście, ale nic nie zagrają (jak teraz).

### Krok 3 — odśwież

`Ctrl+R` w przeglądarce. Otwórz Winamp na pulpicie → kliknij ▶. Disco polo poleci.

> **Uwaga:** chroniona prawem autorskim muzyka — używaj własnych plików, royalty-free, lub np. utworów dostępnych na licencjach CC. Disco polo można też pobrać z legalnych źródeł jeśli posiadasz licencję.

---

## Opcja B: Spotify "currently playing" (15 minut, wymaga konta)

Pobiera tytuł i wykonawcę utworu, którego **akurat słuchasz na Spotify** (na dowolnym urządzeniu) i wyświetla go w Winampie. Działa z kontem Free i Premium.

### Krok 1 — zarejestruj aplikację na Spotify Developer

1. Wejdź na https://developer.spotify.com/dashboard i zaloguj się
2. Kliknij **Create app**
3. Wypełnij:
   - **App name:** `KSeF Game` (cokolwiek)
   - **App description:** cokolwiek
   - **Redirect URI:** wpisz **dokładnie** `http://localhost:8000/` (z ukośnikiem na końcu) i kliknij **Add**
   - **Which API/SDKs:** zaznacz **Web API**
4. Zaakceptuj regulamin → **Save**
5. Na stronie aplikacji skopiuj **Client ID**

### Krok 2 — wklej Client ID do gry

Otwórz `game.js`, znajdź na samej górze:

```js
const SPOTIFY_CLIENT_ID = ""; // <-- wklej tutaj
```

Wklej swoje Client ID:

```js
const SPOTIFY_CLIENT_ID = "abc123def456...";
```

### Krok 3 — podłącz w grze

1. Uruchom serwer: `python -m http.server 8000` w katalogu gry
2. Otwórz `http://localhost:8000/` (musi być **dokładnie** ten adres)
3. Otwórz Winamp z pulpitu
4. Kliknij **🎧 Połącz ze Spotify**
5. Przeglądarka przekieruje cię na Spotify → zaloguj się → **Agree**
6. Wracasz do gry. W Winampie pojawi się napis: *Spotify: [tytuł utworu] — [artysta]*. Aktualizuje się co 15 sekund.

### Co działa

- ✅ Pokazuje aktualny utwór gdy słuchasz Spotify (np. w aplikacji desktop, web, telefonie)
- ✅ Token zapisywany w localStorage (nie trzeba logować przy każdej grze)
- ✅ Token odświeżany automatycznie
- ✅ **Odtwarzanie w Winampie (Premium)** — Web Playback SDK tworzy nowe urządzenie Spotify "Winamp - KSeF Game". Kliknij **▶** żeby grać, **📡 Tutaj** żeby przenieść odtwarzanie z innego urządzenia
- ✅ Sterowanie: ⏮ ⏸ ▶ ⏭ działa tylko z kontem Premium (limitacja Spotify)
- ❌ Bez Premium widzisz tylko tytuł utworu, nie sterujesz odtwarzaniem (komunikat "Wymaga Premium" pojawi się automatycznie)

### Wymagania techniczne

- **Redirect URI musi być dokładnie taki sam** jak w Dashboard. Domyślnie `http://localhost:8000/`. Jeśli używasz innego portu (np. 5500 z Live Server) — zmień w obu miejscach.
- Jeśli wdrażasz online, redirect URI musi być pełnym URL'em deploymentu (np. `https://twoja-gra.netlify.app/`) i w grze, i w Dashboard.

### Rozwiązywanie problemów

- **"INVALID_CLIENT: Invalid redirect URI"** — adres w przeglądarce nie pasuje do Dashboard. Sprawdź port i końcowy `/`.
- **Brak utworu po połączeniu** — Spotify musi w danej chwili coś odtwarzać (na jakimkolwiek urządzeniu). Włącz cokolwiek na telefonie/desktop.
- **Token wygasł** — odśwież stronę, kod sam pobierze nowy. Jeśli nie pomaga, kliknij **Rozłącz** w Winampie i połącz ponownie.

---

## Bonus: czego użyłem do disco polo (do testów)

Royalty-free disco polo to oksymoron, ale do testów polecam:

- **freesound.org** — szukaj `disco` `polka`
- **uppbeat.io** / **pixabay.com/music** — darmowa muzyka bez DMCA
- Własne nagrania głosowe z efektem auto-tune (lol)
