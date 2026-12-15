# Entschlackung von mathematik-unterrichten.de (15. Dezember 2026)

Branch `entschlackt`, abgezweigt von `neugestaltung` (Stand `main` vom 15.12.).
Der Auftrag: Die Seite ist zu schwer. Leichter machen, ohne Qualität zu verlieren,
und sie so anbieten, wie Lehrkräfte sie benutzen.

## Kurz gesagt

Wer die Seite öffnet, will eins von vier Dingen: ein Thema nachschlagen, eine
fertige Stunde, Aufgaben oder ein Werkzeug für den Beamer. Diese vier Wege
stehen jetzt in der Kopfleiste, auf der Startseite und in der Suche, und jede
Zielseite ist eine ruhige Liste statt einer langen Bühne. Inhalt ist keiner
weggefallen, alle Adressen gelten weiter.

## Was sich geändert hat

**Ein Design für alles** (`src/styles/papier.css`, Klassen `p-…`): Papiergrund,
Haarlinien statt Karten, eine Akzentfarbe (Terrakotta), Cormorant für Titel,
Source Sans für Bedienung, Baskerville für Lesetext. Hell ist Standard, dunkel
gibt es über den Schalter in der Kopfleiste. Keine Einblend-Animationen, keine
Fotoköpfe, keine Bühnen im Lesebereich.

**Kopfleiste und Suche** (`Header.astro`, `Sofortsuche.astro`,
`src/lib/navigation.ts`): vier Hauptpunkte, alles Übrige unter „Mehr“. Die
Suche antwortet beim Tippen und führt direkt zur Stunde, zum Thema oder zum
Werkzeug.

**Startseite** (`index.astro`): Suche, eine Diagnosefrage zum Antippen, die
vier Wege, drei Beispiele.

**Themen** (`themen/index.astro`, `themen/[thema]/index.astro`): Die Übersicht
ist eine Liste nach Klassenstufe. Jedes Thema hat eine eigene Seite mit der
fertigen Stunde, den Fehlvorstellungen, den Aufgabenfolgen, den Diagnosefragen
und der Übungs-Werkbank. Alte Verweise `/themen#thema-…` leiten dorthin.

**Stunden, Aufgaben, Werkzeuge, Blog**: filterbare Listen (Suche, Klassenstufe,
Dauer bzw. Schwierigkeit bzw. Rolle).

**Stundenseite** (`stunden/[slug].astro`): Taktleiste K·L·A·R oben, links das
Inhaltsverzeichnis, dann Ziel, Bild der Stunde, Einstiegsfrage mit Deutungen,
Minutenplan, Weichen, Exit-Ticket, Differenzierung, Stolpersteine, Kommentar.

**Aufgabenfolge** (`aufgaben/[slug].astro`): Stationen als Wegweiser, Lösungen
zum Aufdecken, der didaktische Kommentar eingeklappt „nur für die Lehrkraft“.
Projektion (`/folge/`) und Arbeitsblatt (`/blatt/`) sind unverändert.

**Fehlvorstellungs-Katalog** (`fehlvorstellungen.astro`): links das Verzeichnis
der Themen, das mitläuft; rechts je Thema die Fehler als ruhige Liste, das
Gegenmittel hinter einem Klick. Die Suche findet auch über den Themennamen.
Anker `#thema-…` und `?q=` gelten wie bisher.

**Methodenkoffer** (`methoden.astro`): 16 Zeilen mit Name, einem Satz und Dauer;
ein Klick klappt die Anleitung auf. `/methoden/#<slug>` öffnet die Methode
gleich, „Alle aufklappen“ zeigt alles (auch beim Drucken).

**KLAR-Konzept** (`konzept.astro`): die vier Schritte als ein Blatt, je
Buchstabe die Idee und darunter „In der Stunde“ (vorher zwei getrennte
Abschnitte), drei kurze Absätze, die Newsletter-Anmeldung. Texte unverändert.

**Technik**: Das KaTeX-Skript lädt nur noch, wenn der sichtbare Text Formeln
enthält. Interne Links und Suchtreffer zeigen auf die Adresse mit Schrägstrich
am Ende, das spart die Umleitung des Webservers.

## Vorher / nachher

Seitenhöhe bei 1280 px Breite:

| Seite | vorher | nachher |
|---|---:|---:|
| Startseite | 7 538 px | 2 840 px |
| Themen | 7 972 px | 2 737 px |
| Stunden (Übersicht) | 6 242 px | 3 793 px |
| Aufgaben (Übersicht) | 7 054 px | 3 519 px |
| Werkzeuge | 7 353 px | 3 160 px |
| eine Stunde | 17 814 px | 10 003 px |
| eine Aufgabenfolge | 11 340 px | 6 872 px |
| Fehlvorstellungs-Katalog | 11 757 px | 8 978 px |
| Methodenkoffer | 9 550 px | 2 546 px |

