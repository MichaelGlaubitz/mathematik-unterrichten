/* =====================================================================
   SOKRATISCHER TRAINER · Lineare Funktionen (Klasse 8)
   Baukästen je Station (l-…) für /trainer/lineare-funktionen.html; Helfer
   und Gerüst aus sokrates-trainer.js. Die Station liefert in aufgabe.sok
   die gewürfelten Größen (trainer-bau/stationen_l.js), hier entsteht
   daraus das Gespräch samt GeoGebra-Zeichnung: Koordinatensystem mit
   Gitter, Gerade, Steigungsdreieck, Punkte, Schnittpunkt.
   ===================================================================== */
(function (g) {
"use strict";
const S = g.TrainerSokrates;
if (!S) return;
const { BAU, frage, feld, fehlerAus, gespraech, Zeichnung, dz, tx, lob, GANZ } = S;

const EX = 1e-6, TOL3 = 0.006;
const r6 = (x) => Math.round(x * 1e6) / 1e6;
const ggT = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const k6 = (x) => String(r6(x));                                       // für GeoGebra-Befehle
const Z = (x) => dz(r6(x), 6);                                         // TeX: -2{,}5
const ZK = (x) => (r6(x) < 0 ? `(${Z(x)})` : Z(x));                    // TeX mit Klammer
const G2 = (x) => r6(x).toFixed(2).replace(".", "{,}");                // Geld: 13{,}40
const tolM = (q) => (q % 3 === 0 ? TOL3 : EX);
const fehlerVon = (a, id, loesung, tol = EX) => fehlerAus((feld(a, id) || {}).fallen, loesung, tol);
const F = (a, id, ab, kurz) => { const f = feld(a, id); return frage(f, ab, { kurz, tol: f && f.tol > 1e-5 ? f.tol : EX }); };
const schluss = (satz) => ({ id: "schluss", typ: "rede", text: `So halten wir fest, {name}: ${satz} Schreibe dir den Hefteintrag ab.` });
/* Außerhalb von $…$: echtes Minuszeichen und Komma ohne TeX-Klammern */
function glatt(s) {
  if (typeof s !== "string") return s;
  let aus = "", i = 0;
  for (const m of s.matchAll(/\$\$[\s\S]*?\$\$|\$[^$]*\$/g)) { aus += textTeil(s.slice(i, m.index)) + m[0]; i = m.index + m[0].length; }
  return aus + textTeil(s.slice(i));
}
const textTeil = (t) => t.replace(/(^|[\s(:|\[])-(\d)/g, "$1−$2").replace(/\{,\}/g, ",");
function gespraechL(a, o) {
  const d = gespraech(a, o), G = glatt;
  d.schritte.forEach((st) => {
    for (const k of ["text", "richtig", "falsch"]) st[k] = G(st[k]);
    if (st.tipps) st.tipps = st.tipps.map(G);
    if (st.optionen) st.optionen.forEach((op) => { op.text = G(op.text); op.hinweis = G(op.hinweis); });
  });
  d.gegeben = G(d.gegeben); d.hefteintrag = G(d.hefteintrag); d.vorwissen = (d.vorwissen || []).map(G);
  if (d.rueckblick) d.rueckblick.schritte.forEach((x) => { x.text = G(x.text); });
  return d;
}
/* Steigung p/q als TeX: ganze Zahl, Dezimalzahl oder Drittel als Bruch */
function mT(p, q) {
  const t = ggT(p, q); p /= t; q /= t;
  if (q === 1) return Z(p);
  if (q % 3 === 0) return `${p < 0 ? "-" : ""}\\frac{${Math.abs(p)}}{${q}}`;
  return Z(p / q);
}
const mTK = (p, q) => (p < 0 ? `\\left(${mT(p, q)}\\right)` : mT(p, q));
function mxT(p, q) {
  const t = ggT(p, q); p /= t; q /= t;
  if (q === 1 && p === 1) return "x";
  if (q === 1 && p === -1) return "-x";
  return mT(p, q) + "x";
}
function termT(p, q, b) {
  if (p === 0) return Z(b);
  if (r6(b) === 0) return mxT(p, q);
  return `${mxT(p, q)} ${b < 0 ? "-" : "+"} ${Z(Math.abs(b))}`;
}
const plusB = (b) => (b < 0 ? `- ${Z(-b)}` : `+ ${Z(b)}`);

/* ---------- Zeichnungen ---------- */
const nett = (v) => { const e = 10 ** Math.floor(Math.log10(v)); const m = v / e; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * e; };
/* Koordinatensystem: Gitter (Achsen zeichnet GeoGebra). Rückgabe: Sicht und
   Einheit u (≈ Höhe einer Textzeile in Einheiten, für Abstände von Beschriftungen) */
function ksZ(z, x0, x1, y0, y1, o = {}) {
  const spanne = Math.max(x1 - x0, y1 - y0);
  const sx = o.sx || (spanne <= 20 ? 1 : nett(spanne / 14)), sy = o.sy || sx, rx = (o.rand ?? 4) * sx, ry = (o.rand ?? 4) * sy, t = [];
  for (let i = Math.ceil((x0 - rx) / sx); i <= Math.floor((x1 + rx) / sx); i++) if (i !== 0) t.push(z.seg(i * sx, y0 - ry, i * sx, y1 + ry));
  for (let i = Math.ceil((y0 - ry) / sy); i <= Math.floor((y1 + ry) / sy); i++) if (i !== 0) t.push(z.seg(x0 - rx, i * sy, x1 + rx, i * sy));
  z.liste("gitter", t, { farbe: "matt", dicke: 1 }, true);
  const u = o.frei ? null : Math.max(x1 - x0, y1 - y0) / 12;
  return { sicht: [x0, x1, y0, y1], u, ux: o.frei ? (x1 - x0) / 14 : u, uy: o.frei ? (y1 - y0) / 11 : u };
}
/* Fenster um Punkte, mit Ursprung, ganzzahlig */
function fenster(xs, ys, rand = 1.5) {
  return [Math.floor(Math.min(0, ...xs) - rand), Math.ceil(Math.max(0, ...xs) + rand), Math.floor(Math.min(0, ...ys) - rand), Math.ceil(Math.max(0, ...ys) + rand)];
}
/* Gerade mit Steigung p/q durch (0 | b) */
const gerade = (z, name, p, q, b, farbe = "gold", an = true) => z.obj(name, `Line((0,${k6(b)}),(${q},${k6(b + p)}))`, { farbe, dicke: 5 }, an);
const punkt = (z, name, x, y, farbe = "hellgold", an = true, beschr = name) => z.obj(name, `(${k6(x)},${k6(y)})`, { farbe, punkt: 6, name: beschr }, an);
/* Steigungsdreieck ab (x|y): Breite dx (wasser), Höhe dy (kupfer). Namen: <n>B, <n>H, <n>Bt, <n>Ht */
function dreieckZ(z, n, x, y, dx, dy, K, an = false, texte = {}) {
  const ux = K.ux, uy = K.uy;
  z.strecke(n + "B", x, y, x + dx, y, { farbe: "wasser", dicke: 5, strich: "gestrichelt" }, an);
  z.strecke(n + "H", x + dx, y, x + dx, y + dy, { farbe: "kupfer", dicke: 5, strich: "gestrichelt" }, an);
  const tb = texte.b ?? Z(dx), th = texte.h ?? Z(dy);
  z.text(n + "Bt", tb, x + dx / 2 - 0.12 * String(tb).length * ux, dy > 0 ? y - 0.25 * uy : y + 0.75 * uy, "wasser", an);
  z.text(n + "Ht", th, x + dx + (dx > 0 ? 0.25 * ux : -0.3 * ux - 0.22 * String(th).length * ux), y + dy / 2 + 0.25 * uy, "kupfer", an);
  return [n + "B", n + "H", n + "Bt", n + "Ht"];
}

/* ================= 1 · Steigung ================= */
BAU["l-steigung"] = (a) => (a.sok.art === "punkte" ? stZweiPunkte(a) : a.sok.art === "dreieck" ? stDreieck(a) : stAblesen(a));

const MERK_M = { begriff: "Steigung", text: "$m = \\frac{y_2 - y_1}{x_2 - x_1}$, also Höhe durch Breite des Steigungsdreiecks. Bergauf ist m positiv, bergab negativ." };

function stZweiPunkte(a) {
  const { x1, y1, x2, y2, dx, dy, p, q, m } = a.sok, tol = tolM(q);
  const z = Zeichnung(), K = ksZ(z, ...fenster([x1, x2], [y1, y2]));
  gerade(z, "gerade", p, q, y1 - m * x1, "gold", true);
  punkt(z, "P", x1, y1); punkt(z, "Q", x2, y2);
  const D = dreieckZ(z, "d", x1, y1, dx, dy, K);
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Die Gerade geht durch [[P|P]] und [[Q|Q]]. Die Steigung sagt uns, wie weit es nach oben oder unten geht, wenn wir nach rechts gehen. Gehen wir also von P nach Q.` },
    { id: "breite", typ: "zahl", text: `Zuerst nach rechts oder links: Wie groß ist $x_2 - x_1 = ${Z(x2)} - ${ZK(x1)}$?`,
      loesung: dx, toleranz: EX, falsch: `Rechne den x-Wert von Q minus den x-Wert von P.`,
      fehler: fehlerAus([{ wert: -dx, text: "Nimm Q zuerst: Ende minus Anfang." }, { wert: x2 + x1, text: "Gesucht ist der Unterschied, also minus." }], dx, EX),
      tipps: [`$${Z(x2)} - ${ZK(x1)}$`], richtig: `${lob()} Von P nach Q sind es ${Z(dx)} in x-Richtung. Das ist die [[Breite|dB]] des Steigungsdreiecks.`, zeigeNachRichtig: [D[0], D[2]] },
    { id: "hoehe", typ: "zahl", text: `Nun nach oben oder unten: Wie groß ist $y_2 - y_1 = ${Z(y2)} - ${ZK(y1)}$?`,
      loesung: dy, toleranz: EX, falsch: `Rechne den y-Wert von Q minus den y-Wert von P. Nimm wieder Q zuerst.`,
      fehler: fehlerAus([{ wert: -dy, text: "Nimm wie eben Q zuerst, sonst dreht sich das Vorzeichen." }, { wert: y2 + y1, text: "Gesucht ist der Unterschied, also minus." }], dy, EX),
      tipps: [`$${Z(y2)} - ${ZK(y1)}$`], richtig: `${lob()} Das ist die [[Höhe|dH]]: ${Z(dy)}.`, zeigeNachRichtig: [D[1], D[3]] },
    { id: "m", typ: "zahl", text: `Die Steigung ist Höhe durch Breite. Wie groß ist $m = \\frac{${Z(dy)}}{${Z(dx)}}$?`,
      loesung: m, toleranz: tol, falsch: `Teile ${Z(dy)} durch ${Z(dx)}.${q % 3 === 0 ? " Du darfst auch einen Bruch wie 2/3 eingeben." : ""}`,
      fehler: fehlerVon(a, "m", m, tol), tipps: [`$${Z(dy)} : ${ZK(dx)}$`], richtig: `${lob()} $m = ${mT(p, q)}$.` },
    { id: "richtung", typ: "wahl", text: "Passt das Vorzeichen zum Bild? Was macht die Gerade, wenn du nach rechts gehst?",
      optionen: [
        { text: "Sie steigt.", ...(m > 0 ? { richtig: true } : { hinweis: "Schau auf die Gerade: Nach rechts geht es bergab. Darum ist m negativ." }) },
        { text: "Sie fällt.", ...(m < 0 ? { richtig: true } : { hinweis: "Schau auf die Gerade: Nach rechts geht es bergauf. Darum ist m positiv." }) },
      ],
      tipps: ["Lies die Gerade von links nach rechts."], richtig: m > 0 ? "Genau: positive Steigung, es geht bergauf." : "Genau: negative Steigung, es geht bergab." },
    schluss(`Aus zwei Punkten rechnest du $m = \\frac{y_2 - y_1}{x_2 - x_1}$, beide Male mit demselben Punkt zuerst. Hier ist $m = ${mT(p, q)}$.`),
  ];
  return gespraechL(a, {
    titel: "Steigung aus zwei Punkten", gegeben: `$P(${Z(x1)} \\mid ${Z(y1)})$, $Q(${Z(x2)} \\mid ${Z(y2)})$`,
    vorwissen: ["Eine Gerade hat überall dieselbe Steigung.", "Unterschied: Ende minus Anfang"],
    merkzettel: [MERK_M], selbst: [F(a, "m", "m", "Steigung $m$")],
    hefteintrag: `$m = \\frac{y_2 - y_1}{x_2 - x_1} = \\frac{${Z(y2)} - ${ZK(y1)}}{${Z(x2)} - ${ZK(x1)}} = \\frac{${Z(dy)}}{${Z(dx)}} = ${mT(p, q)}$`,
    rueckblick: {
      titel: "Höhe durch Breite", frage: "Wie bekommst du aus zwei Punkten die Steigung?",
      schritte: [
        { kurz: "Breite", text: `x-Werte: $${Z(x2)} - ${ZK(x1)} = ${Z(dx)}$` },
        { kurz: "Höhe", text: `y-Werte: $${Z(y2)} - ${ZK(y1)} = ${Z(dy)}$` },
        { kurz: "Teilen", text: `$m = ${Z(dy)} : ${ZK(dx)} = ${mT(p, q)}$` },
        { kurz: "Prüfen", text: m > 0 ? "Die Gerade steigt, m ist positiv." : "Die Gerade fällt, m ist negativ." },
      ],
      einsicht: "Welches Steigungsdreieck du auch nimmst: Höhe durch Breite ergibt bei einer Geraden immer dieselbe Zahl.",
      mitnehmen: "Ich nehme bei beiden Unterschieden denselben Punkt zuerst und teile Höhe durch Breite.",
    },
    geogebra: { ...z.fertig(K.sicht), achsen: { x: "x", y: "y" } }, schritte,
  });
}

function stDreieck(a) {
  const { xa, ya, dx, dy, p, q, m, b, fw } = a.sok, tol = tolM(q);
  const z = Zeichnung(), K = ksZ(z, fw.x[0], fw.x[1], fw.y[0], fw.y[1]);
  gerade(z, "gerade", p, q, b, "gold", true);
  punkt(z, "A", xa, ya, "hellgold", true, ""); punkt(z, "B", xa + dx, ya + dy, "hellgold", true, "");
  const D = dreieckZ(z, "d", xa, ya, dx, dy, K);
  const runter = dy < 0;
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Auf der Geraden liegen zwei Punkte genau auf Gitterkreuzungen. Von einem zum anderen bauen wir ein Steigungsdreieck.` },
    { id: "breite", typ: "zahl", text: `Wie viele Kästchen geht es vom linken Punkt nach rechts bis unter oder über den rechten Punkt?`,
      loesung: dx, toleranz: GANZ, falsch: "Zähle die Kästchen waagerecht.", tipps: ["Zähle die senkrechten Gitterlinien, die du überquerst."],
      richtig: `${lob()} Die [[Breite|dB]] ist ${dx}.`, zeigeNachRichtig: [D[0], D[2]] },
    { id: "hoehe", typ: "zahl", text: `Und wie weit geht es dann bis zum zweiten Punkt? Nach oben zählt positiv, nach unten negativ.`,
      loesung: dy, toleranz: GANZ, falsch: `Zähle die Kästchen senkrecht. Es geht nach ${runter ? "unten" : "oben"}.`,
      fehler: fehlerAus([{ wert: -dy, text: runter ? "Es geht nach unten. Dann ist die Höhe negativ." : "Es geht nach oben. Dann ist die Höhe positiv." }], dy, GANZ),
      tipps: [`${Math.abs(dy)} Kästchen nach ${runter ? "unten" : "oben"}.`], richtig: `${lob()} Die [[Höhe|dH]] ist ${Z(dy)}.`, zeigeNachRichtig: [D[1], D[3]] },
    { id: "m", typ: "zahl", text: `Steigung gleich Höhe durch Breite: Wie groß ist m?`,
      loesung: m, toleranz: tol, falsch: `Teile ${Z(dy)} durch ${dx}.`, fehler: fehlerVon(a, "m", m, tol),
      tipps: [`$m = \\frac{${Z(dy)}}{${dx}}$`], richtig: `${lob()} $m = \\frac{${Z(dy)}}{${dx}} = ${mT(p, q)}$.` },
    schluss(`Am Steigungsdreieck liest du Breite und Höhe ab und rechnest $m = \\frac{\\text{Höhe}}{\\text{Breite}} = ${mT(p, q)}$.`),
  ];
  return gespraechL(a, {
    titel: "Steigung am Steigungsdreieck", gegeben: "Gerade im Koordinatensystem",
    vorwissen: ["Nach rechts zählt die Breite, nach oben die Höhe.", "Nach unten ist die Höhe negativ."],
    merkzettel: [MERK_M], selbst: [F(a, "m", "m", "Steigung $m$")],
    hefteintrag: `Breite ${dx}, Höhe ${Z(dy)}\n\n$m = \\frac{${Z(dy)}}{${dx}} = ${mT(p, q)}$`,
    rueckblick: {
      titel: "Kästchen zählen, dann teilen", frage: "Wie liest du die Steigung am Graphen ab?",
      schritte: [
        { kurz: "Punkte", text: "Zwei Punkte der Geraden auf Gitterkreuzungen suchen." },
        { kurz: "Breite", text: `${dx} nach rechts.` },
        { kurz: "Höhe", text: `${Math.abs(dy)} nach ${runter ? "unten, also " + Z(dy) : "oben"}.` },
        { kurz: "Teilen", text: `$m = ${Z(dy)} : ${dx} = ${mT(p, q)}$` },
      ],
      einsicht: "Höhe durch Breite: Die Breite steht immer unten im Bruch.",
      mitnehmen: "Ich zähle erst nach rechts, dann nach oben oder unten, und teile Höhe durch Breite.",
    },
    geogebra: { ...z.fertig(K.sicht), achsen: { x: "x", y: "y" } }, schritte,
  });
}

function stAblesen(a) {
  const { p, q, m, b, form } = a.sok;
  const z = Zeichnung(), K = ksZ(z, ...fenster([0, q, -1], [b, b + p]));
  gerade(z, "gerade", p, q, b, "gold", true);
  punkt(z, "B", 0, b, "wasser", false, "");
  const D = dreieckZ(z, "d", 0, b, q, p, K);
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Die Gleichung einer linearen Funktion hat die Form $y = m \\cdot x + b$. Die Steigung m ist die Zahl, die mit x malgenommen wird.` },
  ];
  if (form !== "normal") schritte.push(
    { id: "ordnen", typ: "wahl", text: form === "vorn" ? "Hier steht die Zahl ohne x vorn. Welche Gleichung ist dieselbe, nur geordnet?" : "Hier wird ein ganzer Term durch 2 geteilt. Welche Gleichung ist dieselbe?",
      optionen: [
        { text: `$y = ${termT(p, q, b)}$`, richtig: true },
        { text: `$y = ${termT(Math.round(b * q), q, p / q)}$`, hinweis: "Nur die Zahl, die mit x malgenommen wird, steht vor dem x. Die Zahl ohne x bleibt ohne x." },
        { text: `$y = ${termT(-p, q, b)}$`, hinweis: "Das Vorzeichen vor dem x-Glied gehört dazu und bleibt beim Umstellen." },
      ].filter((o, i, l) => l.findIndex((x) => x.text === o.text) === i),
      tipps: ["Das x-Glied nimmt sein Vorzeichen mit."], richtig: `${lob()} Geordnet: $y = ${termT(p, q, b)}$.` });
  schritte.push(
    { id: "m", typ: "zahl", text: "Welche Zahl steht vor dem x? Das ist die Steigung m.",
      loesung: m, toleranz: EX, falsch: "Die Zahl, die mit x malgenommen wird, samt Vorzeichen.", fehler: fehlerVon(a, "m", m),
      tipps: [`In $y = ${termT(p, q, b)}$ steht vor dem x die Zahl $${mT(p, q)}$.`], richtig: `${lob()} $m = ${mT(p, q)}$.` },
    { id: "bild", typ: "zahl", text: `Prüfen wir das am Graphen. Er schneidet die y-Achse bei [[b|B]] $= ${Z(b)}$. Gehe von dort ${q} nach rechts. Wie weit musst du nach oben gehen, um wieder auf der Geraden zu landen? Nach unten zählt negativ.`,
      loesung: p, toleranz: GANZ, falsch: `Rechne $${q} \\cdot ${mTK(p, q)}$.`,
      fehler: fehlerAus([{ wert: -p, text: m < 0 ? "Bei negativer Steigung geht es nach unten." : "Bei positiver Steigung geht es nach oben." }], p, GANZ),
      tipps: [`$${q} \\cdot ${mTK(p, q)} = ${Z(p)}$`], richtig: `${lob()} ${q} nach rechts, ${Math.abs(p)} nach ${p < 0 ? "unten" : "oben"}: Das [[Steigungsdreieck|dH]] bestätigt $m = ${mT(p, q)}$.`, zeigeNachRichtig: ["B", ...D] },
    schluss(`In $y = m \\cdot x + b$ ist m die Zahl vor dem x, mit ihrem Vorzeichen. Hier ist $m = ${mT(p, q)}$.`));
  return gespraechL(a, {
    titel: "Steigung aus der Gleichung", gegeben: `$y = ${termT(p, q, b)}$`,
    vorwissen: ["$y = m \\cdot x + b$", "m: Steigung, b: y-Achsenabschnitt"],
    merkzettel: [{ begriff: "y = m · x + b", text: "m ist der Faktor vor dem x (mit Vorzeichen), b ist die Zahl ohne x." }],
    selbst: [F(a, "m", "m", "Steigung $m$")],
    hefteintrag: `$y = ${termT(p, q, b)}$\n\nSteigung $m = ${mT(p, q)}$, y-Achsenabschnitt $b = ${Z(b)}$`,
    rueckblick: {
      titel: "Die Zahl vor dem x", frage: "Wo steht die Steigung in der Gleichung?",
      schritte: [
        { kurz: "Ordnen", text: `$y = ${termT(p, q, b)}$` },
        { kurz: "Ablesen", text: `Vor dem x steht $${mT(p, q)}$.` },
        { kurz: "Prüfen", text: `${q} nach rechts, ${Math.abs(p)} nach ${p < 0 ? "unten" : "oben"}.` },
      ],
      einsicht: "Die Steigung ist der Faktor vor dem x, das Vorzeichen gehört dazu.",
      mitnehmen: "Ich ordne zu $y = m \\cdot x + b$ und lese m mit Vorzeichen ab.",
    },
    geogebra: { ...z.fertig(K.sicht), achsen: { x: "x", y: "y" } }, schritte,
  });
}

/* ================= 2 · Gleichung aufstellen ================= */
BAU["l-gleichung"] = (a) => (a.sok.art === "mPunkt" ? glMPunkt(a) : a.sok.art === "zweiPunkte" ? glZweiPunkte(a) : glGraph(a));

const MERK_B = { begriff: "y-Achsenabschnitt", text: "b ist der y-Wert bei x = 0. Dort schneidet die Gerade die y-Achse." };
const glOptionen = (p, q, b) => [
  { text: `$y = ${termT(p, q, b)}$`, richtig: true },
  { text: `$y = ${termT(p, q, -b)}$`, hinweis: "Schau noch einmal auf das Vorzeichen von b." },
  { text: `$y = ${termT(Math.round(b * q), q, p / q)}$`, hinweis: "m und b sind vertauscht. Die Steigung steht vor dem x." },
].filter((o, i, l) => l.findIndex((x) => x.text === o.text) === i);

function glMPunkt(a) {
  const { p, q, m, b, xP, yP } = a.sok, mx = r6(m * xP), tol = tolM(q);
  const z = Zeichnung(), K = ksZ(z, ...fenster([xP], [yP, b]));
  punkt(z, "P", xP, yP);
  gerade(z, "gerade", p, q, b, "gold", false);
  punkt(z, "B", 0, b, "wasser", false, "b");
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Die Steigung kennen wir schon: $m = ${mT(p, q)}$. Es fehlt b. Dafür nutzen wir den Punkt [[P|P]]: Er liegt auf der Geraden, also erfüllt er die Gleichung.` },
    { id: "mx", typ: "zahl", text: `Setze P ein: $${Z(yP)} = ${mT(p, q)} \\cdot ${ZK(xP)} + b$. Was ergibt $${mT(p, q)} \\cdot ${ZK(xP)}$?`,
      loesung: mx, toleranz: EX, falsch: `Nimm ${Z(xP)} mit $${mT(p, q)}$ mal.`,
      fehler: fehlerAus([{ wert: -mx, text: "Achte auf die Vorzeichen: Minus mal Plus ist Minus, Minus mal Minus ist Plus." }, { wert: m + xP, text: "m wird mit x malgenommen, nicht addiert." }], mx, EX),
      tipps: [`$${mT(p, q)} \\cdot ${ZK(xP)} = ${Z(mx)}$`], richtig: `${lob()} Also $${Z(yP)} = ${Z(mx)} + b$.` },
    { id: "b", typ: "zahl", text: `Wie groß ist b? Bringe ${Z(mx)} auf die andere Seite.`,
      loesung: b, toleranz: EX, falsch: `$b = ${Z(yP)} - ${ZK(mx)}$`, fehler: fehlerVon(a, "b", b),
      tipps: [`Rechne auf beiden Seiten $${mx < 0 ? "+ " + Z(-mx) : "- " + Z(mx)}$.`], richtig: `${lob()} $b = ${Z(b)}$. Dort schneidet die [[Gerade|gerade]] die y-Achse.`, zeigeNachRichtig: ["gerade", "B"] },
    { id: "gleichung", typ: "wahl", text: "Wie heißt also die Funktionsgleichung?", optionen: glOptionen(p, q, b),
      tipps: ["Setze m und b in $y = m \\cdot x + b$ ein."], richtig: `${lob()} $y = ${termT(p, q, b)}$. Die Gerade geht durch P, wie sie soll.` },
    schluss(`Punkt einsetzen und nach b auflösen: $b = y - m \\cdot x$. Hier $y = ${termT(p, q, b)}$.`),
  ];
  return gespraechL(a, {
    titel: "Gleichung aus Steigung und Punkt", gegeben: `$m = ${mT(p, q)}$, $P(${Z(xP)} \\mid ${Z(yP)})$`,
    vorwissen: ["$y = m \\cdot x + b$", "Ein Punkt auf der Geraden erfüllt die Gleichung."],
    merkzettel: [MERK_B], selbst: [F(a, "m", "b", "$m$"), F(a, "b", "b", "$b$")],
    hefteintrag: `$${Z(yP)} = ${mT(p, q)} \\cdot ${ZK(xP)} + b$\n\n$${Z(yP)} = ${Z(mx)} + b$, also $b = ${Z(b)}$\n\n$y = ${termT(p, q, b)}$`,
    rueckblick: {
      titel: "Einsetzen und auflösen", frage: "Wie findest du b, wenn m und ein Punkt bekannt sind?",
      schritte: [
        { kurz: "Einsetzen", text: `$${Z(yP)} = ${mT(p, q)} \\cdot ${ZK(xP)} + b$` },
        { kurz: "Ausrechnen", text: `$${Z(yP)} = ${Z(mx)} + b$` },
        { kurz: "Auflösen", text: `$b = ${Z(yP)} - ${ZK(mx)} = ${Z(b)}$` },
      ],
      einsicht: "Jeder Punkt der Geraden erfüllt ihre Gleichung. Darum verrät ein Punkt das fehlende b.",
      mitnehmen: "Ich setze den Punkt ein und löse nach b auf.",
    },
    geogebra: { ...z.fertig(K.sicht), achsen: { x: "x", y: "y" } }, schritte,
  });
}

