#!/usr/bin/env bash
# mu-abgleich: hält mathematik-unterrichten.de auf dem Stand von GitHub main.
#
# Läuft auf dem VPS als systemd-Timer (mu-abgleich.timer, alle 5 Minuten).
# Gibt es auf main einen neuen Commit, wird er geholt, in einem Node-Container
# gebaut und veröffentlicht – genauso wie veroeffentlichen.sh: neue Fassung in
# html.neu (Hardlink-Kopie + rsync), bisherige nach /srv/upload-sicherungen/,
# dann tauschen. Schlägt der Build fehl, bleibt die laufende Seite stehen.
#
#   /usr/local/bin/mu-abgleich                 # nur wenn main neu ist
#   /usr/local/bin/mu-abgleich --erzwingen     # auch ohne neuen Commit
#   MU_TROCKEN=1 MU_ZWEIG=neugestaltung /usr/local/bin/mu-abgleich --erzwingen
#                                              # nur bauen, nichts tauschen
#   journalctl -u mu-abgleich -n 50            # Protokoll
#
# Schutz: Enthält der Zweig die Neugestaltung nicht (src/pages/film.astro,
# deploy/hostinger/nginx.conf), wird nichts veröffentlicht – sonst käme die
# alte Startseite zurück.
#
# Das Repo ist öffentlich; es werden keine Zugangsdaten gebraucht. Öffentliche
# Build-Werte (PUBLIC_GA_ID usw.) stehen in /srv/mu-abgleich/build.env.
set -euo pipefail

REPO_URL=https://github.com/MichaelGlaubitz/mathematik-unterrichten.git
ZWEIG="${MU_ZWEIG:-main}"
TROCKEN="${MU_TROCKEN:-0}"
BASIS=/srv/mu-abgleich
QUELLE=$BASIS/repo
ZIEL=/srv/sites/mathematik-unterrichten
SICHERUNG=/srv/upload-sicherungen
STAND=$BASIS/stand-$ZWEIG
NODE_BILD=node:20-bookworm-slim

exec 9>/run/mu-abgleich.lock
flock -n 9 || { echo "Läuft schon – übersprungen."; exit 0; }

mkdir -p "$BASIS"
[ -d "$QUELLE/.git" ] || git clone --quiet "$REPO_URL" "$QUELLE"
cd "$QUELLE"
git fetch --quiet origin "$ZWEIG"
NEU=$(git rev-parse FETCH_HEAD)
ALT=$(cat "$STAND" 2>/dev/null || true)
if [ "$NEU" = "$ALT" ] && [ "${1:-}" != "--erzwingen" ]; then exit 0; fi
# Jeder Commit wird nur einmal versucht (auch wenn der Build scheitert);
# erneut mit --erzwingen.
[ "$TROCKEN" = 1 ] || echo "$NEU" > "$STAND"

echo "$ZWEIG: $(git log -1 --format='%h %s' "$NEU")"
git checkout --quiet --force --detach "$NEU"
git clean -fdxq -e node_modules

if [ ! -f src/pages/film.astro ] || [ ! -f deploy/hostinger/nginx.conf ]; then
  echo "$ZWEIG enthält die Neugestaltung noch nicht – nichts veröffentlicht."
  exit 0
fi

LOCK=$(sha1sum package-lock.json | cut -c1-40)
if [ ! -d node_modules ] || [ "$(cat "$BASIS/lock-stand" 2>/dev/null)" != "$LOCK" ]; then
  echo "Installiere Abhängigkeiten …"
  docker run --rm -v "$QUELLE":/app -w /app "$NODE_BILD" npm ci --no-audit --no-fund --loglevel=error
  echo "$LOCK" > "$BASIS/lock-stand"
fi

echo "Baue …"
UMGEBUNG=()
[ -f "$BASIS/build.env" ] && UMGEBUNG=(--env-file "$BASIS/build.env")
docker run --rm "${UMGEBUNG[@]}" -e ASTRO_TELEMETRY_DISABLED=1 \
  -v "$QUELLE":/app -w /app "$NODE_BILD" npx --no-install astro build > "$BASIS/letzter-build.log" 2>&1 \
  || { echo "Build fehlgeschlagen – Seite unverändert. Siehe $BASIS/letzter-build.log"; tail -20 "$BASIS/letzter-build.log"; exit 1; }
grep -E "page\(s\) built" "$BASIS/letzter-build.log" | tail -1 || true

[ -f dist/index.html ] && [ -f dist/404.html ] || { echo "dist unvollständig – nichts getauscht."; exit 1; }

if [ "$TROCKEN" = 1 ]; then
  echo "Trockenlauf: gebaut, nicht veröffentlicht ($(find dist -type f | wc -l) Dateien)."
  exit 0
fi

STEMPEL=$(date +%Y-%m-%d_%H%M%S)
rm -rf "$ZIEL/html.neu"
if [ -d "$ZIEL/html" ]; then cp -al "$ZIEL/html" "$ZIEL/html.neu"; else mkdir -p "$ZIEL/html.neu"; fi
# rsync schreibt geänderte Dateien neu (kein --inplace): die Hardlinks der
# laufenden Fassung bleiben unberührt.
rsync -a --delete --checksum --chmod=D755,F644 dist/ "$ZIEL/html.neu/"
if [ -d "$ZIEL/html" ]; then
  mkdir -p "$SICHERUNG/$STEMPEL"
  mv "$ZIEL/html" "$SICHERUNG/$STEMPEL/mathematik-unterrichten-html"
fi
mv "$ZIEL/html.neu" "$ZIEL/html"
echo "Veröffentlicht: $(git log -1 --format='%h' "$NEU"); bisherige Fassung in $SICHERUNG/$STEMPEL"
curl -s -o /dev/null -w 'Prüfung -> %{http_code}\n' -H 'Host: mathematik-unterrichten.de' http://127.0.0.1:8070/ || true
