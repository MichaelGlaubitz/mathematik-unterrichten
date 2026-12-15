# mathematik-unterrichten.de auf dem Hostinger-VPS

Stand: 15.12.2026. Die neugestaltete Seite liegt auf dem VPS (`72.62.150.219`,
SSH-Alias `vonglaubitz`) und ist als **Vorschau** erreichbar:

**https://mu-vorschau.sternenpilger.de**

**Seit 15.12.2026 läuft auch https://mathematik-unterrichten.de hier.** Bei
INWX zeigen die A-Einträge für `@` und `www` auf `72.62.150.219` (MX und TXT
unverändert), in `/srv/sites/.env` steht `TE_MATHEMATIK=true` (Sicherung davor:
`/srv/sites/.env.vor-mathematik-<Zeitstempel>`). Das Zertifikat von Let's
Encrypt deckt beide Namen ab; Traefik verlängert es selbst.

**Wichtig:** Ein Push nach `main` veröffentlicht nicht mehr. GitHub Pages baut
weiter, erreicht die Domain aber nicht. Neue Dateien sind erst nach
`veroeffentlichen.sh` live (siehe unten), bis ein automatischer Abgleich
eingerichtet ist.

Die Vorschau sendet `X-Robots-Tag: noindex`, die Hauptdomain nicht.

## Was wo liegt

| Was | Wo |
|---|---|
| Dateien der Seite | `/srv/sites/mathematik-unterrichten/html/` |
| nginx-Einstellungen | `/srv/sites/mathematik-unterrichten/nginx.conf` (Vorlage: `deploy/hostinger/nginx.conf`) |
| Dienste | `mathematik` und `muvorschau` in `/srv/sites/docker-compose.yml` (Vorlage: `deploy/hostinger/compose-dienst.yml`) |
| Sicherung der Compose-Datei | `/srv/sites/docker-compose.yml.vor-mathematik-2026-12-14_234410` (Stand direkt vor dem Einfügen, mit dem Dienst `sternbilder`; die ältere Sicherung `…_233646` ist acht Minuten älter und hat `sternbilder` noch nicht, also nicht die zum Zurückkopieren) |
| Frühere Fassungen der Seite | `/srv/upload-sicherungen/<Zeitstempel>/mathematik-unterrichten-html/` |

Beide Dienste sind nginx-Container auf denselben Dateien. `muvorschau` hört auf
die Vorschau-Adresse. `mathematik` hört auf die Hauptdomain, ist bei Traefik
aber **ausgeschaltet** (`TE_MATHEMATIK` nicht gesetzt, also `false`). So wird
kein Let's-Encrypt-Zertifikat für eine Domain angefordert, die noch nicht
hierher zeigt.

## Neue Fassung hochladen

```bash
npm run build
bash deploy/hostinger/veroeffentlichen.sh
```

Das Skript übernimmt die laufende Fassung als Hardlink-Kopie nach `html.neu`,
überträgt nur Dateien mit geänderter Prüfsumme (meist unter einer Minute;
`--voll` überträgt alle 347 MB, etwa sechs Minuten), legt die bisherige
Fassung nach `/srv/upload-sicherungen/<Zeitstempel>/` und tauscht dann um.
Ein Neustart ist nicht nötig. Während des Hochladens `dist/` nicht neu bauen. Die letzte Fassung holt man zurück mit:

```bash
bash deploy/hostinger/veroeffentlichen.sh --zurueck
```

## Die Hauptdomain umstellen (wenn die Vorschau gefällt)

1. **DNS beim Registrar** der Domain (die Zone liegt als Kopie unter
   `/root/umzug/ziel/mathematik-unterrichten.de.zone`):
   - `@` A → `72.62.150.219` (statt der vier GitHub-Adressen 185.199.108.153 bis
     185.199.111.153; alle vier ersetzen)
   - `www` A → `72.62.150.219` (statt CNAME `michaelglaubitz.github.io`)
   - **MX- und TXT-Einträge nicht anfassen.** Die Mail läuft über webspace.bz.
2. Warten, bis der DNS umgestellt ist:
   ```bash
   dig +short mathematik-unterrichten.de
   ```
   Es soll nur noch `72.62.150.219` kommen.
3. Auf dem VPS einschalten:
   ```bash
   ssh vonglaubitz
   ```
   ```bash
   cd /srv/sites && echo 'TE_MATHEMATIK=true' >> .env && docker compose up -d mathematik
   ```
   Traefik holt dann das Zertifikat; nach etwa einer Minute ist
   https://mathematik-unterrichten.de die neue Seite.
4. GitHub Pages abschalten ist danach **nicht** nötig; es schadet nicht, wenn es
   weiterläuft. Aber: Die Redaktion unter `/admin` schreibt nach GitHub `main`,
   und daraus baut GitHub Pages. Auf dem VPS kommt eine solche Änderung erst an,
   wenn jemand lokal `git pull`, `npm run build` und `veroeffentlichen.sh`
   ausführt. Wer den VPS dauerhaft nutzen will, braucht dafür noch einen
   Abgleich (zum Beispiel eine GitHub Action, die per SSH hochlädt).

## Zurück

- **Nur die Vorschau abschalten:** `docker compose stop muvorschau` in `/srv/sites`.
- **Hauptdomain zurück zu GitHub Pages:** In `.env` `TE_MATHEMATIK=false` setzen,
  `docker compose up -d mathematik`, die DNS-Einträge aus Schritt 1 zurückstellen.
- **Alles rückgängig:** `docker compose rm -sf mathematik muvorschau`, dann die
  beiden Blöcke `mathematik:` und `muvorschau:` (mit ihrem Kommentar davor) aus
  `/srv/sites/docker-compose.yml` löschen. Das ist sicherer als die Sicherung
  zurückzukopieren, weil andere Sitzungen die Datei inzwischen weiter geändert
  haben können. Ist sie seitdem unverändert, geht auch:
  ```bash
  cp /srv/sites/docker-compose.yml.vor-mathematik-2026-12-14_234410 /srv/sites/docker-compose.yml
  ```
  Der Ordner `/srv/sites/mathematik-unterrichten` kann bleiben; er stört nichts.

## Falls die Seite doch auf einen Hostinger-Webspace soll

Dann gehört der Inhalt von `dist/` nach `public_html`, zusammen mit
`deploy/hostinger/.htaccess` (404-Seite, https, www-Weiterleitung, Caching).
Vorher den bisherigen Inhalt von `public_html` im Dateimanager als ZIP sichern.
