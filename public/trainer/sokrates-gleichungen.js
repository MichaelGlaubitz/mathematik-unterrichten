/* =====================================================================
   SOKRATISCHER TRAINER · Terme und Gleichungen (Klasse 7)
   Baukästen je Station (g-…); Helfer aus sokrates-trainer.js.
   Die Stationen liefern in ihrer Aufgabe  sok  mit den gewürfelten Größen
   (trainer-bau/stationen_g.js). Zeichnungen: Rechenkette fürs Einsetzen,
   Streifen und Quadrate fürs Zusammenfassen, Malkasten für Klammern,
   Waage mit Rechenweg für Gleichungen, Zuordnung vom Text zur Gleichung.
   GeoGebra hängt Texte an der linken oberen Ecke auf; mitte() und
   linksBei() rechnen von der Mitte bzw. vom linken Rand aus.
   ===================================================================== */
(function (g) {
"use strict";
const S = g.TrainerSokrates;
if (!S) return;
const { BAU, frage, feld, fehlerAus, gespraech, Zeichnung, lob, dz, zuTex, GANZ, T2 } = S;

/* ---------- Zahlen und Terme als TeX ---------- */
const nT = (x) => (x < 0 ? "-" : "") + dz(Math.abs(x), 2);                   // -3, 2{,}5
const nP = (x) => (x < 0 ? "−" : "") + dz(Math.abs(x), 2).replace("{,}", ","); // Fließtext: −3, 2,5
const kT = (x) => (x < 0 ? `(${nT(x)})` : nT(x));                            // negativ in Klammern
const vzT = (x) => (x < 0 ? `- ${nT(-x)}` : `+ ${nT(x)}`);                    // mit Rechenzeichen: + 5, - 3
const gegen = (x) => vzT(-x);                                                 // Gegenrechnung zu + x
function monoT(k, v = "x") {                                                  // 3x, -x, x^2, 12
  if (k === 0) return "0";
  if (!v) return nT(k);
  return (k < 0 ? "-" : "") + (Math.abs(k) === 1 ? "" : nT(Math.abs(k))) + v;
}
const mitVz = (k, v = "x") => (k < 0 ? "" : "+") + monoT(k, v);              // +5x, -7x, +4
const vzMono = (k, v = "x") => (k < 0 ? `- ${monoT(-k, v)}` : `+ ${monoT(k, v)}`);
const gegenX = (k) => vzMono(-k);                                             // - 2x, + 3x
const fakX = (k) => (k < 0 ? `(${monoT(k)})` : monoT(k));                     // (-3x) als Faktor
function termT(gl) {
  let s = "";
  for (const [k, v] of gl) {
    if (k === 0) continue;
    const kern = monoT(Math.abs(k), v);
    s += s ? ` ${k < 0 ? "-" : "+"} ${kern}` : (k < 0 ? "-" : "") + kern;
  }
  return s || "0";
}
const linT = (a, b) => termT([[a, "x"], [b, ""]]);
const einmal = (liste) => liste.filter((f, i) => Number.isFinite(f.wert) && liste.findIndex((h) => Math.abs(h.wert - f.wert) < 1e-9) === i);
const fe = (liste, loesung, tol = GANZ) => fehlerAus(einmal(liste), loesung, tol);
const fallenVon = (a, id) => (feld(a, id) ? feld(a, id).fallen : []);
const sf = (a, id, ab, kurz, tol = GANZ) => (feld(a, id) ? [frage(feld(a, id), ab, { kurz, tol })] : []);
const ohneDoppelte = (opt) => opt.filter((o, i) => opt.findIndex((x) => x.text === o.text) === i);
const anzahl = (n, eins, viele) => (n === 1 ? eins : `${n} ${viele}`);

const MERK = {
  einsetzen: { begriff: "Einsetzen", text: "Für $x$ die Zahl einsetzen, negative Zahlen in Klammern. Dann: Klammer, Potenz, Punkt vor Strich." },
  gleichartig: { begriff: "gleichartige Glieder", text: "$x$-Glieder zu $x$-Gliedern, Zahlen zu Zahlen. Das Zeichen davor gehört zum Glied." },
  klammer: { begriff: "Klammer auflösen", text: "$a \\cdot (b + c) = a \\cdot b + a \\cdot c$. Ein Minus vor der Klammer dreht alle Zeichen darin um." },
  waage: { begriff: "Gleichung umformen", text: "Auf beiden Seiten dasselbe tun: addieren, abziehen, malnehmen oder teilen (nicht durch 0). Dann bleibt die Waage im Gleichgewicht." },
  probe: { begriff: "Probe", text: "Die Lösung in die Ausgangsgleichung einsetzen. Links und rechts muss dasselbe herauskommen." },
  text: { begriff: "Textaufgabe", text: "1. Festlegen, wofür $x$ steht. 2. Stück für Stück übersetzen. 3. Lösen. 4. Probe am Text und Antwortsatz." },
};

/* ---------- Zeichnen ---------- */
const k3 = (x) => String(Math.round(x * 1000) / 1000);
const pkt = ([x, y]) => `(${k3(x)},${k3(y)})`;
const poly = (p) => `Polygon(${p.map(pkt).join(",")})`;
const pfeil = (x1, y1, x2, y2) => `Vector(${pkt([x1, y1])},${pkt([x2, y2])})`;
/* Breite eines Textes in Einheiten, eher zu groß geschätzt (KaTeX setzt um = und + Abstand) */
function breite(tex, klein) {
  const s = String(tex).replace(/\\text\{([^}]*)\}/g, "$1").replace(/\{,\}/g, ",").replace(/\\(cdot|ldots)/g, "x")
    .replace(/\\[a-zA-Z]+/g, "").replace(/[{}^\\]/g, "");
  return s.length * (klein ? 0.19 : 0.24) + 0.1;
}
/* Text um die Mitte (cx, cy) bzw. ab dem linken Rand x, senkrecht mittig um cy */
function mitte(z, name, tex, cx, cy, farbe, an, klein) {
  const w = breite(tex, klein);
  z.text(name, tex, cx - w / 2, cy + (klein ? 0.2 : 0.25), farbe, an, klein);
  return w;
}
function linksBei(z, name, tex, x, cy, farbe, an, klein) {
  z.text(name, tex, x, cy + (klein ? 0.2 : 0.25), farbe, an, klein);
  return breite(tex, klein);
}
/* Ausschnitt mit freiem Band oben (dort liegen die Zoomknöpfe) */
function sichtMit(x0, x1, y0, y1) { const h = y1 - y0; return [x0, x1, y0, y1 + 0.16 * h + 0.25]; }

/* ================= 1 · Termwerte berechnen ================= */
/* Rechenkette: Kästen nebeneinander, dazwischen Pfeile mit der Rechnung.
   kn = [{ wert, name }] (TeX), ops = [TeX] (eins weniger als Kästen).
   Namen: kastenI · wertI (Inhalt, nur der erste von Anfang an) · nameI (darunter) · pfeilI · opI */
function ketteZ(z, kn, ops) {
  const w = 1.8, h = 1.15;
  const L = Math.max(1.9, ...ops.map((o) => breite(o) * 1.1 + 0.5));
  const X = (i) => i * (w + L);
  kn.forEach((k, i) => {
    z.obj(`kasten${i}`, z.eck(X(i), 0, X(i) + w, h), { farbe: i === 0 ? "gold" : i === kn.length - 1 ? "gruen" : "wasser", dicke: 2, fuellung: 0.2 }, true);
    mitte(z, `wert${i}`, k.wert, X(i) + w / 2, h / 2, "leucht", i === 0);
    mitte(z, `name${i}`, k.name, X(i) + w / 2, -0.45, "matt", true, true);
  });
  ops.forEach((o, i) => {
    z.obj(`pfeil${i}`, pfeil(X(i) + w + 0.12, h / 2, X(i + 1) - 0.12, h / 2), { farbe: "hellgold", dicke: 3 }, true);
    /* über der Höhe der Kästen: dort darf die Rechnung auch breiter sein als der Pfeil */
    mitte(z, `op${i}`, o, X(i) + w + L / 2, h + 0.5, "hellgold", true);
  });
  return sichtMit(-0.5, X(kn.length - 1) + w + 0.5, -1.0, h + 1.05);
}
/* Verzweigte Rechnung für x² + ax: links x, oben x², unten a·x, rechts die Summe. Namen wie bei ketteZ, dazu plusZeichen */
function astZ(z, kn, ops) {
  const w = 2.0, h = 1.1, M = [[1.0, 0], [5.4, 1.3], [5.4, -1.3], [9.8, 0]];
  M.forEach(([cx, cy], i) => {
    z.obj(`kasten${i}`, z.eck(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2), { farbe: i === 0 ? "gold" : i === 3 ? "gruen" : "wasser", dicke: 2, fuellung: 0.2 }, true);
    mitte(z, `wert${i}`, kn[i].wert, cx, cy, "leucht", i === 0);
    mitte(z, `name${i}`, kn[i].name, cx, cy - h / 2 - 0.4, "matt", true, true);
  });
  z.obj("pfeil0", pfeil(2.1, 0.25, 4.3, 1.2), { farbe: "hellgold", dicke: 3 }, true);
  z.obj("pfeil1", pfeil(2.1, -0.25, 4.3, -1.2), { farbe: "hellgold", dicke: 3 }, true);
  z.obj("pfeil2", pfeil(6.5, 1.2, 8.7, 0.25), { farbe: "hellgold", dicke: 3 }, true);
  z.obj("pfeil3", pfeil(6.5, -1.2, 8.7, -0.25), { farbe: "hellgold", dicke: 3 }, true);
  mitte(z, "op0", ops[0], 2.9, 1.5, "hellgold", true);
  mitte(z, "op1", ops[1], 2.95, -1.5, "hellgold", true);
  mitte(z, "plusZeichen", "+", 8.05, 0, "hellgold", true);
  return sichtMit(-0.5, 11.3, -2.75, 1.95);
}

BAU["g-einsetzen"] = (a) => ({ lin: einLin, quad: einQuad, quad2: einQuad2, klammer: einKlammer, tarif: einTarif })[a.sok.art](a);

const RB_EINSETZEN = {
  einsicht: "Ein Term ist eine Rechenvorschrift. Setzt man für $x$ eine Zahl ein, bekommt man einen Wert. Die Reihenfolge bleibt: Klammer, Potenz, Punkt vor Strich.",
  mitnehmen: "Ich setze negative Zahlen immer in Klammern ein und rechne dann Schritt für Schritt.",
};
const kastenListe = (n) => Array.from({ length: n }, (_, i) => `kasten${i}`).join(",");

function einLin(a) {
  const { a: k, b, x } = a.sok, e = k * x + b, T = linT(k, b), mal = k !== 1;
  const z = Zeichnung(), kn = [{ wert: nT(x), name: "x" }];
  if (mal) kn.push({ wert: nT(k * x), name: monoT(k) });
  kn.push({ wert: nT(e), name: "T" });
  const sicht = ketteZ(z, kn, [...(mal ? [`\\cdot ${kT(k)}`] : []), vzT(b)]), n = kn.length;
  const einsetzT = `${mal ? `${nT(k)} \\cdot ` : ""}${kT(x)} ${vzT(b)}`, zw = mal ? nT(k * x) : kT(x);
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wir berechnen den Wert von $T = ${T}$ für $x = ${nT(x)}$.\n\nDie [[Rechenkette|${kastenListe(n)}]] zeigt die Reihenfolge: Links steht die Zahl für $x$${mal ? `, dann wird mit $${kT(k)}$ malgenommen` : ""}, zuletzt wird $${vzT(b)}$ gerechnet.` },
  ];
  if (mal && x < 0) schritte.push({ id: "klammer", typ: "wahl", text: `Für $x$ setzen wir $${nT(x)}$ ein. Wie schreibst du $${monoT(k)}$ dann?`,
    optionen: [
      { text: `$${nT(k)} \\cdot (${nT(x)})$`, richtig: true },
      { text: `$${nT(k)} - ${nT(-x)}$`, hinweis: `$${monoT(k)}$ heißt $${nT(k)} \\cdot x$. Für $x$ kommt die ganze Zahl $${nT(x)}$ hinein.` },
      { text: `$${nT(k)} \\cdot ${nT(-x)}$`, hinweis: `Das Minus gehört zur Zahl. Setze $${nT(x)}$ ganz ein, in Klammern.` },
    ],
    tipps: ["Negative Zahlen setzt du in Klammern ein."], richtig: `${lob()} $$T = ${einsetzT}$$` });
  if (mal) schritte.push({ id: "mal", typ: "zahl", text: `Rechne den [[zweiten Kasten|kasten1]]: $${nT(k)} \\cdot ${kT(x)} = ?$`,
    loesung: k * x, toleranz: GANZ, falsch: `Malnehmen, mit Vorzeichen: $${nT(k)} \\cdot ${kT(x)}$.`,
    fehler: fe([
      { wert: k * Math.abs(x), text: "Setze die Zahl mit ihrem Vorzeichen ein, in Klammern." },
      { wert: -k * x, text: "Achte auf das Vorzeichen: Minus mal Minus ergibt Plus, Minus mal Plus ergibt Minus." },
      { wert: k + x, text: `$${monoT(k)}$ heißt $${nT(k)} \\cdot x$: malnehmen, nicht addieren.` }], k * x),
    tipps: [k < 0 || x < 0 ? "Erst die Zahlen ohne Vorzeichen malnehmen, dann das Vorzeichen bestimmen." : `$${k} \\cdot ${x}$`],
    richtig: `${lob()} Im Kasten steht $${nT(k * x)}$.`, zeigeNachRichtig: ["wert1"] });
  schritte.push(
    { id: "plus", typ: "zahl", text: `Und der [[letzte Kasten|kasten${n - 1}]]: $${zw} ${vzT(b)} = ?$`,
      loesung: e, toleranz: GANZ, falsch: `Rechne $${zw} ${vzT(b)}$, denk an die Zahlengerade.`,
      fehler: fe([...fallenVon(a, "x"), { wert: k * x - b, text: `Das Zeichen vor der ${nP(Math.abs(b))} gehört dazu: $${vzT(b)}$.` }], e),
      tipps: [`$${zw} ${vzT(b)}$: Von $${zw}$ aus ${b > 0 ? `${nP(b)} nach rechts` : `${nP(-b)} nach links`} auf der Zahlengeraden.`],
      richtig: `${lob()} $T = ${nT(e)}$.`, zeigeNachRichtig: [`wert${n - 1}`] },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Für $x$ die Zahl einsetzen, eine negative in Klammern. Dann Punkt vor Strich. $$T = ${einsetzT} = ${nT(e)}$$ Schreibe dir den Hefteintrag ab.` },
  );
  return gespraech(a, {
    titel: "Einen Termwert berechnen", gegeben: `$T = ${T}$, $x = ${nT(x)}$`,
    vorwissen: ["Rechnen mit negativen Zahlen", "Punkt vor Strich"], merkzettel: [MERK.einsetzen],
    selbst: sf(a, "x", mal ? "mal" : "plus", "Wert von $T$"),
    hefteintrag: `$T = ${T}$ für $x = ${nT(x)}$:\n\n$T = ${einsetzT}${mal ? ` = ${nT(k * x)} ${vzT(b)}` : ""} = ${nT(e)}$\n\nNegative Zahlen in Klammern einsetzen.`,
    rueckblick: {
      titel: "Einsetzen und rechnen", frage: `Welchen Wert hat $T = ${T}$ für $x = ${nT(x)}$?`,
      schritte: [
        { kurz: "Einsetzen", text: `$T = ${einsetzT}$` },
        ...(mal ? [{ kurz: "Malnehmen", text: `$${nT(k)} \\cdot ${kT(x)} = ${nT(k * x)}$` }] : []),
        { kurz: "Zum Schluss", text: `$${zw} ${vzT(b)} = ${nT(e)}$` },
      ], ...RB_EINSETZEN,
    },
    geogebra: z.fertig(sicht), schritte,
  });
}

