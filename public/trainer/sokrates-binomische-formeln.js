/* =====================================================================
   SOKRATISCHER TRAINER · Terme und binomische Formeln (Klasse 8)
   Baukästen je Station (bi-…); Helfer aus sokrates-trainer.js.
   Die Stationen liefern in ihrer Aufgabe  sok  mit den gewürfelten Größen
   (trainer-bau/stationen_bi.js). Zeichnung: der Malkasten (Flächenmodell)
   für Produkte und Quadrate, für a² − b² das Umlegen eines Streifens.
   Ein Glied ist [Zahl, Buchstaben], etwa [−3, "x"] oder [4, "xx"] für 4x².
   ===================================================================== */
(function (g) {
"use strict";
const S = g.TrainerSokrates;
if (!S) return;
const { BAU, frage, feld, fehlerAus, gespraech, Zeichnung, lob, GANZ } = S;

/* ---------- Terme als TeX ---------- */
const sortP = (p) => p.split("").sort().join("");
function potT(p) {
  const n = {};
  for (const c of p) n[c] = (n[c] || 0) + 1;
  return Object.keys(n).sort().map((c) => c + (n[c] === 2 ? "^2" : "")).join("");
}
/* ein Glied für sich: 3x, -x, 12, x^2 */
function monoT(k, p) {
  if (!p) return String(k);
  const a = Math.abs(k);
  return (k < 0 ? "-" : "") + (a === 1 ? "" : a) + potT(p);
}
function termT(gl) {
  let s = "";
  for (const [k, p] of gl) {
    if (k === 0) continue;
    const a = Math.abs(k), kern = p ? (a === 1 ? potT(p) : a + potT(p)) : String(a);
    s += s ? ` ${k < 0 ? "-" : "+"} ${kern}` : (k < 0 ? "-" : "") + kern;
  }
  return s || "0";
}
const klamT = (gl) => `(${termT(gl)})`;
const kT = (k) => (k < 0 ? `(${k})` : String(k));                 // Zahl, negativ in Klammern
const fakT = (k, p) => (k < 0 && (!p || Math.abs(k) !== 1) ? `(${monoT(k, p)})` : monoT(k, p));
const malT = (f1, f2) => { const z = []; for (const [k1, p1] of f1) for (const [k2, p2] of f2) z.push([k1 * k2, sortP(p1 + p2)]); return z; };
const sammle = (gl) => { const m = new Map(); for (const [k, p] of gl) m.set(p, (m.get(p) || 0) + k); return [...m].map(([p, k]) => [k, p]); };
const koeff = (gl, p) => gl.filter((x) => x[1] === p).reduce((s, x) => s + x[0], 0);
const fe = (liste, loesung) => fehlerAus(liste, loesung, GANZ);
const fallenVon = (a, id) => (feld(a, id) ? feld(a, id).fallen : []);
const sf = (a, id, ab, kurz) => (feld(a, id) ? [frage(feld(a, id), ab, { kurz, tol: GANZ })] : []);
const ohneDoppelte = (opt) => opt.filter((o, i) => opt.findIndex((x) => x.text === o.text) === i);
const qT = (A) => (/^[a-z]$/.test(A) ? `${A}^2` : `(${A})^2`);               // x^2, aber (3x)^2
const vorZ = (p, v) => (p ? `Zahl vor $${potT(p)}$` : `Zahl ohne $${v}$`);

const MERK = {
  mal: { begriff: "Klammer mal Klammer", text: "Jedes Glied der einen Klammer mit jedem Glied der anderen malnehmen, dann gleichartige Glieder zusammenfassen." },
  binom: { begriff: "binomische Formeln", text: "$(a + b)^2 = a^2 + 2ab + b^2$, $(a - b)^2 = a^2 - 2ab + b^2$, $(a + b)(a - b) = a^2 - b^2$" },
  aus: { begriff: "Ausklammern", text: "Den größten gemeinsamen Faktor vor die Klammer schreiben und jedes Glied durch ihn teilen." },
  gleichung: { begriff: "Gleichung umformen", text: "Auf beiden Seiten dasselbe tun: addieren, abziehen, malnehmen oder teilen (nicht durch 0)." },
};

/* ---------- Zeichnung: der Malkasten ---------- */
/* Breite eines \large-Textes in Einheiten (grob) */
const breiteT = (t) => String(t).replace(/\\cdot/g, "x").replace(/[{}\\^]/g, "").length * 0.21 + 0.1;
/* Seitenlänge für ein Glied: Variable lang, Zahl kurz (bei echt = nach Größe) */
function laenge(k, p, echt) {
  if (p) return p.includes("x") ? 4 : 3.2;
  return echt ? Math.min(2.8, Math.max(1.1, 0.32 * Math.abs(k) + 0.7)) : 2.2;
}
/* f1: Glieder links (Zeilen), f2: Glieder oben (Spalten).
   Namen (mit Vorsilbe pre): rahmen · zelleIJ (Fläche) · wertIJ (Inhalt) · kopfJ (oben) · seiteI (links)
   o = { pre, dx, echt, wertAn(i,j), kopfAn, seiteAn, wert(i,j) → TeX } */
function kastenZ(z, f1, f2, o = {}) {
  const pre = o.pre || "", dx = o.dx || 0;
  const ws = f2.map(([k, p]) => laenge(k, p, o.echt)), hs = f1.map(([k, p]) => laenge(k, p, o.echt));
  const W = ws.reduce((s, x) => s + x, 0), H = hs.reduce((s, x) => s + x, 0);
  let links = 0;
  let y1 = H;
  f1.forEach(([k1, p1], i) => {
    const y0 = y1 - hs[i], cy = (y0 + y1) / 2;
    let x0 = dx;
    f2.forEach(([k2, p2], j) => {
      const x1 = x0 + ws[j], cx = (x0 + x1) / 2, p = sortP(p1 + p2);
      const farbe = p.length === 2 && p[0] === p[1] ? "gold" : p ? "wasser" : "kupfer";
      z.obj(`${pre}zelle${i}${j}`, z.eck(x0, y0, x1, y1), { farbe, dicke: 2, fuellung: 0.28 }, true);
      const t = o.wert ? o.wert(i, j) : monoT(k1 * k2, p);
      z.text(`${pre}wert${i}${j}`, t, cx - breiteT(t) / 2, cy + 0.25, "creme", o.wertAn ? o.wertAn(i, j) : false);
      if (i === 0) { const tk = monoT(k2, p2); z.text(`${pre}kopf${j}`, tk, cx - breiteT(tk) / 2, H + 0.8, "hellgold", o.kopfAn !== false); }
      x0 = x1;
    });
    const ts = monoT(k1, p1), b = breiteT(ts);
    links = Math.max(links, b);
    z.text(`${pre}seite${i}`, ts, dx - b - 0.3, cy + 0.25, "hellgold", o.seiteAn !== false);
    y1 = y0;
  });
  z.obj(`${pre}rahmen`, z.eck(dx, 0, dx + W, H), { farbe: "matt", dicke: 3, fuellung: 0 }, true);
  return { W, H, sicht: [dx - links - 0.9, dx + W + 0.7, -0.7, H + 1.5 + 0.12 * (H + 2.2)] };
}
const vereint = (s1, s2) => [Math.min(s1[0], s2[0]), Math.max(s1[1], s2[1]), Math.min(s1[2], s2[2]), Math.max(s1[3], s2[3])];

/* ================= 1 · Ausmultiplizieren ================= */
BAU["bi-ausmult"] = (a) => (a.sok.f1.length === 1 ? ausmultEins(a) : ausmultZwei(a));

function ausmultEins(a) {
  const { v, f1, f2 } = a.sok, [k, p1] = f1[0];
  const prod = malT(f1, f2), [e1, e2] = prod, idE1 = p1 ? "q" : "l", idE2 = p1 ? "l" : "c";
  const z = Zeichnung(), kz = kastenZ(z, f1, f2);
  const vor = monoT(k, p1), aufg = `${p1 ? vor : kT(k)}${klamT(f2)}`;
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wir multiplizieren $${aufg}$ aus.\n\nIm [[Malkasten|rahmen]] steht $${vor}$ links, die beiden Glieder der Klammer stehen oben. Jedes Feld ist ein Produkt: links mal oben.` },
    { id: "feld1", typ: "zahl", text: `Was steht im [[linken Feld|zelle00]]? Rechne $${fakT(k, p1)} \\cdot ${fakT(f2[0][0], f2[0][1])}$. Gib die ${vorZ(e1[1], v)} an.`,
      loesung: e1[0], toleranz: GANZ, falsch: `Erst die Zahlen malnehmen, dann die Buchstaben: $${kT(k)} \\cdot ${kT(f2[0][0])}$.`,
      fehler: fe(fallenVon(a, idE1), e1[0]),
      tipps: [p1 ? `$${v} \\cdot ${v} = ${v}^2$. Dazu $${kT(k)} \\cdot ${kT(f2[0][0])}$.` : `$${kT(k)} \\cdot ${kT(f2[0][0])} = ?$`],
      richtig: `${lob()} Im Feld steht $${monoT(e1[0], e1[1])}$.`, zeigeNachRichtig: ["wert00"] },
    { id: "feld2", typ: "zahl", text: `Und im [[rechten Feld|zelle01]]? Rechne $${fakT(k, p1)} \\cdot ${kT(f2[1][0])}$. Gib die ${vorZ(e2[1], v)} an.`,
      loesung: e2[0], toleranz: GANZ, falsch: `Auch die Zahl ${f2[1][0] < 0 ? "mit Minus " : ""}in der Klammer wird mit $${vor}$ malgenommen.`,
      fehler: fe(fallenVon(a, idE2), e2[0]),
      tipps: [`$${kT(k)} \\cdot ${kT(f2[1][0])} = ?$${p1 ? ` Das $${v}$ bleibt stehen.` : ""}`],
      richtig: `${lob()} Im Feld steht $${monoT(e2[0], e2[1])}$.`, zeigeNachRichtig: ["wert01"] },
    { id: "zusammen", typ: "wahl", text: `Darf man $${monoT(e1[0], e1[1])}$ und $${monoT(e2[0], e2[1])}$ noch zusammenfassen?`,
      optionen: [
        { text: `Nein, ${p1 ? `$${v}^2$ und $${v}$` : `ein Glied mit $${v}$ und eine Zahl ohne $${v}$`} sind verschieden`, richtig: true },
        { text: `Ja, zu $${monoT(e1[0] + e2[0], p1 ? v + v : v)}$`, hinweis: `Zusammenfassen darf man nur gleichartige Glieder, etwa $3${v} + 5${v} = 8${v}$.` },
      ],
      tipps: ["Gleichartig heißt: dieselben Buchstaben mit denselben Hochzahlen."], richtig: `Genau. Das Ergebnis hat zwei Glieder: $$${aufg} = ${termT(prod)}$$` },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Der Faktor vor der Klammer wird mit jedem Glied in der Klammer malgenommen. $$${aufg} = ${termT(prod)}$$ Schreibe dir den Hefteintrag ab.` },
  ];
  return gespraech(a, {
    titel: "Eine Klammer ausmultiplizieren", gegeben: `$${aufg}$`,
    vorwissen: ["Rechnen mit negativen Zahlen", `$${v} \\cdot ${v} = ${v}^2$`], merkzettel: [MERK.mal],
    selbst: [...sf(a, idE1, "feld1", vorZ(e1[1], v)), ...sf(a, idE2, "feld2", vorZ(e2[1], v))],
    hefteintrag: `$${aufg} = ${fakT(k, p1)} \\cdot ${fakT(f2[0][0], f2[0][1])} + ${fakT(k, p1)} \\cdot ${kT(f2[1][0])} = ${termT(prod)}$\n\nDer Faktor vor der Klammer trifft jedes Glied.`,
    rueckblick: {
      titel: "Jedes Glied trifft den Faktor", frage: `Wie multipliziert man $${aufg}$ aus?`,
      schritte: [
        { kurz: "Erstes Feld", text: `$${fakT(k, p1)} \\cdot ${fakT(f2[0][0], f2[0][1])} = ${monoT(e1[0], e1[1])}$` },
        { kurz: "Zweites Feld", text: `$${fakT(k, p1)} \\cdot ${kT(f2[1][0])} = ${monoT(e2[0], e2[1])}$` },
        { kurz: "Hinschreiben", text: `$${termT(prod)}$, nichts mehr zusammenzufassen.` },
      ],
      einsicht: "Ausmultiplizieren heißt: die Fläche eines Rechtecks in Teilflächen zerlegen. $$a(b + c) = ab + ac$$",
      mitnehmen: "Ich nehme den Faktor mit jedem Glied mal und achte auf die Vorzeichen.",
    },
    geogebra: z.fertig(kz.sicht), schritte,
  });
}