function glZweiPunkte(a) {
  const { p, q, m, b, xP, yP, xQ, yQ, dx, dy } = a.sok, mx = r6(m * xP), tol = tolM(q);
  const z = Zeichnung(), K = ksZ(z, ...fenster([xP, xQ], [yP, yQ, b]));
  punkt(z, "P", xP, yP); punkt(z, "Q", xQ, yQ);
  gerade(z, "gerade", p, q, b, "gold", false);
  punkt(z, "B", 0, b, "wasser", false, "b");
  const D = dreieckZ(z, "d", xP, yP, dx, dy, K);
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Die Gerade geht durch [[P|P]] und [[Q|Q]]. Für $y = m \\cdot x + b$ brauchen wir zuerst m, dann b.` },
    { id: "m", typ: "zahl", text: `Von P nach Q: Höhe $${Z(yQ)} - ${ZK(yP)} = ${Z(dy)}$, Breite $${Z(xQ)} - ${ZK(xP)} = ${Z(dx)}$. Wie groß ist m?`,
      loesung: m, toleranz: tol, falsch: `Teile ${Z(dy)} durch ${Z(dx)}.`, fehler: fehlerVon(a, "m", m, tol),
      tipps: [`$m = \\frac{${Z(dy)}}{${Z(dx)}}$`], richtig: `${lob()} $m = ${mT(p, q)}$, das zeigt auch das [[Steigungsdreieck|dH]].`, zeigeNachRichtig: D },
    { id: "b", typ: "zahl", text: `Nun setzen wir P ein: $${Z(yP)} = ${mT(p, q)} \\cdot ${ZK(xP)} + b = ${Z(mx)} + b$. Wie groß ist b?`,
      loesung: b, toleranz: EX, falsch: `$b = ${Z(yP)} - ${ZK(mx)}$`, fehler: fehlerVon(a, "b", b),
      tipps: [`$b = ${Z(yP)} - ${ZK(mx)}$`], richtig: `${lob()} $b = ${Z(b)}$, also $y = ${termT(p, q, b)}$.`, zeigeNachRichtig: ["gerade", "B"] },
    { id: "probe", typ: "zahl", text: `Zur Probe setzen wir Q ein: Was ergibt $${mT(p, q)} \\cdot ${ZK(xQ)} ${plusB(b)}$?`,
      loesung: yQ, toleranz: EX, falsch: "Erst malnehmen, dann b dazurechnen.",
      fehler: fehlerAus([{ wert: m * xQ - b, text: "Achte auf das Vorzeichen von b." }], yQ, EX),
      tipps: [`$${Z(r6(m * xQ))} ${plusB(b)}$`], richtig: `${lob()} Es kommt ${Z(yQ)} heraus, der y-Wert von Q. Die Gleichung stimmt.` },
    schluss(`Erst $m = \\frac{y_2 - y_1}{x_2 - x_1}$, dann einen Punkt einsetzen und b ausrechnen, zum Schluss die Probe mit dem anderen Punkt: $y = ${termT(p, q, b)}$.`),
  ];
  return gespraechL(a, {
    titel: "Gleichung aus zwei Punkten", gegeben: `$P(${Z(xP)} \\mid ${Z(yP)})$, $Q(${Z(xQ)} \\mid ${Z(yQ)})$`,
    vorwissen: ["$m = \\frac{y_2 - y_1}{x_2 - x_1}$", "Ein Punkt auf der Geraden erfüllt die Gleichung."],
    merkzettel: [MERK_M, MERK_B], selbst: [F(a, "m", "m", "$m$"), F(a, "b", "b", "$b$")],
    hefteintrag: `$m = \\frac{${Z(yQ)} - ${ZK(yP)}}{${Z(xQ)} - ${ZK(xP)}} = \\frac{${Z(dy)}}{${Z(dx)}} = ${mT(p, q)}$\n\n$${Z(yP)} = ${Z(mx)} + b$, also $b = ${Z(b)}$\n\n$y = ${termT(p, q, b)}$`,
    rueckblick: {
      titel: "Erst m, dann b", frage: "Wie wird aus zwei Punkten eine Gleichung?",
      schritte: [
        { kurz: "Steigung", text: `$m = ${Z(dy)} : ${ZK(dx)} = ${mT(p, q)}$` },
        { kurz: "Einsetzen", text: `P: $${Z(yP)} = ${Z(mx)} + b$` },
        { kurz: "Auflösen", text: `$b = ${Z(b)}$` },
        { kurz: "Probe", text: `Q erfüllt $y = ${termT(p, q, b)}$.` },
      ],
      einsicht: "Zwei Punkte legen eine Gerade fest: Sie verraten erst die Steigung und dann den Achsenabschnitt.",
      mitnehmen: "Ich rechne erst m, setze dann einen Punkt ein und mache mit dem anderen die Probe.",
    },
    geogebra: { ...z.fertig(K.sicht), achsen: { x: "x", y: "y" } }, schritte,
  });
}

function glGraph(a) {
  const { p, q, m, b, dx, dy, fw } = a.sok, tol = tolM(q);
  const z = Zeichnung(), K = ksZ(z, fw.x[0], fw.x[1], fw.y[0], fw.y[1]);
  gerade(z, "gerade", p, q, b, "gold", true);
  punkt(z, "B", 0, b, "wasser", true, "");
  punkt(z, "C", dx, b + dy, "hellgold", true, "");
  const D = dreieckZ(z, "d", 0, b, dx, dy, K);
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Für $y = m \\cdot x + b$ lesen wir am Graphen zwei Dinge ab: wo er die y-Achse schneidet und wie steil er ist.` },
    { id: "b", typ: "zahl", text: `Wo schneidet die Gerade die [[y-Achse|B]]? Das ist b.`,
      loesung: b, toleranz: GANZ, falsch: "Lies den y-Wert des Punktes auf der y-Achse ab.", fehler: fehlerVon(a, "b", b, GANZ),
      tipps: ["Der Punkt liegt auf der senkrechten Achse."], richtig: `${lob()} $b = ${Z(b)}$.` },
    { id: "breite", typ: "zahl", text: `Vom Punkt auf der y-Achse zum nächsten Gitterpunkt der Geraden: Wie viele Kästchen geht es nach rechts?`,
      loesung: dx, toleranz: GANZ, falsch: "Zähle die Kästchen waagerecht bis unter oder über den zweiten Punkt.",
      tipps: [`Es sind ${dx}.`], richtig: `${lob()} Breite ${dx}.`, zeigeNachRichtig: [D[0], D[2]] },
    { id: "hoehe", typ: "zahl", text: `Und wie weit dann nach oben? Nach unten zählt negativ.`,
      loesung: dy, toleranz: GANZ, falsch: `Zähle senkrecht. Es geht nach ${dy < 0 ? "unten" : "oben"}.`,
      fehler: fehlerAus([{ wert: -dy, text: dy < 0 ? "Es geht nach unten, die Höhe ist negativ." : "Es geht nach oben, die Höhe ist positiv." }], dy, GANZ),
      tipps: [`${Math.abs(dy)} nach ${dy < 0 ? "unten" : "oben"}.`], richtig: `${lob()} Höhe ${Z(dy)}.`, zeigeNachRichtig: [D[1], D[3]] },
    { id: "m", typ: "zahl", text: "Wie groß ist also die Steigung m?",
      loesung: m, toleranz: tol, falsch: `Teile ${Z(dy)} durch ${dx}.`, fehler: fehlerVon(a, "m", m, tol),
      tipps: [`$m = \\frac{${Z(dy)}}{${dx}}$`], richtig: `${lob()} $m = ${mT(p, q)}$, die Gleichung heißt $y = ${termT(p, q, b)}$.` },
    schluss(`b liest du an der y-Achse ab, m am Steigungsdreieck: $y = ${termT(p, q, b)}$.`),
  ];
  return gespraechL(a, {
    titel: "Gleichung vom Graphen", gegeben: "Gerade im Koordinatensystem",
    vorwissen: ["b: Schnittpunkt mit der y-Achse", "m: Höhe durch Breite"],
    merkzettel: [MERK_B, MERK_M], selbst: [F(a, "m", "m", "$m$"), F(a, "b", "b", "$b$")],
    hefteintrag: `$b = ${Z(b)}$\n\n$m = \\frac{${Z(dy)}}{${dx}} = ${mT(p, q)}$\n\n$y = ${termT(p, q, b)}$`,
    rueckblick: {
      titel: "Zwei Blicke auf den Graphen", frage: "Wie liest du die Gleichung am Graphen ab?",
      schritte: [
        { kurz: "y-Achse", text: `Schnittpunkt bei ${Z(b)}: $b = ${Z(b)}$.` },
        { kurz: "Dreieck", text: `${dx} nach rechts, ${Math.abs(dy)} nach ${dy < 0 ? "unten" : "oben"}.` },
        { kurz: "Steigung", text: `$m = ${mT(p, q)}$` },
      ],
      einsicht: "Am Graphen sieht man beide Zahlen der Gleichung: b an der y-Achse, m am Steigungsdreieck.",
      mitnehmen: "Ich lese erst b ab, dann zeichne ich ein Steigungsdreieck für m.",
    },
    geogebra: { ...z.fertig(K.sicht), achsen: { x: "x", y: "y" } }, schritte,
  });
}