/* Quadrat einer eingesetzten Zahl: Fehlwerte */
const quadratFehler = (x) => [
  ...(x < 0 ? [{ wert: -x * x, text: `Minus mal Minus ergibt Plus: $${kT(x)} \\cdot ${kT(x)} = ${nT(x * x)}$. Ein Quadrat ist nie negativ.` }] : []),
  { wert: 2 * x, text: "Quadrieren heißt mit sich selbst malnehmen, nicht verdoppeln." },
];

function einQuad(a) {
  const { a: k, b, x } = a.sok, q = x * x, e = k * q + b, T = termT([[k, "x^2"], [b, ""]]), mal = k !== 1;
  const z = Zeichnung(), kn = [{ wert: nT(x), name: "x" }, { wert: nT(q), name: "x^2" }];
  if (mal) kn.push({ wert: nT(k * q), name: monoT(k, "x^2") });
  kn.push({ wert: nT(e), name: "T" });
  const sicht = ketteZ(z, kn, ["(\\ldots)^2", ...(mal ? [`\\cdot ${kT(k)}`] : []), vzT(b)]), n = kn.length;
  const einsetzT = `${mal ? `${nT(k)} \\cdot ` : ""}${kT(x)}^2 ${vzT(b)}`, zw = nT(k * q);
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wir berechnen den Wert von $T = ${T}$ für $x = ${nT(x)}$.\n\nDie [[Rechenkette|${kastenListe(n)}]] zeigt die Reihenfolge: erst quadrieren${mal ? `, dann mit $${kT(k)}$ malnehmen` : ""}, zuletzt $${vzT(b)}$.` },
  ];
  if (x < 0) schritte.push({ id: "klammer", typ: "wahl", text: `Wie schreibst du $x^2$ für $x = ${nT(x)}$?`,
    optionen: [
      { text: `$(${nT(x)})^2$`, richtig: true },
      { text: `$${nT(x)}^2$`, hinweis: `Ohne Klammer wird nur die ${nP(-x)} quadriert, das Minus bleibt davor: $${nT(x)}^2 = ${nT(-q)}$. Eingesetzt wird die ganze Zahl $${nT(x)}$.` },
      { text: `$${nT(x)} \\cdot 2$`, hinweis: "Quadrieren heißt mit sich selbst malnehmen, nicht verdoppeln." },
    ],
    tipps: ["Negative Zahlen setzt du in Klammern ein, gerade beim Quadrieren."], richtig: `${lob()} $$T = ${einsetzT}$$` });
  schritte.push({ id: "quadrat", typ: "zahl", text: `Rechne den [[zweiten Kasten|kasten1]]: $${kT(x)}^2 = ?$`,
    loesung: q, toleranz: GANZ, falsch: `$${kT(x)} \\cdot ${kT(x)} = ?$`, fehler: fe(quadratFehler(x), q),
    tipps: [`$${kT(x)}^2 = ${kT(x)} \\cdot ${kT(x)}$`], richtig: `${lob()} $${kT(x)}^2 = ${nT(q)}$.`, zeigeNachRichtig: ["wert1"] });
  if (mal) schritte.push({ id: "mal", typ: "zahl", text: `Nun der [[dritte Kasten|kasten2]]: $${nT(k)} \\cdot ${nT(q)} = ?$`,
    loesung: k * q, toleranz: GANZ, falsch: `$${nT(k)} \\cdot ${nT(q)}$`,
    fehler: fe([...(k < 0 ? [{ wert: -k * q, text: "Achte auf das Vorzeichen: Minus mal Plus ergibt Minus." }] : []), { wert: k + q, text: "Malnehmen, nicht addieren." }], k * q),
    tipps: [k < 0 ? "Plus mal Minus ergibt Minus." : `$${k} \\cdot ${q}$`], richtig: `${lob()} $${nT(k * q)}$.`, zeigeNachRichtig: ["wert2"] });
  schritte.push(
    { id: "plus", typ: "zahl", text: `Und der [[letzte Kasten|kasten${n - 1}]]: $${zw} ${vzT(b)} = ?$`,
      loesung: e, toleranz: GANZ, falsch: `Rechne $${zw} ${vzT(b)}$.`,
      fehler: fe([...fallenVon(a, "x"), { wert: k * q - b, text: `Das Zeichen vor der ${nP(Math.abs(b))} gehört dazu: $${vzT(b)}$.` }], e),
      tipps: [`$${zw} ${vzT(b)}$`], richtig: `${lob()} $T = ${nT(e)}$.`, zeigeNachRichtig: [`wert${n - 1}`] },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Erst einsetzen, dann die Potenz, dann Punkt vor Strich. Eine negative Zahl kommt in Klammern, ihr Quadrat ist positiv. $$T = ${einsetzT} = ${nT(e)}$$ Schreibe dir den Hefteintrag ab.` },
  );
  return gespraech(a, {
    titel: "Einsetzen in ein Quadrat", gegeben: `$T = ${T}$, $x = ${nT(x)}$`,
    vorwissen: ["Quadrieren", "Rechnen mit negativen Zahlen"], merkzettel: [MERK.einsetzen],
    selbst: sf(a, "x", "quadrat", "Wert von $T$"),
    hefteintrag: `$T = ${T}$ für $x = ${nT(x)}$:\n\n$T = ${einsetzT} = ${mal ? `${nT(k)} \\cdot ${nT(q)}` : nT(q)} ${vzT(b)} = ${nT(e)}$\n\n$${kT(x)}^2 = ${kT(x)} \\cdot ${kT(x)} = ${nT(q)}$`,
    rueckblick: {
      titel: "Klammer, Potenz, Punkt vor Strich", frage: `Welchen Wert hat $T = ${T}$ für $x = ${nT(x)}$?`,
      schritte: [
        { kurz: "Einsetzen", text: `$T = ${einsetzT}$` },
        { kurz: "Quadrieren", text: `$${kT(x)}^2 = ${nT(q)}$` },
        ...(mal ? [{ kurz: "Malnehmen", text: `$${nT(k)} \\cdot ${nT(q)} = ${nT(k * q)}$` }] : []),
        { kurz: "Zum Schluss", text: `$${zw} ${vzT(b)} = ${nT(e)}$` },
      ], ...RB_EINSETZEN,
    },
    geogebra: z.fertig(sicht), schritte,
  });
}

function einQuad2(a) {
  const { a: k, x } = a.sok, q = x * x, e = q + k * x, T = termT([[1, "x^2"], [k, "x"]]);
  const z = Zeichnung();
  const sicht = astZ(z, [{ wert: nT(x), name: "x" }, { wert: nT(q), name: "x^2" }, { wert: nT(k * x), name: monoT(k) }, { wert: nT(e), name: "T" }],
    ["(\\ldots)^2", `\\cdot ${kT(k)}`]);
  const einsetzT = `${kT(x)}^2 ${k < 0 ? "-" : "+"} ${Math.abs(k) === 1 ? "" : `${nT(Math.abs(k))} \\cdot `}${kT(x)}`;
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wir berechnen den Wert von $T = ${T}$ für $x = ${nT(x)}$.\n\nDie [[Rechnung|kasten0,kasten1,kasten2,kasten3]] teilt sich: [[oben|kasten1]] wird quadriert, [[unten|kasten2]] mit $${kT(k)}$ malgenommen. [[Rechts|kasten3]] wird beides addiert.` },
  ];
  if (x < 0) schritte.push({ id: "klammer", typ: "wahl", text: `Wie sieht $T$ aus, wenn du $x = ${nT(x)}$ einsetzt?`,
    optionen: [
      { text: `$${einsetzT}$`, richtig: true },
      { text: `$${nT(x)}^2 ${k < 0 ? "-" : "+"} ${Math.abs(k) === 1 ? "" : `${nT(Math.abs(k))} \\cdot `}${nT(x)}$`, hinweis: `Ohne Klammern wird aus $(${nT(x)})^2$ schnell $${nT(x)}^2 = ${nT(-q)}$. Negative Zahlen kommen in Klammern.` },
    ],
    tipps: ["Jedes $x$ wird durch die ganze Zahl ersetzt, mit Vorzeichen und in Klammern."], richtig: `${lob()} $$T = ${einsetzT}$$` });
  schritte.push(
    { id: "oben", typ: "zahl", text: `Rechne den [[oberen Kasten|kasten1]]: $${kT(x)}^2 = ?$`,
      loesung: q, toleranz: GANZ, falsch: `$${kT(x)} \\cdot ${kT(x)} = ?$`, fehler: fe(quadratFehler(x), q),
      tipps: [`$${kT(x)} \\cdot ${kT(x)}$`], richtig: `${lob()} Oben steht $${nT(q)}$.`, zeigeNachRichtig: ["wert1"] },
    { id: "unten", typ: "zahl", text: `Und den [[unteren Kasten|kasten2]]: $${nT(k)} \\cdot ${kT(x)} = ?$`,
      loesung: k * x, toleranz: GANZ, falsch: `Malnehmen, mit Vorzeichen: $${nT(k)} \\cdot ${kT(x)}$.`,
      fehler: fe([
        { wert: k * Math.abs(x), text: `Auch bei $${monoT(k)}$ die Zahl mit Vorzeichen einsetzen: $${nT(k)} \\cdot ${kT(x)}$.` },
        { wert: -k * x, text: "Achte auf das Vorzeichen: Minus mal Minus ergibt Plus, Minus mal Plus ergibt Minus." },
        { wert: k + x, text: "Malnehmen, nicht addieren." }], k * x),
      tipps: ["Erst die Zahlen ohne Vorzeichen malnehmen, dann das Vorzeichen bestimmen."], richtig: `${lob()} Unten steht $${nT(k * x)}$.`, zeigeNachRichtig: ["wert2"] },
    { id: "summe", typ: "zahl", text: `Jetzt der [[letzte Kasten|kasten3]]: $${nT(q)} + ${kT(k * x)} = ?$`,
      loesung: e, toleranz: GANZ, falsch: `Addiere $${nT(q)}$ und $${kT(k * x)}$.`,
      fehler: fe([...fallenVon(a, "x"), { wert: q - k * x, text: "Achte auf das Vorzeichen des unteren Kastens." }], e),
      tipps: [`$${nT(q)} + ${kT(k * x)}$`], richtig: `${lob()} $T = ${nT(e)}$.`, zeigeNachRichtig: ["wert3"] },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Jedes $x$ bekommt dieselbe Zahl, eine negative in Klammern. Erst die Potenz, dann Punkt vor Strich, zuletzt addieren. $$T = ${einsetzT} = ${nT(q)} + ${kT(k * x)} = ${nT(e)}$$ Schreibe dir den Hefteintrag ab.` },
  );
  return gespraech(a, {
    titel: "Einsetzen, wo x zweimal vorkommt", gegeben: `$T = ${T}$, $x = ${nT(x)}$`,
    vorwissen: ["Quadrieren", "Rechnen mit negativen Zahlen"], merkzettel: [MERK.einsetzen],
    selbst: sf(a, "x", "oben", "Wert von $T$"),
    hefteintrag: `$T = ${T}$ für $x = ${nT(x)}$:\n\n$T = ${einsetzT} = ${nT(q)} + ${kT(k * x)} = ${nT(e)}$\n\nJedes $x$ bekommt dieselbe Zahl.`,
    rueckblick: {
      titel: "Zweimal einsetzen", frage: `Welchen Wert hat $T = ${T}$ für $x = ${nT(x)}$?`,
      schritte: [
        { kurz: "Einsetzen", text: `$T = ${einsetzT}$` },
        { kurz: "Quadrat", text: `$${kT(x)}^2 = ${nT(q)}$` },
        { kurz: "Produkt", text: `$${nT(k)} \\cdot ${kT(x)} = ${nT(k * x)}$` },
        { kurz: "Summe", text: `$${nT(q)} + ${kT(k * x)} = ${nT(e)}$` },
      ], ...RB_EINSETZEN,
    },
    geogebra: z.fertig(sicht), schritte,
  });
}