function ausmultZwei(a) {
  const { v, f1, f2, art } = a.sok;
  const prod = malT(f1, f2), erg = sammle(prod), L = koeff(prod, v);
  const z = Zeichnung(), kz = kastenZ(z, f1, f2, { echt: art === "rechteck" });
  const aufg = `${klamT(f1)}${klamT(f2)}`;
  const name = ["oben links", "oben rechts", "unten links", "unten rechts"];
  const feldSchritt = (i, j, nr) => {
    const [k1, p1] = f1[i], [k2, p2] = f2[j], w = k1 * k2, p = sortP(p1 + p2);
    const fehler = [];
    if (Math.abs(k1) !== 1 && Math.abs(k2) !== 1) fehler.push({ wert: k1 + k2, text: "Malnehmen, nicht addieren." });
    fehler.push({ wert: -w, text: `Achte auf das Vorzeichen: $${fakT(k1, p1)} \\cdot ${fakT(k2, p2)} = ${monoT(w, p)}$.` });
    return { id: `feld${nr}`, typ: "zahl", text: `[[${name[2 * i + j][0].toUpperCase() + name[2 * i + j].slice(1)}|zelle${i}${j}]]: $${fakT(k1, p1)} \\cdot ${fakT(k2, p2)}$. Gib die ${vorZ(p, v)} an.`,
      loesung: w, toleranz: GANZ, falsch: `$${kT(k1)} \\cdot ${kT(k2)} = ?$`,
      fehler: fe(fehler, w), tipps: [`Zahlen malnehmen: $${kT(k1)} \\cdot ${kT(k2)}$.${p ? ` Buchstaben: $${p1 && p2 ? `${v} \\cdot ${v} = ${v}^2` : potT(p)}$.` : ""}`],
      richtig: `${lob()} $${monoT(w, p)}$.`, zeigeNachRichtig: [`wert${i}${j}`] };
  };
  const mitte = [monoT(f1[0][0] * f2[1][0], v), monoT(f1[1][0] * f2[0][0], v)];
  const rechteck = art === "rechteck";
  const schritte = [
    { id: "anfang", typ: "rede", text: rechteck
      ? `Sei gegrüßt, {name}. Das [[Rechteck|rahmen]] ist $(${termT(f1)})$ cm lang und $(${termT(f2)})$ cm breit. Sein Flächeninhalt ist $${aufg}$. Ohne Klammern wollen wir ihn schreiben.\n\nDas Rechteck zerfällt in vier Teilflächen.`
      : `Sei gegrüßt, {name}. Wir multiplizieren $${aufg}$ aus.\n\nIm [[Malkasten|rahmen]] stehen die Glieder der ersten Klammer links, die der zweiten oben. Jedes Feld ist ein Produkt.` },
    { id: "anzahl", typ: "wahl", text: "Wie viele Produkte entstehen?",
      optionen: [
        { text: "Vier: jedes Glied mit jedem", richtig: true },
        { text: "Zwei: das erste mal das erste und das letzte mal das letzte", hinweis: "Dann fehlen die beiden gemischten Felder oben rechts und unten links." },
        { text: "Drei", hinweis: "Zähle die Felder im Malkasten: zwei Zeilen, zwei Spalten." },
      ],
      tipps: ["Zwei Glieder links, zwei oben."], richtig: `${lob()} Vier Felder, vier Produkte.` },
    feldSchritt(0, 0, 1), feldSchritt(0, 1, 2), feldSchritt(1, 0, 3), feldSchritt(1, 1, 4),
    { id: "zusammen", typ: "zahl", text: `Die [[beiden gemischten Felder|zelle01,zelle10]], $${mitte[0]}$ und $${mitte[1]}$, sind gleichartig. Fasse sie zusammen: Wie heißt die Zahl vor $${v}$?`,
      loesung: L, toleranz: GANZ, falsch: `$${mitte[0]} ${mitte[1][0] === "-" ? "" : "+ "}${mitte[1]} = ?$`,
      fehler: fe(fallenVon(a, "l"), L), tipps: [`Zähle die Zahlen vor $${v}$ zusammen, mit ihren Vorzeichen.`],
      richtig: `${lob()} $$${aufg} = ${termT(erg)}$$` },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Jedes Glied der einen Klammer mit jedem Glied der anderen, das gibt vier Produkte. Dann gleichartige Glieder zusammenfassen. $$${aufg} = ${termT(prod)} = ${termT(erg)}$$ Schreibe dir den Hefteintrag ab.` },
  ];
  return gespraech(a, {
    titel: rechteck ? "Fläche eines Rechtecks ohne Klammern" : "Klammer mal Klammer", gegeben: `$${aufg}$`,
    vorwissen: ["Eine Klammer ausmultiplizieren", "Rechnen mit negativen Zahlen"], merkzettel: [MERK.mal],
    selbst: [...sf(a, "q", "feld1", `Zahl vor $${v}^2$`), ...sf(a, "l", "zusammen", `Zahl vor $${v}$`), ...sf(a, "c", "feld4", `Zahl ohne $${v}$`)],
    hefteintrag: `$${aufg} = ${termT(prod)} = ${termT(erg)}$\n\nJedes Glied mit jedem, dann zusammenfassen.`,
    rueckblick: {
      titel: "Vier Felder", frage: `Wie multipliziert man $${aufg}$ aus?`,
      schritte: [
        { kurz: "Malkasten", text: "Zwei Glieder links, zwei oben: vier Felder." },
        { kurz: "Produkte", text: `$${termT(prod)}$` },
        { kurz: "Zusammenfassen", text: `Die gemischten Felder ergeben $${monoT(L, v) === "0" || L === 0 ? "0" : monoT(L, v)}$, also $${termT(erg)}$.` },
      ],
      einsicht: "Zwei Klammern malnehmen heißt: ein Rechteck in vier Teilflächen zerlegen. $$(a + b)(c + d) = ac + ad + bc + bd$$",
      mitnehmen: "Ich vergesse die gemischten Glieder nicht: Es sind immer vier Produkte.",
    },
    geogebra: z.fertig(kz.sicht), schritte,
  });
}

/* ================= 2 · Binomische Formeln ================= */
BAU["bi-binom"] = (a) => {
  const { formel: f, v, f1, f2, zweivar } = a.sok;
  const id = zweivar ? { q: "xx", l: "xy", c: "yy" } : { q: "q", l: "l", c: "c" };
  const pQ = sortP(f1[0][1] + f2[0][1]), pL = sortP(f1[0][1] + f2[1][1]), pC = sortP(f1[1][1] + f2[1][1]);
  const prod = malT(f1, f2), erg = sammle(prod);
  const Q = f1[0][0] * f2[0][0], C = f1[1][0] * f2[1][0], m1 = f1[0][0] * f2[1][0], m2 = f1[1][0] * f2[0][0];
  const z = Zeichnung(), kz = kastenZ(z, f1, f2, { echt: f === 1 });
  const aufg = f === 3 ? `${klamT(f1)}${klamT(f2)}` : `${klamT(f1)}^2`;
  const A = monoT(f1[0][0], f1[0][1]), B = monoT(Math.abs(f1[1][0]), f1[1][1]);
  const FT = { 1: "(a + b)^2 = a^2 + 2ab + b^2", 2: "(a - b)^2 = a^2 - 2ab + b^2", 3: "(a + b)(a - b) = a^2 - b^2" };
  const quadrat = qT(A);
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wir lösen $${aufg}$ auf.${f < 3 ? ` Das Quadrat heißt: Die Klammer wird mit sich selbst malgenommen, $${klamT(f1)}${klamT(f1)}$.` : ""}\n\nIm [[Malkasten|rahmen]] stehen links und oben die Glieder. ${f === 1 ? "Weil beide Klammern gleich sind, ist der Kasten ein Quadrat." : "Jedes Feld ist ein Produkt."}` },
    { id: "ecke1", typ: "zahl", text: `Was steht im [[Feld oben links|zelle00]]? Das ist $${f1[0][0] === 1 ? `${potT(f1[0][1])} \\cdot ${potT(f2[0][1])}` : `${quadrat}`}$. Gib die ${vorZ(pQ, v)} an.`,
      loesung: Q, toleranz: GANZ, falsch: `Zahl mal Zahl, Buchstabe mal Buchstabe: $${f1[0][0]} \\cdot ${f2[0][0]}$.`,
      fehler: fe(fallenVon(a, id.q), Q), tipps: [`$${quadrat} = ${A} \\cdot ${A}$`],
      richtig: `${lob()} ${quadrat === `${A}^2` ? `Im Feld steht $${quadrat}$, die Zahl davor ist 1` : `$${quadrat} = ${monoT(Q, pQ)}$`}. Das ist $a^2$.`, zeigeNachRichtig: ["wert00"] },
    { id: "ecke2", typ: "zahl", text: `Und im [[Feld unten rechts|zelle11]]? Rechne $${kT(f1[1][0])} \\cdot ${kT(f2[1][0])}$${pC ? `, die Buchstaben dazu` : ""}. Gib die ${vorZ(pC, v)} an.`,
      loesung: C, toleranz: GANZ, falsch: `$${kT(f1[1][0])} \\cdot ${kT(f2[1][0])} = ?$`,
      fehler: fe(fallenVon(a, id.c), C), tipps: [f === 3 ? "Plus mal Minus ergibt Minus." : "Minus mal Minus ergibt Plus, Plus mal Plus auch."],
      richtig: `${lob()} $${monoT(C, pC)}$. ${f === 3 ? "Das ist $-b^2$." : "Das ist $b^2$, immer positiv."}`, zeigeNachRichtig: ["wert11"] },
  ];
  if (f < 3) {
    schritte.push(
      { id: "mitte1", typ: "zahl", text: `Die [[beiden gemischten Felder|zelle01,zelle10]] sind gleich. Was steht in jedem? Rechne $${A} \\cdot ${fakT(f1[1][0], f1[1][1])}$ und gib die ${vorZ(pL, v)} an.`,
        loesung: m1, toleranz: GANZ, falsch: `$${kT(f1[0][0])} \\cdot ${kT(f1[1][0])} = ?$`,
        fehler: fe([{ wert: 2 * m1, text: "Das ist schon beides zusammen. Gefragt ist ein Feld." }, { wert: -m1, text: "Achte auf das Vorzeichen." }], m1),
        tipps: [`Erste Zahl der Klammer mal zweite Zahl: $${kT(f1[0][0])} \\cdot ${kT(f1[1][0])}$.`], richtig: `${lob()} Jedes gemischte Feld ist $${monoT(m1, pL)}$. Das ist $${f === 1 ? "ab" : "-ab"}$.`, zeigeNachRichtig: ["wert01", "wert10"] },
      { id: "mitte", typ: "zahl", text: `Beide gemischten Felder zusammen: Wie heißt die ${vorZ(pL, v)}?`,
        loesung: 2 * m1, toleranz: GANZ, falsch: `Zweimal $${monoT(m1, pL)}$.`,
        fehler: fe(fallenVon(a, id.l), 2 * m1), tipps: [`$${monoT(m1, pL)} ${m1 < 0 ? "-" : "+"} ${monoT(Math.abs(m1), pL)} = ?$`],
        richtig: `${lob()} Das ist das Mittelglied $${f === 1 ? "+2ab" : "-2ab"} = ${monoT(2 * m1, pL)}$.` },
    );
  } else {
    schritte.push(
      { id: "mitte1", typ: "zahl", text: `Jetzt die gemischten Felder. Was steht im [[Feld oben rechts|zelle01]]? Gib die ${vorZ(pL, v)} an.`,
        loesung: m1, toleranz: GANZ, falsch: `$${kT(f1[0][0])} \\cdot ${kT(f2[1][0])} = ?$`,
        fehler: fe([{ wert: -m1, text: "Achte auf das Vorzeichen." }], m1), tipps: [`$${kT(f1[0][0])} \\cdot ${kT(f2[1][0])}$`],
        richtig: `${lob()} $${monoT(m1, pL)}$.`, zeigeNachRichtig: ["wert01"] },
      { id: "mitte2", typ: "zahl", text: `Und im [[Feld unten links|zelle10]]?`,
        loesung: m2, toleranz: GANZ, falsch: `$${kT(f1[1][0])} \\cdot ${kT(f2[0][0])} = ?$`,
        fehler: fe([{ wert: -m2, text: "Achte auf das Vorzeichen." }], m2), tipps: [`$${kT(f1[1][0])} \\cdot ${kT(f2[0][0])}$`],
        richtig: `${lob()} $${monoT(m2, pL)}$.`, zeigeNachRichtig: ["wert10"] },
      { id: "mitte", typ: "wahl", text: `Was ergeben $${monoT(m1, pL)}$ und $${monoT(m2, pL)}$ zusammen?`,
        optionen: [
          { text: "0: Sie heben sich auf", richtig: true },
          { text: `$${monoT(2 * Math.abs(m1), pL)}$`, hinweis: "Ein Glied hat ein Plus, das andere ein Minus." },
          { text: `$${monoT(-2 * Math.abs(m1), pL)}$`, hinweis: "Ein Glied hat ein Plus, das andere ein Minus." },
        ],
        tipps: ["Gleich große Zahlen mit verschiedenen Vorzeichen."], richtig: `${lob()} Darum hat die 3. Formel kein Mittelglied.` },
    );
  }
  schritte.push(
    { id: "formel", typ: "wahl", text: "Welche Formel steckt dahinter?",
      optionen: [1, 2, 3].map((n) => (n === f ? { text: `$${FT[n]}$`, richtig: true } : { text: `$${FT[n]}$`, hinweis: n === 3 ? "Bei der 3. Formel sind die beiden Klammern verschieden: einmal Plus, einmal Minus." : f === 3 ? "Hier stehen zwei verschiedene Klammern, kein Quadrat." : n === 1 ? "Das Mittelglied ist hier negativ." : "Das Mittelglied ist hier positiv." })),
      tipps: ["Schau auf das Rechenzeichen in den Klammern."], richtig: `${lob()} Die ${f}. binomische Formel mit $a = ${A}$ und $b = ${B}$.` },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: ${f === 3 ? "Die gemischten Glieder heben sich auf." : "Das Mittelglied $2ab$ gehört immer dazu."} $$${aufg} = ${termT(erg)}$$ Schreibe dir den Hefteintrag ab.` },
  );
  return gespraech(a, {
    titel: `Die ${f}. binomische Formel`, gegeben: `$${aufg}$`,
    vorwissen: ["Klammer mal Klammer", "Quadrieren"], merkzettel: [MERK.binom],
    selbst: [...sf(a, id.q, "ecke1", vorZ(pQ, v)), ...sf(a, id.l, "mitte", vorZ(pL, v)), ...sf(a, id.c, "ecke2", vorZ(pC, v))],
    hefteintrag: `$${FT[f]}$\n\nmit $a = ${A}$, $b = ${B}$:\n\n$${aufg} = ${f === 3 ? `${quadrat} - ${B.length > 1 ? `(${B})` : B}^2` : `${quadrat} ${f === 1 ? "+" : "-"} 2 \\cdot ${A} \\cdot ${B} + ${B.length > 1 ? `(${B})` : B}^2`} = ${termT(erg)}$`,
    rueckblick: {
      titel: "Vier Felder, drei Glieder", frage: `Wie löst man $${aufg}$ auf?`,
      schritte: [
        { kurz: "a²", text: `Oben links: $${quadrat === `${A}^2` ? quadrat : `${quadrat} = ${monoT(Q, pQ)}`}$` },
        { kurz: "Mitte", text: f === 3 ? `$${monoT(m1, pL)}$ und $${monoT(m2, pL)}$ heben sich auf.` : `Zweimal $${monoT(m1, pL)}$ ergibt $${monoT(2 * m1, pL)}$.` },
        { kurz: "b²", text: `Unten rechts: $${monoT(C, pC)}$` },
      ],
      einsicht: `$$${FT[f]}$$ Im Malkasten sieht man, woher jedes Glied kommt.`,
      mitnehmen: f === 3 ? "Plus-Klammer mal Minus-Klammer: kein Mittelglied, hinten ein Minus." : "Beim Quadrat einer Klammer vergesse ich das Mittelglied 2ab nie.",
    },
    geogebra: z.fertig(kz.sicht), schritte,
  });
};

/* ================= 3 · Faktorisieren ================= */
BAU["bi-faktor"] = (a) => ({ aus: ausklammern, rueck: rueckwaerts, drei: umlegen, welche: welcheFormel })[a.sok.art](a);

function ausklammern(a) {
  const { v, gf, m, n, mitV } = a.sok, pv = mitV ? v : "";
  const f1 = [[gf, pv]], f2 = [[m, v], [n, ""]], prod = malT(f1, f2);
  const vor = monoT(gf, pv), gegeben = termT(prod), aufl = `${vor}(${termT(f2)})`;
  const z = Zeichnung(), kz = kastenZ(z, f1, f2, { wertAn: () => true, kopfAn: false, seiteAn: false });
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Ausklammern ist Ausmultiplizieren rückwärts. Im [[Malkasten|rahmen]] stehen schon die beiden Glieder $${monoT(prod[0][0], prod[0][1])}$ und $${monoT(prod[1][0], prod[1][1])}$.\n\nGesucht ist, was links steht, der gemeinsame Faktor, und was oben steht, die Klammer.` },
    { id: "zahl", typ: "zahl", text: `Welches ist die größte Zahl, die ${prod[0][0]} und ${Math.abs(prod[1][0])} teilt?`,
      loesung: gf, toleranz: GANZ, falsch: `Suche unter den Teilern von ${Math.min(prod[0][0], Math.abs(prod[1][0]))} den größten, der auch die andere Zahl teilt.`,
      fehler: fe(fallenVon(a, "g"), gf), tipps: [`Teiler von ${prod[0][0]} und von ${Math.abs(prod[1][0])} aufschreiben.`],
      richtig: `${lob()} ${gf} teilt beide.`, ...(mitV ? {} : { zeigeNachRichtig: ["seite0"] }) },
  ];
  if (mitV) schritte.push({ id: "buchstabe", typ: "wahl", text: `Steckt auch $${v}$ in beiden Gliedern?`,
    optionen: [
      { text: `Ja: $${v}^2 = ${v} \\cdot ${v}$, und im zweiten Glied steht $${v}$`, richtig: true },
      { text: "Nein, nur im ersten", hinweis: `Schau noch einmal: $${monoT(prod[1][0], prod[1][1])}$ enthält $${v}$.` },
    ],
    tipps: ["Schreibe $x^2$ als $x \\cdot x$."], richtig: `${lob()} Also klammern wir [[$${vor}$|seite0]] aus.`, zeigeNachRichtig: ["seite0"] });
  schritte.push(
    { id: "erstes", typ: "zahl", text: `Teile $${monoT(prod[0][0], prod[0][1])}$ durch $${vor}$. Wie heißt die Zahl vor $${v}$ in der Klammer?`,
      loesung: m, toleranz: GANZ, falsch: `$${prod[0][0]} : ${gf} = ?$`, fehler: fe(fallenVon(a, "m"), m),
      tipps: [`$${prod[0][0]} : ${gf}$${mitV ? `, und $${v}^2 : ${v} = ${v}$` : ""}`], richtig: `${lob()} [[Oben links|kopf0]] steht $${monoT(m, v)}$.`, zeigeNachRichtig: ["kopf0"] },
    { id: "zweites", typ: "zahl", text: `Teile $${monoT(prod[1][0], prod[1][1])}$ durch $${vor}$. Welche Zahl kommt in die Klammer?`,
      loesung: n, toleranz: GANZ, falsch: `$${kT(prod[1][0])} : ${gf} = ?$`, fehler: fe(fallenVon(a, "n"), n),
      tipps: [`$${kT(prod[1][0])} : ${gf}$, das Vorzeichen bleibt.`], richtig: `${lob()} [[Oben rechts|kopf1]] steht $${n}$.`, zeigeNachRichtig: ["kopf1"] },
    { id: "probe", typ: "wahl", text: `Probe: Ergibt $${aufl}$ ausmultipliziert wieder $${gegeben}$?`,
      optionen: [
        { text: "Ja", richtig: true },
        { text: "Nein", hinweis: `Rechne nach: $${vor} \\cdot ${monoT(m, v)} = ${monoT(prod[0][0], prod[0][1])}$ und $${vor} \\cdot ${kT(n)} = ${monoT(prod[1][0], prod[1][1])}$.` },
      ],
      tipps: ["Multipliziere den Faktor mit jedem Glied der Klammer."], richtig: `${lob()} Die Probe stimmt.` },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Den größten gemeinsamen Faktor vor die Klammer, jedes Glied durch ihn teilen. $$${gegeben} = ${aufl}$$ Schreibe dir den Hefteintrag ab.` },
  );
  return gespraech(a, {
    titel: "Ausklammern", gegeben: `$${gegeben}$`,
    vorwissen: ["Teiler und größter gemeinsamer Teiler", "Ausmultiplizieren"], merkzettel: [MERK.aus],
    selbst: [...sf(a, "g", "zahl", mitV ? `Zahl vor $${v}$ vor der Klammer` : "Zahl vor der Klammer"), ...sf(a, "m", "erstes", `Zahl vor $${v}$ in der Klammer`), ...sf(a, "n", "zweites", "Zahl in der Klammer")],
    hefteintrag: `$${gegeben} = ${aufl}$\n\nGrößter gemeinsamer Faktor: $${vor}$\n\nProbe durch Ausmultiplizieren.`,
    rueckblick: {
      titel: "Rückwärts gerechnet", frage: `Wie klammert man aus $${gegeben}$ aus?`,
      schritte: [
        { kurz: "Faktor", text: `Größter gemeinsamer Faktor: $${vor}$` },
        { kurz: "Teilen", text: `Jedes Glied durch $${vor}$: $${monoT(m, v)}$ und $${n}$` },
        { kurz: "Probe", text: `$${aufl}$ ausmultipliziert ergibt wieder $${gegeben}$.` },
      ],
      einsicht: "Ausklammern ist die Umkehrung des Ausmultiplizierens: $$ab + ac = a(b + c)$$",
      mitnehmen: "Ich klammere den größten Faktor aus, sonst bleibt in der Klammer noch etwas zu tun.",
    },
    geogebra: z.fertig(kz.sicht), schritte,
  });
}

function rueckwaerts(a) {
  const { v, a: k, b, s } = a.sok;
  const f1 = [[k, v], [s * b, ""]], prod = malT(f1, f1), erg = sammle(prod);
  const A = monoT(k, v), gegeben = termT(erg), zeichen = s > 0 ? "+" : "-";
  const z = Zeichnung(), kz = kastenZ(z, f1, f1, { echt: s > 0, wertAn: (i, j) => i === j, kopfAn: false, seiteAn: false });
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wir suchen eine Klammer, deren Quadrat $${gegeben}$ ist.\n\nWenn es klappt, passt der Term in ein [[Quadrat|rahmen]]: [[oben links|zelle00]] steht $a^2$, [[unten rechts|zelle11]] steht $b^2$, und die [[beiden gemischten Felder|zelle01,zelle10]] ergeben zusammen das Mittelglied.` },
  ];
  if (k > 1) schritte.push({ id: "a", typ: "zahl", text: `Das erste Glied ist $${k * k}${v}^2$. Welche Zahl ergibt mit sich selbst malgenommen ${k * k}?`,
    loesung: k, toleranz: GANZ, falsch: "Probiere: 2 · 2, 3 · 3, …", fehler: fe(fallenVon(a, "a"), k),
    tipps: [`Gesucht ist die Zahl $a$ mit $a \\cdot a = ${k * k}$.`], richtig: `${lob()} $${k * k}${v}^2 = (${A})^2$, also $a = ${A}$.`, zeigeNachRichtig: ["kopf0", "seite0"] });
  schritte.push(
    { id: "b", typ: "zahl", text: `Das letzte Glied ist ${b * b}. Welche Zahl ergibt mit sich selbst malgenommen ${b * b}?`,
      loesung: b, toleranz: GANZ, falsch: "Probiere: 2 · 2, 3 · 3, …", fehler: fe(fallenVon(a, "b"), b),
      tipps: [`Gesucht ist $b$ mit $b \\cdot b = ${b * b}$.`], richtig: `${lob()} $${b * b} = ${b}^2$, also $b = ${b}$.`, zeigeNachRichtig: k > 1 ? ["kopf1", "seite1"] : ["kopf0", "seite0", "kopf1", "seite1"] },
    { id: "mitte", typ: "zahl", text: `Jetzt die Probe am Mittelglied: Wie groß ist $2 \\cdot ${A} \\cdot ${b}$? Gib die Zahl vor $${v}$ an.`,
      loesung: 2 * k * b, toleranz: GANZ, falsch: `$2 \\cdot ${k} \\cdot ${b} = ?$`,
      fehler: fe([{ wert: k * b, text: "Die 2 fehlt: Es gibt zwei gemischte Felder." }], 2 * k * b),
      tipps: [`$2 \\cdot ${k} \\cdot ${b}$`], richtig: `${lob()} In der Aufgabe steht $${monoT(s * 2 * k * b, v)}$. Bis aufs Vorzeichen passt es.`, zeigeNachRichtig: ["wert01", "wert10"] },
    { id: "klammer", typ: "wahl", text: `Das Mittelglied in der Aufgabe hat ein ${s > 0 ? "Plus" : "Minus"}. Welche Klammer passt?`,
      optionen: [
        { text: `$(${A} + ${b})^2$`, ...(s > 0 ? { richtig: true } : { hinweis: "Dann wäre das Mittelglied positiv." }) },
        { text: `$(${A} - ${b})^2$`, ...(s < 0 ? { richtig: true } : { hinweis: "Dann wäre das Mittelglied negativ." }) },
        { text: `$(${A} + ${b})(${A} - ${b})$`, hinweis: "Bei der 3. Formel gibt es kein Mittelglied, und hinten steht ein Minus." },
      ],
      tipps: ["Das Vorzeichen des Mittelglieds entscheidet."], richtig: `${lob()} $$${gegeben} = (${A} ${zeichen} ${b})^2$$` },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Erstes und letztes Glied sind Quadrate, das Mittelglied ist $2ab$. Sein Vorzeichen steht in der Klammer. $$${gegeben} = (${A} ${zeichen} ${b})^2$$ Schreibe dir den Hefteintrag ab.` },
  );
  return gespraech(a, {
    titel: `Die ${s > 0 ? 1 : 2}. binomische Formel rückwärts`, gegeben: `$${gegeben}$`,
    vorwissen: ["Quadratzahlen", "Die binomischen Formeln"], merkzettel: [MERK.binom],
    selbst: [...sf(a, "a", "a", `Zahl vor $${v}$ in der Klammer`), ...sf(a, "b", "b", "Zahl in der Klammer")],
    hefteintrag: `$${gegeben} = ${qT(A)} ${zeichen} 2 \\cdot ${A} \\cdot ${b} + ${b}^2 = (${A} ${zeichen} ${b})^2$\n\nErst die Quadrate finden, dann das Mittelglied prüfen.`,
    rueckblick: {
      titel: "Quadrate erkennen", frage: `Wie schreibt man $${gegeben}$ als Quadrat?`,
      schritte: [
        { kurz: "a", text: k > 1 ? `$${k * k}${v}^2 = (${A})^2$, also $a = ${A}$` : `$${v}^2$, also $a = ${v}$` },
        { kurz: "b", text: `$${b * b} = ${b}^2$, also $b = ${b}$` },
        { kurz: "Probe", text: `$2 \\cdot ${A} \\cdot ${b} = ${monoT(2 * k * b, v)}$ passt zum Mittelglied.` },
      ],
      einsicht: "Die binomischen Formeln gelten in beide Richtungen. Rückwärts machen sie aus einer Summe ein Produkt.",
      mitnehmen: "Ich prüfe immer das Mittelglied. Passt es nicht, gibt es keine binomische Formel.",
    },
    geogebra: z.fertig(kz.sicht), schritte,
  });
}

function umlegen(a) {
  const { v, a: k, b } = a.sok;
  const A = monoT(k, v), gegeben = `${k * k === 1 ? "" : k * k}${v}^2 - ${b * b}`;
  const z = Zeichnung(), L = 6, l = 2.2, R = L - l;
  z.obj("gross", z.eck(0, 0, L, L), { farbe: "matt", dicke: 2, fuellung: 0, strich: "gestrichelt" }, true);
  z.obj("r1", z.eck(0, 0, L, R), { farbe: "gold", dicke: 2, fuellung: 0.35 }, true);
  z.obj("r2", z.eck(0, R, R, L), { farbe: "wasser", dicke: 2, fuellung: 0.35 }, true);
  z.obj("loch", z.eck(R, R, L, L), { farbe: "kupfer", dicke: 2, fuellung: 0.2, strich: "gestrichelt" }, true);
  z.obj("r2neu", z.eck(L, 0, L + l, R), { farbe: "wasser", dicke: 2, fuellung: 0.35 }, false);
  z.text("aText", "a", -0.65, L / 2 + 0.25, "hellgold", true);
  z.text("aOben", "a", L / 2 - 0.15, L + 0.8, "hellgold", true);
  z.text("bText", "b", R + l / 2 - 0.15, L + 0.8, "kupfer", true);
  z.text("lochText", "b^2", R + l / 2 - 0.4, R + l / 2 + 0.3, "kupfer", true);
  z.text("summeText", "a + b", (L + l) / 2 - 0.65, -0.35, "leucht", false);
  z.text("diffText", "a - b", L + l + 0.25, R / 2 + 0.25, "leucht", false);
  const sicht = [-1.3, L + l + 2.3, -1.4, L + 1.5 + 0.12 * (L + 2.9)];
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wir zerlegen $${gegeben}$ in ein Produkt.\n\nBeide Glieder sind Quadrate. Das [[große Quadrat|gross]] hat die Seite $a$, das [[kleine Quadrat|loch]] die Seite $b$. $a^2 - b^2$ ist das große ohne das kleine: die [[Winkelfläche|r1,r2]].` },
  ];
  if (k > 1) schritte.push({ id: "a", typ: "zahl", text: `Welche Zahl ergibt mit sich selbst malgenommen ${k * k}? Dann ist $${k * k}${v}^2 = (\\square ${v})^2$.`,
    loesung: k, toleranz: GANZ, falsch: "Probiere: 2 · 2, 3 · 3, …", fehler: fe(fallenVon(a, "a"), k),
    tipps: [`$a \\cdot a = ${k * k}$`], richtig: `${lob()} Also $a = ${A}$.` });
  schritte.push(
    { id: "b", typ: "zahl", text: `Welche Zahl ergibt mit sich selbst malgenommen ${b * b}?`,
      loesung: b, toleranz: GANZ, falsch: "Probiere: 2 · 2, 3 · 3, …", fehler: fe(fallenVon(a, "b"), b),
      tipps: [`$b \\cdot b = ${b * b}$`], richtig: `${lob()} Also $a = ${A}$ und $b = ${b}$. Wir haben $${k > 1 ? `(${A})^2` : `${v}^2`} - ${b}^2$.` },
    { id: "umlegen", typ: "rede", text: `Jetzt kommt der Trick: Den [[oberen Streifen|r2]] schneiden wir ab, drehen ihn und legen ihn rechts an. Dort liegt er jetzt als [[neuer Streifen|r2neu]]. Die Fläche bleibt gleich groß.`,
      zeige: ["r2neu"], verberge: ["r2", "loch", "lochText", "bText", "gross"] },
    { id: "seiten", typ: "wahl", text: "Es ist ein Rechteck entstanden. Welche Seitenlängen hat es?",
      optionen: [
        { text: "$a + b$ und $a - b$", richtig: true },
        { text: "$a$ und $b$", hinweis: "Die lange Seite ist $a$ und dazu noch der angelegte Streifen der Breite $b$." },
        { text: "$a + b$ und $a + b$", hinweis: "Die Höhe ist kleiner als $a$: Oben fehlt der Streifen der Höhe $b$." },
      ],
      tipps: ["Unten: die alte Seite und der Streifen. Rechts: die Seite ohne das kleine Quadrat."],
      richtig: `${lob()} Die [[lange Seite|summeText]] ist $a + b$, die [[kurze|diffText]] ist $a - b$.`, zeigeNachRichtig: ["summeText", "diffText"] },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Die Winkelfläche $a^2 - b^2$ lässt sich zu einem Rechteck mit den Seiten $a + b$ und $a - b$ umlegen. Das ist die 3. binomische Formel. $$${gegeben} = (${A} + ${b})(${A} - ${b})$$ Schreibe dir den Hefteintrag ab.` },
  );
  return gespraech(a, {
    titel: "Zwei Quadrate mit Minus", gegeben: `$${gegeben}$`,
    vorwissen: ["Quadratzahlen", "Flächeninhalt von Rechteck und Quadrat"], merkzettel: [MERK.binom],
    selbst: [...sf(a, "a", "a", `Zahl vor $${v}$ in den Klammern`), ...sf(a, "b", "b", "Zahl in den Klammern")],
    hefteintrag: `$${gegeben} = ${k > 1 ? `(${A})^2` : `${v}^2`} - ${b}^2 = (${A} + ${b})(${A} - ${b})$\n\n$a^2 - b^2 = (a + b)(a - b)$`,
    rueckblick: {
      titel: "Umlegen", frage: `Warum ist $${gegeben} = (${A} + ${b})(${A} - ${b})$?`,
      schritte: [
        { kurz: "Quadrate", text: `$a = ${A}$, $b = ${b}$` },
        { kurz: "Winkelfläche", text: "Großes Quadrat ohne das kleine: $a^2 - b^2$." },
        { kurz: "Umlegen", text: "Ein Streifen wandert nach rechts: Rechteck mit $a + b$ mal $a - b$." },
      ],
      einsicht: "Eine Differenz zweier Quadrate ist ein Produkt: $$a^2 - b^2 = (a + b)(a - b)$$",
      mitnehmen: "Zwei Quadrate mit Minus dazwischen: 3. Formel. Mit Plus dazwischen geht es nicht.",
    },
    geogebra: z.fertig(sicht), schritte,
  });
}

function welcheFormel(a) {
  const { v, a: k, b, L, C, fall } = a.sok;
  const A = monoT(k, v), gegeben = termT([[k * k, v + v], [L, v], [C, ""]]);
  const f1 = [[k, v], [b, ""]], f2 = fall === 3 ? [[k, v], [-b, ""]] : f1;
  const z = Zeichnung(), kz = kastenZ(z, f1, f2, { wertAn: (i, j) => i === j });
  const OPT = ["1. binomische Formel", "2. binomische Formel", "3. binomische Formel", "keine binomische Formel"];
  const richtigI = fall === 1 ? 0 : fall === 2 ? 1 : fall === 3 ? 2 : 3;
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Ein Term passt nur dann zu einer binomischen Formel, wenn er genau so gebaut ist wie eine ihrer rechten Seiten. Prüfen wir $${gegeben}$ Stück für Stück.\n\nDer [[Malkasten|rahmen]] zeigt, wie es aussehen müsste.` },
    { id: "b", typ: "zahl", text: `Das letzte Glied ist $${C}$. Welche Zahl $b$ ergibt mit sich selbst malgenommen ${b * b}?`,
      loesung: b, toleranz: GANZ, falsch: "Probiere: 2 · 2, 3 · 3, …", fehler: fe([{ wert: b * b, text: "Gesucht ist die Zahl, deren Quadrat das ist." }, { wert: (b * b) / 2, text: "Halbieren ist nicht Wurzelziehen." }], b),
      tipps: [`$b \\cdot b = ${b * b}$`], richtig: `${lob()} $${b * b} = ${b}^2$. Und das erste Glied ist $${qT(A)}$.` },
    { id: "vorzeichen", typ: "wahl", text: "Welches Vorzeichen hat das letzte Glied?",
      optionen: [
        { text: "Plus", ...(C > 0 ? { richtig: true } : { hinweis: `Es steht $${C}$ da, also Minus.` }) },
        { text: "Minus", ...(C < 0 ? { richtig: true } : { hinweis: `Es steht $+${C}$ da, also Plus.` }) },
      ],
      tipps: ["Schau auf das Zeichen vor der letzten Zahl."], richtig: C < 0 ? `${lob()} Minus ein Quadrat: Das passt nur zur 3. Formel.` : `${lob()} Plus ein Quadrat: Das passt zur 1. oder 2. Formel, wenn das Mittelglied stimmt.` },
  ];
  if (C > 0) schritte.push(
    { id: "mitte", typ: "zahl", text: `Für $(${A} \\pm ${b})^2$ müsste das Mittelglied $2 \\cdot ${A} \\cdot ${b}$ heißen. Wie groß ist das? Gib die Zahl vor $${v}$ an.`,
      loesung: 2 * k * b, toleranz: GANZ, falsch: `$2 \\cdot ${k} \\cdot ${b} = ?$`,
      fehler: fe([{ wert: k * b, text: "Die 2 fehlt: Es gibt zwei gemischte Felder." }], 2 * k * b),
      tipps: [`$2 \\cdot ${k} \\cdot ${b}$`], richtig: `${lob()} Es müsste $\\pm ${monoT(2 * k * b, v)}$ heißen. In der Aufgabe steht ${L === 0 ? "gar kein Mittelglied" : `$${monoT(L, v)}$`}.`, zeigeNachRichtig: ["wert01", "wert10"] });
  schritte.push(
    { id: "formel", typ: "wahl", text: "Welche Formel passt also?",
      optionen: OPT.map((t, i) => (i === richtigI ? { text: t, richtig: true } : { text: t, hinweis: a.auswahl.falsch(i) })),
      tipps: ["Quadrate vorn und hinten? Mittelglied genau $2ab$? Oder Minus und kein Mittelglied?"],
      richtig: richtigI === 3 ? `${lob()} Hier passt keine binomische Formel.` : `${lob()} $$${gegeben} = ${richtigI === 2 ? `(${A} + ${b})(${A} - ${b})` : `(${A} ${richtigI === 0 ? "+" : "-"} ${b})^2`}$$` },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Erst prüfen, ob vorn und hinten Quadrate stehen. Dann das Mittelglied: genau $2ab$ heißt 1. oder 2. Formel, je nach Vorzeichen. Kein Mittelglied und hinten Minus heißt 3. Formel. ${richtigI === 3 ? "Hier passt keine." : `Hier passt die ${richtigI + 1}. Formel.`} Schreibe dir den Hefteintrag ab.` },
  );
  return gespraech(a, {
    titel: "Welche Formel passt?", gegeben: `$${gegeben}$`,
    vorwissen: ["Die drei binomischen Formeln", "Quadratzahlen"], merkzettel: [MERK.binom],
    selbst: [],
    hefteintrag: `$${gegeben}$\n\nErstes Glied $${qT(A)}$, letztes Glied $${C > 0 ? "+" : "-"}${b}^2$${C > 0 ? `, Mittelglied müsste $\\pm ${monoT(2 * k * b, v)}$ sein` : ""}.\n\n${richtigI === 3 ? "Keine binomische Formel." : `${richtigI + 1}. binomische Formel: $${richtigI === 2 ? `(${A} + ${b})(${A} - ${b})` : `(${A} ${richtigI === 0 ? "+" : "-"} ${b})^2`}$`}`,
    rueckblick: {
      titel: "Prüfen in drei Schritten", frage: `Passt $${gegeben}$ zu einer binomischen Formel?`,
      schritte: [
        { kurz: "Quadrate", text: `$a = ${A}$, $b = ${b}$` },
        { kurz: "Vorzeichen", text: `Hinten steht ${C > 0 ? "Plus" : "Minus"}.` },
        { kurz: "Mittelglied", text: C > 0 ? `Nötig wäre $\\pm ${monoT(2 * k * b, v)}$, da steht ${L === 0 ? "keins" : `$${monoT(L, v)}$`}.` : "Bei der 3. Formel gibt es keins." },
      ],
      einsicht: "Eine binomische Formel rückwärts geht nur, wenn jedes Glied genau passt.",
      mitnehmen: "Ich prüfe Quadrate, Vorzeichen und Mittelglied, bevor ich eine Klammer hinschreibe.",
    },
    geogebra: z.fertig(kz.sicht), schritte,
  });
}

/* ================= 4 · Gleichungen mit Klammern ================= */
BAU["bi-gleichung"] = (a) => ({ quadrat: glQuadrat, produkt: glProdukt, differenz: glDifferenz })[a.sok.art](a);

function glQuadrat(a) {
  const { p, q, x0, sach } = a.sok;
  const f1 = [[1, "x"], [p, ""]], z = Zeichnung(), kz = kastenZ(z, f1, f1, { echt: p > 0, wertAn: (i, j) => i === 0 && j === 0 });
  const gl = `${klamT(f1)}^2 = ${termT([[1, "xx"], [q, ""]])}`;
  const links = termT([[1, "xx"], [2 * p, "x"], [p * p, ""]]);
  const schritte = [
    { id: "anfang", typ: "rede", text: sach
      ? `Sei gegrüßt, {name}. Die neue Fläche ist $(x + ${p})^2$, die alte $x^2$. Die neue ist um ${q} cm² größer: $$${gl}$$ Zuerst lösen wir das [[Quadrat|rahmen]] auf.`
      : `Sei gegrüßt, {name}. Wir lösen $$${gl}$$ Zuerst lösen wir das [[Quadrat der Klammer|rahmen]] auf.` },
    { id: "mitte", typ: "zahl", text: `Die [[beiden gemischten Felder|zelle01,zelle10]] ergeben das Mittelglied $2 \\cdot x \\cdot ${kT(p)}$. Wie heißt die Zahl vor $x$?`,
      loesung: 2 * p, toleranz: GANZ, falsch: `$2 \\cdot ${kT(p)} = ?$`,
      fehler: fe([{ wert: p, text: "Die 2 fehlt: Es gibt zwei gemischte Felder." }, { wert: -2 * p, text: "Achte auf das Vorzeichen." }, { wert: 0, text: "Das Mittelglied fehlt. $(x + b)^2$ ist nicht $x^2 + b^2$." }], 2 * p),
      tipps: [`Jedes gemischte Feld ist $${monoT(p, "x")}$.`], richtig: `${lob()} Das Mittelglied ist $${monoT(2 * p, "x")}$.`, zeigeNachRichtig: ["wert01", "wert10"] },
    { id: "ende", typ: "zahl", text: `Und das [[Feld unten rechts|zelle11]], $${kT(p)}^2$?`,
      loesung: p * p, toleranz: GANZ, falsch: `$${kT(p)} \\cdot ${kT(p)} = ?$`,
      fehler: fe([{ wert: -p * p, text: "Ein Quadrat ist nie negativ: Minus mal Minus ergibt Plus." }, { wert: 2 * p, text: "Quadrieren heißt mit sich selbst malnehmen, nicht verdoppeln." }], p * p),
      tipps: [`$${kT(p)} \\cdot ${kT(p)}$`], richtig: `${lob()} Also $$${links} = ${termT([[1, "xx"], [q, ""]])}$$`, zeigeNachRichtig: ["wert11"] },
    { id: "weg", typ: "wahl", text: "Auf beiden Seiten steht $x^2$. Was tust du damit?",
      optionen: [
        { text: "Auf beiden Seiten $x^2$ abziehen: Es fällt weg", richtig: true },
        { text: "Auf beiden Seiten die Wurzel ziehen", hinweis: "Die Wurzel aus einer Summe ist nicht die Summe der Wurzeln. Einfacher: $x^2$ abziehen." },
        { text: "Durch $x$ teilen", hinweis: "Durch $x$ zu teilen ist gefährlich, $x$ könnte 0 sein. Zieh $x^2$ ab." },
      ],
      tipps: ["Was auf beiden Seiten gleich ist, kann man abziehen."], richtig: `${lob()} Es bleibt $$${termT([[2 * p, "x"], [p * p, ""]])} = ${q}$$` },
    { id: "x", typ: "zahl", text: `Löse $${termT([[2 * p, "x"], [p * p, ""]])} = ${q}$. Wie groß ist $x$?`,
      loesung: x0, toleranz: GANZ, falsch: `Erst $${p * p}$ abziehen, dann durch $${2 * p}$ teilen.`,
      fehler: fe(fallenVon(a, "x"), x0), tipps: [`$${monoT(2 * p, "x")} = ${q} - ${p * p} = ${q - p * p}$`],
      richtig: `${lob()} $${monoT(2 * p, "x")} = ${q - p * p}$, also $x = ${x0}$.` },
    { id: "probe", typ: "zahl", text: `Probe: Setze $x = ${x0}$ links ein. Was ist $(${x0} ${p < 0 ? "-" : "+"} ${Math.abs(p)})^2$?`,
      loesung: (x0 + p) ** 2, toleranz: GANZ, falsch: `$${kT(x0 + p)}^2 = ?$`,
      fehler: fe([{ wert: x0 * x0 + p * p, text: "Erst die Klammer ausrechnen, dann quadrieren." }], (x0 + p) ** 2),
      tipps: [`$${x0} ${p < 0 ? "-" : "+"} ${Math.abs(p)} = ${x0 + p}$`], richtig: `${lob()} Rechts: $${kT(x0)}^2 + ${q} = ${x0 * x0} + ${q} = ${x0 * x0 + q}$. Beide Seiten sind gleich.` },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Klammer mit der binomischen Formel auflösen, dann fällt $x^2$ weg und eine einfache Gleichung bleibt. ${sach ? `Die Seite ist ${x0} cm lang.` : `$$x = ${x0}$$`} Schreibe dir den Hefteintrag ab.` },
  ];
  return gespraech(a, {
    titel: sach ? "Ein Quadrat wird größer" : "Eine Gleichung mit Quadrat", gegeben: `$${gl}$`,
    vorwissen: ["Binomische Formeln", "Einfache Gleichungen lösen"], merkzettel: [MERK.binom, MERK.gleichung],
    selbst: sf(a, "x", "mitte", sach ? "Seitenlänge in cm" : "$x$"),
    hefteintrag: `$${gl}$\n\n$${links} = ${termT([[1, "xx"], [q, ""]])}$  | $-x^2$\n\n$${termT([[2 * p, "x"], [p * p, ""]])} = ${q}$  | $-${p * p}$\n\n$${monoT(2 * p, "x")} = ${q - p * p}$  | $:${kT(2 * p)}$\n\n$x = ${x0}$`,
    rueckblick: {
      titel: "x² fällt weg", frage: `Wie löst man $${gl}$?`,
      schritte: [
        { kurz: "Auflösen", text: `$${links} = ${termT([[1, "xx"], [q, ""]])}$` },
        { kurz: "Wegfallen", text: `$x^2$ abziehen: $${termT([[2 * p, "x"], [p * p, ""]])} = ${q}$` },
        { kurz: "Lösen", text: `$x = ${x0}$, die Probe stimmt.` },
      ],
      einsicht: "Steht $x^2$ auf beiden Seiten, hebt es sich auf. Übrig bleibt eine Gleichung ohne Quadrat.",
      mitnehmen: "Ich löse Klammern mit den binomischen Formeln auf und vergesse das Mittelglied nicht.",
    },
    geogebra: z.fertig(kz.sicht), schritte,
  });
}