Übertragenes HTML (gzip): Startseite 15,0 → 9,5 KB, Themen 38,2 → 12,1 KB,
eine Stunde 19,5 → 14,8 KB, Fehlvorstellungs-Katalog 44,6 → 37,1 KB.

## Nachtrag: Bühnen („zu nüchtern“)

Die reine Papierfassung war zu nüchtern. Die Eingänge der Seite haben deshalb
wieder ein Bild: ein Band in Nacht mit einem der sieben Stillleben aus
`public/bilder/` (Komponente `Buehne.astro`, Regeln `.p-buehne` in
`papier.css`). Die Arbeitsseiten (eine Stunde, eine Aufgabenfolge, ein Thema)
bleiben Papier.

- **Startseite**: großer Aufmacher mit der halb gewischten Tafel, Titel und
  Suche darin, daneben die Frage zum Antippen als Glasscheibe vor dem Bild; am
  Schluss stehen die vier KLAR-Schritte vor der Sonnenblume („Kein Zufall“).
- **Die Frage wechselt bei jedem Besuch**: Die Einstiegsfragen aller Stunden
  stehen in der Seite; ein kleines Skript direkt hinter der Karte zeigt eine,
  die dieses Gerät noch nicht gesehen hat, und beginnt erst von vorn, wenn alle
  dran waren. Der Merkzettel liegt im `localStorage` (`mu-startfragen`, nur die
  Kennungen der gezeigten Fragen, nichts geht an den Server). „Andere Frage“
  blättert weiter. Ohne Skript steht die Frage zur Bruchaddition da.
- **Themen, Stunden, Aufgaben, Werkzeuge, Fehlvorstellungen, Blog**: schmaler
  Bildkopf (rund 270 px) mit Kicker, Titel und Vorspann; Suche und Filter
  stehen direkt darunter auf Papier.
- Jedes Bild trägt weiter seine Legende und den Vermerk „KI-generiert“.

Gewicht: je Seite ein Foto (1200er-Fassung 55–100 KB, auf hochauflösenden
Schirmen die 2400er mit 217–316 KB), kein zusätzliches Skript. Die Startseite
ist bei 1280 px jetzt 3 058 px hoch (vorher 2 840 px). Ihr HTML wiegt 19,1 KB
(gzip, vorher 9,5 KB), weil alle Fragen samt Deutungen darin stehen.
Nebenbei behoben: Auf dem Handy quetschte die Liste der Stunden, Aufgaben und
Blogbeiträge den Text in eine 98 px schmale Spalte.

## Nachtrag: zwei Türen, echte Kursive, tiefere Seiten (15.12.2026)

- **Eingangsseite `/`**: zwei Türen, „Für Lehrkräfte“ (Tafel) und „Für
  Schülerinnen und Schüler“ (Nautilus). Die Wahl merkt sich der Browser
  (`mu-zielgruppe`); beim nächsten Besuch springt `/` noch vor dem ersten Bild
  auf die gewählte Seite. `/?wahl` zeigt die Türen trotzdem.
- **`/lehrkraefte/`**: die bisherige Startseite, unverändert (Datei
  `src/pages/lehrkraefte.astro`, vorher `index.astro`).
- **`/schueler/`**: Code der Lehrkraft (führt auf `/k/#CODE`), die Trainer
  (Prozentrechnung Klasse 7, die drei Trainelia-Lernwege der Oberstufe) und
  drei Fälle zum Mitdenken als Vorschau. Die Klassendateien der Fälle sind
  Bezahlmaterial und liegen nicht frei im Netz; die Seite sagt das.
- **Kopfleiste**: rechts der Wechsel „Für Schüler“ / „Für Lehrkräfte“; auf der
  Schülerseite eine eigene, kurze Leiste ohne Lehrermaterial und ohne Suche.
  Im Fuß stehen beide Seiten.
- **Echte Kursive**: Cormorant Garamond kursiv (500/600/700) und Source Sans 3
  kursiv (600/700) aus Fontsource 5.3 (OFL) in `public/fonts/`;
  `font-synthesis: weight small-caps` verbietet dem Browser das schräge Neigen.
- **Tiefere Seiten**: Fortbildung, KI, Schnellstart, Material, Suche,
  Quiz-Übersicht und jedes Quiz, Kontakt, Blogbeiträge, Planungsübersicht und
  alle 23 Übungsgeneratoren tragen den Papier-Seitenkopf (Kicker, Titel mit
  kursivem Akzent, Vorspann). Eine Brücke in `papier.css` stellt die alten
  Bausteine (Seitenbreite, Karten, Fließtext, Links, Marken) auf die
  Papier-Variablen um, hell wie dunkel.

## Nachtrag: die letzten Einzelstücke (15.12.2026)