function einKlammer(a) {
  const { a: k, b, x } = a.sok, s = x + b, e = k * s, T = `${nT(k)} \\cdot (${linT(1, b)})`;
  const z = Zeichnung();
  const sicht = ketteZ(z, [{ wert: nT(x), name: "x" }, { wert: nT(s), name: linT(1, b) }, { wert: nT(e), name: "T" }], [vzT(b), `\\cdot ${kT(k)}`]);
  const einsetzT = `${nT(k)} \\cdot (${nT(x)} ${vzT(b)})`;
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wir berechnen den Wert von $T = ${T}$ für $x = ${nT(x)}$.\n\nEingesetzt heißt das $$T = ${einsetzT}$$ Die [[Rechenkette|kasten0,kasten1,kasten2]] zeigt, in welcher Reihenfolge gerechnet wird.` },
    { id: "zuerst", typ: "wahl", text: "Was rechnest du zuerst?",
      optionen: [
        { text: `Die Klammer: $${nT(x)} ${vzT(b)}$`, richtig: true },
        { text: `Das Malnehmen: $${nT(k)} \\cdot ${kT(x)}$`, hinweis: "Klammern kommen zuerst. Erst wenn die Klammer ausgerechnet ist, wird malgenommen." },
      ],
      tipps: ["Klammer, Potenz, Punkt vor Strich."], richtig: `${lob()} Die Klammer ist der [[zweite Kasten|kasten1]].` },
    { id: "klammer", typ: "zahl", text: `Rechne die Klammer aus: $${nT(x)} ${vzT(b)} = ?$`,
      loesung: s, toleranz: GANZ, falsch: `Von $${nT(x)}$ aus ${b > 0 ? `${nP(b)} nach rechts` : `${nP(-b)} nach links`} auf der Zahlengeraden.`,
      fehler: fe([
        { wert: Math.abs(x) + b, text: "Setze $x$ mit seinem Vorzeichen ein." },
        { wert: x - b, text: `Das Zeichen vor der ${nP(Math.abs(b))} gehört dazu: $${vzT(b)}$.` }], s),
      tipps: [`$${nT(x)} ${vzT(b)}$`], richtig: `${lob()} In der Klammer steht $${nT(s)}$.`, zeigeNachRichtig: ["wert1"] },
    { id: "mal", typ: "zahl", text: `Jetzt der [[letzte Kasten|kasten2]]: $${nT(k)} \\cdot ${kT(s)} = ?$`,
      loesung: e, toleranz: GANZ, falsch: `$${nT(k)} \\cdot ${kT(s)}$, mit Vorzeichen.`,
      fehler: fe([...fallenVon(a, "x"), { wert: -e, text: "Achte auf das Vorzeichen." }], e),
      tipps: [k < 0 || s < 0 ? "Erst die Zahlen ohne Vorzeichen malnehmen, dann das Vorzeichen bestimmen." : `$${k} \\cdot ${s}$`],
      richtig: `${lob()} $T = ${nT(e)}$.`, zeigeNachRichtig: ["wert2"] },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Erst die Klammer ausrechnen, dann malnehmen. $$T = ${einsetzT} = ${nT(k)} \\cdot ${kT(s)} = ${nT(e)}$$ Schreibe dir den Hefteintrag ab.` },
  ];
  return gespraech(a, {
    titel: "Einsetzen in eine Klammer", gegeben: `$T = ${T}$, $x = ${nT(x)}$`,
    vorwissen: ["Klammer zuerst", "Rechnen mit negativen Zahlen"], merkzettel: [MERK.einsetzen],
    selbst: sf(a, "x", "zuerst", "Wert von $T$"),
    hefteintrag: `$T = ${T}$ für $x = ${nT(x)}$:\n\n$T = ${einsetzT} = ${nT(k)} \\cdot ${kT(s)} = ${nT(e)}$\n\nDie Klammer zuerst.`,
    rueckblick: {
      titel: "Die Klammer zuerst", frage: `Welchen Wert hat $T = ${T}$ für $x = ${nT(x)}$?`,
      schritte: [
        { kurz: "Einsetzen", text: `$T = ${einsetzT}$` },
        { kurz: "Klammer", text: `$${nT(x)} ${vzT(b)} = ${nT(s)}$` },
        { kurz: "Malnehmen", text: `$${nT(k)} \\cdot ${kT(s)} = ${nT(e)}$` },
      ], ...RB_EINSETZEN,
    },
    geogebra: z.fertig(sicht), schritte,
  });
}

function einTarif(a) {
  const { wo, grund, p, x, einheit } = a.sok, e = p * x + grund, T = `${nT(p)}x + ${nT(grund)}`, taxi = wo === "taxi";
  const grundW = taxi ? "Grundpreis" : "Eintritt", jeW = taxi ? "pro Kilometer" : "Leihgebühr pro Stunde", wer = taxi ? "Die Fahrt" : "Der Besuch";
  const z = Zeichnung();
  const sicht = ketteZ(z, [{ wert: nT(x), name: `x\\;(\\text{${einheit === "km" ? "km" : "h"}})` }, { wert: nT(p * x), name: `${nT(p)}x` }, { wert: nT(e), name: "T\\;(\\text{Euro})" }],
    [`\\cdot ${nT(p)}`, `+ ${nT(grund)}`]);
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. ${taxi ? `Eine Taxifahrt über ${x} km` : `Ein Besuch über ${x} Stunden`}: Wir setzen $x = ${x}$ in $T = ${T}$ ein.\n\nDie [[Rechenkette|kasten0,kasten1,kasten2]] zeigt die Reihenfolge: erst ${nP(p)} € ${jeW}, ${x}-mal, dann der ${grundW} dazu.` },
    { id: "mal", typ: "zahl", text: `Was kostet ${taxi ? "die Strecke" : "die Leihgebühr"} allein, der [[zweite Kasten|kasten1]]? Rechne $${nT(p)} \\cdot ${x}$.`,
      loesung: p * x, toleranz: T2, falsch: `${x}-mal ${nP(p)} €: $${nT(p)} \\cdot ${x}$.`,
      fehler: fe([{ wert: p + x, text: `Für ${taxi ? "jeden Kilometer" : "jede Stunde"} wird einmal bezahlt: malnehmen, nicht addieren.` }], p * x, T2),
      tipps: [`$${nT(p)} \\cdot ${x}$`, Number.isInteger(p) ? `$${p} \\cdot ${x}$` : `$${Math.floor(p)} \\cdot ${x} + 0{,}5 \\cdot ${x}$`],
      richtig: `${lob()} Das sind ${nP(p * x)} €.`, zeigeNachRichtig: ["wert1"] },
    { id: "plus", typ: "zahl", text: `Dazu kommt der ${grundW}, der [[letzte Kasten|kasten2]]: $${nT(p * x)} + ${nT(grund)} = ?$`,
      loesung: e, toleranz: T2, falsch: `$${nT(p * x)} + ${nT(grund)}$`,
      fehler: fe(fallenVon(a, "x"), e, T2), tipps: [`$${nT(p * x)} + ${nT(grund)}$`],
      richtig: `${lob()} $T = ${nT(e)}$, also ${nP(e)} €.`, zeigeNachRichtig: ["wert2"] },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Den ${grundW} zahlt man einmal, ${taxi ? "den Kilometerpreis für jeden Kilometer" : "die Leihgebühr für jede Stunde"}. $$T = ${nT(p)} \\cdot ${x} + ${nT(grund)} = ${nT(e)}$$ ${wer} kostet ${nP(e)} €. Schreibe dir den Hefteintrag ab.` },
  ];
  return gespraech(a, {
    titel: taxi ? "Was kostet die Taxifahrt?" : "Was kostet die Kletterhalle?", gegeben: `$T = ${T}$, $x = ${x}$`,
    vorwissen: ["Malnehmen mit Kommazahlen", "Einen Term auswerten"], merkzettel: [MERK.einsetzen],
    selbst: sf(a, "x", "mal", "Preis in €", T2),
    hefteintrag: `$T = ${T}$, $x$ = ${taxi ? "Strecke in km" : "Zeit in Stunden"}\n\n$x = ${x}$: $T = ${nT(p)} \\cdot ${x} + ${nT(grund)} = ${nT(p * x)} + ${nT(grund)} = ${nT(e)}$\n\n${wer} kostet ${nP(e)} €.`,
    rueckblick: {
      titel: "Ein Term rechnet Preise aus", frage: `Was kostet es für $x = ${x}$?`,
      schritte: [
        { kurz: "Einsetzen", text: `$T = ${nT(p)} \\cdot ${x} + ${nT(grund)}$` },
        { kurz: "Malnehmen", text: `$${nT(p)} \\cdot ${x} = ${nT(p * x)}$` },
        { kurz: grundW, text: `$${nT(p * x)} + ${nT(grund)} = ${nT(e)}$, also ${nP(e)} €` },
      ],
      einsicht: "Im Term steht, wie gerechnet wird: der Preis je Einheit mal die Anzahl, dazu der feste Betrag.",
      mitnehmen: `Den ${grundW} zähle ich einmal, nicht für jede Einheit.`,
    },
    geogebra: z.fertig(sicht), schritte,
  });
}

/* ================= 2 · Zusammenfassen ================= */
/* Streifen (x) und Quadrate (1), negative rot. Zwei Reihen je Art, in der Reihenfolge des Terms.
   Namen: xr0 xr1 (Streifen) · zr0 zr1 (Quadrate) · xl0 xl1 zl0 zl1 (Glieder links) · kopfX kopfZ
          nullX nullZ (Paare, die sich aufheben) · ergX ergZ (Ergebnis) */
