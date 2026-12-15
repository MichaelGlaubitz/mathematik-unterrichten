#!/usr/bin/env bash
# Lädt den fertigen Build (dist/) auf den Hostinger-VPS.
#
#   npm run build
#   bash deploy/hostinger/veroeffentlichen.sh            # hochladen (nur Geändertes)
#   bash deploy/hostinger/veroeffentlichen.sh --voll     # alles neu übertragen
#   bash deploy/hostinger/veroeffentlichen.sh --zurueck  # letzte Fassung wiederherstellen
#
# Ablauf: Die neue Fassung entsteht in /srv/sites/mathematik-unterrichten/html.neu.
# Gibt es schon eine Fassung, wird sie dorthin als Hardlink-Kopie übernommen
# (sofort, ohne Platz zu kosten). Übertragen werden nur Dateien, deren
# Prüfsumme sich geändert hat; geänderte und weggefallene Dateien werden vorher
# aus html.neu entfernt (nur der Link, die laufende Fassung bleibt unberührt).
# Erst wenn alles angekommen ist, wird getauscht: die bisherige Fassung wandert
# nach /srv/upload-sicherungen/<Zeitstempel>/, html.neu wird zu html. Der
# Container muss dafür nicht neu starten. Nichts wird gelöscht.
#
# dist/ während des Hochladens nicht neu bauen: tar bricht dann ab, und es wird
# nichts getauscht.
#
# Zugang: Host „vonglaubitz“ aus ~/.ssh/config (Schlüssel, kein Passwort).
set -euo pipefail
export LC_ALL=C

HOST="${MU_HOST:-vonglaubitz}"
ZIEL=/srv/sites/mathematik-unterrichten
SICHERUNG=/srv/upload-sicherungen
STEMPEL=$(date +%Y-%m-%d_%H%M%S)
SSH=(ssh -o BatchMode=yes "$HOST")
cd "$(dirname "$0")/../.."

if [ "${1:-}" = "--zurueck" ]; then
  "${SSH[@]}" "set -e
    LETZTE=\$(ls -1d $SICHERUNG/*/mathematik-unterrichten-html 2>/dev/null | sort | tail -1)
    [ -n \"\$LETZTE\" ] || { echo 'Keine Sicherung gefunden.'; exit 1; }
    mkdir -p $SICHERUNG/$STEMPEL
    mv $ZIEL/html $SICHERUNG/$STEMPEL/mathematik-unterrichten-html
    mv \"\$LETZTE\" $ZIEL/html
    echo \"Zurückgeholt: \$LETZTE (die ersetzte Fassung liegt in $SICHERUNG/$STEMPEL)\""
  exit 0
fi

[ -f dist/index.html ] || { echo "dist/ fehlt – erst npm run build"; exit 1; }
[ -f dist/404.html ] || { echo "dist/404.html fehlt – ist das der neue Build?"; exit 1; }

ARBEIT=$(mktemp -d)
trap 'rm -rf "$ARBEIT"' EXIT
# Prüfsummenliste „md5  ./pfad“, sortiert; das Windows-md5sum schreibt „md5 *./pfad“
pruefsummen() { find . -type f -print0 | xargs -0 -r md5sum | sed 's/^\([0-9a-f]\{32\}\) [ *]/\1  /' | sort; }

VORHANDEN=$("${SSH[@]}" "[ -d $ZIEL/html ] && echo ja || echo nein")
if [ "$VORHANDEN" = ja ] && [ "${1:-}" != "--voll" ]; then
  echo "Vergleiche mit der Fassung auf dem Server …"
  "${SSH[@]}" "set -e; rm -rf $ZIEL/html.neu; cp -al $ZIEL/html $ZIEL/html.neu
    cd $ZIEL/html.neu && find . -type f -print0 | xargs -0 -r md5sum" \
    | sed 's/^\([0-9a-f]\{32\}\) [ *]/\1  /' | sort > "$ARBEIT/server"
  (cd dist && pruefsummen) > "$ARBEIT/lokal"
  # Was lokal neu oder anders ist, wird übertragen; was auf dem Server anders
  # ist oder fehlt, fliegt vorher aus html.neu.
  comm -23 "$ARBEIT/lokal" "$ARBEIT/server" | cut -c35- > "$ARBEIT/senden"
  comm -13 "$ARBEIT/lokal" "$ARBEIT/server" | cut -c35- > "$ARBEIT/weg"
  echo "$(wc -l < "$ARBEIT/senden") Dateien zu übertragen, $(wc -l < "$ARBEIT/weg") alte Dateien zu ersetzen oder zu entfernen."
  if [ -s "$ARBEIT/weg" ]; then
    tr '\n' '\0' < "$ARBEIT/weg" | "${SSH[@]}" "cd $ZIEL/html.neu && xargs -0 -r rm -f --"
  fi
  if [ -s "$ARBEIT/senden" ]; then
    tr '\n' '\0' < "$ARBEIT/senden" > "$ARBEIT/senden0"
    tar -C dist --null -T "$ARBEIT/senden0" -czf - | "${SSH[@]}" "tar -C $ZIEL/html.neu -xzf -"
  fi
else
  echo "Übertrage dist/ ($(du -sh dist | cut -f1)) vollständig …"
  "${SSH[@]}" "mkdir -p $ZIEL && rm -rf $ZIEL/html.neu && mkdir $ZIEL/html.neu"
  tar -C dist -czf - . | "${SSH[@]}" "tar -C $ZIEL/html.neu -xzf -"
fi

# Dieselbe Sperre wie der Abgleich-Timer (abgleich.sh), damit nie zwei zugleich tauschen.
"${SSH[@]}" "set -e
  exec 9>/run/mu-abgleich.lock; flock -w 600 9
  find $ZIEL/html.neu -type d ! -perm 755 -exec chmod 755 {} +
  find $ZIEL/html.neu -type f ! -perm 644 -exec chmod 644 {} +
  [ -f $ZIEL/html.neu/index.html ] || { echo 'Übertragung unvollständig – nichts getauscht.'; exit 1; }
  if [ -d $ZIEL/html ]; then
    mkdir -p $SICHERUNG/$STEMPEL
    mv $ZIEL/html $SICHERUNG/$STEMPEL/mathematik-unterrichten-html
    echo 'Bisherige Fassung gesichert: $SICHERUNG/$STEMPEL/mathematik-unterrichten-html'
  fi
  mv $ZIEL/html.neu $ZIEL/html
  echo 'Neue Fassung liegt in $ZIEL/html.'
  curl -s -o /dev/null -w 'Prüfung 127.0.0.1:8070 -> %{http_code}\n' -H 'Host: mathematik-unterrichten.de' http://127.0.0.1:8070/ || true"
