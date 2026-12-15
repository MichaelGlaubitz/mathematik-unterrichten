/* Die Trainer der Mittelstufe. Gebaut mit: node trainer-bau/baue_klasse.mjs
   datei      → public/trainer/<datei>.html, zugleich Schlüssel für den Lernstand
   stationen  → trainer-bau/<…>.js (ersetzt Abschnitt 4 des Gerüsts)
   kurz       → Kurznamen der Stationen für die Wegleiste */
export const KAPITEL = [
  {
    datei: "rationale-zahlen", stationen: "stationen_r.js", stufe: "Klasse 7",
    titel: "Rationale Zahlen",
    beschreibung: "Trainer Klasse 7: negative Zahlen an der Zahlengeraden, addieren und subtrahieren, zwei Zeichen hintereinander, multiplizieren und dividieren, Punkt vor Strich und Potenzen. Zuschauen, dann üben mit immer neuen Aufgaben.",
    kurz: { "r-gerade": "Zahlengerade", "r-plus": "Plus und Minus", "r-zeichen": "Zwei Zeichen", "r-mal": "Mal und Geteilt", "r-reihenfolge": "Reihenfolge", "r-mix": "Mix" },
    zettel: [
      ["Zahlengerade", "Links liegt das Kleinere: −5 &lt; −2 &lt; 0 &lt; 3."],
      ["Betrag", "Abstand zur Null, nie negativ: |−7| = 7."],
      ["+ und −", "Plus eine positive Zahl: nach rechts. Minus eine positive Zahl: nach links."],
      ["Zwei Zeichen", "+ (−3) wird zu − 3. &nbsp;− (−3) wird zu + 3."],
      ["Mal, geteilt", "gleiche Vorzeichen: Ergebnis positiv. Verschiedene Vorzeichen: negativ."],
      ["Reihenfolge", "Klammern, dann Potenzen, dann Punkt vor Strich, dann von links nach rechts."],
      ["Potenz", "(−2)² = 4, aber −2² = −4: Das Quadrat gilt nur für die 2."],
    ],
  },
  {
    datei: "gleichungen", stationen: "stationen_g.js", stufe: "Klasse 7",
    titel: "Terme und Gleichungen",
    beschreibung: "Trainer Klasse 7: Termwerte berechnen, gleichartige Glieder zusammenfassen, Klammern auflösen, Gleichungen mit der Waage lösen, x auf beiden Seiten, vom Text zur Gleichung. Zuschauen, dann üben mit immer neuen Aufgaben.",
    kurz: { "g-einsetzen": "Einsetzen", "g-zusammen": "Zusammenfassen", "g-klammer": "Klammern", "g-waage": "Waage", "g-beide": "Beide Seiten", "g-text": "Textaufgaben", "g-mix": "Mix" },
    zettel: [
      ["Einsetzen", "Für x die Zahl in Klammern einsetzen: 3x − 5 mit x = −2 ergibt 3 · (−2) − 5 = −11."],
      ["Zusammenfassen", "Nur Gleichartiges: x-Glieder zu x-Gliedern, Zahlen zu Zahlen. Das Zeichen davor gehört dazu."],
      ["Klammer", "a · (b + c) = a · b + a · c. Jedes Glied in der Klammer wird multipliziert."],
      ["Minus vor Klammer", "− (3x − 2) = − 3x + 2: Alle Zeichen in der Klammer drehen sich um."],
      ["Waage", "Auf beiden Seiten dasselbe tun: addieren, subtrahieren, mit derselben Zahl (≠ 0) multiplizieren oder teilen."],
      ["Reihenfolge", "Klammern auflösen, zusammenfassen, x-Glieder auf eine Seite, Zahlen auf die andere, durch die Zahl vor x teilen."],
      ["Probe", "Lösung in die Ausgangsgleichung einsetzen: Beide Seiten müssen gleich sein."],
    ],
  },
  {
    datei: "kreis-und-koerper", stationen: "stationen_k.js", stufe: "Klasse 10",
    titel: "Kreis und Körper",
    beschreibung: "Trainer Klasse 10: Umfang und Fläche des Kreises, vom Umfang zum Radius, Kreisbogen und Kreisausschnitt, Zylinder, Kegel und Kugel. Zuschauen, dann üben mit immer neuen Aufgaben.",
    kurz: { "k-kreis": "Kreis", "k-rueck": "Rückwärts", "k-sektor": "Ausschnitt", "k-zylinder": "Zylinder", "k-kegel": "Kegel", "k-kugel": "Kugel", "k-mix": "Mix" },
    zettel: [
      ["Kreis", "u = 2πr = πd &nbsp;·&nbsp; A = πr². Den Durchmesser zuerst halbieren."],
      ["Rückwärts", "r = u : (2π) &nbsp;·&nbsp; r = √(A : π)"],
      ["Ausschnitt", "Bogen b = α/360° · 2πr &nbsp;·&nbsp; Fläche A = α/360° · πr²"],
      ["Zylinder", "V = πr² · h &nbsp;·&nbsp; M = 2πr · h &nbsp;·&nbsp; O = 2πr² + 2πrh"],
      ["Kegel", "V = ⅓ πr² · h &nbsp;·&nbsp; s = √(r² + h²) &nbsp;·&nbsp; M = πrs &nbsp;·&nbsp; O = πr² + πrs"],
      ["Kugel", "V = 4/3 · πr³ &nbsp;·&nbsp; O = 4πr²"],
      ["Einheiten", "1 dm³ = 1 Liter = 1000 cm³ &nbsp;·&nbsp; 1 cm³ = 1 ml"],
      ["Runden", "Mit der π-Taste rechnen und erst am Ende runden."],
    ],
  },
  {
    datei: "trigonometrie", stationen: "stationen_t.js", stufe: "Klasse 10",
    titel: "Trigonometrie",
    beschreibung: "Trainer Klasse 10: Gegenkathete, Ankathete und Hypotenuse erkennen, Sinus, Kosinus und Tangens als Seitenverhältnis, Seiten und Winkel im rechtwinkligen Dreieck berechnen, Anwendungen. Zuschauen, dann üben mit immer neuen Aufgaben.",
    kurz: { "t-seiten": "Seiten benennen", "t-verhaeltnis": "sin, cos, tan", "t-seite": "Seite berechnen", "t-winkel": "Winkel berechnen", "t-anwendung": "Anwendungen", "t-mix": "Mix" },
    zettel: [
      ["Hypotenuse", "liegt dem rechten Winkel gegenüber, die längste Seite."],
      ["Gegenkathete", "liegt dem Winkel α gegenüber. Ankathete: liegt an α an (und ist nicht die Hypotenuse)."],
      ["sin α", "Gegenkathete : Hypotenuse"],
      ["cos α", "Ankathete : Hypotenuse"],
      ["tan α", "Gegenkathete : Ankathete"],
      ["Winkel", "aus dem Verhältnis mit sin⁻¹, cos⁻¹ oder tan⁻¹ (Taste SHIFT)."],
      ["Rechner", "muss auf DEG (Grad) stehen, nicht auf RAD."],
      ["Steigung", "Steigung in % = tan α · 100"],
    ],
  },
];