function kachelnZ(z, xs, ns, A, B) {
  const P = 0.6, Q = 0.42, HX = 1.3, yX = [4.55, 3.05], yZ = [1.45, 0.75];
  let lw = 0;
  const reihe = (name, k, y0, h, farbe) => {
    const t = [];
    for (let j = 0; j < Math.abs(k); j++) t.push(z.eck(j * P, y0, j * P + Q, y0 + h));
    z.liste(name, t, { farbe: k < 0 ? "rot" : farbe, dicke: 2, fuellung: 0.55 }, true);
  };
  const beschrift = (name, tex, cy) => { const w = breite(tex); lw = Math.max(lw, w); mitte(z, name, tex, -0.35 - w / 2, cy, "hellgold", true); };
  const paare = (name, k1, k2, y0, y1) => {
    if (k1 * k2 > 0) return [];
    const t = [];
    for (let j = 0; j < Math.min(Math.abs(k1), Math.abs(k2)); j++) t.push(z.eck(j * P - 0.08, y0 - 0.08, j * P + Q + 0.08, y1 + 0.08));
    z.liste(name, t, { farbe: "leucht", dicke: 2, fuellung: 0, strich: "gestrichelt" }, false);
    return [name];
  };
  xs.forEach((k, i) => { reihe(`xr${i}`, k, yX[i], HX, "gold"); beschrift(`xl${i}`, mitVz(k), yX[i] + HX / 2); });
  ns.forEach((k, i) => { reihe(`zr${i}`, k, yZ[i], Q, "wasser"); beschrift(`zl${i}`, mitVz(k, ""), yZ[i] + Q / 2); });
  linksBei(z, "kopfX", "\\text{x-Glieder}", 0, 6.2, "matt", true, true);
  linksBei(z, "kopfZ", "\\text{Zahlen}", 0, 2.45, "matt", true, true);
  const nullX = paare("nullX", xs[0], xs[1], yX[1], yX[0] + HX), nullZ = paare("nullZ", ns[0], ns[1], yZ[1], yZ[0] + Q);
  const nX = Math.max(...xs.map(Math.abs)), nZ = Math.max(...ns.map(Math.abs));
  const wX = linksBei(z, "ergX", `= ${monoT(A)}`, nX * P + 0.45, (yX[1] + yX[0] + HX) / 2, "leucht", false);
  const wZ = linksBei(z, "ergZ", `= ${nT(B)}`, nZ * P + 0.45, (yZ[1] + yZ[0] + Q) / 2, "leucht", false);
  return { nullX, nullZ, sicht: sichtMit(-lw - 0.8, Math.max(nX * P + 0.45 + wX, nZ * P + 0.45 + wZ, 4) + 0.4, 0.3, 6.45) };
}

BAU["g-zusammen"] = (a) => {
  const { glieder } = a.sok;
  const xs = glieder.filter(([, v]) => v === "x").map(([k]) => k), ns = glieder.filter(([, v]) => !v).map(([k]) => k);
  const A = xs[0] + xs[1], B = ns[0] + ns[1], T = termT(glieder), erg = linT(A, B);
  const z = Zeichnung(), kz = kachelnZ(z, xs, ns, A, B);
  const xsT = xs.map((k) => mitVz(k)), nsT = ns.map((k) => mitVz(k, ""));
  const gegensatzX = xs[0] * xs[1] < 0, gegensatzZ = ns[0] * ns[1] < 0;
  const streifen = (n, neg) => (n === 1 ? `ein ${neg ? "roter" : "gelber"} Streifen` : `${n} ${neg ? "rote" : "gelbe"} Streifen`);
  const quadrate = (n, neg) => (n === 1 ? `ein ${neg ? "rotes" : "blaues"} Quadrat` : `${n} ${neg ? "rote" : "blaue"} Quadrate`);
  const bleibt = (n) => (n === 1 ? "bleibt" : "bleiben");
  const paarText = (m) => (m === 1 ? "Ein Paar hebt" : `${m} Paare heben`);
  const mX = Math.min(Math.abs(xs[0]), Math.abs(xs[1])), mZ = Math.min(Math.abs(ns[0]), Math.abs(ns[1]));
  const welcheOpt = [
    { text: `$${xsT[0]}$ und $${xsT[1]}$`, richtig: true },
    { text: `$${xsT[0]}$ und $${nsT[0]}$`, hinweis: "Ein $x$-Glied und eine Zahl sind nicht gleichartig: Ein Streifen ist etwas anderes als ein Quadrat." },
  ];
  if (xs.some((k) => k < 0)) welcheOpt.push({ text: `$${monoT(Math.abs(xs[0]))}$ und $${monoT(Math.abs(xs[1]))}$`, hinweis: "Das Zeichen gehört zum Glied, vor dem es steht. Rote Streifen zählen negativ." });
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wir fassen $${T}$ zusammen.\n\nIn der Zeichnung ist jedes $x$ ein [[Streifen|xr0,xr1]], jede 1 ein kleines [[Quadrat|zr0,zr1]]. Rote Stücke zählen negativ.` },
    { id: "welche", typ: "wahl", text: "Welche Glieder sind die $x$-Glieder, jeweils mit ihrem Zeichen?", optionen: ohneDoppelte(welcheOpt),
      tipps: ["Das Zeichen vor einem Glied gehört dazu."], richtig: `${lob()} Die Zahlen sind $${nsT[0]}$ und $${nsT[1]}$.` },
    { id: "xglieder", typ: "zahl", text: `Fasse die [[$x$-Glieder|xr0,xr1]] zusammen: $${termT([[xs[0], "x"], [xs[1], "x"]])}$. Wie heißt die Zahl vor $x$?`,
      loesung: A, toleranz: GANZ, falsch: `$${nT(xs[0])} + ${kT(xs[1])} = ?$`, fehler: fe(fallenVon(a, "A"), A),
      tipps: [gegensatzX ? "Ein gelber und ein roter Streifen heben sich auf. Wie viele bleiben übrig, und welche Farbe haben sie?" : "Zähle alle Streifen zusammen. Sie haben dieselbe Farbe."],
      richtig: gegensatzX
        ? `${lob()} ${paarText(mX)} sich auf. Übrig ${bleibt(Math.abs(A))} ${streifen(Math.abs(A), A < 0)}: $${monoT(A)}$.`
        : `${lob()} Zusammen sind es ${streifen(Math.abs(A), A < 0)}: $${monoT(A)}$.`,
      zeigeNachRichtig: [...kz.nullX, "ergX"] },
    { id: "zahlen", typ: "zahl", text: `Nun die [[Zahlen|zr0,zr1]]: $${termT([[ns[0], ""], [ns[1], ""]])} = ?$`,
      loesung: B, toleranz: GANZ, falsch: `$${nT(ns[0])} + ${kT(ns[1])} = ?$`, fehler: fe(fallenVon(a, "B"), B),
      tipps: [gegensatzZ ? "Ein blaues und ein rotes Quadrat heben sich auf." : "Zähle alle Quadrate zusammen."],
      richtig: gegensatzZ
        ? `${lob()} ${paarText(mZ)} sich auf. Übrig ${bleibt(Math.abs(B))} ${quadrate(Math.abs(B), B < 0)}: $${nT(B)}$.`
        : `${lob()} Zusammen sind es ${quadrate(Math.abs(B), B < 0)}: $${nT(B)}$.`,
      zeigeNachRichtig: [...kz.nullZ, "ergZ"] },
    { id: "weiter", typ: "wahl", text: `Kann man $${monoT(A)}$ und $${nT(B)}$ noch weiter zusammenfassen?`,
      optionen: [
        { text: "Nein: Streifen und Quadrate sind verschieden", richtig: true },
        { text: `Ja, zu $${monoT(A + B)}$`, hinweis: `Ein $x$-Glied und eine Zahl sind nicht gleichartig. $${erg}$ bleibt so stehen.` },
      ],
      tipps: ["Gleichartig heißt: beides $x$-Glieder oder beides Zahlen."], richtig: `${lob()} $$${T} = ${erg}$$` },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: $x$-Glieder zu $x$-Gliedern, Zahlen zu Zahlen, jedes mit seinem Zeichen. $$${T} = ${erg}$$ Schreibe dir den Hefteintrag ab.` },
  ];
  return gespraech(a, {
    titel: "Gleichartiges zusammenfassen", gegeben: `$${T}$`,
    vorwissen: ["Addieren und Subtrahieren negativer Zahlen", "$x$ heißt $1x$"], merkzettel: [MERK.gleichartig],
    selbst: [...sf(a, "A", "xglieder", "Zahl vor $x$"), ...sf(a, "B", "zahlen", "Zahl ohne $x$")],
    hefteintrag: `$${T}$\n\n$x$-Glieder: $${termT([[xs[0], "x"], [xs[1], "x"]])} = ${monoT(A)}$\n\nZahlen: $${termT([[ns[0], ""], [ns[1], ""]])} = ${nT(B)}$\n\nAlso: $${T} = ${erg}$`,
    rueckblick: {
      titel: "Gleiches zu Gleichem", frage: `Wie fasst man $${T}$ zusammen?`,
      schritte: [
        { kurz: "Sortieren", text: `$x$-Glieder $${xsT[0]}$, $${xsT[1]}$ und Zahlen $${nsT[0]}$, $${nsT[1]}$` },
        { kurz: "x-Glieder", text: `$${termT([[xs[0], "x"], [xs[1], "x"]])} = ${monoT(A)}$` },
        { kurz: "Zahlen", text: `$${termT([[ns[0], ""], [ns[1], ""]])} = ${nT(B)}$` },
      ],
      einsicht: "Nur Gleichartiges lässt sich zusammenfassen, so wie man Äpfel zu Äpfeln zählt. Ein Plus- und ein Minusstück heben sich auf.",
      mitnehmen: "Ich nehme das Zeichen vor jedem Glied mit und halte $x$-Glieder und Zahlen getrennt.",
    },
    geogebra: z.fertig(kz.sicht), schritte,
  });
};

/* ================= 3 · Klammern auflösen ================= */
/* Malkasten mit einer Zeile: links der Faktor f, oben die Glieder der Klammer (mit Zeichen).
   Namen (Vorsilbe pre): rahmen · zelle0 (x-Feld) zelle1 (Zahlfeld) · kopf0 kopf1 · wert0 wert1 (versteckt) · faktor */
const KX = 3.0, KZ = 2.2, KH = 1.4;
function kastenZ(z, pre, f, gl, y0) {
  let x0 = 0;
  gl.forEach(([k, v], j) => {
    const x1 = x0 + (v ? KX : KZ), cx = (x0 + x1) / 2;
    z.obj(`${pre}zelle${j}`, z.eck(x0, y0, x1, y0 + KH), { farbe: v ? "gold" : "wasser", dicke: 2, fuellung: 0.25 }, true);
    mitte(z, `${pre}kopf${j}`, mitVz(k, v), cx, y0 + KH + 0.45, "hellgold", true);
    mitte(z, `${pre}wert${j}`, mitVz(f * k, v), cx, y0 + KH / 2, "leucht", false);
    x0 = x1;
  });
  const wf = breite(nT(f));
  mitte(z, `${pre}faktor`, nT(f), -0.4 - wf / 2, y0 + KH / 2, "hellgold", true);
  z.obj(`${pre}rahmen`, z.eck(0, y0, KX + KZ, y0 + KH), { farbe: "matt", dicke: 3, fuellung: 0 }, true);
  return wf + 0.4;
}