/* ================= 3 · Punkte und Nullstelle ================= */
BAU["l-punkte"] = (a) => ({ probe: ptProbe, yWert: ptY, xWert: ptX, null: ptNull })[a.sok.art](a);

function ptProbe(a) {
  const { p, q, m, b, xP, yP, yEcht, liegt } = a.sok, mx = r6(m * xP);
  const z = Zeichnung(), K = ksZ(z, ...fenster([xP], [yP, yEcht, b]));
  gerade(z, "gerade", p, q, b, "gold", true);
  punkt(z, "P", xP, yP);
  punkt(z, "E", xP, yEcht, "wasser", false, "");
  z.strecke("senk", xP, 0, xP, yEcht, { farbe: "wasser", dicke: 3, strich: "gepunktet" }, false);
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Liegt [[P|P]] auf der Geraden $y = ${termT(p, q, b)}$? Wir rechnen nach, welchen y-Wert die Gerade an der Stelle $x = ${Z(xP)}$ hat.` },
    { id: "y", typ: "zahl", text: `Setze $x = ${Z(xP)}$ ein: Was ergibt $${mT(p, q)} \\cdot ${ZK(xP)} ${plusB(b)}$?`,
      loesung: yEcht, toleranz: EX, falsch: `Erst $${mT(p, q)} \\cdot ${ZK(xP)} = ${Z(mx)}$, dann ${b < 0 ? "minus " + Z(-b) : "plus " + Z(b)}.`,
      fehler: fehlerAus([{ wert: mx - b, text: "Achte auf das Vorzeichen von b." }, { wert: m * Math.abs(xP) + b, text: "x ist negativ. Setze es mit Klammer ein." }], yEcht, EX),
      tipps: [`$${Z(mx)} ${plusB(b)}$`], richtig: `${lob()} An der Stelle ${Z(xP)} hat die Gerade den [[y-Wert ${Z(yEcht)}|E]].`, zeigeNachRichtig: ["E", "senk"] },
    { id: "vergleich", typ: "wahl", text: `P hat den y-Wert ${Z(yP)}. Was folgt daraus?`,
      optionen: [
        { text: "P liegt auf der Geraden.", ...(liegt ? { richtig: true } : { hinweis: `Die Gerade hat bei $x = ${Z(xP)}$ den Wert ${Z(yEcht)}, P aber ${Z(yP)}. Das passt nicht.` }) },
        { text: "P liegt nicht auf der Geraden.", ...(!liegt ? { richtig: true } : { hinweis: `Es kommt genau ${Z(yP)} heraus, der y-Wert von P.` }) },
      ],
      tipps: ["Vergleiche die beiden y-Werte."], richtig: liegt ? "Genau: Die Werte stimmen überein." : `Genau: ${Z(yEcht)} ist nicht ${Z(yP)}. P liegt ${yP > yEcht ? "über" : "unter"} der Geraden.` },
    schluss(`Punktprobe: x einsetzen und das Ergebnis mit dem y-Wert des Punktes vergleichen. Hier ${liegt ? "liegt" : "liegt nicht"} P auf der Geraden.`),
  ];
  return gespraechL(a, {
    titel: "Punktprobe", gegeben: `$y = ${termT(p, q, b)}$, $P(${Z(xP)} \\mid ${Z(yP)})$`,
    vorwissen: ["Ein Punkt liegt auf der Geraden, wenn seine Koordinaten die Gleichung erfüllen."],
    merkzettel: [{ begriff: "Punktprobe", text: "x des Punktes einsetzen. Kommt sein y-Wert heraus, liegt er auf der Geraden." }],
    selbst: [],
    hefteintrag: `$${mT(p, q)} \\cdot ${ZK(xP)} ${plusB(b)} = ${Z(yEcht)}$\n\n${liegt ? `$${Z(yEcht)} = ${Z(yP)}$: P liegt auf der Geraden.` : `$${Z(yEcht)} \\neq ${Z(yP)}$: P liegt nicht auf der Geraden.`}`,
    rueckblick: {
      titel: "Einsetzen und vergleichen", frage: "Wie prüfst du, ob ein Punkt auf einer Geraden liegt?",
      schritte: [
        { kurz: "Einsetzen", text: `$x = ${Z(xP)}$ ergibt $y = ${Z(yEcht)}$.` },
        { kurz: "Vergleichen", text: `P hat den y-Wert ${Z(yP)}.` },
        { kurz: "Folgern", text: liegt ? "Gleich: P liegt auf der Geraden." : "Verschieden: P liegt nicht auf der Geraden." },
      ],
      einsicht: "Die Gerade besteht genau aus den Punkten, deren Koordinaten die Gleichung erfüllen.",
      mitnehmen: "Ich setze x ein und vergleiche mit y.",
    },
    geogebra: { ...z.fertig(K.sicht), achsen: { x: "x", y: "y" } }, schritte,
  });
}

function ptY(a) {
  const { p, q, m, b, x, y } = a.sok, mx = r6(m * x);
  const z = Zeichnung(), K = ksZ(z, ...fenster([x], [y, b]));
  gerade(z, "gerade", p, q, b, "gold", true);
  z.strecke("senk", x, 0, x, y, { farbe: "wasser", dicke: 3, strich: "gepunktet" }, true);
  punkt(z, "X", x, 0, "wasser", true, "");
  punkt(z, "P", x, y, "hellgold", false, "");
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Gesucht ist der y-Wert der Geraden $y = ${termT(p, q, b)}$ an der [[Stelle x = ${Z(x)}|X]]. Wir setzen ein und rechnen.` },
    { id: "mx", typ: "zahl", text: `Erst das x-Glied: Was ergibt $${mT(p, q)} \\cdot ${ZK(x)}$?`,
      loesung: mx, toleranz: EX, falsch: "Achte auf die Vorzeichen beim Malnehmen.",
      fehler: fehlerAus([{ wert: -mx, text: "Minus mal Plus ist Minus, Minus mal Minus ist Plus." }, { wert: m + x, text: "m wird mit x malgenommen, nicht addiert." }], mx, EX),
      tipps: [`$${mT(p, q)} \\cdot ${ZK(x)} = ${Z(mx)}$`], richtig: `${lob()} $${Z(mx)}$.` },
    { id: "y", typ: "zahl", text: `Nun noch b: Was ergibt $${Z(mx)} ${plusB(b)}$?`,
      loesung: y, toleranz: EX, falsch: `Rechne $${Z(mx)} ${plusB(b)}$.`, fehler: fehlerVon(a, "y", y),
      tipps: ["Rechne wie auf der Zahlengeraden."], richtig: `${lob()} $y = ${Z(y)}$. Der [[Punkt|P]] $(${Z(x)} \\mid ${Z(y)})$ liegt auf der Geraden.`, zeigeNachRichtig: ["P"] },
    schluss(`x einsetzen, erst malnehmen, dann b dazurechnen: Für $x = ${Z(x)}$ ist $y = ${Z(y)}$.`),
  ];
  return gespraechL(a, {
    titel: "y-Wert berechnen", gegeben: `$y = ${termT(p, q, b)}$, $x = ${Z(x)}$`,
    vorwissen: ["Punkt vor Strich", "Negative Zahlen mit Klammer einsetzen"],
    merkzettel: [{ begriff: "Funktionswert", text: "Zu jedem x gehört genau ein y: einsetzen und ausrechnen." }],
    selbst: [F(a, "y", "y", "$y$")],
    hefteintrag: `$y = ${mT(p, q)} \\cdot ${ZK(x)} ${plusB(b)} = ${Z(mx)} ${plusB(b)} = ${Z(y)}$`,
    rueckblick: {
      titel: "Einsetzen", frage: "Wie bekommst du zu einem x den y-Wert?",
      schritte: [
        { kurz: "Einsetzen", text: `$${mT(p, q)} \\cdot ${ZK(x)} ${plusB(b)}$` },
        { kurz: "Malnehmen", text: `$${Z(mx)}$` },
        { kurz: "b dazu", text: `$y = ${Z(y)}$` },
      ],
      einsicht: "Die Gleichung ist eine Rechenvorschrift: x hinein, y heraus.",
      mitnehmen: "Ich setze negative Zahlen mit Klammer ein.",
    },
    geogebra: { ...z.fertig(K.sicht), achsen: { x: "x", y: "y" } }, schritte,
  });
}

