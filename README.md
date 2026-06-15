# KSeF — Symulator Biurokracji (wstępna wersja)

Pełen symulator pulpitu Windows XP w przeglądarce. Jesteś Januszem. Masz wystawić jedną e-fakturę. Do 17:00.

## Uruchomienie

```bash
npm install
npm run dev      # http://localhost:8000 (Vite dev server)
```

Lub po buildzie: `npm run build` → otwórz `dist/index.html` przez `npm run preview`.

Stara metoda (bez Node): otwórz `index.html` **nie zadziała** — projekt wymaga Vite (moduły ES).

## Architektura

```
KSEF_GAME/
├── index.html
├── styles.css
├── src/                 # moduły ES (gotowe pod React / Electron)
│   ├── main.js          # entry point
│   ├── state/           # stan gry
│   ├── apps/            # aplikacje pulpitu
│   ├── data/            # czyste dane (mail, playlist)
│   └── ...
├── public/music/        # opcjonalne pliki audio
├── package.json
├── vite.config.js
└── MIGRATION.md         # instrukcja React / exe
```

## Co działa (wstępna wersja)
- **Pasek zadań, menu Start, zegarek systemowy, systray**
- **Przeciągane okna** (min/max/close, z-order, taskbar items)
- **HUD**: czas (08:00 → 17:00), stres, cierpliwość, kasa
- **13 ikon na pulpicie** — 10+ działających aplikacji
- **Aplikacja KSeF**: logowanie z captchą, 2–3 scriptowane porażki, formularz faktury z losowymi błędami walidacji, wygasaniem sesji, wysyłką
- **Spinaczek Skarbowy (Clippy)** — sarkastyczne komentarze, pojawia się losowo i po kliknięciu
- **10 losowych zdarzeń** — aktualizacje, telemarketer, sąsiad, syn, ZUS, blackout...
- **Aplikacje**: Notatnik, Kalkulator, Internet Eksplorator (6 stron parodii), Outlok Ekspress (skrzynka), GaduGadu (czat z żoną/synem/szefem), Winamp (4 hity disco polo), Saper (grywalny), Telefon (infolinia z 47-min oczekiwaniem), Ekspres do kawy, Eksplorator plików, Kosz
- **Detekcja mikrofonu** — krzyk podnosi stres (opcjonalne, wymaga zgody przeglądarki)
- **Zakończenia**: sukces, rage quit (stres 100%), emigracja (cierpliwość 0), bankructwo, spóźnienie 17:00, BSOD
- **Autentyczna polska absurdystyka** — parodie marek (JuTjub, Gugle, Alledrogo, Wykopki), urzędnicza nowomowa, GTU_XX „na wszelki wypadek"

## Architektura (legacy — patrz wyżej)

```
KSEF_GAME/
├── index.html
├── styles.css
├── src/           # aktualny kod
└── js/            # stary podział (archiwum)
```

## TODO (wersje następne)

- Akty 2-5 (korekta, kontrola skarbowa, JPK)
- 35+ osiągnięć z trackerem
- Prawdziwy audio (disco polo mp3, dźwięki XP)
- Drukarka, automat z kawą jako osobne mini-gry
- Więcej zdarzeń losowych i ścieżek dialogowych Clippy'ego
- Zapisywanie stanu (localStorage)

## Kontrola nad Januszem

- **Dwuklik** na ikonę pulpitu → otwórz aplikację
- **Menu Start** → wszystkie aplikacje
- **Przeciągnij tytuł okna** → przenieś
- **Kliknij Clippy'ego** → losowy komentarz
- **Kup kawę** → obniż stres (ale kosztuje)
- **Odbieraj pocztę i GG** → losowe zdarzenia
- **Idź na KSeF i wystaw fakturę przed 17:00** → cel gry

Powodzenia. Będzie Ci potrzebne.