BAU["g-klammer"] = (a) => {
  const s = a.sok, art = s.art, { a: k1, b } = s;
  const z = Zeichnung(), zwei = art === "zwei";
  const f = art === "faktor" || zwei ? s.k : -1;
  const gl1 = [[k1, "x"], [b, ""]];
  let T, A, B;
  if (art === "faktor") { T = `${nT(f)} \\cdot (${linT(k1, b)})`; A = f * k1; B = f * b; }
  else if (art === "minus") { T = `-(${linT(k1, b)})`; A = -k1; B = -b; }
  else if (art === "rest") { T = `${nT(s.m)} - (${linT(k1, b)})`; A = -k1; B = s.m - b; }
  else { T = `${s.k} \\cdot (${linT(k1, b)}) ${s.n < 0 ? "-" : "+"} ${Math.abs(s.n)} \\cdot (${linT(s.c, s.d)})`; A = s.k * k1 + s.n * s.c; B = s.k * b + s.n * s.d; }
  const erg = linT(A, B);
  const yo = zwei ? 2.9 : 0;
  let links = kastenZ(z, "o", f, gl1, yo);
  if (zwei) links = Math.max(links, kastenZ(z, "u", s.n, [[s.c, "x"], [s.d, ""]], 0));
  const ergT = zwei ? `\\text{zusammen: } ${erg}` : `${T} = ${erg}`;
  const wE = mitte(z, "ergebnis", ergT, (KX + KZ) / 2, -0.85, "leucht", false);
  const sicht = sichtMit(Math.min(-links - 0.5, (KX + KZ) / 2 - wE / 2 - 0.3), Math.max(KX + KZ + 0.5, (KX + KZ) / 2 + wE / 2 + 0.3), -1.4, yo + KH + 0.7);

  /* ein Feld des Malkastens als Frage */
  const feldSchritt = (id, pre, fk, k, v, wort, extra) => {
    const w = fk * k, rech = `${kT(fk)} \\cdot ${v ? fakX(k) : kT(k)}`;
    const fehler = [...(extra || []), ...(fk < 0 || k < 0 ? [{ wert: -w, text: "Achte auf das Vorzeichen: Minus mal Minus ergibt Plus, Minus mal Plus ergibt Minus." }] : [])];
    if (Math.abs(fk) !== 1) fehler.push({ wert: fk + k, text: "Malnehmen, nicht addieren." });
    return { id, typ: "zahl", text: `${wort} [[${v ? "$x$-Feld" : "Zahlfeld"}|${pre}zelle${v ? 0 : 1}]] rechnest du $${rech}$. ${v ? "Wie heißt die Zahl vor $x$?" : "Welche Zahl steht im Feld?"}`,
      loesung: w, toleranz: GANZ, falsch: `$${kT(fk)} \\cdot ${kT(k)} = ?$`, fehler: fe(fehler, w),
      tipps: [fk < 0 || k < 0 ? "Erst die Zahlen ohne Vorzeichen malnehmen, dann das Vorzeichen bestimmen." : `$${fk} \\cdot ${k}$`],
      richtig: `${lob()} Im Feld steht $${mitVz(w, v)}$.`, zeigeNachRichtig: [`${pre}wert${v ? 0 : 1}`] };
  };
  const schritte = [];
  let titel, hefteintrag, rbSchritte, selbst;
  if (art === "faktor") {
    schritte.push(
      { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wir lösen $${T}$ auf.\n\nIm [[Malkasten|orahmen]] steht der [[Faktor|ofaktor]] $${nT(f)}$ links, die Glieder der Klammer stehen oben, jedes mit seinem Zeichen. Jedes Feld ist ein Produkt: links mal oben.` },
      feldSchritt("xfeld", "o", f, k1, "x", "Im", fallenVon(a, "A")),
      { ...feldSchritt("zfeld", "o", f, b, "", "Im", fallenVon(a, "B")), zeigeNachRichtig: ["owert1", "ergebnis"] },
      { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Jedes Glied in der Klammer wird mit dem Faktor multipliziert, mit Vorzeichen. $$${T} = ${erg}$$ Schreibe dir den Hefteintrag ab.` },
    );
    titel = "Den Faktor vor der Klammer verteilen";
    hefteintrag = `$${T} = ${kT(f)} \\cdot ${fakX(k1)} + ${kT(f)} \\cdot ${kT(b)} = ${erg}$\n\nJedes Glied der Klammer wird mit dem Faktor multipliziert, mit Vorzeichen.`;
    rbSchritte = [
      { kurz: "x-Feld", text: `$${kT(f)} \\cdot ${fakX(k1)} = ${monoT(A)}$` },
      { kurz: "Zahlfeld", text: `$${kT(f)} \\cdot ${kT(b)} = ${nT(B)}$` },
      { kurz: "Ergebnis", text: `$${erg}$` },
    ];
    selbst = [...sf(a, "A", "xfeld", "Zahl vor $x$"), ...sf(a, "B", "zfeld", "Zahl ohne $x$")];
  } else if (art === "minus" || art === "rest") {
    const rest = art === "rest";
    schritte.push(
      { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wir lösen $${T}$ auf.${rest ? ` Die $${nT(s.m)}$ bleibt zunächst stehen.` : ""}\n\nEin Minus vor der Klammer heißt: mal $(-1)$. Darum steht im [[Malkasten|orahmen]] links [[$-1$|ofaktor]]. Oben stehen die Glieder der Klammer, jedes mit seinem Zeichen.` },
      feldSchritt("xfeld", "o", -1, k1, "x", "Im", fallenVon(a, "A")),
      { ...feldSchritt("zfeld", "o", -1, b, "", "Im", rest ? [{ wert: b, text: "Das Minus vor der Klammer dreht auch das Zeichen der Zahl." }] : fallenVon(a, "B")), ...(rest ? {} : { zeigeNachRichtig: ["owert1", "ergebnis"] }) },
    );
    if (rest) schritte.push(
      { id: "rest", typ: "zahl", text: `Jetzt kommt die $${nT(s.m)}$ dazu: $${nT(s.m)} ${vzT(-b)}$. Wie heißt die Zahl ohne $x$ im Ergebnis?`,
        loesung: B, toleranz: GANZ, falsch: `$${nT(s.m)} ${vzT(-b)} = ?$`, fehler: fe(fallenVon(a, "B"), B),
        tipps: [`$${nT(s.m)} ${vzT(-b)}$`], richtig: `${lob()} $$${T} = ${nT(s.m)} ${vzMono(-k1)} ${vzT(-b)} = ${erg}$$`, zeigeNachRichtig: ["ergebnis"] });
    else schritte.push(
      { id: "regel", typ: "wahl", text: "Was macht das Minus vor der Klammer also?",
        optionen: [
          { text: "Es dreht jedes Zeichen in der Klammer um", richtig: true },
          { text: "Es dreht nur das Zeichen des ersten Glieds um", hinweis: `Auch die Zahl wird mit $-1$ malgenommen: $(-1) \\cdot ${kT(b)} = ${nT(-b)}$.` },
          { text: "Es fällt einfach weg", hinweis: `Dann wäre $${T}$ dasselbe wie $${linT(k1, b)}$. Es kommt aber $${erg}$ heraus.` },
        ],
        tipps: ["Vergleiche die Zeichen oben im Kasten mit denen in den Feldern."], richtig: `${lob()} $$${T} = ${erg}$$` });
    schritte.push({ id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Ein Minus vor der Klammer heißt mal $(-1)$. Es dreht jedes Zeichen in der Klammer um. $$${T} = ${rest ? `${nT(s.m)} ${vzMono(-k1)} ${vzT(-b)} = ` : ""}${erg}$$ Schreibe dir den Hefteintrag ab.` });
    titel = rest ? "Minus vor der Klammer, Zahl davor" : "Minus vor der Klammer";
    hefteintrag = `$${T} = ${rest ? `${nT(s.m)} ${vzMono(-k1)} ${vzT(-b)} = ` : ""}${erg}$\n\nMinus vor der Klammer heißt mal $(-1)$: Alle Zeichen in der Klammer drehen sich um.`;
    rbSchritte = [
      { kurz: "Mal (−1)", text: `$-(${linT(k1, b)}) = ${linT(-k1, -b)}$` },
      ...(rest ? [{ kurz: "Zusammenfassen", text: `$${nT(s.m)} ${vzT(-b)} = ${nT(B)}$` }] : []),
      { kurz: "Ergebnis", text: `$${erg}$` },
    ];
    selbst = [...sf(a, "A", "xfeld", "Zahl vor $x$"), ...sf(a, "B", rest ? "rest" : "zfeld", "Zahl ohne $x$")];
  } else {
    const n = s.n, c = s.c, d = s.d;
    const vzFehler = (w2, k) => (n < 0 ? [{ wert: Math.abs(n) * k, text: `Das Zeichen vor dem zweiten Faktor gehört dazu: Im unteren Kasten steht links $${nT(n)}$.` }] : []);
    schritte.push(
      { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wir lösen $${T}$ auf.\n\nZwei Klammern, zwei Malkästen: [[oben|orahmen]] mit dem Faktor $${s.k}$, [[unten|urahmen]] mit dem Faktor [[$${nT(n)}$|ufaktor]]. Das Zeichen vor dem zweiten Faktor gehört dazu.` },
      feldSchritt("oxfeld", "o", s.k, k1, "x", "Oben im", [{ wert: k1, text: "Auch das $x$-Glied wird multipliziert." }]),
      feldSchritt("ozfeld", "o", s.k, b, "", "Oben im", [{ wert: b, text: `Auch die Zahl wird mit ${s.k} multipliziert.` }]),
      feldSchritt("uxfeld", "u", n, c, "x", "Unten im", vzFehler(n * c, c)),
      feldSchritt("uzfeld", "u", n, d, "", "Unten im", vzFehler(n * d, d)),
      { id: "xsumme", typ: "zahl", text: `Die [[$x$-Felder|ozelle0,uzelle0]] stehen untereinander. Fasse sie zusammen: $${termT([[s.k * k1, "x"], [n * c, "x"]])}$. Wie heißt die Zahl vor $x$?`,
        loesung: A, toleranz: GANZ, falsch: `$${nT(s.k * k1)} + ${kT(n * c)} = ?$`, fehler: fe(fallenVon(a, "A"), A),
        tipps: [`$${nT(s.k * k1)} + ${kT(n * c)}$`], richtig: A === 0 ? `${lob()} Die $x$-Glieder heben sich auf.` : `${lob()} $${monoT(A)}$.` },
      { id: "zsumme", typ: "zahl", text: `Und die [[Zahlfelder|ozelle1,uzelle1]]: $${termT([[s.k * b, ""], [n * d, ""]])} = ?$`,
        loesung: B, toleranz: GANZ, falsch: `$${nT(s.k * b)} + ${kT(n * d)} = ?$`, fehler: fe(fallenVon(a, "B"), B),
        tipps: [`$${nT(s.k * b)} + ${kT(n * d)}$`], richtig: `${lob()} $$${T} = ${erg}$$`, zeigeNachRichtig: ["ergebnis"] },
      { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Jede Klammer mit ihrem Faktor auflösen, das Zeichen davor gehört zum Faktor. Dann $x$-Glieder und Zahlen getrennt zusammenfassen. $$${T} = ${termT([[s.k * k1, "x"], [s.k * b, ""], [n * c, "x"], [n * d, ""]])} = ${erg}$$ Schreibe dir den Hefteintrag ab.` },
    );
    titel = "Zwei Klammern auflösen";
    hefteintrag = `$${T}$\n\n$= ${termT([[s.k * k1, "x"], [s.k * b, ""], [n * c, "x"], [n * d, ""]])}$\n\n$= ${erg}$`;
    rbSchritte = [
      { kurz: "Erste Klammer", text: `$${s.k} \\cdot (${linT(k1, b)}) = ${linT(s.k * k1, s.k * b)}$` },
      { kurz: "Zweite Klammer", text: `$${kT(n)} \\cdot (${linT(c, d)}) = ${linT(n * c, n * d)}$` },
      { kurz: "Zusammenfassen", text: `$${erg}$` },
    ];
    selbst = [...sf(a, "A", "oxfeld", "Zahl vor $x$"), ...sf(a, "B", "oxfeld", "Zahl ohne $x$")];
  }
  return gespraech(a, {
    titel, gegeben: `$${T}$`,
    vorwissen: ["Malnehmen negativer Zahlen", "Gleichartiges zusammenfassen"], merkzettel: [MERK.klammer, ...(zwei || art === "rest" ? [MERK.gleichartig] : [])],
    selbst, hefteintrag,
    rueckblick: {
      titel: "Jedes Glied trifft den Faktor", frage: `Wie löst man $${T}$ auf?`, schritte: rbSchritte,
      einsicht: "Im Malkasten sieht man es: Der Faktor vor der Klammer trifft jedes Glied darin. $$a \\cdot (b + c) = a \\cdot b + a \\cdot c$$",
      mitnehmen: "Ich nehme jedes Glied mit dem Faktor mal, mit Vorzeichen. Ein Minus vor der Klammer dreht alle Zeichen um.",
    },
    geogebra: z.fertig(sicht), schritte,
  });
};

/* ================= 4 · Waage und 5 · x auf beiden Seiten ================= */
/* Waage mit zwei Schalen, darunter der Rechenweg.
   stufen = [{ l, r, op, tag }]: l, r = TeX der Seiten; op = Umformung zur nächsten Stufe; tag: false → nicht an den Schalen
   Namen: balken staender faeden schaleL schaleR · linksI rechtsI (auf den Schalen; nur Stufe 0 von Anfang an)
          tagLI tagRI (Umformung unter den Schalen) · zeileI (Rechenweg; nur zeile0 von Anfang an) · schrittI (| op) */