- **Trainer und Lernwege**: `public/papier-haut.css` legt die Papier-Farben
  und -Schriften über die eigenständigen Seiten, ohne ihren Code anzufassen.
  Eingebunden mit einer Zeile vor `</head>` in `trainer/prozentrechnung.html`,
  `trainelia/index.html` und `trainelia/wahrscheinlichkeit.html`;
  `unabhaengigkeit.html` und `substitution.html` sind mit
  `trainelia-bau/baue_unab.mjs` und `baue_subst.mjs` neu gebaut (Unterschied:
  nur diese Zeile). Der Dunkelschalter der Trainer bleibt, er schaltet jetzt
  auf die Nacht des Papier-Schemas.
- **Farbnamen**: In `tailwind.config.mjs` zeigen nun auch `slate`, `neutral`
  (Graphit), `amber`, `yellow` (Ocker), `orange` und `coral` (Terrakotta) auf
  Hausfarben. Damit verschwinden die bläulichen Flächen im Dunkelmodus.
- **Bausteine**: Glaskarten im Dunkeln ohne Violett-Verlauf, dunkle Knöpfe
  (`bg-ink-900`) als Terrakotta-Pillen, Eingabefelder mit Haarlinie, keine
  Schatten auf Papier, Chips der Suche und der Quiz-Übersicht als `p-chip`,
  Steuerleiste der Übungsgeneratoren ohne Blau/Türkis/Violett.
- **Fehler behoben**: Im Kontaktformular fehlte beim Platzhalter des Betreffs
  ein Anführungszeichen; dadurch stand HTML-Quelltext im Feld.

## Nachtrag: „Trainer“ statt „Trainelia“, vier neue Trainer (15.12.2026)

- **Umbenennung**: Der Name „Trainelia“ ist überall entfallen. Die Seiten
  liegen jetzt unter `/trainer/` (vorher `/trainelia/`), die Bauskripte unter
  `trainer-bau/`. Die alten Adressen `/trainelia/…` leiten mit
  `location.replace` (samt Anker und Suchteil) auf die neuen weiter und tragen
  `noindex`. Die Speicherschlüssel des Sokrates-Gesprächs heißen jetzt
  `trainer-sokrates…`; ein laufendes Gespräch beginnt deshalb einmal neu.
  Am KI-Dienst (`ki-rueckmeldung/`) änderten sich nur Kommentare, er wurde
  nicht neu ausgerollt.
- **Neue Trainer** für Klasse 7 und 10, gebaut mit
  `node trainer-bau/baue_klasse.mjs` aus dem Gerüst `wahrscheinlichkeit.html`,
  den Stationsdateien `trainer-bau/stationen_<r|g|k|t>.js` und
  `trainer-bau/kapitel.mjs` (Titel, Spickzettel):
  - Klasse 7: **Rationale Zahlen** (6 Stationen), **Terme und Gleichungen** (7)
  - Klasse 10: **Kreis und Körper** (7), **Trigonometrie** (6)
  Jede Station: zuschauen (mit Fragen zum Mitdenken), üben mit immer neuen
  Zahlen und Sachkontexten, typische Fehler werden erkannt und benannt, Tipps,
  Lösungsweg, Serie. Ohne KI-Rückmeldung (sie braucht einen Familiencode) und
  ohne Sokrates. Fortschritt bleibt im Gerätespeicher (`mu-<datei>-stand`).
- **Übersicht** `/trainer/` nach Klasse 7, Klasse 10 und Oberstufe, die
  Schülerseite `/schueler/` nennt alle acht Trainer.

## Nachtrag: Trainer für Klasse 5 und 6, mit Sokrates (15.12.2026)

- **Neue Trainer**, gebaut wie oben aus `trainer-bau/stationen_<n|f|b|d>.js`:
  - Klasse 5: **Natürliche Zahlen**, **Umfang und Flächeninhalt**
  - Klasse 6: **Brüche**, **Dezimalzahlen**
  Je fünf Stationen und eine gemischte.
- **Sokrates ja, KI nein**: Ein Eintrag `sokrates: "<datei>.js"` in
  `kapitel.mjs` lässt den Knopf „Mit Sokrates durchdenken“ stehen und bindet
  `sokrates-trainer.js` und die Kapiteldatei
  `public/trainer/sokrates-<kapitel>.js` ein. Darin steht je Station ein
  Gesprächsbaukasten mit eigener GeoGebra-Zeichnung (Bruchstreifen,
  Flächenmodell, Einheitentreppe, Stellenwerttafel …). Die KI-Rückmeldung
  baut `baue_klasse.mjs` bei allen Trainern weiter aus; der Bau bricht ab,
  wenn davon etwas übrig bleibt.
- **Eingaben**: `tausenderPunkt: true` (Klasse 5) lässt „12.500“ als zwölftausendfünfhundert
  gelten, `gemischteZahl: true` (Brüche) lässt „1 3/4“ zu.
