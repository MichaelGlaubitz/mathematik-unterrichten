#!/usr/bin/env bash
# Lädt den fertigen Build (dist/) auf den Hostinger-VPS.
#
#   npm run build
#   bash deploy/hostinger/veroeffentlichen.sh            # hochladen
#   bash deploy/hostinger/veroeffentlichen.sh --zurueck  # letzte Fassung wiederherstellen
#
# Ablauf: dist/ wird als tar nach /srv/sites/mathematik-unterrichten/html.neu
# übertragen. Erst wenn das vollständig angekommen ist, wird getauscht: die
# bisherige Fassung wandert nach /srv/upload-sicherungen/<Zeitstempel>/ (auf
# derselben Platte, also ohne Kopieren), html.neu wird zu html. Der Container
# muss dafür nicht neu starten. Nichts wird gelöscht.
#
# Zugang: Host „vonglaubitz“ aus ~/.ssh/config (Schlüssel, kein Passwort).
set -euo pipefail

HOST="${MU_HOST:-vonglaubitz}"
ZIEL=/srv/sites/mathematik-unterrichten
SICHERUNG=/srv/upload-sicherungen
STEMPEL=$(date +%Y-%m-%d_%H%M%S)
cd "$(dirname "$0")/../.."

if [ "${1:-}" = "--zurueck" ]; then
  ssh -o BatchMode=yes "$HOST" "set -e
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

echo "Übertrage dist/ ($(du -sh dist | cut -f1)) nach $HOST:$ZIEL/html.neu …"
ssh -o BatchMode=yes "$HOST" "mkdir -p $ZIEL && rm -rf $ZIEL/html.neu && mkdir $ZIEL/html.neu"
tar -C dist -czf - . | ssh -o BatchMode=yes "$HOST" "tar -C $ZIEL/html.neu -xzf - && find $ZIEL/html.neu -type d -exec chmod 755 {} + && find $ZIEL/html.neu -type f -exec chmod 644 {} +"

ssh -o BatchMode=yes "$HOST" "set -e
  [ -f $ZIEL/html.neu/index.html ] || { echo 'Übertragung unvollständig – nichts getauscht.'; exit 1; }
  if [ -d $ZIEL/html ]; then
    mkdir -p $SICHERUNG/$STEMPEL
    mv $ZIEL/html $SICHERUNG/$STEMPEL/mathematik-unterrichten-html
    echo 'Bisherige Fassung gesichert: $SICHERUNG/$STEMPEL/mathematik-unterrichten-html'
  fi
  mv $ZIEL/html.neu $ZIEL/html
  echo 'Neue Fassung liegt in $ZIEL/html.'
  curl -s -o /dev/null -w 'Prüfung 127.0.0.1:8070 -> %{http_code}\n' -H 'Host: mathematik-unterrichten.de' http://127.0.0.1:8070/ || true"