function waageZ(z, stufen) {
  /* Die Seiten liegen IN den Schalen (dort stören keine Fäden); der Rechenweg steht linksbündig darunter,
     die Umformungen in einer eigenen Spalte mit reichlich Abstand (auf schmalen Schirmen ist Schrift breiter) */
  const PX = 6.4, LX = 2.8, RX = 10.0, BY = 3.6, SY = 1.35, BW = 2.6, X0 = 0.3;
  z.strecke("balken", LX - 0.4, BY, RX + 0.4, BY, { farbe: "matt", dicke: 7 }, true);
  z.liste("staender", [poly([[PX, BY], [PX - 0.45, 0.45], [PX + 0.45, 0.45]]), z.seg(PX - 1.0, 0.45, PX + 1.0, 0.45)], { farbe: "matt", dicke: 3, fuellung: 0.3 }, true);
  z.liste("faeden", [z.seg(LX, BY, LX - BW + 0.15, SY), z.seg(LX, BY, LX + BW - 0.15, SY), z.seg(RX, BY, RX - BW + 0.15, SY), z.seg(RX, BY, RX + BW - 0.15, SY)], { farbe: "matt", dicke: 2 }, true);
  const schale = (cx) => poly([[cx - BW, SY], [cx + BW, SY], [cx + BW - 0.45, SY - 0.65], [cx - BW + 0.45, SY - 0.65]]);
  z.obj("schaleL", schale(LX), { farbe: "gold", dicke: 2, fuellung: 0.25 }, true);
  z.obj("schaleR", schale(RX), { farbe: "wasser", dicke: 2, fuellung: 0.25 }, true);
  const zeilen = stufen.map((st) => `${st.l} = ${st.r}`), maxW = Math.max(...zeilen.map((t) => breite(t)));
  const opX = X0 + 1.6 * maxW + 0.3;
  let opW = 0;
  const Y = (i) => -0.95 - 0.8 * i;
  stufen.forEach((st, i) => {
    mitte(z, `links${i}`, st.l, LX, SY - 0.32, "leucht", i === 0);
    mitte(z, `rechts${i}`, st.r, RX, SY - 0.32, "leucht", i === 0);
    linksBei(z, `zeile${i}`, zeilen[i], X0, Y(i), i === stufen.length - 1 ? "leucht" : "creme", i === 0);
    if (st.op) {
      opW = Math.max(opW, 1.6 * linksBei(z, `schritt${i}`, `| \\; ${st.op}`, opX, Y(i), "hellgold", false));
      if (st.tag !== false) {
        mitte(z, `tagL${i}`, st.op, LX, -0.05, "hellgold", false);
        mitte(z, `tagR${i}`, st.op, RX, -0.05, "hellgold", false);
      }
    }
  });
  return sichtMit(-0.2, Math.max(RX + BW + 0.3, opX + opW + 0.3), Y(stufen.length - 1) - 0.55, BY + 0.3);
}
/* Waage von Stufe i zu Stufe i + 1 umstellen (beim Erreichen des Schritts) */
const umstellen = (i, mitTag) => ({ zeige: [`links${i + 1}`, `rechts${i + 1}`], verberge: [`links${i}`, `rechts${i}`, ...(mitTag ? [`tagL${i}`, `tagR${i}`] : [])] });
const tags = (i) => [`tagL${i}`, `tagR${i}`, `schritt${i}`];

BAU["g-waage"] = (a) => {
  const s = a.sok, { b, c, x } = s, geteilt = s.art === "geteilt", q = s.q, k = s.a;
  const L0 = geteilt ? `x : ${q} ${vzT(b)}` : linT(k, b), L1 = geteilt ? `x : ${q}` : monoT(k);
  const G = `${L0} = ${nT(c)}`, r1 = c - b, op1 = geteilt ? `\\cdot ${q}` : `: ${kT(k)}`;
  const z = Zeichnung();
  const sicht = waageZ(z, [{ l: L0, r: nT(c), op: gegen(b) }, { l: L1, r: nT(r1), op: op1 }, { l: "x", r: nT(x) }]);
  const probeT = geteilt ? `${kT(x)} : ${q} ${vzT(b)}` : `${nT(k)} \\cdot ${kT(x)} ${vzT(b)}`;
  const weg = b > 0 ? `Auch rechts muss ${nP(b)} weggenommen werden.` : `Auch rechts muss ${nP(-b)} dazukommen.`;
  const allein = geteilt
    ? [
      { text: `Beide Seiten $\\cdot ${q}$`, richtig: true },
      { text: `Beide Seiten $: ${q}$`, hinweis: `Dann stünde $x : ${q * q}$ da. Das Gegenteil von Teilen ist Malnehmen.` },
      { text: `Beide Seiten $+ ${q}$`, hinweis: `$x : ${q}$ heißt $x$ geteilt durch ${q}. Das macht nur Malnehmen mit ${q} rückgängig.` },
    ]
    : [
      { text: `Beide Seiten $: ${kT(k)}$`, richtig: true },
      { text: `Beide Seiten $- ${Math.abs(k)}$`, hinweis: `$${monoT(k)}$ heißt $${nT(k)} \\cdot x$. Das Gegenteil von Malnehmen ist Teilen, nicht Abziehen.` },
      k < 0
        ? { text: `Beide Seiten $: ${-k}$`, hinweis: `Dann bliebe $-x$ stehen. Teile durch die ganze Zahl vor $x$, mit Vorzeichen: $: ${kT(k)}$.` }
        : { text: `Beide Seiten $\\cdot ${k}$`, hinweis: `Dann stünde $${monoT(k * k)}$ da. Das Gegenteil von Malnehmen ist Teilen.` },
    ];
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wir lösen $$${G}$$ Eine Gleichung ist wie eine [[Waage|balken,schaleL,schaleR]] im Gleichgewicht: links [[$${L0}$|links0]], rechts [[$${nT(c)}$|rechts0]].\n\nWir wollen $x$ allein auf einer Seite haben. Was du auf einer Seite tust, tust du auch auf der anderen.` },
    { id: "erst", typ: "wahl", text: "Zuerst soll die Zahl ohne $x$ von der linken Seite weg. Was tust du?",
      optionen: [
        { text: `Auf beiden Seiten $${gegen(b)}$`, richtig: true },
        { text: `Auf beiden Seiten $${vzT(b)}$`, hinweis: `Dann käme noch mehr dazu: Links stünde $${geteilt ? `x : ${q} ${vzT(2 * b)}` : linT(k, 2 * b)}$. Die Gegenrechnung zu $${vzT(b)}$ ist $${gegen(b)}$.` },
        { text: `Nur links $${gegen(b)}$`, hinweis: "Dann bleibt die Waage nicht im Gleichgewicht. Was links geschieht, muss auch rechts geschehen." },
      ],
      tipps: [`Welche Rechnung macht $${vzT(b)}$ rückgängig?`], richtig: `${lob()} [[Auf beiden Seiten|tagL0,tagR0]] $${gegen(b)}$.`, zeigeNachRichtig: tags(0) },
    { id: "rechts", typ: "zahl", text: `Links bleibt $${L1}$. Was bleibt rechts? Rechne $${nT(c)} ${gegen(b)}$.`,
      loesung: r1, toleranz: GANZ, falsch: `$${nT(c)} ${gegen(b)} = ?$`,
      fehler: fe([{ wert: c + b, text: `Die Gegenrechnung zu $${vzT(b)}$ ist $${gegen(b)}$.` }, { wert: c, text: weg }], r1),
      tipps: [`$${nT(c)} ${gegen(b)}$`], richtig: `${lob()} Jetzt steht $${L1} = ${nT(r1)}$ da.`, zeigeNachRichtig: ["zeile1"] },
    { id: "allein", typ: "wahl", ...umstellen(0, true), text: geteilt
      ? `Auf der Waage liegt jetzt [[$x : ${q}$|links1]] gegen [[$${nT(r1)}$|rechts1]]. Wie bekommst du $x$ allein?`
      : `Auf der Waage liegt jetzt [[$${L1}$|links1]] gegen [[$${nT(r1)}$|rechts1]]. $${L1}$ heißt $${nT(k)} \\cdot x$. Wie bekommst du $x$ allein?`,
      optionen: allein, tipps: [geteilt ? "Welche Rechnung macht das Teilen rückgängig?" : "Welche Rechnung macht das Malnehmen rückgängig?"],
      richtig: `${lob()} Auf beiden Seiten $${op1}$.`, zeigeNachRichtig: tags(1) },
    { id: "x", typ: "zahl", text: `Wie groß ist $x$? Rechne $${nT(r1)} ${geteilt ? `\\cdot ${q}` : `: ${kT(k)}`}$.`,
      loesung: x, toleranz: GANZ, falsch: `$${nT(r1)} ${geteilt ? `\\cdot ${q}` : `: ${kT(k)}`} = ?$`, fehler: fe(fallenVon(a, "x"), x),
      tipps: [geteilt ? `$${nT(r1)} \\cdot ${q}$` : `$${nT(r1)} : ${kT(k)}$. Achte auf das Vorzeichen.`], richtig: `${lob()} $x = ${nT(x)}$.`, zeigeNachRichtig: ["zeile2"] },
    { id: "probe", typ: "zahl", ...umstellen(1, true), text: `Zur Probe setzen wir $x = ${nT(x)}$ in die Ausgangsgleichung ein. Was ergibt die linke Seite $${probeT}$?`,
      loesung: c, toleranz: GANZ, falsch: `$${probeT} = ?$`,
      fehler: fe(geteilt ? [] : [{ wert: k + x + b, text: `$${monoT(k)}$ heißt $${nT(k)} \\cdot x$.` }], c),
      tipps: [geteilt ? `Erst $${kT(x)} : ${q} = ${nT(x / q)}$.` : `Erst $${nT(k)} \\cdot ${kT(x)} = ${nT(k * x)}$.`],
      richtig: `${lob()} Links ergibt sich $${nT(c)}$, rechts steht $${nT(c)}$. Die Waage ist im Gleichgewicht.` },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Auf beiden Seiten dasselbe tun. Erst die Zahl ohne $x$ mit der Gegenrechnung wegschaffen, dann ${geteilt ? `mit ${q} malnehmen` : `durch $${kT(k)}$ teilen`}. $$x = ${nT(x)}$$ Zum Schluss die Probe. Schreibe dir den Hefteintrag ab.` },
  ];
  return gespraech(a, {
    titel: "Eine Gleichung mit der Waage lösen", gegeben: `$${G}$`,
    vorwissen: ["Gegenrechnung: Plus und Minus, Mal und Geteilt", "Rechnen mit negativen Zahlen"], merkzettel: [MERK.waage, MERK.probe],
    selbst: sf(a, "x", "erst", "$x$"),
    hefteintrag: `$${G}$  | $${gegen(b)}$\n\n$${L1} = ${nT(r1)}$  | $${op1}$\n\n$x = ${nT(x)}$\n\nProbe: $${probeT} = ${nT(c)}$ ✓`,
    rueckblick: {
      titel: "Die Waage bleibt im Gleichgewicht", frage: `Wie löst man $${G}$?`,
      schritte: [
        { kurz: "Zahl weg", text: `Auf beiden Seiten $${gegen(b)}$: $${L1} = ${nT(r1)}$` },
        { kurz: "x allein", text: `Auf beiden Seiten $${op1}$: $x = ${nT(x)}$` },
        { kurz: "Probe", text: `$${probeT} = ${nT(c)}$` },
      ],
      einsicht: "Eine Gleichung bleibt richtig, wenn man auf beiden Seiten dasselbe tut. Mit der Gegenrechnung wird $x$ Schritt für Schritt freigelegt.",
      mitnehmen: "Ich schreibe jede Umformung hinter einen Strich und mache am Ende die Probe in der Ausgangsgleichung.",
    },
    geogebra: z.fertig(sicht), schritte,
  });
};