function ptX(a) {
  const { p, q, m, b, x, y } = a.sok, rest = r6(y - b);
  const z = Zeichnung(), K = ksZ(z, ...fenster([x], [y, b]));
  gerade(z, "gerade", p, q, b, "gold", true);
  z.strecke("waag", 0, y, x, y, { farbe: "wasser", dicke: 3, strich: "gepunktet" }, true);
  punkt(z, "Y", 0, y, "wasser", true, "");
  punkt(z, "P", x, y, "hellgold", false, "");
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Diesmal kennen wir den [[y-Wert ${Z(y)}|Y]] und suchen das x. Wir setzen y ein und lösen die Gleichung $${Z(y)} = ${termT(p, q, b)}$.` },
    { id: "rest", typ: "zahl", text: `Bringe b auf die andere Seite: $${Z(y)} ${b < 0 ? "+ " + Z(-b) : "- " + Z(b)} = ${mxT(p, q)}$. Was steht links?`,
      loesung: rest, toleranz: EX, falsch: `Rechne $${Z(y)} ${b < 0 ? "+ " + Z(-b) : "- " + Z(b)}$.`,
      fehler: fehlerAus([{ wert: y + b, text: `b wechselt beim Rüberbringen das Vorzeichen: ${b < 0 ? "plus" : "minus"} ${Z(Math.abs(b))}.` }], rest, EX),
      tipps: ["Was auf der einen Seite addiert wird, wird auf der anderen abgezogen."], richtig: `${lob()} $${Z(rest)} = ${mxT(p, q)}$.` },
    { id: "x", typ: "zahl", text: `Nun teilen wir durch $${mT(p, q)}$. Wie groß ist x?`,
      loesung: x, toleranz: EX, falsch: `Rechne $${Z(rest)} : ${mTK(p, q)}$.`, fehler: fehlerVon(a, "x", x),
      tipps: [`$${Z(rest)} : ${mTK(p, q)} = ${Z(x)}$`], richtig: `${lob()} $x = ${Z(x)}$. [[Hier|P]] hat die Gerade den Wert ${Z(y)}.`, zeigeNachRichtig: ["P"] },
    { id: "probe", typ: "zahl", text: `Probe: Was ergibt $${mT(p, q)} \\cdot ${ZK(x)} ${plusB(b)}$?`,
      loesung: y, toleranz: EX, falsch: "Erst malnehmen, dann b dazurechnen.", tipps: [`$${Z(r6(m * x))} ${plusB(b)}$`],
      richtig: `${lob()} Es kommt ${Z(y)} heraus. Das x stimmt.` },
    schluss(`y einsetzen, b auf die andere Seite bringen, durch m teilen: $x = ${Z(x)}$.`),
  ];
  return gespraechL(a, {
    titel: "x zu einem y-Wert", gegeben: `$y = ${termT(p, q, b)}$, $y = ${Z(y)}$`,
    vorwissen: ["Gleichungen lösen: auf beiden Seiten dasselbe rechnen"],
    merkzettel: [{ begriff: "Umkehraufgabe", text: "y gegeben: einsetzen, b abziehen, durch m teilen." }],
    selbst: [F(a, "x", "x", "$x$")],
    hefteintrag: `$${Z(y)} = ${termT(p, q, b)}$\n\n$${Z(rest)} = ${mxT(p, q)}$\n\n$x = ${Z(x)}$`,
    rueckblick: {
      titel: "Rückwärts rechnen", frage: "Wie findest du das x zu einem y-Wert?",
      schritte: [
        { kurz: "Einsetzen", text: `$${Z(y)} = ${termT(p, q, b)}$` },
        { kurz: "b weg", text: `$${Z(rest)} = ${mxT(p, q)}$` },
        { kurz: "Teilen", text: `$x = ${Z(x)}$` },
        { kurz: "Probe", text: `$${mT(p, q)} \\cdot ${ZK(x)} ${plusB(b)} = ${Z(y)}$` },
      ],
      einsicht: "Rückwärts rechnet man in umgekehrter Reihenfolge: erst b weg, dann durch m teilen.",
      mitnehmen: "Ich löse nach x auf und mache die Probe.",
    },
    geogebra: { ...z.fertig(K.sicht), achsen: { x: "x", y: "y" } }, schritte,
  });
}

function ptNull(a) {
  const { p, q, m, b, x } = a.sok;
  const z = Zeichnung(), K = ksZ(z, ...fenster([x], [b]));
  gerade(z, "gerade", p, q, b, "gold", true);
  punkt(z, "B", 0, b, "wasser", true, "");
  punkt(z, "N", x, 0, "hellgold", false, "N");
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Gesucht ist die Nullstelle von $y = ${termT(p, q, b)}$: die Stelle, an der die [[Gerade|gerade]] die x-Achse schneidet.` },
    { id: "was", typ: "wahl", text: "Was gilt an der Nullstelle?",
      optionen: [
        { text: "$y = 0$", richtig: true },
        { text: "$x = 0$", hinweis: "Bei x = 0 schneidet die Gerade die y-Achse. Das ist b." },
        { text: `$y = ${Z(b)}$`, hinweis: "Das ist der y-Achsenabschnitt. Auf der x-Achse ist y = 0." },
      ],
      tipps: ["Jeder Punkt auf der x-Achse hat die Höhe 0."], richtig: `${lob()} Auf der x-Achse ist $y = 0$.` },
    { id: "rest", typ: "zahl", text: `Also $0 = ${termT(p, q, b)}$. Bringe $${Z(b)}$ auf die andere Seite: $${mxT(p, q)} = \\;?$`,
      loesung: -b, toleranz: EX, falsch: "Beim Rüberbringen wechselt das Vorzeichen.",
      fehler: fehlerAus([{ wert: b, text: `b wechselt beim Rüberbringen das Vorzeichen.` }], -b, EX),
      tipps: [`Auf beiden Seiten $${b < 0 ? "+ " + Z(-b) : "- " + Z(b)}$.`], richtig: `${lob()} $${mxT(p, q)} = ${Z(-b)}$.` },
    { id: "x", typ: "zahl", text: `Teile durch $${mT(p, q)}$. Wo liegt die Nullstelle?`,
      loesung: x, toleranz: EX, falsch: `Rechne $${Z(-b)} : ${mTK(p, q)}$.`, fehler: fehlerVon(a, "x", x),
      tipps: [`$${Z(-b)} : ${mTK(p, q)} = ${Z(x)}$`], richtig: `${lob()} Die [[Nullstelle|N]] ist $x = ${Z(x)}$.`, zeigeNachRichtig: ["N"] },
    schluss(`Nullstelle: $y = 0$ setzen und nach x auflösen. Hier $x = ${Z(x)}$.`),
  ];
  return gespraechL(a, {
    titel: "Nullstelle", gegeben: `$y = ${termT(p, q, b)}$`,
    vorwissen: ["Auf der x-Achse ist y = 0.", "Gleichungen lösen"],
    merkzettel: [{ begriff: "Nullstelle", text: "Die Stelle x, an der y = 0 ist. Dort schneidet der Graph die x-Achse." }],
    selbst: [F(a, "x", "x", "Nullstelle $x$")],
    hefteintrag: `$0 = ${termT(p, q, b)}$\n\n$${Z(-b)} = ${mxT(p, q)}$\n\n$x = ${Z(x)}$`,
    rueckblick: {
      titel: "y gleich 0", frage: "Wie findest du die Nullstelle?",
      schritte: [
        { kurz: "Ansatz", text: `$0 = ${termT(p, q, b)}$` },
        { kurz: "b weg", text: `$${mxT(p, q)} = ${Z(-b)}$` },
        { kurz: "Teilen", text: `$x = ${Z(x)}$` },
      ],
      einsicht: "Die Nullstelle ist eine Umkehraufgabe mit y = 0.",
      mitnehmen: "Ich setze y = 0 und löse nach x auf.",
    },
    geogebra: { ...z.fertig(K.sicht), achsen: { x: "x", y: "y" } }, schritte,
  });
}

