# KSeF — Symulator Biurokracji — Deployment

Pełna instrukcja wdrożenia gry na VPS pod domeną **`ksef.atlashc.pl`**.

Zakładamy, że na serwerze masz już zainstalowane:

- **Nginx**
- **Certbot** (`python3-certbot-nginx`)

Wgrywanie plików: **WinSCP** (Windows → VPS przez SFTP).

Gra jest **w 100% statyczna** (HTML + CSS + JS, zero backendu, zero bazy). Nginx serwuje pliki — i tyle.

---

## Spis treści

1. [Wymagania wstępne](#1-wymagania-wstępne)
2. [DNS — ustaw rekord A](#2-dns--ustaw-rekord-a)
3. [Katalog gry na VPS](#3-katalog-gry-na-vps)
4. [Wgrywanie plików przez WinSCP](#4-wgrywanie-plików-przez-winscp)
5. [Uprawnienia plików](#5-uprawnienia-plików)
6. [Konfiguracja Nginx](#6-konfiguracja-nginx)
7. [Certyfikat HTTPS przez Certbot](#7-certyfikat-https-przez-certbot)
8. [Test końcowy](#8-test-końcowy)
9. [Aktualizacja gry](#9-aktualizacja-gry)
10. [Konfiguracja Spotify (opcjonalne)](#10-konfiguracja-spotify-opcjonalne)
11. [Troubleshooting](#11-troubleshooting)
12. [TL;DR](#12-tldr)

---

## 1. Wymagania wstępne

### Lokalnie (Windows)

- **WinSCP** — pobierz z https://winscp.net/eng/download.php
- Klucz SSH lub hasło do VPS
- Katalog z grą: `C:\Users\Awski\Desktop\KSEF_GAME\`

### Na VPS

- Ubuntu / Debian
- Nginx działa: `sudo systemctl status nginx`
- Certbot zainstalowany: `certbot --version`
- Otwarte porty 80 i 443 (firewall lokalny + ewentualny firewall dostawcy)

Sprawdź:

```bash
sudo ss -tlnp | grep -E ':80|:443'
sudo ufw status
```

---

## 2. DNS — ustaw rekord A

W panelu rejestratora domeny **`atlashc.pl`** dodaj rekord:

| Typ | Nazwa | Wartość       | TTL  |
|-----|-------|---------------|------|
| A   | ksef  | `IP_TWOJEGO_VPS` | 3600 |

Sprawdź propagację z lokalnej maszyny (PowerShell):

```powershell
nslookup ksef.atlashc.pl
```

Powinno zwrócić IP twojego VPS. Jeśli nie — odczekaj do 1h. Bez działającego DNS Certbot nie wystawi certyfikatu.

---

## 3. Katalog gry na VPS

Zaloguj się przez SSH:

```bash
ssh user@ksef.atlashc.pl
# albo: ssh user@IP_VPS
```

Stwórz katalog i przejmij własność:

```bash
sudo mkdir -p /var/www/ksef
sudo chown -R $USER:$USER /var/www/ksef
```

> Trzymanie własności u zwykłego użytkownika ułatwia upload przez WinSCP. Po wgraniu zmienimy właściciela na `www-data` (sekcja 5).

---

## 4. Wgrywanie plików przez WinSCP

### 4.1. Połączenie

Otwórz WinSCP → **New Site**:

| Pole       | Wartość                          |
|------------|----------------------------------|
| Protocol   | **SFTP**                         |
| Host name  | `ksef.atlashc.pl` (lub IP VPS)   |
| Port       | `22`                             |
| User name  | twój login SSH                   |
| Password   | hasło (lub klucz: *Advanced → SSH → Authentication → Private key file*) |

Kliknij **Save** → **Login**.

### 4.2. Upload plików

W oknie WinSCP:

- **Lewy panel** (lokalny): przejdź do `C:\Users\Awski\Desktop\KSEF_GAME\`
- **Prawy panel** (zdalny): przejdź do `/var/www/ksef/`

Zaznacz w lewym panelu wszystkie pliki gry (**Ctrl+A**) i przeciągnij na prawy panel (lub **F5**).

**Co wgrać:**

```
index.html
styles.css
game.js
MUSIC.md
README.md
README_FINAL.md
music/                  ← cały folder, jeśli masz mp3
```

**Czego NIE wgrywać:**

- `.git/` (jeśli istnieje)
- `node_modules/` (nie ma w tym projekcie)
- żadnych plików tymczasowych

### 4.3. Weryfikacja

Po SSH:

```bash
ls -la /var/www/ksef
```

Powinieneś zobaczyć `index.html`, `styles.css`, `game.js`, etc.

---

## 5. Uprawnienia plików

Po wgraniu ustaw właściciela na `www-data` (użytkownik Nginxa):

```bash
sudo chown -R www-data:www-data /var/www/ksef
sudo find /var/www/ksef -type d -exec chmod 755 {} \;
sudo find /var/www/ksef -type f -exec chmod 644 {} \;
```

> Jeśli będziesz wgrywać kolejne wersje przez WinSCP — przed uploadem zrób na chwilę `sudo chown -R $USER:$USER /var/www/ksef`, a po uploadzie znów wróć do `www-data`. Albo skonfiguruj WinSCP, żeby logował się od razu jako `www-data` (mniej wygodne).

---

## 6. Konfiguracja Nginx

Stwórz plik konfiguracji:

```bash
sudo nano /etc/nginx/sites-available/ksef.atlashc.pl
```

Wklej **dokładnie to**:

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name ksef.atlashc.pl;

    root /var/www/ksef;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }

    # Cache zasobów statycznych
    location ~* \.(?:css|js|mp3|wav|ogg|png|jpg|jpeg|gif|svg|webp|ico|woff2?)$ {
        expires 7d;
        add_header Cache-Control "public, immutable";
    }

    # Gzip dla tekstowych
    gzip on;
    gzip_vary on;
    gzip_types text/plain text/css application/javascript application/json image/svg+xml;
    gzip_min_length 1024;

    # Nagłówki bezpieczeństwa
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Permissions-Policy "microphone=(self)" always;

    # Logi
    access_log /var/log/nginx/ksef.access.log;
    error_log  /var/log/nginx/ksef.error.log;
}
```

Aktywuj konfigurację i przeładuj Nginx:

```bash
sudo ln -s /etc/nginx/sites-available/ksef.atlashc.pl /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

Test po HTTP (przed certyfikatem):

```bash
curl -I http://ksef.atlashc.pl
```

Powinno zwrócić `HTTP/1.1 200 OK`.

---

## 7. Certyfikat HTTPS przez Certbot

Wystaw certyfikat Let's Encrypt z automatyczną konfiguracją Nginxa:

```bash
sudo certbot --nginx -d ksef.atlashc.pl
```

Certbot zapyta o:

1. **E-mail** (do powiadomień o wygaśnięciu) — podaj prawdziwy
2. **Zgoda na ToS** — `A` (Agree)
3. **Newsletter EFF** — `Y` lub `N`, do wyboru
4. **Redirect HTTP → HTTPS** — wybierz **`2: Redirect`**

Certbot automatycznie zmodyfikuje twój plik `/etc/nginx/sites-available/ksef.atlashc.pl`, dodając:

- blok `listen 443 ssl`
- ścieżki do certyfikatu
- redirect z portu 80 na 443

Auto-renewal jest już skonfigurowany przez systemd timer:

```bash
sudo systemctl status certbot.timer
sudo certbot renew --dry-run     # test odnowienia (nic nie odnawia naprawdę)
```

---

## 8. Test końcowy

```bash
curl -I https://ksef.atlashc.pl
```

Oczekiwane: `HTTP/2 200`.

Otwórz w przeglądarce: **https://ksef.atlashc.pl**

Sprawdź:

- ✅ Kłódeczka w pasku adresu (HTTPS działa)
- ✅ Boot screen → intro → gra startuje
- ✅ Przełącznik 🇵🇱 / 🇬🇧 w intro działa
- ✅ Otwierają się okna (Outlook, KSeF, Winamp)
- ✅ `F12` → Console: brak czerwonych errorów

Jeśli chcesz testować mikrofon (krzyk → stres) — przeglądarka poprosi o pozwolenie. Działa tylko po HTTPS.

---

## 9. Aktualizacja gry

Gdy zmienisz kod lokalnie i chcesz zaktualizować VPS:

### Przez WinSCP

1. Połącz się z VPS
2. **Przed uploadem** (przez SSH) odzyskaj prawa zapisu:
   ```bash
   sudo chown -R $USER:$USER /var/www/ksef
   ```
3. W WinSCP wgraj zmienione pliki (możesz użyć **Synchronize** — `Commands → Synchronize` → tryb *Remote*, źródło lokalne → cel zdalny)
4. **Po uploadzie** przywróć właściciela:
   ```bash
   sudo chown -R www-data:www-data /var/www/ksef
   ```

### Wymuś odświeżenie cache

Pliki `.css` / `.js` są cachowane 7 dni (zgodnie z konfiguracją Nginx). Po zmianach:

- **Ty**: `Ctrl+Shift+R` w przeglądarce
- **Inni gracze**: poczekają 7 dni na wygaśnięcie cache, **albo** możesz wymusić rebust przez query string w `index.html`:
  ```html
  <link rel="stylesheet" href="styles.css?v=2">
  <script src="game.js?v=2"></script>
  ```
  Inkrementuj `v=2` przy każdym deployu.

> Restart Nginxa **NIE** jest potrzebny — pliki statyczne są podawane na bieżąco.

---

## 10. Konfiguracja Spotify (opcjonalne)

Bez tego gra normalnie działa — Winamp po prostu nie pokaże panelu Spotify.

OAuth flow odbywa się przez **dedykowaną podstronę** `spotify-callback.html` (jest już w katalogu projektu — wgrywa się razem z grą).

### Krok po kroku

1. Wejdź na https://developer.spotify.com/dashboard → **Create app**
2. **Settings → Redirect URIs** → dodaj **dokładnie**:
   ```
   https://ksef.atlashc.pl/spotify-callback.html
   ```
   (z ukośnikiem nie ma — to jest plik, nie katalog)
3. Skopiuj **Client ID** ze strony aplikacji
4. W lokalnym `game.js` znajdź stałą `SPOTIFY_CLIENT_ID` i wklej swój ID:
   ```js
   const SPOTIFY_CLIENT_ID = "twoj-client-id-tutaj";
   ```
5. Otwórz `spotify-callback.html` i **wklej to samo Client ID** w stałej `SPOTIFY_CLIENT_ID` (na początku skryptu — musi być zsynchronizowane z `game.js`)
6. Wgraj **oba pliki** (`game.js` + `spotify-callback.html`) na VPS (sekcja 9)
7. Sprawdź dostępność callbacka:
   ```bash
   curl -I https://ksef.atlashc.pl/spotify-callback.html
   ```
   Powinno zwrócić `HTTP/2 200`.

### Jak to działa

1. Gracz w grze klika **Connect Spotify** → przeglądarka leci na `accounts.spotify.com`
2. Po zalogowaniu Spotify przekierowuje na `https://ksef.atlashc.pl/spotify-callback.html?code=...`
3. Callback page wymienia `code` na `access_token` (PKCE flow), zapisuje w `localStorage`
4. Po 3 sekundach automatyczny redirect na `/` — gra wczytuje token z localStorage i łączy się z SDK
5. Gracz widzi toast "✓ Połączono ze Spotify!" w grze

### Wymagania

- **HTTPS** (już masz, Certbot)
- Konto **Spotify Premium** po stronie gracza (SDK nie odtwarza bez Premium)
- `spotify-callback.html` musi być pod tym samym originem co gra (ten sam `localStorage`)

---

## 11. Troubleshooting

### `403 Forbidden` w przeglądarce

```bash
sudo chown -R www-data:www-data /var/www/ksef
sudo chmod -R 755 /var/www/ksef
ls -la /var/www/ksef/index.html
```

`index.html` musi istnieć i być czytelny dla `www-data`.

### `502 Bad Gateway`

To bardzo dziwne dla statycznej strony — zwykle oznacza, że Nginx próbuje proxy na nieistniejący backend. Sprawdź czy nie masz w konfiguracji `proxy_pass`.

```bash
sudo nginx -t
sudo journalctl -u nginx -n 50
sudo tail -50 /var/log/nginx/ksef.error.log
```

### `404 Not Found` na stronie głównej

```bash
ls /var/www/ksef
```

Musi być `index.html` w katalogu głównym (nie `KSEF_GAME/index.html`!). Jeśli WinSCP wgrał cały folder zamiast jego zawartości:

```bash
sudo mv /var/www/ksef/KSEF_GAME/* /var/www/ksef/
sudo rm -rf /var/www/ksef/KSEF_GAME
sudo chown -R www-data:www-data /var/www/ksef
```

### Certbot: `DNS problem: NXDOMAIN`

DNS jeszcze się nie spropagował lub rekord A nie istnieje. Sprawdź:

```bash
dig +short ksef.atlashc.pl
```

Jeśli pusto — popraw rekord A u rejestratora i poczekaj. Powtórz `sudo certbot --nginx -d ksef.atlashc.pl`.

### Certbot: `Connection refused on port 80`

Certbot potrzebuje portu 80 do challenge HTTP-01. Sprawdź:

```bash
sudo ufw status                                 # firewall lokalny
sudo ss -tlnp | grep ':80'                      # czy Nginx słucha
curl -I http://ksef.atlashc.pl                  # czy działa z zewnątrz
```

Jeśli używasz dodatkowego firewalla od dostawcy VPS (Hetzner Cloud Firewall, AWS Security Group itp.) — otwórz tam też porty 80 i 443.

### Gra ładuje się ale nie startuje (czarny ekran)

`F12` → **Console**:

- `404 game.js` / `404 styles.css` → brakujący plik, zobacz `ls /var/www/ksef`
- `Refused to apply style ... MIME type` → Nginx nie rozpoznaje typu, sprawdź `/etc/nginx/mime.types` (powinno być domyślnie OK)
- Inne błędy JS → wyślij zrzut

### Mikrofon nie działa

- Działa tylko na **HTTPS** lub `localhost`
- Gracz musi zezwolić w pasku adresu (kłódka → Site settings → Microphone)

### Logi w czasie rzeczywistym

```bash
sudo tail -f /var/log/nginx/ksef.access.log /var/log/nginx/ksef.error.log
```

---

## 12. TL;DR

```bash
# 1. SSH na VPS
ssh user@ksef.atlashc.pl

# 2. Katalog
sudo mkdir -p /var/www/ksef && sudo chown -R $USER:$USER /var/www/ksef

# 3. Z Windowsa: WinSCP → SFTP → ksef.atlashc.pl:22 → wgraj wszystko z
#    C:\Users\Awski\Desktop\KSEF_GAME\*  do  /var/www/ksef/

# 4. Uprawnienia
sudo chown -R www-data:www-data /var/www/ksef
sudo find /var/www/ksef -type d -exec chmod 755 {} \;
sudo find /var/www/ksef -type f -exec chmod 644 {} \;

# 5. Konfig Nginx (sekcja 6)
sudo nano /etc/nginx/sites-available/ksef.atlashc.pl
sudo ln -s /etc/nginx/sites-available/ksef.atlashc.pl /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx

# 6. HTTPS
sudo certbot --nginx -d ksef.atlashc.pl

# 7. Otwórz https://ksef.atlashc.pl i graj
```

---

Powodzenia. Będzie Ci potrzebne.