BAU["g-beide"] = (a) => {
  const s = a.sok, { a: k, b, c, d, x } = s, mitK = s.art === "klammer", A = k - c;
  const K0 = mitK ? `${s.k} \\cdot (${linT(1, s.m)})` : "";
  const G = `${mitK ? K0 : linT(k, b)} = ${linT(c, d)}`;
  const stufen = [];
  if (mitK) stufen.push({ l: K0, r: linT(c, d), tag: false });
  const i0 = stufen.length;
  stufen.push({ l: linT(k, b), r: linT(c, d), op: gegenX(c) });
  stufen.push({ l: linT(A, b), r: nT(d), op: gegen(b) });
  if (A !== 1) stufen.push({ l: monoT(A), r: nT(d - b), op: `: ${kT(A)}` });
  stufen.push({ l: "x", r: nT(x) });
  const letzt = stufen.length - 1;
  const z = Zeichnung(), sicht = waageZ(z, stufen);
  const probeL = mitK ? `${s.k} \\cdot (${nT(x)} ${vzT(s.m)})` : `${nT(k)} \\cdot ${kT(x)} ${vzT(b)}`;
  const probeR = `${nT(c)} \\cdot ${kT(x)}${d === 0 ? "" : ` ${vzT(d)}`}`;
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wir lösen $$${G}$$ Diesmal liegt $x$ auf [[beiden Schalen|links0,rechts0]] der Waage.${mitK ? " Zuerst lösen wir die Klammer auf." : ""}` },
  ];
  if (mitK) schritte.push({ id: "aufloesen", typ: "zahl", text: `Links steht $${K0}$. Löse die Klammer auf: $${K0} = ${s.k}x + \\square$. Welche Zahl gehört in das Kästchen?`,
    loesung: b, toleranz: GANZ, falsch: `$${s.k} \\cdot ${kT(s.m)} = ?$`,
    fehler: fe([{ wert: s.m, text: `Auch die Zahl in der Klammer wird mit ${s.k} multipliziert.` }, { wert: s.k + s.m, text: "Malnehmen, nicht addieren." }, { wert: -b, text: "Achte auf das Vorzeichen." }], b),
    tipps: [`$${s.k} \\cdot ${kT(s.m)}$`], richtig: `${lob()} Links steht jetzt $${linT(k, b)}$.`, zeigeNachRichtig: ["zeile1"] });
  schritte.push(
    { id: "xweg", typ: "wahl", ...(mitK ? umstellen(0, false) : {}), text: `Die $x$-Glieder sollen auf die linke Seite. Rechts liegt [[$${monoT(c)}$|rechts${i0}]]. Was tust du?`,
      optionen: [
        { text: `Auf beiden Seiten $${gegenX(c)}$`, richtig: true },
        { text: `Auf beiden Seiten $${vzMono(c)}$`, hinweis: `Dann käme rechts noch mehr $x$ dazu. $${monoT(c)}$ verschwindet mit $${gegenX(c)}$.` },
        { text: `Nur rechts $${gegenX(c)}$`, hinweis: "Was rechts geschieht, muss auch links geschehen. Sonst kippt die Waage." },
      ],
      tipps: [`Welche Rechnung macht $${vzMono(c)}$ rückgängig?`], richtig: `${lob()} [[Auf beiden Seiten|tagL${i0},tagR${i0}]] $${gegenX(c)}$.`, zeigeNachRichtig: tags(i0) },
    { id: "links", typ: "zahl", text: `Rechts bleibt $${nT(d)}$. Links steht $${linT(k, b)} ${gegenX(c)}$. Wie heißt die Zahl vor $x$?`,
      loesung: A, toleranz: GANZ, falsch: `Rechne $${nT(k)} - ${kT(c)}$.`,
      fehler: fe([
        { wert: k + c, text: `$${monoT(c)}$ kommt mit der Gegenrechnung $${gegenX(c)}$ nach links. Rechne $${nT(k)} - ${kT(c)}$.` },
        { wert: c - k, text: `Links steht $${monoT(k)}$, davon wird $${monoT(c)}$ abgezogen: $${nT(k)} - ${kT(c)}$, nicht umgekehrt.` }], A),
      tipps: [`$${nT(k)} - ${kT(c)}$`], richtig: `${lob()} Es bleibt $${linT(A, b)} = ${nT(d)}$.`, zeigeNachRichtig: [`zeile${i0 + 1}`] },
    { id: "zahlweg", typ: "zahl", zeige: [`links${i0 + 1}`, `rechts${i0 + 1}`, ...tags(i0 + 1)], verberge: [`links${i0}`, `rechts${i0}`, `tagL${i0}`, `tagR${i0}`],
      text: `Jetzt die Zahl $${nT(b)}$: Mit $${gegen(b)}$ auf beiden Seiten kommt sie nach rechts. ${A === 1 ? "Wie groß ist dann $x$?" : "Was steht dann rechts?"}`,
      loesung: d - b, toleranz: GANZ, falsch: `$${nT(d)} ${gegen(b)} = ?$`,
      fehler: fe([{ wert: d + b, text: `Die Gegenrechnung zu $${vzT(b)}$ ist $${gegen(b)}$.` }, ...(A === 1 ? fallenVon(a, "x") : [])], d - b),
      tipps: [`$${nT(d)} ${gegen(b)}$`], richtig: A === 1 ? `${lob()} $x = ${nT(x)}$.` : `${lob()} Es bleibt $${monoT(A)} = ${nT(d - b)}$.`, zeigeNachRichtig: [`zeile${i0 + 2}`] },
  );
  if (A !== 1) schritte.push(
    { id: "teilen", typ: "zahl", zeige: [`links${i0 + 2}`, `rechts${i0 + 2}`, ...tags(i0 + 2)], verberge: [`links${i0 + 1}`, `rechts${i0 + 1}`, `tagL${i0 + 1}`, `tagR${i0 + 1}`],
      text: `Nun $${monoT(A)} = ${nT(d - b)}$. Teile beide Seiten durch $${kT(A)}$. Wie groß ist $x$?`,
      loesung: x, toleranz: GANZ, falsch: `$${nT(d - b)} : ${kT(A)} = ?$`,
      fehler: fe([...fallenVon(a, "x"), { wert: (d - b) * A, text: "Teilen, nicht malnehmen." }], x),
      tipps: [`$${nT(d - b)} : ${kT(A)}$. Achte auf das Vorzeichen.`], richtig: `${lob()} $x = ${nT(x)}$.`, zeigeNachRichtig: [`zeile${letzt}`] });
  schritte.push(
    { id: "probe", typ: "zahl", zeige: [`links${letzt}`, `rechts${letzt}`], verberge: [`links${letzt - 1}`, `rechts${letzt - 1}`, `tagL${letzt - 1}`, `tagR${letzt - 1}`],
      text: `Zur Probe setzen wir $x = ${nT(x)}$ in die Ausgangsgleichung ein. Was ergibt die linke Seite $${probeL}$?`,
      loesung: k * x + b, toleranz: GANZ, falsch: `$${probeL} = ?$`,
      fehler: fe(mitK ? [{ wert: s.k * x + s.m, text: `Die ${s.k} gilt für die ganze Klammer.` }] : [{ wert: k + x + b, text: `$${monoT(k)}$ heißt $${nT(k)} \\cdot x$.` }], k * x + b),
      tipps: [mitK ? `Erst die Klammer: $${nT(x)} ${vzT(s.m)} = ${nT(x + s.m)}$.` : `Erst $${nT(k)} \\cdot ${kT(x)} = ${nT(k * x)}$.`],
      richtig: `${lob()} Rechts: $${probeR} = ${nT(c * x + d)}$. Beide Seiten sind gleich.` },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: ${mitK ? "Erst die Klammer auflösen, dann die" : "Erst die"} $x$-Glieder auf eine Seite, dann die Zahlen auf die andere, zuletzt durch die Zahl vor $x$ teilen. $$x = ${nT(x)}$$ Die Probe gehört in die Ausgangsgleichung. Schreibe dir den Hefteintrag ab.` },
  );
  return gespraech(a, {
    titel: mitK ? "Klammer und x auf beiden Seiten" : "x auf beiden Seiten", gegeben: `$${G}$`,
    vorwissen: ["Gleichungen mit der Waage lösen", mitK ? "Klammern auflösen" : "Gleichartiges zusammenfassen"], merkzettel: [MERK.waage, MERK.probe],
    selbst: sf(a, "x", mitK ? "aufloesen" : "xweg", "$x$"),
    hefteintrag: stufen.map((st, i) => `$${st.l} = ${st.r}$${st.op ? `  | $${st.op}$` : ""}`).join("\n\n") + `\n\nProbe: links $${nT(k * x + b)}$, rechts $${nT(c * x + d)}$ ✓`,
    rueckblick: {
      titel: "Erst sortieren, dann teilen", frage: `Wie löst man $${G}$?`,
      schritte: [
        ...(mitK ? [{ kurz: "Klammer", text: `$${K0} = ${linT(k, b)}$` }] : []),
        { kurz: "x-Glieder", text: `Auf beiden Seiten $${gegenX(c)}$: $${linT(A, b)} = ${nT(d)}$` },
        { kurz: "Zahlen", text: `Auf beiden Seiten $${gegen(b)}$: $${monoT(A)} = ${nT(d - b)}$` },
        { kurz: "Lösung", text: `$x = ${nT(x)}$, die Probe stimmt.` },
      ],
      einsicht: "Auch ein $x$-Glied darf man auf beiden Seiten abziehen. So landen alle $x$ auf einer Seite.",
      mitnehmen: "Beim Hinüberbringen ändert sich das Zeichen, weil ich auf beiden Seiten dasselbe abziehe oder addiere.",
    },
    geogebra: z.fertig(sicht), schritte,
  });
};

/* ================= 6 · Vom Text zur Gleichung ================= */
/* Zuordnung: links Textstücke, rechts ihre Übersetzung, verbunden durch Linien; darunter Gleichung und Lösung.
   Namen: satzI (Text) · linieI · teilI (Übersetzung; Zeile 0 von Anfang an) · gleichungText · umformText · loesText */
function zuordnungZ(z, teile, gl, umform, x) {
  /* Euro statt €-Zeichen in GeoGebras \text; Abstand zur rechten Spalte großzügig (schmale Schirme) */
  const satz = (t) => `\\text{${t.replace(/€/g, "Euro")}}`;
  const n = teile.length, LW = Math.max(...teile.map(([t]) => breite(satz(t), true))), XR = 1.3 * LW + 1.5;
  const Y = (i) => 2.1 + (n - 1 - i) * 1.2;
  let rechts = 0;
  teile.forEach(([t, tex], i) => {
    linksBei(z, `satz${i}`, satz(t), 0, Y(i), "creme", true, true);
    z.strecke(`linie${i}`, 1.3 * LW + 0.2, Y(i), XR - 0.25, Y(i), { farbe: "leucht", dicke: 3 }, i === 0);
    rechts = Math.max(rechts, XR + 1.5 * linksBei(z, `teil${i}`, tex, XR, Y(i), i === 0 ? "gold" : "hellgold", i === 0));
  });
  let y = 1.0;
  rechts = Math.max(rechts, 1.5 * linksBei(z, "gleichungText", gl, 0, y, "leucht", false));
  if (umform) { y -= 0.8; rechts = Math.max(rechts, 1.5 * linksBei(z, "umformText", umform, 0, y, "creme", false)); }
  y -= 0.8;
  linksBei(z, "loesText", `x = ${x}`, 0, y, "leucht", false);
  return sichtMit(-0.4, rechts + 0.4, y - 0.5, Y(0) + 0.4);
}