/* ================= 4 · Schnittpunkt ================= */
BAU["l-schnitt"] = (a) => (a.sok.art === "schnitt" ? snSchnitt(a) : snLage(a));

function snSchnitt(a) {
  const { xs, ys, m1, m2, b1, b2, dm, db } = a.sok;
  const z = Zeichnung(), K = ksZ(z, ...fenster([xs], [ys, b1, b2]));
  gerade(z, "g", m1, 1, b1, "gold", true);
  gerade(z, "h", m2, 1, b2, "wasser", true);
  punkt(z, "S", xs, ys, "hellgold", false, "S");
  const T1 = termT(m1, 1, b1), T2_ = termT(m2, 1, b2);
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Die Geraden [[g|g]]: $y = ${T1}$ und [[h|h]]: $y = ${T2_}$ kreuzen sich. Wo genau?` },
    { id: "idee", typ: "wahl", text: "Was gilt im Schnittpunkt?",
      optionen: [
        { text: "Beide Geraden haben dort dasselbe x und dasselbe y.", richtig: true },
        { text: "Dort ist x gleich y.", hinweis: "Der Schnittpunkt ist ein gemeinsamer Punkt beider Geraden. x und y müssen nicht gleich sein." },
        { text: "Dort ist $x = 0$.", hinweis: "Bei x = 0 schneiden die Geraden die y-Achse, nicht einander." },
      ],
      tipps: ["Der Schnittpunkt liegt auf beiden Geraden."], richtig: `${lob()} Darum setzen wir die Terme gleich: $${T1} = ${T2_}$.` },
    { id: "dm", typ: "zahl", text: `Bringe alle x-Glieder nach links: $${mxT(m1, 1)} ${m2 < 0 ? "+ " + mxT(-m2, 1) : "- " + mxT(m2, 1)}$. Wie viele x bleiben?`,
      loesung: dm, toleranz: GANZ, falsch: `Rechne $${Z(m1)} - ${ZK(m2)}$.`,
      fehler: fehlerAus([{ wert: m1 + m2, text: "Beim Rüberbringen wechselt das x-Glied sein Vorzeichen." }], dm, GANZ),
      tipps: [`$${Z(m1)} - ${ZK(m2)} = ${Z(dm)}$`], richtig: `${lob()} Links steht $${mxT(dm, 1)}$.` },
    { id: "db", typ: "zahl", text: `Und alle Zahlen nach rechts: $${Z(b2)} ${b1 < 0 ? "+ " + Z(-b1) : "- " + Z(b1)}$. Was steht rechts?`,
      loesung: db, toleranz: GANZ, falsch: `Rechne $${Z(b2)} - ${ZK(b1)}$.`,
      fehler: fehlerAus([{ wert: b1 + b2, text: "Beim Rüberbringen wechselt die Zahl ihr Vorzeichen." }, { wert: -db, text: "Rechne die Zahl von h minus die Zahl von g." }], db, GANZ),
      tipps: [`$${Z(b2)} - ${ZK(b1)} = ${Z(db)}$`], richtig: `${lob()} $${mxT(dm, 1)} = ${Z(db)}$.` },
    { id: "x", typ: "zahl", text: `Wie groß ist x?`,
      loesung: xs, toleranz: EX, falsch: `Teile ${Z(db)} durch ${Z(dm)}.`, fehler: fehlerVon(a, "x", xs),
      tipps: [`$${Z(db)} : ${ZK(dm)}$`], richtig: `${lob()} $x = ${Z(xs)}$.` },
    { id: "y", typ: "zahl", text: `Setze $x = ${Z(xs)}$ in g ein: Was ergibt $${Z(m1)} \\cdot ${ZK(xs)} ${plusB(b1)}$?`,
      loesung: ys, toleranz: EX, falsch: "Erst malnehmen, dann b dazurechnen.", fehler: fehlerVon(a, "y", ys),
      tipps: [`$${Z(m1 * xs)} ${plusB(b1)}$`], richtig: `${lob()} Der [[Schnittpunkt|S]] ist $S(${Z(xs)} \\mid ${Z(ys)})$. Probe mit h: $${Z(m2)} \\cdot ${ZK(xs)} ${plusB(b2)} = ${Z(ys)}$.`, zeigeNachRichtig: ["S"] },
    schluss(`Terme gleichsetzen, nach x auflösen, x in eine Gleichung einsetzen: $S(${Z(xs)} \\mid ${Z(ys)})$.`),
  ];
  return gespraechL(a, {
    titel: "Schnittpunkt berechnen", gegeben: `g: $y = ${T1}$, h: $y = ${T2_}$`,
    vorwissen: ["Gleichungen lösen", "Ein Punkt auf der Geraden erfüllt die Gleichung."],
    merkzettel: [{ begriff: "Gleichsetzen", text: "Im Schnittpunkt sind beide y-Werte gleich. Darum setzt man die beiden Terme gleich." }],
    selbst: [F(a, "x", "x", "$x$"), F(a, "y", "y", "$y$")],
    hefteintrag: `$${T1} = ${T2_}$\n\n$${mxT(dm, 1)} = ${Z(db)}$\n\n$x = ${Z(xs)}$, $y = ${Z(m1)} \\cdot ${ZK(xs)} ${plusB(b1)} = ${Z(ys)}$\n\n$S(${Z(xs)} \\mid ${Z(ys)})$`,
    rueckblick: {
      titel: "Gleichsetzen", frage: "Wie berechnest du den Schnittpunkt zweier Geraden?",
      schritte: [
        { kurz: "Gleichsetzen", text: `$${T1} = ${T2_}$` },
        { kurz: "Sortieren", text: `$${mxT(dm, 1)} = ${Z(db)}$` },
        { kurz: "x", text: `$x = ${Z(xs)}$` },
        { kurz: "y", text: `In g eingesetzt: $y = ${Z(ys)}$` },
      ],
      einsicht: "Der Schnittpunkt ist der eine Punkt, der beide Gleichungen zugleich erfüllt.",
      mitnehmen: "Ich setze gleich, löse nach x und setze x in eine der Gleichungen ein.",
    },
    geogebra: { ...z.fertig(K.sicht), achsen: { x: "x", y: "y" } }, schritte,
  });
}

function snLage(a) {
  const { fall, p, q, m, b1, p2, q2, m2, b2, umf } = a.sok;
  const z = Zeichnung(), K = ksZ(z, ...fenster([-3, 3], [b1, b2], 2.5));
  gerade(z, "g", p, q, b1, "gold", true);
  gerade(z, "h", p2, q2, b2, "wasser", fall !== "gleich");
  const hText = umf === "vorn" ? `y = ${Z(b2)} ${p2 < 0 ? "-" : "+"} ${mxT(Math.abs(p2), q2)}` : umf === "doppelt" ? `2y = ${termT(2 * p2, q2, 2 * b2)}` : `y = ${termT(p2, q2, b2)}`;
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wie liegen [[g|g]]: $y = ${termT(p, q, b1)}$ und h: $${hText}$ zueinander? Das verraten uns die Steigungen und die Achsenabschnitte.` },
    { id: "mg", typ: "zahl", text: "Welche Steigung hat g?", loesung: m, toleranz: EX, falsch: "Die Zahl vor dem x, mit Vorzeichen.",
      tipps: [`$m = ${mT(p, q)}$`], richtig: `${lob()} g hat die Steigung $${mT(p, q)}$.` },
  ];
  if (umf === "doppelt") schritte.push(
    { id: "teilen", typ: "wahl", text: `Bei h steht links 2y. Wie wird daraus $y = \\ldots$?`,
      optionen: [{ text: "Beide Seiten durch 2 teilen", richtig: true }, { text: "Nur 2y durch 2 teilen", hinweis: "Was du auf einer Seite rechnest, musst du auf der anderen auch rechnen." }, { text: "Auf beiden Seiten 2 abziehen", hinweis: "2y heißt 2 mal y. Das Gegenteil von malnehmen ist teilen." }],
      tipps: ["2y heißt 2 mal y."], richtig: `${lob()} $y = ${termT(p2, q2, b2)}$.` });
  schritte.push(
    { id: "mh", typ: "zahl", text: `Welche Steigung hat h${umf === "normal" ? "" : " in der Form $y = m \\cdot x + b$"}?`,
      loesung: m2, toleranz: EX, falsch: umf === "vorn" ? "Die Zahl vor dem x, auch wenn sie hinten steht." : "Die Zahl vor dem x, mit Vorzeichen.",
      fehler: fehlerAus(umf === "doppelt" ? [{ wert: 2 * m2, text: "Auch das x-Glied muss durch 2 geteilt werden." }] : [{ wert: b2, text: "Das ist die Zahl ohne x, also b." }], m2, EX),
      tipps: [`$y = ${termT(p2, q2, b2)}$`], richtig: `${lob()} h hat die Steigung $${mT(p2, q2)}$.` });
  if (fall !== "schneiden") schritte.push(
    { id: "bh", typ: "zahl", text: "Die Steigungen sind gleich. Jetzt entscheidet b. Wie groß ist b bei h?",
      loesung: b2, toleranz: EX, falsch: "Die Zahl ohne x, mit Vorzeichen.",
      fehler: fehlerAus(umf === "doppelt" ? [{ wert: 2 * b2, text: "Auch die Zahl muss durch 2 geteilt werden." }] : [], b2, EX),
      tipps: [`$y = ${termT(p2, q2, b2)}$`], richtig: `${lob()} $b = ${Z(b2)}$, bei g ist $b = ${Z(b1)}$.` });
  const richtig = { schneiden: 0, parallel: 1, gleich: 2 }[fall];
  const grund = ["Verschiedene Steigungen: Die Geraden schneiden sich genau einmal.", "Gleiche Steigung, verschiedenes b: Die Geraden laufen nebeneinander her.", "Gleiche Steigung und gleiches b: Es ist dieselbe Gerade."];
  schritte.push(
    { id: "lage", typ: "wahl", text: "Wie liegen die Geraden also zueinander?",
      optionen: ["Sie schneiden sich in genau einem Punkt.", "Sie sind parallel.", "Sie sind identisch."].map((t, i) => (i === richtig ? { text: t, richtig: true } : { text: t, hinweis: grund[richtig] })),
      tipps: ["Erst die Steigungen vergleichen, dann b."], richtig: `${lob()} ${grund[richtig]}`, zeigeNachRichtig: ["h"] },
    schluss(`Steigungen verschieden: ein Schnittpunkt. Steigungen gleich: parallel, oder bei gleichem b sogar identisch.`));
  return gespraechL(a, {
    titel: "Lage zweier Geraden", gegeben: `g: $y = ${termT(p, q, b1)}$, h: $${hText}$`,
    vorwissen: ["m: Steigung, b: y-Achsenabschnitt"],
    merkzettel: [{ begriff: "parallel", text: "Gleiche Steigung, verschiedenes b: kein Schnittpunkt." }],
    selbst: [],
    hefteintrag: `g: $m = ${mT(p, q)}$, $b = ${Z(b1)}$\n\nh: $y = ${termT(p2, q2, b2)}$, $m = ${mT(p2, q2)}$, $b = ${Z(b2)}$\n\n${grund[richtig]}`,
    rueckblick: {
      titel: "Erst m, dann b", frage: "Wie erkennst du, wie zwei Geraden zueinander liegen?",
      schritte: [
        { kurz: "Ordnen", text: `h: $y = ${termT(p2, q2, b2)}$` },
        { kurz: "Steigungen", text: `$${mT(p, q)}$ und $${mT(p2, q2)}$` },
        { kurz: "Achsenabschnitte", text: `$${Z(b1)}$ und $${Z(b2)}$` },
        { kurz: "Folgern", text: grund[richtig] },
      ],
      einsicht: "Die Steigung bestimmt die Richtung. Gleiche Richtung heißt: nie schneiden, außer es ist dieselbe Gerade.",
      mitnehmen: "Ich bringe beide Gleichungen in die Form $y = m \\cdot x + b$ und vergleiche.",
    },
    geogebra: { ...z.fertig(K.sicht), achsen: { x: "x", y: "y" } }, schritte,
  });
}

