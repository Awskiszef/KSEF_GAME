# Migracja: React / Electron / Tauri (exe)

Projekt został przekształcony z monolitu `game.js` w modułową architekturę ES + Vite.

## Uruchomienie (nowa struktura)

```bash
npm install
npm run dev      # http://localhost:8000
npm run build    # wynik w dist/
npm run preview  # podgląd buildu
```

Opcjonalnie Spotify — skopiuj `.env.example` → `.env` i ustaw `VITE_SPOTIFY_CLIENT_ID`.

## Struktura `src/`

```
src/
├── main.js              # entry point, boot flow, rejestracja aplikacji
├── config.js            # konfiguracja (env, Spotify)
├── state/gameState.js   # stan gry → w React: Zustand / Context
├── i18n/                # tłumaczenia → react-i18next
├── data/                # czyste dane (mail, playlist, ikony)
├── core/                # logika HUD, questy, osiągnięcia, zakończenia
├── window/manager.js    # window manager → komponenty React
├── apps/                # aplikacje pulpitu (ksef, winamp, gg…)
│   └── registry.js      # mapa appId → opener (→ mapa komponentów)
├── events/              # Clippy, losowe zdarzenia, popupy
└── spotify/             # OAuth + Web Playback SDK
```

Folder `js/` to **legacy** — nie jest już ładowany przez `index.html`. Można go usunąć po weryfikacji buildu.

## Ścieżka do React

### Faza 1 — Vite + React (zalecane)

```bash
npm install react react-dom
npm install -D @vitejs/plugin-react
```

W `vite.config.js`:

```js
import react from "@vitejs/plugin-react";
export default defineConfig({ plugins: [react()] });
```

### Faza 2 — mapowanie modułów → komponenty

| Moduł JS | Komponent React |
|----------|-----------------|
| `state/gameState.js` | `useGameStore()` (Zustand) lub `GameProvider` |
| `i18n/translations.js` | `i18n/pl.json`, `i18n/en.json` |
| `data/*.js` | import JSON / constants |
| `window/manager.js` | `<WindowManager>`, `<XpWindow>` |
| `apps/registry.js` | `const APPS = { ksef: KsefApp, ... }` |
| `apps/ksef.js` | `<KsefApp />` — przenieś JSX z template strings |
| `styles.css` | CSS Modules lub zostaw globalnie |

### Faza 3 — stan zamiast DOM

Zamiast `$("#ksef-root").innerHTML = ...` użyj:

```jsx
const [screen, setScreen] = useState("login");
return screen === "login" ? <KsefLogin onSuccess={() => setScreen("invoice")} /> : ...
```

Logika z `submitInvoice()`, `adjust()`, `questDone()` zostaje w hookach / store.

## Ścieżka do aplikacji desktopowej (.exe)

### Opcja A — Electron (najprostsza)

```bash
npm install -D electron electron-builder
```

`electron/main.js` ładuje `dist/index.html` po `npm run build`.

```js
import { app, BrowserWindow } from "electron";
import path from "node:path";

app.whenReady().then(() => {
  const win = new BrowserWindow({ width: 1024, height: 768, webPreferences: { nodeIntegration: false } });
  win.loadFile(path.join(import.meta.dirname, "../dist/index.html"));
});
```

`electron-builder` pakuje do `.exe` / instalatora NSIS.

### Opcja B — Tauri (mniejszy exe, Rust)

```bash
npm install -D @tauri-apps/cli
npx tauri init
```

Ustaw `frontendDist` na `../dist`. Tauri owija ten sam build Vite.

### Mikrofon / Spotify w exe

- Mikrofon: wymaga HTTPS lub `localhost` — Electron `loadFile` działa jak origin `file://` — użyj `win.loadURL("http://localhost:...")` z wbudowanym serwerem lub `protocol.registerFileProtocol`.
- Spotify OAuth: redirect URI musi wskazywać na `spotify-callback.html` w buildzie.

## Naprawione bugi w tej wersji

- Zdarzenie ZUS oznacza `MAIL_INBOX[3]` (nie `[2]`)
- Kalkulator: jeden przycisk `0` z klasą `.wide`
- Spotify: jeden config w `src/config.js` + `.env`
- Usunięty martwy kod `spotifyExchangeCode`
- Clippy inicjalizowany w `initClippy()` (nie przy ładowaniu skryptu)

## Deploy (VPS)

```bash
npm run build
# wgraj zawartość dist/ na serwer (nie folder js/!)
```

Nginx: `root /var/www/ksef; try_files $uri $uri/ /index.html;`