function glProdukt(a) {
  const { p, r, q, x0 } = a.sok, s = p + r;
  const f1 = [[1, "x"], [p, ""]], f2 = [[1, "x"], [r, ""]];
  const z = Zeichnung(), kz = kastenZ(z, f1, f2, { wertAn: (i, j) => i === 0 && j === 0 });
  const gl = `${klamT(f1)}${klamT(f2)} = ${termT([[1, "xx"], [q, ""]])}`;
  const rest = termT([[s, "x"], [p * r, ""]]);
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wir lösen $$${gl}$$ Zuerst multiplizieren wir links aus. Der [[Malkasten|rahmen]] hilft.` },
    { id: "mitte", typ: "zahl", text: `Die [[gemischten Felder|zelle01,zelle10]] sind $${monoT(r, "x")}$ und $${monoT(p, "x")}$. Zusammen: Wie heißt die Zahl vor $x$?`,
      loesung: s, toleranz: GANZ, falsch: `$${kT(r)} + ${kT(p)} = ?$`,
      fehler: fe([{ wert: p * r, text: "Die Zahlen vor $x$ werden addiert, nicht malgenommen." }, { wert: p, text: "Das ist nur ein Feld. Es gibt zwei." }, { wert: r, text: "Das ist nur ein Feld. Es gibt zwei." }], s),
      tipps: [`$${kT(r)} + ${kT(p)}$`], richtig: `${lob()} $${monoT(s, "x")}$.`, zeigeNachRichtig: ["wert01", "wert10"] },
    { id: "ende", typ: "zahl", text: `Und das [[Feld unten rechts|zelle11]]: $${kT(p)} \\cdot ${kT(r)}$?`,
      loesung: p * r, toleranz: GANZ, falsch: `$${kT(p)} \\cdot ${kT(r)} = ?$`,
      fehler: fe([{ wert: -p * r, text: "Achte auf das Vorzeichen." }, { wert: p + r, text: "Malnehmen, nicht addieren." }], p * r),
      tipps: ["Minus mal Minus ergibt Plus, Plus mal Minus ergibt Minus."], richtig: `${lob()} Links steht jetzt $${termT([[1, "xx"], [s, "x"], [p * r, ""]])}$.`, zeigeNachRichtig: ["wert11"] },
    { id: "weg", typ: "wahl", text: "Auf beiden Seiten steht $x^2$. Was tust du?",
      optionen: [
        { text: "Auf beiden Seiten $x^2$ abziehen", richtig: true },
        { text: "Nichts, $x^2$ bleibt stehen", hinweis: "Dann bleibt eine schwierige Gleichung. Zieh $x^2$ auf beiden Seiten ab." },
      ],
      tipps: ["Was auf beiden Seiten gleich ist, darf weg."], richtig: `${lob()} Es bleibt $$${rest} = ${q}$$` },
    { id: "x", typ: "zahl", text: `Löse $${rest} = ${q}$. Wie groß ist $x$?`,
      loesung: x0, toleranz: GANZ, falsch: `Erst die Zahl ohne $x$ auf die andere Seite, dann durch $${s}$ teilen.`,
      fehler: fe(fallenVon(a, "x"), x0), tipps: [`$${monoT(s, "x")} = ${q} ${p * r < 0 ? "+" : "-"} ${Math.abs(p * r)} = ${q - p * r}$`],
      richtig: `${lob()} $${monoT(s, "x")} = ${q - p * r}$, also $x = ${x0}$.` },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Ausmultiplizieren, $x^2$ abziehen, die einfache Gleichung lösen. $$x = ${x0}$$ Zur Probe: links $${kT(x0 + p)} \\cdot ${kT(x0 + r)} = ${(x0 + p) * (x0 + r)}$, rechts $${x0 * x0} ${q < 0 ? "-" : "+"} ${Math.abs(q)} = ${x0 * x0 + q}$. Schreibe dir den Hefteintrag ab.` },
  ];
  return gespraech(a, {
    titel: "Eine Gleichung mit zwei Klammern", gegeben: `$${gl}$`,
    vorwissen: ["Klammer mal Klammer", "Einfache Gleichungen lösen"], merkzettel: [MERK.mal, MERK.gleichung],
    selbst: sf(a, "x", "mitte", "$x$"),
    hefteintrag: `$${gl}$\n\n$${termT([[1, "xx"], [s, "x"], [p * r, ""]])} = ${termT([[1, "xx"], [q, ""]])}$  | $-x^2$\n\n$${rest} = ${q}$\n\n$x = ${x0}$`,
    rueckblick: {
      titel: "Ausmultiplizieren, dann lösen", frage: `Wie löst man $${gl}$?`,
      schritte: [
        { kurz: "Ausmultiplizieren", text: `$${termT([[1, "xx"], [s, "x"], [p * r, ""]])}$` },
        { kurz: "x² weg", text: `$${rest} = ${q}$` },
        { kurz: "Lösen", text: `$x = ${x0}$` },
      ],
      einsicht: "Steht $x^2$ links und rechts, fällt es weg: Die Gleichung wird einfach.",
      mitnehmen: "Ich multipliziere jedes Glied mit jedem und fasse erst dann zusammen.",
    },
    geogebra: z.fertig(kz.sicht), schritte,
  });
}