/* ================= 5 · Sachaufgaben ================= */
const KONTEXT = {
  /* x, y: Größe mit Artikel; xIn, yIn: Einheit nach „in“; xE, yE: Einheit hinter einer Zahl; xJe: „je …“; b mit Artikel */
  taxi: { x: "die Strecke", xIn: "km", xE: "km", xJe: "Kilometer", y: "der Preis", yIn: "Euro", yE: "€", art: "der", b: "Grundpreis", mArt: "der", m: "Preis je Kilometer", geld: true },
  kerze: { x: "die Zeit", xIn: "Stunden", xE: "Stunden", xJe: "Stunde", y: "die Höhe", yIn: "cm", yE: "cm", art: "die", b: "Anfangshöhe", mArt: "die", m: "Änderung je Stunde" },
  tank: { x: "die Zeit", xIn: "Minuten", xE: "Minuten", xJe: "Minute", y: "die Wassermenge", yIn: "Litern", yE: "Liter", art: "die", b: "Anfangsmenge", mArt: "die", m: "Änderung je Minute" },
};
const GROSS = (s) => s[0].toUpperCase() + s.slice(1);
const ohneArt = (s) => s.replace(/^(der|die|das) /, "");
/* Zeichnung im Sachzusammenhang: Achsen frei skaliert */
function sachZ(z, xMax, yMax, yMin = 0) {
  const sx = nett(xMax / 8), sy = nett((yMax - yMin) / 8);
  const x0 = -0.12 * xMax, x1 = 1.12 * xMax, y0 = Math.min(yMin, 0) - 0.12 * (yMax - yMin), y1 = yMax + 0.12 * (yMax - yMin);
  return ksZ(z, x0, x1, y0, y1, { sx, sy, frei: true, rand: 2 });
}

