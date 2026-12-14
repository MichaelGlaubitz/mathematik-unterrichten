# Neugestaltung von mathematik-unterrichten.de (Dezember 2026)

Branch `neugestaltung`, abgezweigt von `kino-vorschau`. `main` und die Seite auf
GitHub Pages sind unverändert.

**Ansehen:** https://mu-vorschau.sternenpilger.de (eigener Container auf dem
Hostinger-VPS, `noindex`). Lokal: `npm run build && npx astro preview`.

## Kurz gesagt

Die bisherige Startseite war ein Film von rund 31.000 Pixeln Höhe, fast ganz
schwarz. Wer als Lehrkraft am Sonntagabend eine Stunde sucht, musste sehr weit
scrollen, bis etwas Brauchbares kam. Die neue Startseite zeigt nach einem
Bildschirm das, was die Seite ausmacht: eine echte diagnostische Frage, die
man selbst beantworten kann, und daneben ein mathematisches Bild, das sich
bewegt. Der Film bleibt erhalten und liegt jetzt unter `/film`.

## Was sich geändert hat und warum

### Startseite (`src/pages/index.astro`, neu)

Sie ist in Kapiteln aufgebaut. Jedes wird erst beim Scrollen eingeblendet,
nach der Grundregel „nie alles zugleich“.

1. **Bühne.** Der Titel „Gute Stunden sind kein Zufall.“ steht neben einer Suche
   mit Vorschlägen. Daneben zeigt ein Koordinatensystem die drei Fälle eines
   linearen Gleichungssystems: eine Lösung, keine, unendlich viele. Die
   Geraden laufen animiert in ihre Lage, und man kann zwischen den Fällen
   umschalten. Gestaltet nach `AGENTS.md`: beschriftete Achsen, Ticks,
   Pfeilspitzen, Zoom mit +/−.
2. **Diagnose in einer Minute.** Drei echte Einstiegsfragen aus den Stunden
   (Bruchaddition, Minus, Dezimalzahlen). Tippt man eine Antwort an, erscheint
   die Deutung aus dem Stundenmaterial: Welcher Gedanke steckt hinter diesem
   Fehler? Das ist der Kern der Seite, und er war bisher tief im Film versteckt.
3. **Was hier liegt.** Die Zahlen werden beim Bauen aus den Sammlungen gezählt,
   nicht von Hand eingetragen: 23 Stunden, 23 Themen, 20 Werkzeuge, 91
   Fehlvorstellungen.
4. **Das KLAR-Konzept.** Die vier Phasen im Wortlaut von `/konzept` und
   darunter die echte Zeitleiste einer Stunde (Gleichungssysteme, Klasse 9).
5. **Themen nach Klassenstufe**, mit der Zahl der Fehlvorstellungen je Thema.
6. **Sechs Werkzeuge** mit direktem Link.
7. **Wer hier schreibt.** Wortlaut aus `/ueber`.
8. **Suche** und der Weg zum Film.

Alle Texte stammen aus vorhandenem Material. Es ist nichts Unbelegtes
hinzugekommen. Die Bilder sind die vorhandenen fal.ai-Bilder aus
`public/bilder`, beschriftet mit „KI-generiert“.

### Schrift und Farbe (ganze Seite)

- Hausschriften überall: **Cormorant Garamond** für Überschriften,
  **Source Sans 3** für Fließtext und Bedienung (vorher Inter Tight und
  andere). Überschriften verwenden Normalziffern statt Mediävalziffern, sonst
  läse man „2o“ statt „20“.
- Die Wortmarke steht in Versalien mit weiter Laufweite:
  MATHEMATIK·UNTERRICHTEN, in Kopf, Fuß und Bühnenleiste.
- Die Klassenstufen-Signets haben keine grünen, blauen oder violetten Töne mehr.
  Sie folgen jetzt einer Skala aus Terrakotta, Graphit und Braun, passend zu den
  Hausfarben.
- Der Blitz-Emoji im „Schnellstart“-Knopf ist entfernt.

### Navigation

- Die Film-Seiten (`/stunden`, `/themen`, `/aufgaben` mit Unterseiten) hatten
  nur eine kurze Leiste. Neu ist ein **Menü** (`BuehnenMenue.astro`, natives
  `<dialog>`) mit Suche und allen Bereichen aus `src/lib/navigation.ts`.
  „Suche“ in der Leiste heißt dort jetzt „Werkzeuge“, denn die Suche steckt
  im Menü.
- Es gibt eine eigene **404-Seite** im Bühnen-Stil. Die 404-Seite von GitHub
  Pages lief auf dem Handy über den Rand.
- `/vorschau/kino` leitet auf `/film` weiter.

### Geprüft

- `npm run build`: 220 Seiten. Einzige Warnungen sind die schon vorhandenen
  KaTeX-Unicode-Warnungen.
- `npm run test`: 681 Tests bestanden. Es bleiben nur die 4 bekannten Fehler in
  `whiteboardRunden.test.ts`.