/* Daten je Geschichte: teile [Text, TeX], key (Zeile der Schlüsselfrage), A x + B = R nach dem Zusammenfassen */
function textDaten(s) {
  const { x } = s;
  if (s.art === "raetsel") return {
    teile: [["die gedachte Zahl", "x"], [`${s.wort} sie`, `${s.k}x`], [`addiere ${s.m}`, `+ ${s.m}`], [`du erhältst ${s.e}`, `= ${s.e}`]], key: 1, A: s.k, B: s.m, R: s.e,
    frage: `Wie übersetzt du „${s.wort} sie“?`,
    opt: [[`$${s.k}x$`], [`$x + ${s.k}$`, `„${s.wort}“ heißt mal ${s.k}, nicht plus ${s.k}.`], [`$${s.k}$`, `Vervielfacht wird die gedachte Zahl: ${s.k} · x.`]],
    zus: [], probe: { text: `Probe am Text: ${s.wort} ${x} und addiere ${s.m}. Was erhältst du?`, fehler: [{ wert: x + s.k + s.m, text: `„${s.wort}“ heißt mal ${s.k}.` }] },
    antwort: `Die gedachte Zahl ist ${x}.` };
  if (s.art === "alter") return {
    teile: [["Alter des Bruders", "x"], [`Lea: ${s.d} Jahre älter`, `x + ${s.d}`], ["beide zusammen", `x + (x + ${s.d})`], [`sind ${s.s} Jahre`, `= ${s.s}`]], key: 1, A: 2, B: s.d, R: s.s,
    frage: `Lea ist ${s.d} Jahre älter als ihr Bruder. Wie alt ist Lea?`,
    opt: [[`$x + ${s.d}$`], [`$${s.d}x$`, `„${s.d} Jahre älter“ heißt + ${s.d}, nicht mal ${s.d}.`], [`$x - ${s.d}$`, "Lea ist älter, also kommt etwas dazu."]],
    zus: [{ text: `Links steht $x + (x + ${s.d})$. Wie viele $x$ sind das zusammen?`, loesung: 2, fehler: [{ wert: 1, text: "Bruder und Lea haben je ein $x$: $x + x = 2x$." }], tipp: "$x + x = ?$", richtig: `Es bleibt $2x + ${s.d} = ${s.s}$.` }],
    probe: { text: `Probe am Text: Der Bruder ist ${x} Jahre alt, Lea ${x + s.d}. Wie alt sind beide zusammen?`, fehler: [] },
    antwort: `Der Bruder ist ${x} Jahre alt.` };
  if (s.art === "rechteck") return {
    teile: [["Breite", "x"], [`Länge: ${s.d} cm mehr`, `x + ${s.d}`], ["Umfang", `2x + 2(x + ${s.d})`], [`beträgt ${s.u} cm`, `= ${s.u}`]], key: 1, A: 4, B: 2 * s.d, R: s.u,
    frage: `Das Rechteck ist ${s.d} cm länger als breit. Wie lang ist es?`,
    opt: [[`$x + ${s.d}$`], [`$${s.d}x$`, `„${s.d} cm länger“ heißt + ${s.d}, nicht mal ${s.d}.`], [`$x - ${s.d}$`, "Länger heißt: Es kommt etwas dazu."]],
    zus: [
      { text: `Löse zuerst die Klammer auf: $2(x + ${s.d}) = 2x + \\square$. Welche Zahl gehört in das Kästchen?`, loesung: 2 * s.d, fehler: [{ wert: s.d, text: `Auch die ${s.d} in der Klammer wird mit 2 multipliziert.` }, { wert: 2 + s.d, text: "Malnehmen, nicht addieren." }], tipp: `$2 \\cdot ${s.d}$`, richtig: `Links steht $2x + 2x + ${2 * s.d}$.` },
      { text: "Fasse $2x + 2x$ zusammen. Wie heißt die Zahl vor $x$?", loesung: 4, fehler: [{ wert: 2, text: "Zwei Breiten und zwei Längen, jede enthält ein $x$: $2x + 2x$." }], tipp: "$2 + 2$", richtig: `Es bleibt $4x + ${2 * s.d} = ${s.u}$.` },
    ],
    probe: { text: `Probe am Text: Breite ${x} cm, Länge ${x + s.d} cm. Wie groß ist der Umfang in cm?`, fehler: [{ wert: 2 * x + s.d, text: "Der Umfang hat vier Seiten: zwei Breiten und zwei Längen." }] },
    antwort: `Das Rechteck ist ${x} cm breit.` };
  if (s.art === "kino") return {
    teile: [["Preis einer Karte", "x"], [`${s.n} Kinokarten`, `${s.n}x`], [`Popcorn für ${s.p} €`, `+ ${s.p}`], [`zusammen ${s.s} €`, `= ${s.s}`]], key: 1, A: s.n, B: s.p, R: s.s,
    frage: `Eine Karte kostet $x$ Euro. Wie schreibst du „${s.n} Kinokarten“?`,
    opt: [[`$${s.n}x$`], [`$x + ${s.n}$`, `${s.n} Karten zu je x Euro: ${s.n} · x, nicht x + ${s.n}.`], [`$${s.n}$`, `${s.n} ist nur die Anzahl. Jede Karte kostet x Euro.`]],
    zus: [], probe: { text: `Probe am Text: ${s.n} Karten zu je ${x} € und Popcorn für ${s.p} €. Was kostet alles zusammen?`, fehler: [{ wert: s.n * (x + s.p), text: "Das Popcorn wird nur einmal gekauft." }] },
    antwort: `Eine Karte kostet ${x} €.` };
  if (s.art === "teilen") return {
    teile: [["Anteil der Jüngsten", "x"], [`die Mittlere: ${s.d} € mehr`, `x + ${s.d}`], ["der Älteste: doppelt so viel", "2x"], [`zusammen ${s.s} €`, `= ${s.s}`]], key: 2, A: 4, B: s.d, R: s.s,
    frage: "Der Älteste bekommt doppelt so viel wie die Jüngste. Wie schreibst du seinen Anteil?",
    opt: [["$2x$"], ["$x + 2$", "„Doppelt so viel“ heißt 2 · x, nicht x + 2."], ["$x$", "Doppelt so viel heißt: zweimal der Anteil der Jüngsten."]],
    zus: [{ text: `Links steht $x + (x + ${s.d}) + 2x$. Fasse die $x$ zusammen: Wie heißt die Zahl vor $x$?`, loesung: 4, fehler: [{ wert: 3, text: "Der Älteste bekommt $2x$, das zählt doppelt: $x + x + 2x$." }, { wert: 2, text: `Es sind drei Anteile: $x$, $x + ${s.d}$ und $2x$.` }], tipp: "$1 + 1 + 2$", richtig: `Es bleibt $4x + ${s.d} = ${s.s}$.` }],
    probe: { text: `Probe am Text: ${x} €, ${x + s.d} € und ${2 * x} €. Wie viel ist das zusammen?`, fehler: [] },
    antwort: `Die Jüngste bekommt ${x} €.` };
  return {
    teile: [["Erspartes am Anfang", "x"], [`${s.w} Wochen je ${s.z} €`, `+ ${s.w} \\cdot ${s.z}`], [`dann ${s.s} €`, `= ${s.s}`]], key: 1, A: 1, B: s.w * s.z, R: s.s,
    frage: `Ben legt ${s.w} Wochen lang jede Woche ${s.z} € dazu. Wie schreibst du das?`,
    opt: [[`$${s.w} \\cdot ${s.z}$`], [`$${s.w} + ${s.z}$`, `Jede Woche ${s.z} €, das ${s.w}-mal: malnehmen.`], [`$${s.w}x$`, "Das Ersparte x wird nicht vervielfacht. Dazu kommen nur die Wochenbeträge."]],
    zus: [{ text: `Rechne $${s.w} \\cdot ${s.z}$ aus.`, loesung: s.w * s.z, fehler: [{ wert: s.w + s.z, text: "Malnehmen, nicht addieren." }], tipp: `$${s.w} \\cdot ${s.z}$`, richtig: `Es bleibt $x + ${s.w * s.z} = ${s.s}$.` }],
    probe: { text: `Probe am Text: Ben hat ${x} € und legt ${s.w}-mal ${s.z} € dazu. Wie viel hat er dann?`, fehler: [{ wert: x + s.z, text: `Es sind ${s.w} Wochen mit je ${s.z} €.` }] },
    antwort: `Ben hatte am Anfang ${x} €.` };
}

BAU["g-text"] = (a) => {
  const s = a.sok, x = s.x, D = textDaten(s), { A, B, R, teile, key } = D;
  const tex = (o) => `$${String(o).replace(/·/g, "\\cdot").replace(/−/g, "-")}$`;
  const gl = tex(a.auswahl.optionen[a.auswahl.richtig]).slice(1, -1);
  const umform = D.zus.length ? `${linT(A, B)} = ${R}` : "";
  const z = Zeichnung(), sicht = zuordnungZ(z, teile, gl, umform, x);
  const rest = [];
  teile.forEach((_, i) => { if (i && i !== key) rest.push(`teil${i}`, `linie${i}`); });
  const einheit = s.einheit ? ` ${s.einheit}` : "";
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Zuerst legen wir fest, wofür $x$ steht: [[$x$ = ${teile[0][0]}|teil0]].\n\nDann übersetzen wir den Text [[Stück für Stück|${teile.map((_, i) => `satz${i}`).join(",")}]]. Jedes Stück bekommt rechts seine Übersetzung.` },
    { id: "schluessel", typ: "wahl", text: D.frage,
      optionen: D.opt.map(([t, h], i) => (i === 0 ? { text: t, richtig: true } : { text: t, hinweis: h })),
      tipps: ["Mal, plus oder mehr? Lies das Textstück noch einmal genau."], richtig: `${lob()} Das ist die [[Übersetzung|teil${key}]].`, zeigeNachRichtig: [`teil${key}`, `linie${key}`] },
    { id: "gleichung", typ: "wahl", text: "Welche Gleichung passt zum ganzen Text?",
      optionen: a.auswahl.optionen.map((o, i) => (i === a.auswahl.richtig ? { text: tex(o), richtig: true } : { text: tex(o), hinweis: zuTex(a.auswahl.falsch(i)) })),
      tipps: ["Setze die Übersetzungen der Reihe nach zusammen."], richtig: `${lob()} $$${gl}$$`, zeigeNachRichtig: [...rest, "gleichungText"] },
  ];
  D.zus.forEach((zs, i) => schritte.push({ id: `zus${i + 1}`, typ: "zahl", text: zs.text, loesung: zs.loesung, toleranz: GANZ, falsch: zs.tipp,
    fehler: fe(zs.fehler, zs.loesung), tipps: [zs.tipp], richtig: `${lob()} ${zs.richtig}`, ...(i === D.zus.length - 1 ? { zeigeNachRichtig: ["umformText"] } : {}) }));
  schritte.push({ id: "gegen", typ: "zahl", text: `Jetzt lösen wir $${linT(A, B)} = ${R}$. Die ${B} kommt mit $- ${B}$ auf die andere Seite. ${A === 1 ? "Wie groß ist $x$?" : `Was steht dann rechts? $${monoT(A)} = \\square$`}`,
    loesung: R - B, toleranz: GANZ, falsch: `$${R} - ${B} = ?$`,
    fehler: fe([{ wert: R + B, text: `Die Gegenrechnung zu $+ ${B}$ ist $- ${B}$.` }, ...(A === 1 ? fallenVon(a, "x") : [])], R - B),
    tipps: [`$${R} - ${B}$`], richtig: A === 1 ? `${lob()} $x = ${x}$.` : `${lob()} $${monoT(A)} = ${R - B}$.`, ...(A === 1 ? { zeigeNachRichtig: ["loesText"] } : {}) });
  if (A !== 1) schritte.push({ id: "teilen", typ: "zahl", text: `Teile beide Seiten durch ${A}. Wie groß ist $x$?`,
    loesung: x, toleranz: GANZ, falsch: `$${R - B} : ${A} = ?$`,
    fehler: fe([...fallenVon(a, "x"), { wert: (R - B) * A, text: "Teilen, nicht malnehmen." }], x),
    tipps: [`$${R - B} : ${A}$`], richtig: `${lob()} $x = ${x}$.`, zeigeNachRichtig: ["loesText"] });
  schritte.push(
    { id: "probe", typ: "zahl", text: D.probe.text, loesung: R, toleranz: GANZ, falsch: "Rechne mit den Zahlen aus dem Text nach.",
      fehler: fe(D.probe.fehler, R), tipps: ["Lies den Text Satz für Satz und rechne mit."], richtig: `${lob()} Das passt zum Text: ${R}${einheit}.` },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Festlegen, wofür $x$ steht, Stück für Stück übersetzen, lösen, Probe am Text. $$${gl}, \\quad x = ${x}$$ Antwort: ${D.antwort} Schreibe dir den Hefteintrag ab.` },
  );
  return gespraech(a, {
    titel: "Vom Text zur Gleichung", gegeben: `$x$ = ${teile[0][0]}`,
    vorwissen: ["Gleichungen lösen", "Terme aufstellen"], merkzettel: [MERK.text, MERK.waage],
    selbst: sf(a, "x", "schluessel", `Lösung${s.einheit ? ` in ${s.einheit}` : ""}`),
    hefteintrag: `$x$ = ${teile[0][0]}\n\n$${gl}$\n\n${umform ? `$${umform}$\n\n` : ""}${A !== 1 ? `$${monoT(A)} = ${R - B}$\n\n` : ""}$x = ${x}$\n\nProbe am Text ✓\n\n${D.antwort}`,
    rueckblick: {
      titel: "Stück für Stück übersetzen", frage: "Wie wird aus einem Text eine Gleichung?",
      schritte: [
        { kurz: "Festlegen", text: `$x$ = ${teile[0][0]}` },
        { kurz: "Übersetzen", text: `$${gl}$` },
        { kurz: "Lösen", text: `$x = ${x}$` },
        { kurz: "Probe", text: `Am Text gerechnet kommt ${R}${einheit} heraus. ${D.antwort}` },
      ],
      einsicht: "Jedes Textstück wird ein Stück der Gleichung. Ist die Gleichung aufgestellt, rechnet die Waage den Rest.",
      mitnehmen: "Ich lege zuerst fest, wofür $x$ steht, und mache die Probe am Text, nicht nur an der Gleichung.",
    },
    geogebra: z.fertig(sicht), schritte,
  });
};

/* Gemischte Station nimmt den Baukasten ihrer Herkunft */
BAU["g-mix"] = (a) => BAU[a.herkunft](a);
})(typeof window !== "undefined" ? window : globalThis);