function glDifferenz(a) {
  const { p, r, q, x0 } = a.sok, k = 2 * (p - r), c = p * p - r * r;
  const f1 = [[1, "x"], [p, ""]], f2 = [[1, "x"], [r, ""]];
  const z = Zeichnung();
  const k1 = kastenZ(z, f1, f1, { pre: "a", wertAn: (i, j) => i === 0 && j === 0 });
  const k2 = kastenZ(z, f2, f2, { pre: "b", dx: k1.W + 2.6, wertAn: (i, j) => i === 0 && j === 0 });
  const gl = `${klamT(f1)}^2 - ${klamT(f2)}^2 = ${q}`;
  const zweites = termT([[1, "xx"], [2 * r, "x"], [r * r, ""]]);
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wir lösen $$${gl}$$ Zwei Quadrate werden voneinander abgezogen. Wir lösen beide auf: das [[erste|arahmen]] und das [[zweite|brahmen]].` },
    { id: "m1", typ: "zahl", text: `Im [[ersten Quadrat|arahmen]] ist das Mittelglied $2 \\cdot x \\cdot ${kT(p)}$. Zahl vor $x$?`,
      loesung: 2 * p, toleranz: GANZ, falsch: `$2 \\cdot ${kT(p)} = ?$`,
      fehler: fe([{ wert: p, text: "Die 2 fehlt." }, { wert: -2 * p, text: "Achte auf das Vorzeichen." }], 2 * p),
      tipps: ["Zwei gemischte Felder."], richtig: `${lob()} Das erste Quadrat ist $${termT([[1, "xx"], [2 * p, "x"], [p * p, ""]])}$.`, zeigeNachRichtig: ["awert01", "awert10", "awert11"] },
    { id: "m2", typ: "zahl", text: `Im [[zweiten Quadrat|brahmen]]: Zahl vor $x$ im Mittelglied?`,
      loesung: 2 * r, toleranz: GANZ, falsch: `$2 \\cdot ${kT(r)} = ?$`,
      fehler: fe([{ wert: r, text: "Die 2 fehlt." }, { wert: -2 * r, text: "Noch ohne das Minus davor: Erst das Quadrat auflösen." }], 2 * r),
      tipps: ["Zwei gemischte Felder."], richtig: `${lob()} Das zweite Quadrat ist $${zweites}$.`, zeigeNachRichtig: ["bwert01", "bwert10", "bwert11"] },
    { id: "minus", typ: "wahl", text: `Vor dem zweiten Quadrat steht ein Minus: $-(${zweites})$. Was wird daraus?`,
      optionen: ohneDoppelte([
        { text: `$${termT([[-1, "xx"], [-2 * r, "x"], [-r * r, ""]])}$`, richtig: true },
        { text: `$${termT([[-1, "xx"], [2 * r, "x"], [r * r, ""]])}$`, hinweis: "Das Minus gilt für die ganze Klammer: Alle Vorzeichen drehen sich." },
        { text: `$${termT([[-1, "xx"], [2 * r, "x"], [-r * r, ""]])}$`, hinweis: "Alle drei Vorzeichen drehen sich, auch das des Mittelglieds." },
      ]),
      tipps: ["Minus vor der Klammer: Jedes Glied bekommt das andere Vorzeichen."], richtig: `${lob()} Jetzt fällt $x^2$ weg, denn $x^2 - x^2 = 0$.` },
    { id: "zusammen", typ: "zahl", text: `Fasse die $x$-Glieder zusammen: $${monoT(2 * p, "x")} ${-2 * r < 0 ? "-" : "+"} ${monoT(Math.abs(2 * r), "x")}$. Zahl vor $x$?`,
      loesung: k, toleranz: GANZ, falsch: `$${2 * p} ${-2 * r < 0 ? "-" : "+"} ${Math.abs(2 * r)} = ?$`,
      fehler: fe([{ wert: 2 * (p + r), text: "Das Mittelglied des zweiten Quadrats wird abgezogen, nicht addiert." }], k),
      tipps: ["Das Minus vor der Klammer beachten."], richtig: `${lob()} Es bleibt $$${termT([[k, "x"], [c, ""]])} = ${q}$$` },
    { id: "x", typ: "zahl", text: `Löse $${termT([[k, "x"], [c, ""]])} = ${q}$. Wie groß ist $x$?`,
      loesung: x0, toleranz: GANZ, falsch: `Erst die Zahl ohne $x$ auf die andere Seite, dann durch $${k}$ teilen.`,
      fehler: fe(fallenVon(a, "x"), x0), tipps: [`$${monoT(k, "x")} = ${q - c}$`],
      richtig: `${lob()} $${monoT(k, "x")} = ${q - c}$, also $x = ${x0}$.` },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Beide Quadrate auflösen, das zweite in Klammern schreiben, das Minus dreht alle Vorzeichen. Dann fällt $x^2$ weg. $$x = ${x0}$$ Schreibe dir den Hefteintrag ab.` },
  ];
  return gespraech(a, {
    titel: "Zwei Quadrate in einer Gleichung", gegeben: `$${gl}$`,
    vorwissen: ["Binomische Formeln", "Minus vor einer Klammer"], merkzettel: [MERK.binom, MERK.gleichung],
    selbst: sf(a, "x", "m1", "$x$"),
    hefteintrag: `$${gl}$\n\n$${termT([[1, "xx"], [2 * p, "x"], [p * p, ""]])} - (${zweites}) = ${q}$\n\n$${termT([[k, "x"], [c, ""]])} = ${q}$\n\n$x = ${x0}$`,
    rueckblick: {
      titel: "Das Minus vor der Klammer", frage: `Wie löst man $${gl}$?`,
      schritte: [
        { kurz: "Auflösen", text: `Beide Quadrate mit der binomischen Formel, das zweite in Klammern.` },
        { kurz: "Minus", text: `$-(${zweites}) = ${termT([[-1, "xx"], [-2 * r, "x"], [-r * r, ""]])}$` },
        { kurz: "Lösen", text: `$${termT([[k, "x"], [c, ""]])} = ${q}$, also $x = ${x0}$` },
      ],
      einsicht: "Ein Minus vor einer Klammer dreht jedes Vorzeichen darin.",
      mitnehmen: "Ich schreibe das aufgelöste Quadrat in Klammern, bevor ich das Minus anwende.",
    },
    geogebra: z.fertig(vereint(k1.sicht, k2.sicht)), schritte,
  });
}