- Playwright bei 1280 und 390 px, 12 Seiten: kein seitliches Überlaufen, keine
  Skriptfehler. Die Kopfleisten wurden zusätzlich bei 360 und 320 px
  nachgemessen. Dieselben Prüfungen laufen auch gegen die Vorschau auf dem
  Server, und die Dateien dort sind byte-gleich mit `dist/` (690 Dateien). Geprüft sind auch die Bedienelemente: Graph umschalten, Zoom,
  Diagnose-Antworten, Reiter, Menü öffnen und schließen.

## Vorher / nachher

| | vorher | nachher |
|---|---|---|
| Start, Desktop | ![](docs/neugestaltung/vorher/start-1280.png) | ![](docs/neugestaltung/nachher/start-1280.png) |
| Start, Handy | ![](docs/neugestaltung/vorher/start-390.png) | ![](docs/neugestaltung/nachher/start-390.png) |
| Stunden | ![](docs/neugestaltung/vorher/stunden-1280.png) | ![](docs/neugestaltung/nachher/stunden-1280.png) |
| Werkzeuge | ![](docs/neugestaltung/vorher/werkzeuge-1280.png) | ![](docs/neugestaltung/nachher/werkzeuge-1280.png) |

Die ganze neue Startseite auf einen Blick:
[`docs/neugestaltung/nachher/start-ganz-1280.jpg`](docs/neugestaltung/nachher/start-ganz-1280.jpg)

## Entscheidungen, die ich allein getroffen habe

- **Der Film zieht nach `/film` um**, statt gelöscht zu werden. Er ist
  eindrucksvoll, aber als Startseite zu lang.
- **Die Vorschau läuft unter `mu-vorschau.sternenpilger.de`.** Für
  `*.sternenpilger.de` gibt es schon einen Wildcard-DNS-Eintrag auf den VPS.
  So ist die Seite sofort zu sehen, ohne dass am DNS von
  mathematik-unterrichten.de etwas geändert werden musste. Die Mail für die
  Domain läuft über webspace.bz und bleibt unberührt.
- **Die Hauptdomain ist auf dem VPS vorbereitet, aber ausgeschaltet**
  (`TE_MATHEMATIK`), bis der DNS umgestellt ist. Das schont das
  Let's-Encrypt-Kontingent.
- **Die Klassenseite `/k/` wird auf der Startseite nicht beworben.** Sie braucht
  den lokalen Dienst und funktioniert online nicht.

## Was offen ist

1. **Der Branch ist nicht auf GitHub.** `git push` scheiterte: Der Credential
   Manager hatte kein Terminal, das `gh`-Token ist abgelaufen, und SSH zu
   github.com wurde abgewiesen. Anmelden durfte ich mich nicht. Bitte einmal
   selbst ausführen:
   ```bash
   git push -u origin neugestaltung
   ```
   Mit dem Branch gehen auch die 2 noch nicht gepushten Commits von
   `kino-vorschau` nach GitHub.
2. **Hauptdomain umstellen**, wenn die Vorschau gefällt. Die Schritte stehen in
   `deploy/hostinger/LIESMICH.md`: nur die A-Einträge für @ und www ändern,
   dann `TE_MATHEMATIK=true`.
3. **Redaktion `/admin`.** Sie schreibt nach GitHub `main`, und GitHub Pages
   baut daraus. Läuft die Domain auf dem VPS, braucht es einen Abgleich, zum
   Beispiel eine GitHub Action, die nach dem Build per SSH hochlädt. Bis dahin
   gilt: `git pull`, `npm run build`, `bash deploy/hostinger/veroeffentlichen.sh`.
4. **Zusammenführen.** `neugestaltung` baut auf `kino-vorschau` auf. Erst
   `kino-vorschau`, dann `neugestaltung` nach `main` mergen, sobald beides
   passt. Danach baut GitHub Pages die neue Fassung auch dort.
5. **Weitere Seiten.** Die hellen Seiten (Konzept, Über, Blog, Werkzeuge) haben
   jetzt die Hausschriften, sind aber im Aufbau noch die alten. Kandidaten für
   die nächste Runde sind die Werkzeug-Übersicht (die Emoji-Chips dort fallen
   jetzt auf) und eigene Themenseiten. Bisher gibt es zu Themen nur Anker in
   `/themen/`.

## Zurück

- **Code:** `git switch kino-vorschau` (oder `main`). Der Branch
  `neugestaltung` kann einfach liegen bleiben.
- **Server:** siehe `deploy/hostinger/LIESMICH.md`, Abschnitt „Zurück“. Kurz:
  `docker compose rm -sf mathematik muvorschau` in `/srv/sites`, dann die
  beiden Dienst-Blöcke aus `docker-compose.yml` löschen. Die Sicherung
  `docker-compose.yml.vor-mathematik-2026-12-14_234410` ist der Stand direkt
  davor. Eine andere Sitzung hat in derselben Nacht den Dienst `sternbilder`
  eingetragen; er ist in dieser Sicherung enthalten. Sonst wurde auf dem
  Server nichts verändert, außer dem neuen Ordner
  `/srv/sites/mathematik-unterrichten` und den Sicherungen unter
  `/srv/upload-sicherungen/`.