- **Übersicht** `/trainer/` hat jetzt die Gruppen Klasse 5 und Klasse 6; die
  Schülerseite nennt alle zwölf Trainer.
- **Gemeinsame Dateien**: `sokrates-trainer.js` schreibt `{,}` in
  GeoGebra-Texten als `\mathord{,}`, sonst steht „15, 95“ mit Lücke da.
  `baue_klasse.mjs` hängt an beide Sokrates-Skripte eine Marke aus ihrem
  Inhalt (`?v=<md5>`), damit nach einer Änderung kein alter Stand aus dem
  Zwischenspeicher kommt. Die vier Trainer für Klasse 7 und 10 bauen
  unverändert.
- **GeoGebra-Texte** hängen an ihrer linken oberen Ecke: Eine Beschriftung
  über einer Linie braucht etwa 0,5 Einheiten Abstand nach oben.

## Nachtrag: Klasse 8 und 9, Sokrates sichtbar (15.12.2026)

- **Neue Trainer** mit Sokrates, aus `trainer-bau/stationen_<l|bi|q|p>.js`:
  - Klasse 8: **Lineare Funktionen**, **Terme und binomische Formeln**
  - Klasse 9: **Quadratische Funktionen**, **Pythagoras und Wurzeln**
- **Sokrates war schwer zu finden**: Der Knopf erschien erst unten im
  Übungsteil, die Trainer selbst nur hinter der Schülertür. Jetzt:
  - `public/trainer/sokrates-sichtbar.js` setzt „🏛 mit Sokrates“ in den Kopf
    jeder Trainerseite mit Sokrates und neben „direkt üben“. Ein Klick öffnet
    das Gespräch zur aktuellen Aufgabe (hat die gezogene Aufgabe keins, wird
    neu gezogen). `baue_klasse.mjs` bindet es mit Inhaltsmarke ein; in den drei
    Oberstufen-Trainern steht es von Hand vor `</body>` – bei einer Änderung
    dort die Marke `?v=` nachziehen.
  - `/trainer/` erklärt Sokrates oben und kennzeichnet jeden Trainer, der ihn hat.
  - Die Schülerseite kennzeichnet sie ebenso.
  - Lehrkräfte: Abschnitt „Trainer für Ihre Klasse“ auf `/lehrkraefte/`,
    Eintrag „Trainer mit Sokrates“ im Menü „Mehr“, „Trainer“ in der Fußzeile.

## Nachtrag: Sokrates auch in Klasse 7 und 10 (15.12.2026)

- Rationale Zahlen, Terme und Gleichungen, Kreis und Körper, Trigonometrie
  haben jetzt Sokrates: je Aufgabe ein `sok`-Feld in `stationen_<r|g|k|t>.js`,
  die Gespräche in `public/trainer/sokrates-<datei>.js`. Die Aufgaben selbst
  sind unverändert (mit gleichem Zufall verglichen).
- Damit haben alle Trainer außer dem Prozent-Trainer Sokrates.
- Bekannte Grenze: GeoGebra zeichnet Schrift in fester Pixelgröße. Auf
  Handys (Zeichenfläche um 325 px breit) rücken Beschriftungen deshalb eng
  zusammen; auf dem iPad quer (um 475 px) und am Rechner nicht.

## Unverändert

- unter `public/` alles außer den fünf Trainer-Seiten oben (Klassenmaterial,
  Werkzeuge, Handreichungen)
- `/film`, `/klassisch`, `/vorschau`, `/k`, Projektion und Whiteboard-Runde,
  die Druck- und Projektionsansichten der Aufgabenfolgen (`/aufgaben/…/blatt`,
  `/aufgaben/…/folge`)
- Inhalte der Sammlungen (`src/content`)

## Geprüft

- `astro build`: 243 Seiten, ohne Fehler
- `npm run test`: 681 bestanden; die 4 Fehler in `whiteboardRunden.test.ts`
  bestanden schon vorher
- im Browser bei 1280 px und 375 px: kein seitliches Überlaufen, Filter,
  Suche, Menü, Dunkelmodus, Aufdecken der Lösungen, Werkbank
- Dateiliste des Baus gegen die laufende Fassung: keine Seite und keine Datei
  aus `public/` fehlt

## Zurück

Der Stand vor der Entschlackung trägt die Marke `vor-entschlackung`.

```bash
git revert -m 1 <Merge-Commit auf main>   # dann pushen: der VPS baut neu
# oder sofort, auf dem Server:
bash deploy/hostinger/veroeffentlichen.sh --zurueck
```

`--zurueck` holt die letzte Sicherung aus `/srv/upload-sicherungen/`. Der
nächste Commit auf `main` veröffentlicht aber wieder den Stand von `main`,
dauerhaft zurück geht es also nur über den Revert.