/* ================= 5 · Geschickt rechnen ================= */
BAU["bi-geschickt"] = (a) => (a.sok.art === "produkt" ? geschicktProdukt(a) : geschicktQuadrat(a));

function geschicktQuadrat(a) {
  const { B, d, s, garten } = a.sok, n = B + s * d, zeichen = s > 0 ? "+" : "-";
  const f1 = [[B, ""], [s * d, ""]];
  const z = Zeichnung(), kz = kastenZ(z, f1, f1, { echt: false });
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. ${garten ? `Der Garten hat den Flächeninhalt $${n}^2$ m².` : `Wir rechnen $${n}^2$ im Kopf.`} Dafür lehnen wir ${n} an eine runde Zahl an: $${n} = ${B} ${zeichen} ${d}$.\n\nDer [[Malkasten|rahmen]] zeigt $(${B} ${zeichen} ${d})^2$.` },
    { id: "gross", typ: "zahl", text: `Was ist $${B}^2$, das [[Feld oben links|zelle00]]?`,
      loesung: B * B, toleranz: GANZ, falsch: `$${B / 10} \\cdot ${B / 10} = ${(B / 10) ** 2}$, dazu zwei Nullen.`,
      fehler: fe([{ wert: 2 * B, text: "Quadrieren heißt mit sich selbst malnehmen." }], B * B),
      tipps: [`$${B} \\cdot ${B}$`], richtig: `${lob()} $${B}^2 = ${B * B}$.`, zeigeNachRichtig: ["wert00"] },
    { id: "mitte1", typ: "zahl", text: `Was steht in jedem der [[beiden gemischten Felder|zelle01,zelle10]]? Rechne $${B} \\cdot ${kT(s * d)}$.`,
      loesung: s * B * d, toleranz: GANZ, falsch: `$${B} \\cdot ${kT(s * d)} = ?$`,
      fehler: fe([{ wert: -s * B * d, text: "Achte auf das Vorzeichen." }, { wert: 2 * s * B * d, text: "Das sind schon beide Felder zusammen. Gefragt ist eins." }], s * B * d),
      tipps: [`$${B} \\cdot ${d} = ${B * d}$`], richtig: `${lob()} Zusammen sind die beiden Felder $${2 * s * B * d}$. Das ist das Mittelglied $${s > 0 ? "+" : "-"}2ab$.`, zeigeNachRichtig: ["wert01", "wert10"] },
    { id: "klein", typ: "zahl", text: `Und das [[Feld unten rechts|zelle11]], $${kT(s * d)}^2$?`,
      loesung: d * d, toleranz: GANZ, falsch: `$${kT(s * d)} \\cdot ${kT(s * d)} = ?$`,
      fehler: fe([{ wert: -d * d, text: "Ein Quadrat ist nie negativ." }], d * d),
      tipps: [`$${d} \\cdot ${d}$`], richtig: `${lob()} $${d * d}$.`, zeigeNachRichtig: ["wert11"] },
    { id: "summe", typ: "zahl", text: `Jetzt alles zusammen: $${B * B} ${zeichen} ${2 * B * d} + ${d * d} = ?$`,
      loesung: n * n, toleranz: GANZ, falsch: `Erst $${B * B} ${zeichen} ${2 * B * d}$, dann $+ ${d * d}$.`,
      fehler: fe(fallenVon(a, "e"), n * n), tipps: [`$${B * B} ${zeichen} ${2 * B * d} = ${B * B + 2 * s * B * d}$`],
      richtig: `${lob()} $${n}^2 = ${n * n}$.` },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Eine Zahl nahe an einer runden Zahl quadriert man mit der ${s > 0 ? 1 : 2}. binomischen Formel. $$${n}^2 = (${B} ${zeichen} ${d})^2 = ${B * B} ${zeichen} ${2 * B * d} + ${d * d} = ${n * n}$$ ${garten ? `Der Garten ist ${n * n} m² groß. ` : ""}Schreibe dir den Hefteintrag ab.` },
  ];
  return gespraech(a, {
    titel: garten ? "Ein quadratischer Garten" : "Quadrieren im Kopf", gegeben: `$${n}^2$`,
    vorwissen: ["Die 1. und 2. binomische Formel", "Mit Zehnern rechnen"], merkzettel: [MERK.binom],
    selbst: sf(a, "e", "gross", garten ? "Flächeninhalt in m²" : "Ergebnis"),
    hefteintrag: `$${n}^2 = (${B} ${zeichen} ${d})^2 = ${B}^2 ${zeichen} 2 \\cdot ${B} \\cdot ${d} + ${d}^2 = ${B * B} ${zeichen} ${2 * B * d} + ${d * d} = ${n * n}$`,
    rueckblick: {
      titel: "Anlehnen an eine runde Zahl", frage: `Wie rechnet man $${n}^2$ im Kopf?`,
      schritte: [
        { kurz: "Zerlegen", text: `$${n} = ${B} ${zeichen} ${d}$` },
        { kurz: "Drei Glieder", text: `$${B * B}$, $${zeichen} ${2 * B * d}$, $+ ${d * d}$` },
        { kurz: "Zusammen", text: `$${n * n}$` },
      ],
      einsicht: "Mit der binomischen Formel wird aus einer schweren Multiplikation drei leichte.",
      mitnehmen: `Das Mittelglied nicht vergessen: $${n}^2$ ist nicht $${B * B} ${zeichen} ${d * d}$.`,
    },
    geogebra: z.fertig(kz.sicht), schritte,
  });
}