BAU["l-sach"] = (a) => (a.sok.K === "tarif" ? sachTarif(a) : sachEine(a));

function sachEine(a) {
  const s = a.sok, C = KONTEXT[s.K], { m, b, x, y } = s;
  const W = C.geld ? G2 : Z;                                           // Werte in y-Einheit
  const yEnde = s.K === "kerze" ? b : s.K === "tank" ? Math.max(b, y) : Math.max(y, b + m * 1.2 * x);
  const xEnde = s.K === "kerze" ? s.dauer : s.K === "tank" ? Math.max(x, 1) : x * 1.2;
  const z = Zeichnung(), K = sachZ(z, xEnde, yEnde);
  z.obj("gerade", `Segment((0,${k6(b)}),(${k6(xEnde)},${k6(b + m * xEnde)}))`, { farbe: "gold", dicke: 5 }, s.frage !== "gleichung");
  punkt(z, "B", 0, b, "wasser", true, "");
  punkt(z, "P", x, y, "hellgold", false, "");
  const mE = `${C.yE} je ${C.xJe}`, dasB = `${C.art} ${C.b}`;
  const gl = `y = ${Z(m)}x + ${Z(b)}`;
  const einleitung = { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Hier steckt eine lineare Funktion: x ist ${C.x} in ${C.xIn}, y ist ${C.y} in ${C.yIn}. ${GROSS(C.art)} [[${C.b}|B]] ist das, was bei $x = 0$ schon da ist.` };
  const bStep = { id: "b", typ: "zahl", text: `Was ist bei $x = 0$ schon da? Das ist b.`, loesung: b, toleranz: EX, falsch: `${GROSS(dasB)}.`,
    fehler: fehlerAus([{ wert: m, text: `Das ist ${C.mArt} ${C.m}, also m.` }, { wert: 0, text: `Auch bei $x = 0$ ist schon etwas da: ${dasB}.` }], b, EX),
    tipps: [`${GROSS(dasB)} beträgt $${W(b)}$ ${C.yE}.`], richtig: `${lob()} $b = ${W(b)}$.` };
  const mStep = { id: "m", typ: "zahl", text: `Was ändert sich je ${C.xJe}? Das ist m.${m < 0 ? " Wird es weniger, ist m negativ." : ""}`, loesung: m, toleranz: EX, falsch: `${GROSS(C.mArt)} ${C.m}.`,
    fehler: fehlerAus([{ wert: -m, text: m < 0 ? "Es wird weniger. Dann ist m negativ." : "Es wird mehr. Dann ist m positiv." }, { wert: b, text: `Das ist ${dasB}, also b.` }], m, EX),
    tipps: [`$${Z(Math.abs(m))}$ ${mE}, ${m < 0 ? "weniger" : "mehr"}.`], richtig: `${lob()} $m = ${Z(m)}$, also $${gl}$.`, zeigeNachRichtig: ["gerade"] };
  let schritte, selbst, heft, rb;
  if (s.frage === "gleichung") {
    schritte = [einleitung, bStep, mStep, schluss(`Was am Anfang da ist, ist b, was je Einheit dazukommt oder wegfällt, ist m: $${gl}$.`)];
    selbst = [F(a, "m", "m", "$m$"), F(a, "b", "b", "$b$")];
    heft = `b (${C.b}) $= ${W(b)}$\n\nm (${C.m}) $= ${Z(m)}$\n\n$${gl}$`;
    rb = [{ kurz: "Anfang", text: `$b = ${W(b)}$` }, { kurz: "Je Einheit", text: `$m = ${Z(m)}$` }, { kurz: "Gleichung", text: `$${gl}$` }];
  } else if (s.frage === "wert") {
    const mx = r6(m * x);
    schritte = [einleitung, { ...bStep, id: "b" }, mStep,
      { id: "mx", typ: "zahl", text: `Für $x = ${Z(x)}$: Was ergibt $${Z(m)} \\cdot ${Z(x)}$?`, loesung: mx, toleranz: EX, falsch: `Rechne $${Z(m)} \\cdot ${Z(x)}$.`,
        tipps: [`$${Z(m)} \\cdot ${Z(x)} = ${Z(mx)}$`], richtig: `${lob()} $${W(mx)}$ ${C.yE}.` },
      { id: "y", typ: "zahl", text: `Nun noch b dazu: Wie groß ist y?`, loesung: y, toleranz: EX, falsch: `Rechne $${Z(mx)} + ${Z(b)}$.`, fehler: fehlerVon(a, "y", y),
        tipps: [`$${Z(mx)} + ${Z(b)}$`], richtig: `${lob()} $y = ${W(y)}$ ${C.yE}.`, zeigeNachRichtig: ["P"] },
      schluss(`Erst die Gleichung $${gl}$ aufstellen, dann $x = ${Z(x)}$ einsetzen: $y = ${W(y)}$ ${C.yE}.`)];
    selbst = [F(a, "y", "y", `${GROSS(ohneArt(C.y))} in ${C.yIn}`)];
    heft = `$${gl}$\n\n$y = ${Z(m)} \\cdot ${Z(x)} + ${Z(b)} = ${W(y)}$ (${C.yE})`;
    rb = [{ kurz: "Gleichung", text: `$${gl}$` }, { kurz: "Einsetzen", text: `$x = ${Z(x)}$` }, { kurz: "Ergebnis", text: `$y = ${W(y)}$ ${C.yE}` }];
  } else {
    /* umkehr oder null: y gegeben, x gesucht */
    const rest = r6(y - b);
    const nullFall = s.frage === "null";
    schritte = [einleitung, bStep, mStep];
    if (nullFall) schritte.push({ id: "null", typ: "wahl", text: "Ganz abgebrannt heißt: Welche Höhe hat die Kerze dann?",
      optionen: [{ text: "$y = 0$", richtig: true }, { text: `$y = ${Z(b)}$`, hinweis: "Das ist die Höhe am Anfang." }, { text: "$x = 0$", hinweis: "Bei x = 0 fängt sie erst an zu brennen." }],
      tipps: ["Abgebrannt: nichts mehr übrig."], richtig: `${lob()} Wir suchen das x mit $y = 0$.` });
    schritte.push(
      { id: "rest", typ: "zahl", text: `Setze $y = ${Z(y)}$ ein: $${Z(y)} = ${Z(m)}x + ${Z(b)}$. Ziehe $${Z(b)}$ ab. Was steht links?`, loesung: rest, toleranz: EX,
        falsch: `Rechne $${Z(y)} - ${Z(b)}$.`, fehler: fehlerAus([{ wert: y + b, text: "b wird abgezogen, nicht addiert." }], rest, EX),
        tipps: [`$${Z(y)} - ${Z(b)} = ${Z(rest)}$`], richtig: `${lob()} $${Z(rest)} = ${Z(m)}x$.` },
      { id: "x", typ: "zahl", text: `Teile durch $${Z(m)}$. Wie groß ist x?`, loesung: x, toleranz: EX, falsch: `Rechne $${Z(rest)} : ${ZK(m)}$.`,
        fehler: fehlerVon(a, "x", x), tipps: [`$${Z(rest)} : ${ZK(m)} = ${Z(x)}$`], richtig: `${lob()} $x = ${Z(x)}$ ${C.xE}.`, zeigeNachRichtig: ["P"] },
      schluss(`y einsetzen, b abziehen, durch m teilen: $x = ${Z(x)}$ ${C.xE}.`));
    selbst = [F(a, "x", "x", `${GROSS(ohneArt(C.x))} in ${C.xIn}`)];
    heft = `$${gl}$\n\n$${Z(y)} = ${Z(m)}x + ${Z(b)}$\n\n$${Z(rest)} = ${Z(m)}x$, also $x = ${Z(x)}$ (${C.xE})`;
    rb = [{ kurz: "Gleichung", text: `$${gl}$` }, { kurz: "Einsetzen", text: `$y = ${Z(y)}$` }, { kurz: "Auflösen", text: `$x = ${Z(x)}$ ${C.xE}` }];
  }
  return gespraechL(a, {
    titel: "Lineare Funktion im Alltag", gegeben: `${C.b} $${W(b)}$ ${C.yE}, ${C.m} $${Z(m)}$ ${mE}`,
    vorwissen: [`b: ${C.b} (bei x = 0)`, `m: ${C.m}`],
    merkzettel: [{ begriff: "Sachaufgabe", text: "Was am Anfang da ist, ist b. Was je Einheit dazukommt oder wegfällt, ist m." }],
    selbst, hefteintrag: heft,
    rueckblick: {
      titel: "Erst die Gleichung", frage: "Wie löst du eine Sachaufgabe mit einer linearen Funktion?",
      schritte: rb,
      einsicht: "Steckt in einem Vorgang ein fester Anfangswert und ein gleichmäßiges Mehr oder Weniger, ist er eine lineare Funktion.",
      mitnehmen: "Ich suche zuerst b und m, dann rechne ich wie gewohnt.",
    },
    geogebra: { ...z.fertig(K.sicht), frei: true, achsen: { x: `${GROSS(ohneArt(C.x))} (${C.xE})`, y: `${GROSS(ohneArt(C.y))} (${C.yE})` } }, schritte,
  });
}

function sachTarif(a) {
  const { mA, bA, mB, x, y, e, ee } = a.sok, dm = mB - mA;
  const z = Zeichnung(), xEnde = Math.round(x * 1.6), K = sachZ(z, xEnde, mB * xEnde);
  z.obj("ga", `Segment((0,${bA}),(${xEnde},${bA + mA * xEnde}))`, { farbe: "gold", dicke: 5 }, true);
  z.obj("gb", `Segment((0,0),(${xEnde},${mB * xEnde}))`, { farbe: "wasser", dicke: 5 }, true);
  punkt(z, "S", x, y, "hellgold", false, "");
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Zwei Tarife, zwei Geraden: [[Tarif A|ga]] $y = ${mA}x + ${bA}$ und [[Tarif B|gb]] $y = ${mB}x$. x ist die Anzahl der ${ee}, y der Preis in Euro.` },
    { id: "idee", typ: "wahl", text: "Was bedeutet „gleich teuer“ in der Zeichnung?",
      optionen: [{ text: "Der Schnittpunkt der beiden Geraden", richtig: true }, { text: "Der Punkt auf der y-Achse", hinweis: "Dort ist x = 0, also noch kein einziger " + e + "." }, { text: "Die steilere Gerade", hinweis: "Die Steigung sagt, was jeder " + e + " kostet, nicht wann beide gleich teuer sind." }],
      tipps: ["Gleich teuer: dieselbe Anzahl, derselbe Preis."], richtig: `${lob()} Wir setzen gleich: $${mA}x + ${bA} = ${mB}x$.` },
    { id: "dm", typ: "zahl", text: `Bringe ${mA}x nach rechts: $${bA} = ${mB}x - ${mA}x$. Wie viel x sind das?`, loesung: dm, toleranz: GANZ, falsch: `Rechne $${mB} - ${mA}$.`,
      fehler: fehlerAus([{ wert: mA + mB, text: "Beim Rüberbringen wechselt das Vorzeichen: minus." }], dm, GANZ), tipps: [`$${mB} - ${mA} = ${dm}$`], richtig: `${lob()} $${bA} = ${dm}x$.` },
    { id: "x", typ: "zahl", text: `Wie groß ist x?`, loesung: x, toleranz: EX, falsch: `Rechne $${bA} : ${dm}$.`, fehler: fehlerVon(a, "x", x),
      tipps: [`$${bA} : ${dm}$`], richtig: `${lob()} Bei ${x} ${ee}n sind beide gleich teuer.` },
    { id: "y", typ: "zahl", text: `Was kostet es dann? Setze in Tarif B ein: $${mB} \\cdot ${x}$.`, loesung: y, toleranz: EX, falsch: `Rechne $${mB} \\cdot ${x}$.`, fehler: fehlerVon(a, "y", y),
      tipps: [`$${mB} \\cdot ${x} = ${y}$`], richtig: `${lob()} ${y} €. Probe mit Tarif A: $${mA} \\cdot ${x} + ${bA} = ${y}$. Das ist der [[Schnittpunkt|S]].`, zeigeNachRichtig: ["S"] },
    { id: "danach", typ: "wahl", text: `Und wer öfter als ${x}-mal geht: Welcher Tarif ist dann günstiger?`,
      optionen: [{ text: "Tarif A", richtig: true }, { text: "Tarif B", hinweis: `Rechts vom Schnittpunkt liegt die Gerade von Tarif B höher, weil jeder ${e} dort ${mB} € statt ${mA} € kostet.` }],
      tipps: ["Schau rechts vom Schnittpunkt: Welche Gerade liegt tiefer?"], richtig: `${lob()} Rechts vom Schnittpunkt liegt Tarif A tiefer. Die Grundgebühr hat sich gelohnt.` },
    schluss(`Gleich teuer heißt: Terme gleichsetzen. Bei ${x} ${ee}n kosten beide ${y} €, danach ist Tarif A günstiger.`),
  ];
  return gespraechL(a, {
    titel: "Zwei Tarife vergleichen", gegeben: `A: $y = ${mA}x + ${bA}$, B: $y = ${mB}x$`,
    vorwissen: ["Schnittpunkt: Terme gleichsetzen"],
    merkzettel: [{ begriff: "Tarifvergleich", text: "Am Schnittpunkt sind beide gleich teuer. Danach ist der Tarif mit der kleineren Steigung günstiger." }],
    selbst: [F(a, "x", "x", `Anzahl der ${ee}`), F(a, "y", "x", "Preis in €")],
    hefteintrag: `A: $y = ${mA}x + ${bA}$, B: $y = ${mB}x$\n\n$${mA}x + ${bA} = ${mB}x$\n\n$${bA} = ${dm}x$, also $x = ${x}$\n\n$y = ${mB} \\cdot ${x} = ${y}$ (€)`,
    rueckblick: {
      titel: "Gleich teuer", frage: "Ab wann lohnt sich die Grundgebühr?",
      schritte: [
        { kurz: "Gleichsetzen", text: `$${mA}x + ${bA} = ${mB}x$` },
        { kurz: "Auflösen", text: `$x = ${x}$` },
        { kurz: "Preis", text: `$y = ${y}$ €` },
        { kurz: "Deuten", text: `Ab ${x + 1} ${ee}n ist Tarif A günstiger.` },
      ],
      einsicht: "Der Schnittpunkt trennt die Bereiche, in denen mal der eine, mal der andere Tarif günstiger ist.",
      mitnehmen: "Ich setze die Terme gleich und deute den Schnittpunkt.",
    },
    geogebra: { ...z.fertig(K.sicht), frei: true, achsen: { x: `Anzahl der ${ee}`, y: "Preis (€)" } }, schritte,
  });
}

/* ================= 6 · gemischt ================= */
BAU["l-mix"] = (a) => BAU[a.herkunft](a);

})(typeof window !== "undefined" ? window : globalThis);
