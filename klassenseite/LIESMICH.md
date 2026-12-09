# Klassenseite

Eine Lehrkraft stellt auf der Startseite („Für meine Klasse“) eine Seite für
ihre Klasse zusammen: Thema wählen, Bausteine an- oder abwählen, fertig. Die
Schüler öffnen sie über einen QR-Code oder unter `mathematik-unterrichten.de/k`
mit einem vierstelligen Code.

## Was wo liegt

| Datei | Zweck |
| --- | --- |
| `kern.mjs` | die ganze Logik, einmal |
| `worker.mjs` | Cloudflare Worker: ein Durable Object je Seite, Wecker nach drei Tagen |
| `lokal.mjs` | Node-Zwilling zum Ausprobieren ohne Cloudflare (Port 8741) |
| `pruefe.mjs` | Prüfung des Kerns (`node pruefe.mjs`) |
| `../src/pages/k/index.astro` | die Schülerseite |
| `../src/pages/k/daten/[thema].json.ts` | Inhalte je Thema, zur Bauzeit gesetzt |
| `../src/lib/klassenseite.ts` | was Baukasten und Schülerseite teilen |

## Was gespeichert wird

Je Seite: Thema, die Kennungen der gewählten Bausteine, ob Lösungen gezeigt
werden, ein frei gewählter Kurzname (z. B. „7b“, höchstens 16 Zeichen) und ein
Prüfwert des Löschschlüssels. Keine Namen, keine Antworten, keine Anmeldung,
keine IP-Adressen. Die Schüler schicken nichts. Nach drei Tagen löscht sich die
Seite selbst (Wecker im Durable Object).

Der Dienst nimmt keine Adressen und keinen freien Text außer dem Kurznamen an;
die Schülerseite baut jeden Link selbst. So taugt er weder als Linkverkürzer
noch für fremde Inhalte.

## Ausprobieren

    node klassenseite/lokal.mjs      # Dienst auf Port 8741
    npm run build && npx astro preview --host

Ohne `PUBLIC_KLASSENSEITE_URL` nimmt die Seite den Dienst auf demselben Rechner,
aber nur unter localhost oder einer Heimnetz-Adresse.

## Ausrollen (einmalig, an Ihrem Rechner)

    cd klassenseite
    npx wrangler login
    npx wrangler deploy

Die Adresse, die wrangler nennt, gehört als `PUBLIC_KLASSENSEITE_URL` in `.env`
(und in die Umgebung des Seitenbaus). Ein Secret braucht der Dienst nicht.

Vorher: Abschnitt zum Dienst in `src/pages/datenschutz.astro` ergänzen.

## Noch offen

Längere Haltbarkeit mit Konto (Stufe 2).