function geschicktProdukt(a) {
  const { B, d } = a.sok, w = B * B - d * d;
  const f1 = [[B, ""], [d, ""]], f2 = [[B, ""], [-d, ""]];
  const z = Zeichnung(), kz = kastenZ(z, f1, f2);
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wir rechnen $${B + d} \\cdot ${B - d}$ im Kopf. Beide Zahlen liegen gleich weit von ${B} entfernt: $${B + d} = ${B} + ${d}$ und $${B - d} = ${B} - ${d}$.\n\nDer [[Malkasten|rahmen]] zeigt $(${B} + ${d})(${B} - ${d})$.` },
    { id: "gross", typ: "zahl", text: `Was ist $${B}^2$, das [[Feld oben links|zelle00]]?`,
      loesung: B * B, toleranz: GANZ, falsch: `$${B} \\cdot ${B} = ?$`,
      fehler: fe([{ wert: 2 * B, text: "Quadrieren heißt mit sich selbst malnehmen." }], B * B),
      tipps: [`$${B} \\cdot ${B}$`], richtig: `${lob()} $${B * B}$.`, zeigeNachRichtig: ["wert00"] },
    { id: "mitte", typ: "wahl", text: `Die [[gemischten Felder|zelle01,zelle10]] sind $${B} \\cdot (-${d}) = -${B * d}$ und $${d} \\cdot ${B} = ${B * d}$. Was ergeben sie zusammen?`,
      optionen: [
        { text: "0: Sie heben sich auf", richtig: true },
        { text: `$${2 * B * d}$`, hinweis: "Ein Feld ist positiv, das andere negativ." },
        { text: `$-${2 * B * d}$`, hinweis: "Ein Feld ist positiv, das andere negativ." },
      ],
      tipps: ["Gleich große Zahlen mit verschiedenen Vorzeichen."], richtig: `${lob()} Darum hat die 3. Formel kein Mittelglied.`, zeigeNachRichtig: ["wert01", "wert10"] },
    { id: "klein", typ: "zahl", text: `Was steht im [[Feld unten rechts|zelle11]], $${d} \\cdot (-${d})$?`,
      loesung: -d * d, toleranz: GANZ, falsch: `$${d} \\cdot (-${d}) = ?$`,
      fehler: fe([{ wert: d * d, text: "Plus mal Minus ergibt Minus." }, { wert: -2 * d, text: `$${d} \\cdot ${d}$, nicht $${d} \\cdot 2$.` }], -d * d),
      tipps: ["Plus mal Minus ergibt Minus."], richtig: `${lob()} $-${d * d}$.`, zeigeNachRichtig: ["wert11"] },
    { id: "summe", typ: "zahl", text: `Also $${B + d} \\cdot ${B - d} = ${B * B} - ${d * d} = ?$`,
      loesung: w, toleranz: GANZ, falsch: `$${B * B} - ${d * d}$`,
      fehler: fe(fallenVon(a, "e"), w), tipps: [`$${B * B} - ${d * d}$`], richtig: `${lob()} $${w}$.` },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Liegen zwei Zahlen gleich weit links und rechts einer runden Zahl, hilft die 3. binomische Formel. $$${B + d} \\cdot ${B - d} = ${B}^2 - ${d}^2 = ${B * B} - ${d * d} = ${w}$$ Schreibe dir den Hefteintrag ab.` },
  ];
  return gespraech(a, {
    titel: "Malnehmen im Kopf", gegeben: `$${B + d} \\cdot ${B - d}$`,
    vorwissen: ["Die 3. binomische Formel", "Quadratzahlen"], merkzettel: [MERK.binom],
    selbst: sf(a, "e", "gross", "Ergebnis"),
    hefteintrag: `$${B + d} \\cdot ${B - d} = (${B} + ${d})(${B} - ${d}) = ${B}^2 - ${d}^2 = ${B * B} - ${d * d} = ${w}$`,
    rueckblick: {
      titel: "Um die runde Zahl herum", frage: `Wie rechnet man $${B + d} \\cdot ${B - d}$ im Kopf?`,
      schritte: [
        { kurz: "Mitte finden", text: `${B} liegt genau dazwischen, Abstand ${d}.` },
        { kurz: "3. Formel", text: `$${B}^2 - ${d}^2$` },
        { kurz: "Rechnen", text: `$${B * B} - ${d * d} = ${w}$` },
      ],
      einsicht: "$(a + b)(a - b) = a^2 - b^2$: Die gemischten Glieder heben sich auf.",
      mitnehmen: "Ich suche die runde Zahl in der Mitte und ziehe das Quadrat des Abstands ab.",
    },
    geogebra: z.fertig(kz.sicht), schritte,
  });
}

/* Gemischte Station nimmt den Baukasten ihrer Herkunft */
BAU["bi-mix"] = (a) => BAU[a.herkunft](a);
})(typeof window !== "undefined" ? window : globalThis);
