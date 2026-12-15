/* =====================================================================
   SOKRATISCHER TRAINER · Brüche (Klasse 6)
   Baukästen je Station (b-…); Helfer aus sokrates-trainer.js.
   Die Stationen liefern in ihrer Aufgabe  sok  mit den gewürfelten Größen
   (trainer-bau/stationen_b.js). Zeichnungen: Bruchstreifen, Kreis,
   Kästchen und Flächenmodell, alle mit der Breite 8 als „ein Ganzes“.
   ===================================================================== */
(function (g) {
"use strict";
const S = g.TrainerSokrates;
if (!S) return;
const { BAU, frage, feld, fehlerAus, gespraech, Zeichnung, fr, frRoh, lob, GANZ } = S;

const TB = 2e-6;                                   // Toleranz für Brüche (exakt)
const ggt = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const kgv = (a, b) => (a * b) / ggt(a, b);
const fq = (z, n) => (n === 1 ? String(z) : frRoh(z, n));          // ungekürzt
/* z/n ausgeschrieben: ungekürzt, gekürzt, gemischt */
function kette(z, n) {
  const g = ggt(z, n), zz = z / g, nn = n / g;
  let s = fq(z, n);
  if (g > 1) s += ` = ${fr(z, n)}`;
  if (nn > 1 && zz > nn) s += ` = ${Math.floor(zz / nn)}${frRoh(zz % nn, nn)}`;
  return s;
}
const TEL = { 2: "Halbe", 3: "Drittel", 4: "Viertel", 5: "Fünftel", 6: "Sechstel", 7: "Siebtel", 8: "Achtel", 9: "Neuntel", 10: "Zehntel", 11: "Elftel", 12: "Zwölftel" };
const tel = (n) => TEL[n] || `Teile mit dem Nenner ${n}`;
const fe = (liste, loesung, tol = GANZ) => fehlerAus(liste, loesung, tol);
const ohneDoppelte = (opt) => opt.filter((o, i) => opt.findIndex((x) => x.text === o.text) === i);
const MERK = {
  bruch: { begriff: "Bruch", text: "Der Nenner sagt, in wie viele gleich große Teile das Ganze zerlegt ist, der Zähler, wie viele davon genommen werden." },
  erweitern: { begriff: "Erweitern, Kürzen", text: "Zähler und Nenner mit derselben Zahl malnehmen oder durch dieselbe Zahl teilen. Der Wert bleibt gleich." },
  gleichnamig: { begriff: "gleichnamig", text: "Brüche mit gleichem Nenner. Den kleinsten gemeinsamen Nenner findest du unter den Vielfachen des größeren Nenners." },
  mal: { begriff: "Mal und Geteilt", text: "Zähler mal Zähler, Nenner mal Nenner. Geteilt durch einen Bruch: mit dem Kehrbruch malnehmen." },
};

/* ---------- Zeichnungen ---------- */
const W = 8;
/* Streifen der Breite W ab Höhe y: n Teile, die Teile [ab, ab + k) gefärbt.
   Namen: <name>Rahmen, <name>Teile, <name>Voll, <name>Text; fein = feinere Teilung (<name>Fein, verborgen) */
function streifenZ(z, name, n, k, y, o = {}) {
  const w = W / n, ab = o.ab || 0, an = o.an !== false, h = o.h || 1;
  if (k > 0) z.liste(name + "Voll", [z.eck(ab * w, y, (ab + k) * w, y + h)], { farbe: o.farbe || "gold", dicke: 1, fuellung: 0.6 }, o.vollAn ?? an);
  z.obj(name + "Rahmen", z.eck(0, y, W, y + h), { farbe: "matt", dicke: 3, fuellung: 0 }, an);
  if (n > 1 && n <= 60) {
    const lin = [];
    for (let j = 1; j < n; j++) lin.push(z.seg(j * w, y, j * w, y + h));
    z.liste(name + "Teile", lin, { farbe: "matt", dicke: n > 24 ? 1 : 2 }, an);
  }
  if (o.fein && o.fein > n && o.fein <= 60) {
    const lin = [], wf = W / o.fein;
    for (let j = 1; j < o.fein; j++) if (Math.abs((j * wf) / w - Math.round((j * wf) / w)) > 1e-9) lin.push(z.seg(j * wf, y, j * wf, y + h));
    z.liste(name + "Fein", lin, { farbe: "leucht", dicke: 1, strich: "gestrichelt" }, false);
  }
  if (o.text) z.text(name + "Text", o.text, -1.6, y + h / 2 - 0.3, o.farbe === "wasser" ? "wasser" : o.farbe === "kupfer" ? "kupfer" : "hellgold", an);
}
/* nur die Namen, die es in der Zeichnung gibt */
const da = (z, namen) => namen.filter((nm) => z.befehle.some((b) => b.startsWith(nm + "=")));
const STREIFEN_SICHT =(zeilen, abstand = 1.6) => [-2, W + 0.5, -0.6, (zeilen - 1) * abstand + 1.6];

/* ================= 1 · Anteile ================= */
BAU["b-anteil"] = (a) => (a.sok.v === "bild" ? anteilBild(a) : a.sok.v === "menge" ? anteilMenge(a) : anteilRueck(a));

function anteilBild(a) {
  const { form, n, k, zeilen, spalten, voll } = a.sok, g = ggt(k, n);
  const z = Zeichnung(), alle = [], gef = [];
  let sicht;
  if (form === "kreis") {
    const r = 3, P = (w) => `(${(r * Math.cos((w * Math.PI) / 180)).toFixed(3)},${(r * Math.sin((w * Math.PI) / 180)).toFixed(3)})`;
    for (let j = 0; j < n; j++) {
      const sek = `CircularSector((0,0),${P(90 - (360 * (j + 1)) / n)},${P(90 - (360 * j) / n)})`;
      alle.push(sek); if (voll.includes(j)) gef.push(sek);
    }
    sicht = [-4.2, 4.2, -3.6, 3.6];
  } else if (form === "raster") {
    for (let r = 0; r < zeilen; r++) for (let c = 0; c < spalten; c++) {
      const e = z.eck(c, zeilen - 1 - r, c + 1, zeilen - r);
      alle.push(e); if (voll.includes(r * spalten + c)) gef.push(e);
    }
    sicht = [-0.8, spalten + 0.8, -0.8, zeilen + 0.8];
  } else {
    const w = W / n;
    for (let j = 0; j < n; j++) { const e = z.eck(j * w, 0, (j + 1) * w, 1.4); alle.push(e); if (j < k) gef.push(e); }
    sicht = [-0.6, W + 0.6, -1.4, 2.8];
  }
  z.liste("gefaerbt", gef, { farbe: "gold", dicke: 1, fuellung: 0.6 }, true);
  z.liste("ganzes", alle, { farbe: "matt", dicke: 3, fuellung: 0 }, true);
  const nenOpt = ohneDoppelte([
    { text: `${n}: die Anzahl aller Teile`, richtig: true },
    { text: `${k}: die gefärbten Teile`, hinweis: "Die gefärbten Teile zählt der Zähler, oben auf dem Bruchstrich." },
    { text: `${n - k}: die leeren Teile`, hinweis: `Im Nenner stehen <b>alle</b> Teile, also auch die gefärbten.`.replace(/<\/?b>/g, "") },
  ]);
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Vor dir liegt [[ein Ganzes|ganzes]]. Ein Teil davon ist [[gefärbt|gefaerbt]].\n\nWelcher Anteil ist das? Dafür zählen wir zweimal.` },
    { id: "alle", typ: "zahl", text: "In wie viele Teile ist das Ganze zerlegt? Zähle alle Teile.",
      loesung: n, toleranz: GANZ, falsch: "Zähle noch einmal sorgfältig, Teil für Teil.",
      fehler: fe([{ wert: k, text: "Das sind nur die gefärbten Teile. Zähle alle, auch die leeren." }, { wert: n - k, text: "Das sind nur die leeren Teile. Zähle auch die gefärbten mit." }], n),
      tipps: ["Fang an einer Stelle an und zähle der Reihe nach."],
      richtig: `${lob()} ${n} Teile, und alle sind gleich groß. Nur dann darf man einen Bruch hinschreiben.` },
    { id: "gefaerbt", typ: "zahl", text: "Wie viele Teile sind gefärbt?",
      loesung: k, toleranz: GANZ, falsch: "Zähle nur die gefärbten Teile.",
      fehler: fe([{ wert: n - k, text: "Das sind die leeren Teile. Zähle die gefärbten." }, { wert: n, text: "Das sind alle Teile. Gefragt sind nur die gefärbten." }], k),
      tipps: ["Zeige mit dem Finger auf jeden gefärbten Teil."], richtig: `${lob()} ${k} von ${n} Teilen.` },
    { id: "nenner", typ: "wahl", text: "Welche Zahl kommt in den Nenner, also unter den Bruchstrich?", optionen: nenOpt,
      tipps: ["Der Nenner nennt, in wie viele Teile das Ganze zerlegt wurde."], richtig: `Genau. Unten steht ${n}, oben ${k}.` },
    { id: "anteil", typ: "zahl", text: "Wie heißt also der gefärbte Anteil? Schreibe ihn als Bruch, etwa 3/8.",
      loesung: k / n, toleranz: TB, falsch: `Oben die gefärbten Teile, unten alle Teile.`,
      fehler: fehlerAus(feld(a, "anteil").fallen, k / n, TB),
      tipps: [`Zähler ${k}, Nenner ${n}.`],
      richtig: `${lob()} Der Anteil ist $${fq(k, n)}$${g > 1 ? `. Gekürzt ist das $${fr(k, n)}$` : ""}.` },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Erst alle gleich großen Teile zählen, das ist der Nenner. Dann die gefärbten, das ist der Zähler. $$\\text{Anteil} = ${fq(k, n)}$$ Schreibe dir den Hefteintrag ab.` },
  ];
  return gespraech(a, {
    titel: "Welcher Anteil ist gefärbt?", gegeben: `${form === "kreis" ? "Kreis" : form === "raster" ? "Rechteck aus Kästchen" : "Streifen"}, ein Teil gefärbt`,
    vorwissen: ["Zählen", "Gleich große Teile erkennen"], merkzettel: [MERK.bruch],
    selbst: [frage(feld(a, "anteil"), "alle", { kurz: "Gefärbter Anteil (als Bruch)", tol: TB })],
    hefteintrag: `Das Ganze hat ${n} gleich große Teile, ${k} davon sind gefärbt.\n\nAnteil: $${kette(k, n)}$\n\nNenner = alle Teile, Zähler = gefärbte Teile`,
    rueckblick: {
      titel: "Zweimal zählen", frage: "Wie liest man einen Anteil aus einem Bild ab?",
      schritte: [
        { kurz: "Alle zählen", text: `Das Ganze hat ${n} gleich große Teile. Diese Zahl wird der Nenner.` },
        { kurz: "Gefärbte zählen", text: `${k} Teile sind gefärbt. Diese Zahl wird der Zähler.` },
        { kurz: "Hinschreiben", text: `Der Anteil ist $${fq(k, n)}$${g > 1 ? `, gekürzt $${fr(k, n)}$` : ""}.` },
      ],
      einsicht: "Ein Bruch beschreibt einen Anteil: $$\\frac{\\text{gefärbte Teile}}{\\text{alle Teile}}$$ Die Teile müssen gleich groß sein.",
      mitnehmen: "Ich zähle zuerst alle Teile, dann die gefärbten. Im Nenner stehen immer alle.",
    },
    geogebra: z.fertig(sicht), schritte,
  });
}

const EINHEIT = { geld: "€", klasse: "Kinder", zeit: "min", weg: "km", liter: "ml", karten: "Karten", buch: "Seiten", strecke: "km" };
function anteilMenge(a) {
  const { n, z: k, G, g: art } = a.sok, teil = G / n, w = teil * k, E = EINHEIT[art] || "";
  const z = Zeichnung();
  streifenZ(z, "str", n, k, 0, { vollAn: false, h: 1.4 });
  z.text("ganzText", `\\text{das Ganze: } ${G}\\text{ ${E}}`, 2.2, 1.8, "creme", true, true);
  const tw = W / n, werte = [];
  for (let j = 0; j < n; j++) werte.push(`Text("${teil}",(${(j * tw + tw / 2 - 0.12 * String(teil).length).toFixed(3)},0.5),false,true)`);
  z.liste("teilWerte", werte, { farbe: "creme" }, false);
  const anzOpt = ohneDoppelte([
    { text: `${k} Teile`, richtig: true },
    { text: `${n} Teile`, hinweis: `${n} Teile wären das Ganze, also $${frRoh(n, n)}$. Der Zähler sagt, wie viele du nimmst.` },
    { text: "1 Teil", hinweis: `Ein Teil ist $${frRoh(1, n)}$. Du brauchst $${frRoh(k, n)}$.` },
  ]);
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Gesucht ist $${frRoh(k, n)}$ von ${G} ${E}.\n\nDer [[Streifen|strRahmen]] ist das Ganze: ${G} ${E}. Wir gehen in zwei Schritten vor.` },
    { id: "teile", typ: "wahl", text: "In wie viele gleich große Teile zerlegst du das Ganze?",
      optionen: ohneDoppelte([
        { text: `In ${n} Teile, so wie der Nenner sagt`, richtig: true },
        { text: `In ${k} Teile, so wie der Zähler sagt`, hinweis: "Der Zähler sagt, wie viele Teile du nimmst. Zerlegt wird nach dem Nenner." },
        { text: `In ${G} Teile`, hinweis: `Der Nenner ${n} sagt: Das Ganze kommt in ${n} gleich große Teile, nicht in ${G}.` },
      ]),
      tipps: ["Unten auf dem Bruchstrich steht, in wie viele Teile das Ganze zerlegt wird."], richtig: `${lob()} Der [[Streifen|strTeile]] hat ${n} Teile.` },
    { id: "einTeil", typ: "zahl", text: `Wie viel ist ein Teil, also $${frRoh(1, n)}$ von ${G} ${E}?`,
      loesung: teil, toleranz: GANZ, falsch: `Verteile ${G} ${E} gleichmäßig auf ${n} Teile.`,
      fehler: fe([{ wert: G * n, text: "Ein Teil ist kleiner als das Ganze. Teile durch den Nenner." }, { wert: G - n, text: "Teilen, nicht abziehen." }], teil),
      tipps: [`${G} : ${n} = ?`], richtig: `${lob()} Jeder Teil ist ${teil} ${E}.`, zeigeNachRichtig: ["teilWerte"] },
    { id: "anzahl", typ: "wahl", text: `Wie viele solcher Teile brauchst du für $${frRoh(k, n)}$?`, optionen: anzOpt,
      tipps: ["Der Zähler, oben auf dem Bruchstrich, sagt es."], richtig: `Genau. Das sind die [[gefärbten Teile|strVoll]].`, zeigeNachRichtig: ["strVoll"] },
    { id: "wert", typ: "zahl", text: `Wie viel sind also $${frRoh(k, n)}$ von ${G} ${E}?`,
      loesung: w, toleranz: GANZ, falsch: `${k} Teile zu je ${teil} ${E}.`,
      fehler: fe(feld(a, "wert").fallen, w),
      tipps: [`${teil} · ${k} = ?`], richtig: `${lob()} ${teil} · ${k} = ${w}. Also sind $${frRoh(k, n)}$ von ${G} ${E} genau ${w} ${E}.` },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Erst durch den Nenner teilen, dann mit dem Zähler malnehmen. $$${frRoh(k, n)} \\text{ von } ${G} = ${G} : ${n} \\cdot ${k} = ${w}$$ Schreibe dir den Hefteintrag ab.` },
  ];
  return gespraech(a, {
    titel: "Ein Anteil von einer Größe", gegeben: `$${frRoh(k, n)}$ von ${G} ${E}`,
    vorwissen: ["Teilen und Malnehmen", "Zähler und Nenner"], merkzettel: [MERK.bruch],
    selbst: [frage(feld(a, "wert"), "teile", { kurz: `$${frRoh(k, n)}$ von ${G} ${E}`, tol: GANZ })],
    hefteintrag: `$${frRoh(k, n)}$ von ${G} ${E}\n\nEin Teil: ${G} : ${n} = ${teil}\n\n${k} Teile: ${teil} · ${k} = ${w}\n\nErgebnis: ${w} ${E}`,
    rueckblick: {
      titel: "Teilen, dann malnehmen", frage: `Wie viel sind $${frRoh(k, n)}$ von ${G} ${E}?`,
      schritte: [
        { kurz: "Zerlegen", text: `Der Nenner ${n} sagt: Das Ganze kommt in ${n} gleiche Teile.` },
        { kurz: "Ein Teil", text: `${G} : ${n} = ${teil}` },
        { kurz: "Mehrere Teile", text: `Der Zähler ${k} sagt: ${k} Teile nehmen, ${teil} · ${k} = ${w}.` },
      ],
      einsicht: "Einen Bruch von einer Größe nimmst du so: $$\\frac{z}{n} \\text{ von } G = G : n \\cdot z$$",
      mitnehmen: "Ich teile durch den Nenner und nehme mit dem Zähler mal. Das Ergebnis ist kleiner als das Ganze.",
    },
    geogebra: z.fertig([-0.6, W + 0.6, -1.2, 2.8]), schritte,
  });
}

function anteilRueck(a) {
  const { n, z: k, T, g: art } = a.sok, teil = T / k, G = teil * n, E = EINHEIT[art] || "";
  const z = Zeichnung();
  streifenZ(z, "str", n, k, 0, { h: 1.4 });
  z.text("teilText", `${T}\\text{ ${E}}`, (k * W) / n / 2 - 0.5, 1.75, "hellgold", true, true);
  z.obj("klammer", `Segment((0,1.6),(${((k * W) / n).toFixed(3)},1.6))`, { farbe: "gold", dicke: 4 }, true);
  const tw = W / n, werte = [];
  for (let j = 0; j < n; j++) werte.push(`Text("${teil}",(${(j * tw + tw / 2 - 0.12 * String(teil).length).toFixed(3)},0.5),false,true)`);
  z.liste("teilWerte", werte, { farbe: "creme" }, false);
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Diesmal kennen wir den Teil: $${frRoh(k, n)}$ des Ganzen sind ${T} ${E}. Gesucht ist [[das Ganze|strRahmen]].` },
    { id: "welche", typ: "wahl", text: `Zu wie vielen Teilen gehören die ${T} ${E}?`,
      optionen: ohneDoppelte([
        { text: `Zu ${k} Teilen, so wie der Zähler sagt`, richtig: true },
        { text: `Zu ${n} Teilen, so wie der Nenner sagt`, hinweis: `Alle ${n} Teile zusammen sind das Ganze. Das kennen wir noch nicht.` },
      ]),
      tipps: ["Schau auf die [[gefärbten Teile|strVoll]]."], richtig: `${lob()} Die ${T} ${E} verteilen sich auf die [[${k} gefärbten Teile|strVoll]].` },
    { id: "einTeil", typ: "zahl", text: "Wie viel ist dann ein Teil?",
      loesung: teil, toleranz: GANZ, falsch: `Verteile ${T} ${E} auf ${k} Teile.`,
      fehler: fe([{ wert: T / n, text: `Die ${T} ${E} gehören zu ${k} Teilen, nicht zu ${n}.` }, { wert: T * k, text: "Ein Teil ist weniger als die gefärbten Teile zusammen. Teile durch den Zähler." }], teil),
      tipps: [`${T} : ${k} = ?`], richtig: `${lob()} Ein Teil, also $${frRoh(1, n)}$, ist ${teil} ${E}.`, zeigeNachRichtig: ["teilWerte"] },
    { id: "ganz", typ: "zahl", text: `Das Ganze hat ${n} solche Teile. Wie groß ist es?`,
      loesung: G, toleranz: GANZ, falsch: `${n} Teile zu je ${teil} ${E}.`,
      fehler: fe(feld(a, "ganz").fallen, G),
      tipps: [`${teil} · ${n} = ?`], richtig: `${lob()} Das Ganze ist ${G} ${E}.` },
    { id: "probe", typ: "wahl", text: `Zur Probe: Sind $${frRoh(k, n)}$ von ${G} wirklich ${T}?`,
      optionen: [
        { text: `Ja: ${G} : ${n} · ${k} = ${T}`, richtig: true },
        { text: "Nein, das passt nicht", hinweis: `Rechne nach: ${G} : ${n} = ${teil}, und ${teil} · ${k} = ${T}.` },
      ],
      tipps: ["Rechne vorwärts: erst durch den Nenner, dann mal den Zähler."], richtig: "So ist es. Die Probe geht vorwärts, die Aufgabe rückwärts." },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Rückwärts teilst du durch den Zähler und nimmst mit dem Nenner mal. $$${T} : ${k} \\cdot ${n} = ${G}$$ Schreibe dir den Hefteintrag ab.` },
  ];
  return gespraech(a, {
    titel: "Vom Teil zum Ganzen", gegeben: `$${frRoh(k, n)}$ des Ganzen sind ${T} ${E}`,
    vorwissen: ["Anteil von einer Größe", "Teilen und Malnehmen"], merkzettel: [MERK.bruch],
    selbst: [frage(feld(a, "ganz"), "welche", { kurz: `das Ganze (in ${E})`, tol: GANZ })],
    hefteintrag: `$${frRoh(k, n)}$ des Ganzen sind ${T} ${E}.\n\nEin Teil: ${T} : ${k} = ${teil}\n\nDas Ganze: ${teil} · ${n} = ${G}\n\nProbe: ${G} : ${n} · ${k} = ${T}`,
    rueckblick: {
      titel: "Rückwärts denken", frage: "Wie findet man das Ganze, wenn ein Teil bekannt ist?",
      schritte: [
        { kurz: "Zuordnen", text: `Die ${T} ${E} gehören zu ${k} Teilen, das sagt der Zähler.` },
        { kurz: "Ein Teil", text: `${T} : ${k} = ${teil}` },
        { kurz: "Das Ganze", text: `Der Nenner sagt: ${n} Teile, also ${teil} · ${n} = ${G}.` },
        { kurz: "Probe", text: `$${frRoh(k, n)}$ von ${G} sind ${T}.` },
      ],
      einsicht: "Rückwärts tauschen Zähler und Nenner die Rollen: durch den Zähler teilen, mit dem Nenner malnehmen.",
      mitnehmen: "Ich frage zuerst: Ist das Ganze gegeben oder ein Teil? Das Ganze ist größer als jeder Teil.",
    },
    geogebra: z.fertig([-0.6, W + 0.6, -1.2, 2.8]), schritte,
  });
}

/* ================= 2 · Kürzen und Erweitern ================= */
BAU["b-kuerzen"] = (a) => (a.sok.v === "erweitern" ? erweitern(a) : a.sok.v === "kuerzen" ? kuerzen(a) : gleichGross(a));

function erweitern(a) {
  const { fehlt, a: za, b, f } = a.sok, Z = za * f, N = b * f, w = fehlt === "z" ? Z : N;
  const z = Zeichnung();
  streifenZ(z, "oben", b, za, 2, { text: frRoh(za, b) });
  streifenZ(z, "unten", N, Z, 0, { farbe: "wasser", an: false, text: frRoh(Z, N) });
  const frage1 = fehlt === "z"
    ? { text: `Mit welcher Zahl wurde der Nenner ${b} malgenommen, damit ${N} herauskommt?`, fehl: N - b, rech: `${b} \\cdot ? = ${N}` }
    : { text: `Mit welcher Zahl wurde der Zähler ${za} malgenommen, damit ${Z} herauskommt?`, fehl: Z - za, rech: `${za} \\cdot ? = ${Z}` };
  const zielTex = fehlt === "z" ? `\\frac{?}{${N}}` : `\\frac{${Z}}{?}`;
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Gesucht ist die fehlende Zahl: $$\\frac{${za}}{${b}} = ${zielTex}$$ Beide Brüche sollen gleich groß sein, wie zwei gleich lange Stücke vom [[Streifen|obenRahmen]].` },
    { id: "faktor", typ: "zahl", text: frage1.text,
      loesung: f, toleranz: GANZ, falsch: `Gesucht ist die Zahl in $${frage1.rech}$.`,
      fehler: fe([{ wert: frage1.fehl, text: "Du hast die Differenz gebildet. Beim Erweitern wird malgenommen, nicht addiert." }], f),
      tipps: [`$${frage1.rech}$`, "Probiere das Einmaleins durch."],
      richtig: `${lob()} Mit ${f} erweitert: Jeder Teil wird in ${f} Stücke zerlegt.`, zeigeNachRichtig: da(z, ["untenRahmen", "untenTeile", "untenVoll", "untenText"]) },
    { id: "fehlt", typ: "zahl", text: fehlt === "z" ? `Dann muss auch der Zähler ${za} mal ${f}. Wie heißt der neue Zähler?` : `Dann muss auch der Nenner ${b} mal ${f}. Wie heißt der neue Nenner?`,
      loesung: w, toleranz: GANZ, falsch: `Nimm ${fehlt === "z" ? za : b} mal ${f}.`,
      fehler: fe(feld(a, "fehlt").fallen, w),
      tipps: [`${fehlt === "z" ? za : b} · ${f} = ?`], richtig: `${lob()} $$\\frac{${za}}{${b}} = \\frac{${za} \\cdot ${f}}{${b} \\cdot ${f}} = \\frac{${Z}}{${N}}$$` },
    { id: "wert", typ: "wahl", text: `Ist $${frRoh(Z, N)}$ größer, kleiner oder gleich groß wie $${frRoh(za, b)}$?`,
      optionen: [
        { text: "Gleich groß", richtig: true },
        { text: "Größer, die Zahlen sind ja größer", hinweis: `Die Zahlen sind größer, aber die Teile kleiner. Vergleiche die gefärbten Stücke der [[beiden Streifen|obenVoll,untenVoll]].` },
        { text: "Kleiner, die Teile sind ja kleiner", hinweis: "Die Teile sind kleiner, dafür sind es mehr. Beides gleicht sich genau aus." },
      ],
      tipps: ["Schau auf die beiden Streifen: Wie lang ist das gefärbte Stück?"], richtig: "So ist es. Erweitern macht die Teile feiner, der Anteil bleibt gleich." },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Erweitern heißt, Zähler und Nenner mit derselben Zahl malnehmen. $$\\frac{${za}}{${b}} = \\frac{${Z}}{${N}}$$ Schreibe dir den Hefteintrag ab.` },
  ];
  return gespraech(a, {
    titel: "Erweitern", gegeben: `$\\frac{${za}}{${b}} = ${zielTex}$`,
    vorwissen: ["Einmaleins", "Zähler und Nenner"], merkzettel: [MERK.erweitern],
    selbst: [frage(feld(a, "fehlt"), "faktor", { kurz: fehlt === "z" ? "fehlender Zähler" : "fehlender Nenner", tol: GANZ })],
    hefteintrag: `$\\frac{${za}}{${b}} = \\frac{${za} \\cdot ${f}}{${b} \\cdot ${f}} = \\frac{${Z}}{${N}}$\n\nErweitert mit ${f}. Der Wert bleibt gleich.`,
    rueckblick: {
      titel: "Feiner teilen", frage: "Wie findet man die fehlende Zahl beim Erweitern?",
      schritte: [
        { kurz: "Faktor finden", text: `${fehlt === "z" ? `${b} · ${f} = ${N}` : `${za} · ${f} = ${Z}`}: Erweitert wurde mit ${f}.` },
        { kurz: "Mitnehmen", text: `Die andere Zahl bekommt denselben Faktor: ${fehlt === "z" ? `${za} · ${f} = ${Z}` : `${b} · ${f} = ${N}`}.` },
        { kurz: "Wert", text: "Der Bruch sieht anders aus, ist aber gleich groß." },
      ],
      einsicht: "Erweitern zerlegt jeden Teil in gleich viele Stücke. Darum ändert sich der Wert nicht.",
      mitnehmen: "Ich suche erst den Faktor und nehme dann beide Zahlen damit mal. Niemals addieren.",
    },
    geogebra: z.fertig(STREIFEN_SICHT(2, 2)), schritte,
  });
}

function kuerzen(a) {
  const { Z, N, t, p, q, d } = a.sok;
  const z = Zeichnung();
  streifenZ(z, "oben", N <= 60 ? N : 1, N <= 60 ? Z : 0, 2, { text: frRoh(Z, N) });
  if (N > 60) z.liste("obenVoll", [z.eck(0, 2, W * Math.min(1, Z / N), 3)], { farbe: "gold", dicke: 1, fuellung: 0.6 }, true);
  const qq = Math.min(q, 60);
  streifenZ(z, "unten", qq, Math.min(p, qq), 0, { farbe: "wasser", an: false, text: frRoh(p, q) });
  /* falsche Wahl: eine Zahl, die nur eine der beiden teilt */
  const nurEine = [2, 3, 5, 7].find((x) => (Z % x === 0) !== (N % x === 0));
  const tOpt = [{ text: String(t), richtig: true }];
  if (d) tOpt.push({ text: String(d), hinweis: `${d} teilt ${Z} und ${N}, das stimmt. Aber es gibt eine größere Zahl. Mit der bist du in einem Schritt fertig.` });
  if (nurEine) tOpt.push({ text: String(nurEine), hinweis: `${nurEine} teilt ${Z % nurEine === 0 ? Z : N}, aber nicht ${Z % nurEine === 0 ? N : Z}.` });
  tOpt.push({ text: "Es gibt keine solche Zahl", hinweis: `Doch: ${Z} = ${t} · ${p} und ${N} = ${t} · ${q}.` });
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wir kürzen $${frRoh(Z, N)}$.\n\nKürzen heißt: Zähler und Nenner durch dieselbe Zahl teilen. Die Teile werden gröber, der [[Anteil|obenVoll]] bleibt gleich.` },
    { id: "teiler", typ: "wahl", text: `Welche Zahl teilt ${Z} und ${N} beide, und ist dabei möglichst groß?`, optionen: ohneDoppelte(tOpt),
      tipps: [`Schreibe die Teiler von ${Z} auf und prüfe, welche auch ${N} teilen.`],
      richtig: `${lob()} ${t} ist der größte gemeinsame Teiler von ${Z} und ${N}.` },
    { id: "zaehler", typ: "zahl", text: `Teile den Zähler: ${Z} : ${t} = ?`,
      loesung: p, toleranz: GANZ, falsch: `Wie oft passt ${t} in ${Z}?`,
      fehler: fe([{ wert: Z - t, text: "Teilen, nicht abziehen." }, { wert: Z * t, text: "Kürzen heißt teilen. Die Zahl wird kleiner." }], p),
      tipps: [`${t} · ? = ${Z}`], richtig: `${lob()} Der neue Zähler ist ${p}.` },
    { id: "nenner", typ: "zahl", text: `Und der Nenner: ${N} : ${t} = ?`,
      loesung: q, toleranz: GANZ, falsch: `Wie oft passt ${t} in ${N}?`,
      fehler: fe([{ wert: N - t, text: "Teilen, nicht abziehen." }, { wert: N, text: "Auch der Nenner wird geteilt, durch dieselbe Zahl." }], q),
      tipps: [`${t} · ? = ${N}`], richtig: `${lob()} $$\\frac{${Z}}{${N}} = \\frac{${Z} : ${t}}{${N} : ${t}} = \\frac{${p}}{${q}}$$`, zeigeNachRichtig: da(z, ["untenRahmen", "untenVoll", "untenText", "untenTeile"]) },
    { id: "fertig", typ: "wahl", text: `Ist $${frRoh(p, q)}$ vollständig gekürzt?`,
      optionen: [
        { text: `Ja, ${p} und ${q} haben keinen gemeinsamen Teiler mehr`, richtig: true },
        { text: "Nein, man kann noch weiter kürzen", hinweis: `Probiere es: Welche Zahl außer 1 teilt ${p} und ${q}? Es gibt keine.` },
      ],
      tipps: [`Prüfe 2, 3, 5 und 7: Teilt eine davon ${p} und ${q}?`],
      richtig: `Genau. ${d ? `Du hättest auch erst durch ${d} und dann durch ${t / d} kürzen können. Mit ${t} ging es in einem Schritt.` : "Fertig in einem Schritt."}` },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Kürzen heißt, Zähler und Nenner durch dieselbe Zahl teilen. Mit dem größten gemeinsamen Teiler bist du sofort fertig. $$\\frac{${Z}}{${N}} = \\frac{${p}}{${q}}$$ Schreibe dir den Hefteintrag ab.` },
  ];
  return gespraech(a, {
    titel: "Vollständig kürzen", gegeben: `$\\frac{${Z}}{${N}}$ vollständig kürzen`,
    vorwissen: ["Einmaleins", "Teiler einer Zahl"], merkzettel: [MERK.erweitern],
    selbst: [frage(feld(a, "z"), "teiler", { kurz: "Zähler", tol: GANZ }), frage(feld(a, "n"), "teiler", { kurz: "Nenner", tol: GANZ })],
    hefteintrag: `$\\frac{${Z}}{${N}} = \\frac{${Z} : ${t}}{${N} : ${t}} = \\frac{${p}}{${q}}$\n\nGekürzt durch ${t}, den größten gemeinsamen Teiler.`,
    rueckblick: {
      titel: "Gröber teilen", frage: `Wie kürzt man $\\frac{${Z}}{${N}}$ vollständig?`,
      schritte: [
        { kurz: "Teiler suchen", text: `${t} teilt ${Z} und ${N}, und keine größere Zahl tut das.` },
        { kurz: "Teilen", text: `${Z} : ${t} = ${p} und ${N} : ${t} = ${q}.` },
        { kurz: "Prüfen", text: `${p} und ${q} haben keinen gemeinsamen Teiler mehr.` },
      ],
      einsicht: "Kürzen fasst gleich viele Teile zu einem größeren Teil zusammen. Der Anteil bleibt gleich.",
      mitnehmen: "Ich teile oben und unten durch dieselbe Zahl und prüfe am Ende, ob noch eine Zahl beide teilt.",
    },
    geogebra: z.fertig(STREIFEN_SICHT(2, 2)), schritte,
  });
}

function gleichGross(a) {
  const { a: za, b, f, opt, ok, w } = a.sok;
  const z = Zeichnung();
  streifenZ(z, "oben", b, za, 2, { text: frRoh(za, b) });
  streifenZ(z, "unten", b * f, za * f, 0, { farbe: "wasser", an: false, text: frRoh(za * f, b * f) });
  const tex = (h) => S.zuTex(h);
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Welcher Bruch ist genauso groß wie $${frRoh(za, b)}$? Er muss dasselbe Stück vom [[Streifen|obenVoll]] beschreiben.` },
    { id: "regel", typ: "wahl", text: "Was darf man mit Zähler und Nenner tun, ohne den Wert zu ändern?",
      optionen: [
        { text: "Beide mit derselben Zahl malnehmen", richtig: true },
        { text: "Zu beiden dieselbe Zahl addieren", hinweis: "Probiere es mit $\\frac{1}{2}$: Eins dazu gibt $\\frac{2}{3}$, und das ist mehr als die Hälfte." },
        { text: "Den Zähler mit einer Zahl, den Nenner mit einer anderen malnehmen", hinweis: "Dann wächst die Anzahl der Teile anders als ihre Feinheit. Der Wert ändert sich." },
      ],
      tipps: ["Denke an den Streifen: Jeder Teil wird in gleich viele Stücke zerlegt."], richtig: `${lob()} Das heißt Erweitern. Kürzen ist das Umgekehrte.` },
    { id: "auswahl", typ: "wahl", text: "Welcher der Brüche ist also genauso groß?",
      optionen: opt.map((o, i) => (i === ok ? { text: tex(o), richtig: true } : { text: tex(o), hinweis: tex(w[i]) })),
      tipps: ["Prüfe bei jedem: Wurden Zähler und Nenner mit derselben Zahl malgenommen?"],
      richtig: `${lob()} $$\\frac{${za}}{${b}} = \\frac{${za} \\cdot ${f}}{${b} \\cdot ${f}} = \\frac{${za * f}}{${b * f}}$$`, zeigeNachRichtig: da(z, ["untenRahmen", "untenTeile", "untenVoll", "untenText"]) },
    { id: "faktor", typ: "zahl", text: "Mit welcher Zahl wurde erweitert?",
      loesung: f, toleranz: GANZ, falsch: `Vergleiche die Nenner: ${b} · ? = ${b * f}.`,
      fehler: fe([{ wert: b * f - b, text: "Das ist die Differenz der Nenner. Gefragt ist der Faktor." }], f),
      tipps: [`${b} · ? = ${b * f}`], richtig: `${lob()} Jeder Teil wurde in ${f} Stücke zerlegt, siehe den [[unteren Streifen|untenRahmen]].` },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Gleich groß bleiben Brüche nur beim Erweitern und Kürzen, also oben und unten mit derselben Zahl malnehmen oder teilen. Schreibe dir den Hefteintrag ab.` },
  ];
  return gespraech(a, {
    titel: "Gleich große Brüche", gegeben: `gleich groß wie $\\frac{${za}}{${b}}$`,
    vorwissen: ["Erweitern", "Kürzen"], merkzettel: [MERK.erweitern],
    selbst: [],
    hefteintrag: `$\\frac{${za}}{${b}} = \\frac{${za} \\cdot ${f}}{${b} \\cdot ${f}} = \\frac{${za * f}}{${b * f}}$\n\nNicht gleich groß: oben und unten etwas addieren, oder mit verschiedenen Zahlen malnehmen.`,
    rueckblick: {
      titel: "Derselbe Anteil, andere Zahlen", frage: `Welche Brüche sind so groß wie $\\frac{${za}}{${b}}$?`,
      schritte: [
        { kurz: "Regel", text: "Gleich groß bleibt ein Bruch, wenn Zähler und Nenner mit derselben Zahl malgenommen werden." },
        { kurz: "Prüfen", text: `$\\frac{${za * f}}{${b * f}}$ entsteht mit dem Faktor ${f}, oben und unten.` },
        { kurz: "Aussortieren", text: "Addieren oder verschiedene Faktoren ändern den Wert." },
      ],
      einsicht: "Ein Anteil hat viele Namen: $$\\frac{1}{2} = \\frac{2}{4} = \\frac{3}{6} = \\dots$$",
      mitnehmen: "Ich prüfe, ob oben und unten derselbe Faktor steckt.",
    },
    geogebra: z.fertig(STREIFEN_SICHT(2, 2)), schritte,
  });
}

/* ================= 3 · Vergleichen ================= */
BAU["b-vergleich"] = (a) => {
  const { v, br, H, namen } = a.sok, m = br.length, FARBE = ["gold", "wasser", "kupfer"];
  const werte = br.map(([zz, n]) => zz / n), gross = werte.indexOf(Math.max(...werte));
  const z = Zeichnung(), y = (i) => (m - 1 - i) * 1.6;
  br.forEach(([zz, n], i) => streifenZ(z, `s${i}`, n, zz, y(i), { farbe: FARBE[i], text: frRoh(zz, n), fein: H }));
  const feine = br.map((_, i) => `s${i}Fein`).filter((nm) => z.befehle.some((b) => b.startsWith(nm + "=")));
  const T = br.map(([zz, n]) => frRoh(zz, n));
  const schritte = [{ id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Welcher Bruch ist ${m === 3 ? "am größten" : "größer"}: ${T.map((t) => `$${t}$`).join(m === 3 ? ", " : " oder ").replace(/, ([^,]*)$/, " oder $1")}?\n\nDie [[Streifen|${br.map((_, i) => `s${i}Rahmen`).join(",")}]] sind gleich lang. Jeder ist ein Ganzes.` }];
  const selbst = [];
  if (v === "nenner") {
    schritte.push({ id: "teile", typ: "wahl", text: `Beide Brüche haben den Nenner ${br[0][1]}. Was heißt das für die Teile?`,
      optionen: [{ text: "Die Teile sind gleich groß", richtig: true }, { text: "Die Teile sind verschieden groß", hinweis: `Beide Streifen sind in ${br[0][1]} gleiche Teile zerlegt. Die Teile sind also gleich groß.` }],
      tipps: ["Gleicher Nenner heißt: gleich fein zerlegt."], richtig: "Genau. Dann zählt nur noch, wie viele Teile es sind: der Zähler." });
  } else if (v === "zaehler") {
    const [n1, n2] = [br[0][1], br[1][1]], klein = Math.min(n1, n2), gr = Math.max(n1, n2);
    schritte.push({ id: "teile", typ: "wahl", text: `Beide haben ${br[0][0]} Teile. Welche Teile sind größer?`,
      optionen: [
        { text: `${tel(klein)} sind größer`, richtig: true },
        { text: `${tel(gr)} sind größer`, hinweis: `Wer ein Ganzes in ${gr} Teile zerlegt, bekommt kleinere Teile als bei ${klein}.` },
        { text: "Beide gleich groß", hinweis: "Schau auf die Streifen: Die Teile sind verschieden breit." }],
      tipps: ["Je mehr Teile ein Ganzes hat, desto kleiner ist jeder Teil."], richtig: `${lob()} Bei gleicher Anzahl gewinnen die größeren Teile.` });
  } else {
    const prod = br.reduce((p, [, n]) => p * n, 1), summe = br.reduce((p, [, n]) => p + n, 0), nen = br.map(([, n]) => n);
    schritte.push({ id: "hn", typ: "zahl", text: `Die Teile sind verschieden groß. Wir machen die Brüche gleichnamig. Welcher Nenner passt zu ${nen.join(" und ")}, und ist dabei möglichst klein?`,
      loesung: H, toleranz: GANZ, falsch: `Gesucht ist die kleinste Zahl, in der ${nen.join(" und ")} aufgehen.`,
      fehler: fe([{ wert: prod, text: `Das klappt auch, aber es geht kleiner. Suche unter den Vielfachen von ${Math.max(...nen)}.` }, { wert: summe, text: "Die Nenner zu addieren hilft nicht. Gesucht ist ein gemeinsames Vielfaches." }], H),
      tipps: [`Vielfache von ${Math.max(...nen)}: ${[1, 2, 3, 4, 5, 6].map((k) => k * Math.max(...nen)).join(", ")} …`, `Welche davon ${nen.length === 3 ? "sind durch alle Nenner teilbar" : `ist durch ${Math.min(...nen)} teilbar`}?`],
      richtig: `${lob()} Wir zerlegen jeden Streifen in ${H} Teile, siehe die [[feinen Linien|${feine.join(",") || "s0Rahmen"}]].`, zeigeNachRichtig: feine });
    br.forEach(([zz, n], i) => {
      const f = H / n;
      if (f === 1) return;
      schritte.push({ id: `z${i}`, typ: "zahl", text: `Erweitere $${frRoh(zz, n)}$ auf den Nenner ${H}. Welcher Zähler entsteht?`,
        loesung: zz * f, toleranz: GANZ, falsch: `Der Nenner ${n} wird mal ${f} genommen. Dann auch der Zähler.`,
        fehler: fe([{ wert: zz + H - n, text: "Du hast addiert. Erweitern heißt malnehmen." }, { wert: f, text: `${f} ist der Faktor. Nimm den Zähler ${zz} damit mal.` }], zz * f),
        tipps: [`${n} · ${f} = ${H}, also ${zz} · ${f} = ?`], richtig: `${lob()} $${frRoh(zz, n)} = ${frRoh(zz * f, H)}$.` });
    });
    selbst.push(frage(feld(a, "hn"), "hn", { kurz: "kleinster gemeinsamer Nenner", tol: GANZ }));
  }
  const gn = br.map(([zz, n]) => frRoh((zz * H) / n, H)).map((t) => `$${t}$`).join(m === 3 ? ", " : " und ");
  const urteilOpt = m === 3
    ? br.map(([zz, n], i) => (i === gross ? { text: `$${frRoh(zz, n)}$ ist am größten`, richtig: true } : { text: `$${frRoh(zz, n)}$ ist am größten`, hinweis: `Gleichnamig: ${gn}. Wo steht der größte Zähler?` }))
    : [
      ...br.map(([zz, n], i) => (i === gross ? { text: `$${frRoh(zz, n)}$ ist größer`, richtig: true } : { text: `$${frRoh(zz, n)}$ ist größer`, hinweis: v === "zaehler" ? "Gleich viele Teile, aber kleinere. Das ist weniger." : `Gleichnamig: ${gn}. Vergleiche die Zähler.` })),
      { text: "Beide sind gleich groß", hinweis: `Gleichnamig: ${gn}. Die Zähler sind verschieden.` }];
  schritte.push({ id: "urteil", typ: "wahl", text: v === "nenner" || v === "zaehler" ? "Welcher Bruch ist also größer?" : `Gleichnamig stehen dort ${gn}. Was folgt?`,
    optionen: urteilOpt, tipps: [v === "zaehler" ? "Bei gleichem Zähler gewinnt der Bruch mit den größeren Teilen, also dem kleineren Nenner." : "Bei gleichem Nenner entscheidet der Zähler."],
    richtig: `${lob()} $${frRoh(...br[gross])}$ ist ${m === 3 ? "am größten" : "größer"}.${namen ? ` Also hat ${namen[gross]} mehr.` : ""} Sieh dir die [[gefärbten Stücke|${br.map((_, i) => `s${i}Voll`).join(",")}]] an.` });
  schritte.push({ id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Brüche vergleicht man, wenn sie gleichnamig sind. Dann entscheidet der Zähler. ${v === "zaehler" ? "Bei gleichem Zähler gilt: Kleinerer Nenner, größere Teile, größerer Bruch. " : ""}Schreibe dir den Hefteintrag ab.` });
  return gespraech(a, {
    titel: "Brüche vergleichen", gegeben: T.map((t) => `$${t}$`).join(", "),
    vorwissen: ["Erweitern", "Vielfache einer Zahl"], merkzettel: [MERK.gleichnamig],
    selbst,
    hefteintrag: `${br.map(([zz, n]) => (n === H ? `$${frRoh(zz, n)}$` : `$${frRoh(zz, n)} = ${frRoh((zz * H) / n, H)}$`)).join("\n\n")}\n\nAlso ist $${frRoh(...br[gross])}$ ${m === 3 ? "am größten" : "größer"}.`,
    rueckblick: {
      titel: "Gleiche Teile, dann zählen", frage: "Wie vergleicht man Brüche mit verschiedenen Nennern?",
      schritte: [
        { kurz: "Gleichnamig", text: v === "nenner" ? `Die Nenner sind schon gleich: ${H}.` : `Gemeinsamer Nenner: ${H}.` },
        { kurz: "Erweitern", text: `${gn}` },
        { kurz: "Vergleichen", text: `Der größte Zähler gehört zu $${frRoh(...br[gross])}$.` },
      ],
      einsicht: "Erst wenn die Teile gleich groß sind, kann man die Anzahl vergleichen.",
      mitnehmen: "Ein größerer Nenner heißt kleinere Teile. Darum mache ich die Brüche zuerst gleichnamig.",
    },
    geogebra: z.fertig(STREIFEN_SICHT(m)), schritte,
  });
};

/* ================= 4 · Plus und Minus ================= */
BAU["b-plus"] = (a) => {
  const { v, p, q, r, s, op, H } = a.sok, plus = op === "+";
  const pz = p * (H / q), rz = r * (H / s), ez = plus ? pz + rz : pz - rz, gk = ggt(ez, H);
  const Aq = q === 1 ? String(p) : frRoh(p, q), B = frRoh(r, s), opT = plus ? "+" : "-";
  const z = Zeichnung();
  if (v === "eins") {
    for (let i = 0; i < p; i++) streifenZ(z, `g${i}`, 1, 1, 1.6 * (p - i), { text: i === 0 ? "1" : "", fein: s });
    streifenZ(z, "sb", s, r, 0, { farbe: "wasser", text: B });
  } else {
    streifenZ(z, "sa", q, p, 1.6, { text: Aq, fein: H });
    streifenZ(z, "sb", s, r, 0, { farbe: "wasser", text: B, fein: H, ab: plus ? 0 : 0 });
  }
  /* Ergebnis darunter, ab 1 auf zwei Streifen */
  const voll = Math.min(ez, H), rest = ez - voll;
  streifenZ(z, "e1", H <= 60 ? H : 1, H <= 60 ? voll : 0, -2, { farbe: "gruen", an: false, text: "=" });
  if (H > 60 && voll > 0) z.liste("e1Voll", [z.eck(0, -2, (W * voll) / H, -1)], { farbe: "gruen", dicke: 1, fuellung: 0.6 }, false);
  if (rest > 0) streifenZ(z, "e2", H <= 60 ? H : 1, H <= 60 ? rest : 0, -3.6, { farbe: "gruen", an: false });
  const ergZeige = ["e1Rahmen", "e1Voll", "e1Text"].concat(H > 1 && H <= 60 ? ["e1Teile"] : []).concat(rest > 0 ? ["e2Rahmen", "e2Voll"].concat(H > 1 && H <= 60 ? ["e2Teile"] : []) : []);
  const feine = ["saFein", "sbFein", "g0Fein", "g1Fein", "g2Fein"].filter((nm) => z.befehle.some((b) => b.startsWith(nm + "=")));
  const schritte = [];
  if (v === "eins") {
    schritte.push({ id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wir rechnen $${p} - ${B}$.\n\nDie [[${p === 1 ? "Eins" : `${p} Ganzen`}|${[...Array(p).keys()].map((i) => `g${i}Rahmen`).join(",")}]] sind ganze Streifen, $${B}$ sind ${tel(s)}. So passt das noch nicht zusammen.` });
    schritte.push({ id: "ganze", typ: "wahl", text: `Wie schreibst du ${p} als Bruch mit dem Nenner ${s}?`,
      optionen: ohneDoppelte([
        { text: `$${frRoh(p * s, s)}$`, richtig: true },
        { text: `$${frRoh(p, s)}$`, hinweis: `Das sind nur ${p} ${tel(s)}, viel weniger als ${p} Ganze. Ein Ganzes hat ${s} ${tel(s)}.` },
        { text: `$${frRoh(p + s, s)}$`, hinweis: `Du hast ${p} und ${s} addiert. Ein Ganzes sind $${frRoh(s, s)}$, also sind ${p} Ganze ${p} · ${s} ${tel(s)}.` },
      ]),
      tipps: [`Ein Ganzes sind $${frRoh(s, s)}$.`], richtig: `${lob()} ${p} = $${frRoh(p * s, s)}$, siehe die [[feinen Linien|${feine.join(",")}]].`, zeigeNachRichtig: feine });
  } else {
    schritte.push({ id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wir rechnen $$${Aq} ${opT} ${B}$$ ${q === s ? `Beide sind ${tel(q)}. Die Teile sind gleich groß, gut.` : `Die Teile sind verschieden groß: ${tel(q)} und ${tel(s)}. So kann man sie nicht ${plus ? "zusammenzählen" : "voneinander abziehen"}.`}` });
    if (q !== s) {
      schritte.push({ id: "hn", typ: "zahl", text: `Welcher Nenner passt zu ${q} und ${s}, und ist dabei möglichst klein?`,
        loesung: H, toleranz: GANZ, falsch: `Gesucht ist die kleinste Zahl, in der ${q} und ${s} aufgehen.`,
        fehler: fe([{ wert: q * s, text: `Das klappt auch, aber es geht kleiner. Suche unter den Vielfachen von ${Math.max(q, s)}.` }, { wert: q + s, text: "Die Nenner zu addieren hilft nicht. Gesucht ist ein gemeinsames Vielfaches." }], H),
        tipps: [`Vielfache von ${Math.max(q, s)}: ${[1, 2, 3, 4, 5, 6].map((k) => k * Math.max(q, s)).join(", ")} …`],
        richtig: `${lob()} Beide Streifen bekommen ${H} Teile, siehe die [[feinen Linien|${feine.join(",") || "saRahmen"}]].`, zeigeNachRichtig: feine });
      if (H !== q) schritte.push({ id: "za", typ: "zahl", text: `Erweitere $${Aq}$ auf ${tel(H) === `Teile mit dem Nenner ${H}` ? `den Nenner ${H}` : tel(H)}. Welcher Zähler entsteht?`,
        loesung: pz, toleranz: GANZ, falsch: `${q} · ${H / q} = ${H}, also auch den Zähler mal ${H / q}.`,
        fehler: fe([{ wert: p + H - q, text: "Du hast addiert. Erweitern heißt malnehmen." }, { wert: p, text: "Der Zähler muss mitwachsen, sonst wird der Bruch kleiner." }], pz),
        tipps: [`${p} · ${H / q} = ?`], richtig: `${lob()} $${Aq} = ${frRoh(pz, H)}$.` });
      if (H !== s) schritte.push({ id: "zb", typ: "zahl", text: `Und $${B}$ auf den Nenner ${H}?`,
        loesung: rz, toleranz: GANZ, falsch: `${s} · ${H / s} = ${H}, also auch den Zähler mal ${H / s}.`,
        fehler: fe([{ wert: r + H - s, text: "Du hast addiert. Erweitern heißt malnehmen." }, { wert: r, text: "Der Zähler muss mitwachsen, sonst wird der Bruch kleiner." }], rz),
        tipps: [`${r} · ${H / s} = ?`], richtig: `${lob()} $${B} = ${frRoh(rz, H)}$.` });
    }
  }
  schritte.push({ id: "zaehler", typ: "zahl", text: `${q === s ? "" : "Jetzt passt es: "}$${frRoh(pz, H)} ${opT} ${frRoh(rz, H)}$. Wie viele ${tel(H) === `Teile mit dem Nenner ${H}` ? `Teile mit dem Nenner ${H}` : tel(H)} sind es ${plus ? "zusammen" : "nach dem Abziehen"}?`,
    loesung: ez, toleranz: GANZ, falsch: `Rechne nur mit den Zählern: ${pz} ${plus ? "+" : "−"} ${rz}.`,
    fehler: fe([{ wert: plus ? pz - rz : pz + rz, text: `Achte auf das Rechenzeichen: Hier wird ${plus ? "addiert" : "subtrahiert"}.` }], ez),
    tipps: [`${pz} ${plus ? "+" : "−"} ${rz} = ?`], richtig: `${lob()} ${ez === 1 ? "Ein Teil" : `${ez} Teile`}.`, zeigeNachRichtig: ergZeige });
  schritte.push({ id: "nenner", typ: "wahl", text: "Und welcher Nenner gehört zum Ergebnis?",
    optionen: ohneDoppelte([
      { text: `${H}, die Teile bleiben gleich groß`, richtig: true },
      plus ? { text: `${2 * H}, denn ${H} + ${H} = ${2 * H}`, hinweis: `Die Nenner werden nicht addiert. ${gk === 0 ? "" : "Zwei Stücke aus gleich großen Teilen bestehen weiter aus diesen Teilen."}` }
        : { text: `0, denn ${H} − ${H} = 0`, hinweis: "Die Nenner werden nicht subtrahiert. Der Nenner sagt nur, wie groß die Teile sind." },
      { text: `${q + s}`, hinweis: "Die alten Nenner spielen keine Rolle mehr. Es zählt der gemeinsame Nenner." },
    ]),
    tipps: ["Der Nenner sagt, wie groß die Teile sind. Hat sich daran etwas geändert?"], richtig: `Genau. $$${Aq} ${opT} ${B} = ${frRoh(ez, H)}$$` });
  if (gk > 1) schritte.push({ id: "kuerzen", typ: "wahl", text: `Kann man $${frRoh(ez, H)}$ kürzen?`,
    optionen: [{ text: `Ja, durch ${gk}: $${frRoh(ez, H)} = ${fr(ez, H)}$`, richtig: true }, { text: "Nein, das ist schon vollständig gekürzt", hinweis: `${gk} teilt ${ez} und ${H}.` }],
    tipps: [`Teilt eine Zahl ${ez} und ${H}?`], richtig: `${lob()} Gekürzt: $${fr(ez, H)}$.` });
  const ergT = kette(ez, H);
  schritte.push({ id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Erst gleichnamig machen, dann nur die Zähler ${plus ? "addieren" : "subtrahieren"}. Der Nenner bleibt. $$${Aq} ${opT} ${B} = ${frRoh(pz, H)} ${opT} ${frRoh(rz, H)} = ${ergT}$$ Schreibe dir den Hefteintrag ab.` });
  return gespraech(a, {
    titel: plus ? "Brüche addieren" : "Brüche subtrahieren", gegeben: `$${Aq} ${opT} ${B}$`,
    vorwissen: ["Erweitern", "Gemeinsamer Nenner"], merkzettel: [MERK.gleichnamig],
    selbst: [frage(feld(a, "erg"), schritte[1].id, { kurz: "Ergebnis (als Bruch)", tol: TB })],
    hefteintrag: `$${Aq} ${opT} ${B} = ${frRoh(pz, H)} ${opT} ${frRoh(rz, H)} = ${ergT}$\n\nGleichnamig machen, Zähler rechnen, Nenner bleibt, kürzen.`,
    rueckblick: {
      titel: "Erst gleiche Teile", frage: `Wie rechnet man $${Aq} ${opT} ${B}$?`,
      schritte: [
        { kurz: "Gleichnamig", text: v === "eins" ? `${p} = $${frRoh(p * s, s)}$` : q === s ? `Beide haben schon den Nenner ${H}.` : `Gemeinsamer Nenner ${H}: $${frRoh(pz, H)}$ und $${frRoh(rz, H)}$.` },
        { kurz: "Zähler", text: `${pz} ${plus ? "+" : "−"} ${rz} = ${ez}` },
        { kurz: "Nenner", text: `Der Nenner bleibt ${H}.` },
        { kurz: "Kürzen", text: gk > 1 ? `$${frRoh(ez, H)} = ${fr(ez, H)}$` : "Nichts mehr zu kürzen." },
      ],
      einsicht: "Man kann nur gleich große Teile zusammenzählen. Darum braucht Plus und Minus einen gemeinsamen Nenner.",
      mitnehmen: "Ich mache die Brüche gleichnamig, rechne mit den Zählern und lasse den Nenner stehen.",
    },
    geogebra: z.fertig([-2, W + 0.5, rest > 0 ? -4.2 : -2.6, v === "eins" ? 1.6 * p + 1.6 : 3.2]), schritte,
  });
};

/* ================= 5 · Mal und Geteilt ================= */
BAU["b-mal"] = (a) => ({ zahl: malZahl, durchzahl: durchZahl, mal: malBruch, geteilt: geteiltBruch })[a.sok.v](a);

function kuerzenSchritt(ez, en) {
  const g = ggt(ez, en);
  if (g === 1) return [];
  return [{ id: "kuerzen", typ: "wahl", text: `Kann man $${frRoh(ez, en)}$ kürzen?`,
    optionen: [{ text: `Ja, durch ${g}: $${frRoh(ez, en)} = ${fr(ez, en)}$`, richtig: true }, { text: "Nein, das ist schon vollständig gekürzt", hinweis: `${g} teilt ${ez} und ${en}.` }],
    tipps: [`Teilt eine Zahl ${ez} und ${en}?`], richtig: `${lob()} $$${kette(ez, en)}$$` }];
}

function malZahl(a) {
  const { p, q, n } = a.sok, ez = n * p, w = ez / q;
  const z = Zeichnung(), zeilen = Math.ceil(ez / q);
  for (let i = 0; i < zeilen; i++) streifenZ(z, `r${i}`, q, Math.min(q, ez - i * q), 1.6 * (zeilen - 1 - i), { vollAn: false, text: i === 0 ? `${n} \\cdot ${frRoh(p, q)}` : "" });
  const vollNamen = [...Array(zeilen).keys()].map((i) => `r${i}Voll`);
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. $${n} \\cdot ${frRoh(p, q)}$ heißt: ${n}-mal $${frRoh(p, q)}$ hintereinander. Jeder [[Streifen|r0Rahmen]] ist ein Ganzes, zerlegt in ${q} ${tel(q)}.` },
    { id: "teile", typ: "wahl", text: "Was ändert sich beim Malnehmen mit " + n + ", der Zähler oder der Nenner?",
      optionen: [
        { text: `Der Zähler: Es werden ${n}-mal so viele ${tel(q)}`, richtig: true },
        { text: `Der Nenner: Die Teile werden ${n}-mal so groß`, hinweis: `Die Teile bleiben ${tel(q)}. Nur ihre Anzahl wächst.` },
        { text: "Beide werden mal " + n + " genommen", hinweis: "Dann hättest du erweitert, und der Wert bliebe gleich. Malnehmen soll ihn aber größer machen." },
      ],
      tipps: [`Drei Äpfel mal ${n} sind ${3 * n} Äpfel. Und ${p} ${tel(q)} mal ${n}?`], richtig: `${lob()} Die Teile bleiben ${tel(q)}.` },
    { id: "zaehler", typ: "zahl", text: `Wie viele ${tel(q)} sind es zusammen?`,
      loesung: ez, toleranz: GANZ, falsch: `${n}-mal ${p} Teile.`,
      fehler: fe([{ wert: p, text: `So viele sind es bei einem Mal. Du brauchst ${n}-mal so viele.` }, { wert: n + p, text: "Malnehmen, nicht addieren." }], ez),
      tipps: [`${n} · ${p} = ?`], richtig: `${lob()} [[${ez} ${tel(q)}|${vollNamen.join(",")}]].`, zeigeNachRichtig: vollNamen },
    { id: "erg", typ: "zahl", text: "Schreibe das Ergebnis als Bruch.",
      loesung: w, toleranz: TB, falsch: `${ez} Teile, jeder ist ein ${q === 2 ? "Halbes" : tel(q).replace(/el$/, "el")}: $\\frac{${ez}}{${q}}$.`,
      fehler: fehlerAus(feld(a, "erg").fallen, w, TB),
      tipps: [`Zähler ${ez}, Nenner ${q}.`], richtig: `${lob()} $$${n} \\cdot ${frRoh(p, q)} = ${kette(ez, q)}$$` },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Bei Zahl mal Bruch wird nur der Zähler malgenommen. Der Nenner bleibt. $$${n} \\cdot ${frRoh(p, q)} = \\frac{${n} \\cdot ${p}}{${q}} = ${kette(ez, q)}$$ Schreibe dir den Hefteintrag ab.` },
  ];
  return gespraech(a, {
    titel: "Zahl mal Bruch", gegeben: `$${n} \\cdot ${frRoh(p, q)}$`,
    vorwissen: ["Einmaleins", "Zähler und Nenner"], merkzettel: [MERK.mal],
    selbst: [frage(feld(a, "erg"), "teile", { kurz: "Ergebnis (als Bruch)", tol: TB })],
    hefteintrag: `$${n} \\cdot ${frRoh(p, q)} = \\frac{${n} \\cdot ${p}}{${q}} = ${kette(ez, q)}$\n\nNur der Zähler wird malgenommen.`,
    rueckblick: {
      titel: "Viele gleiche Stücke", frage: `Wie rechnet man $${n} \\cdot ${frRoh(p, q)}$?`,
      schritte: [
        { kurz: "Deuten", text: `${n}-mal $${frRoh(p, q)}$ hintereinander.` },
        { kurz: "Zählen", text: `${n} · ${p} = ${ez} ${tel(q)}.` },
        { kurz: "Hinschreiben", text: `$${kette(ez, q)}$` },
      ],
      einsicht: "Malnehmen mit einer Zahl vervielfacht die Anzahl der Teile. Ihre Größe bleibt.",
      mitnehmen: "Ich nehme nur den Zähler mal. Würde ich auch den Nenner malnehmen, hätte ich nur erweitert.",
    },
    geogebra: z.fertig(STREIFEN_SICHT(zeilen)), schritte,
  });
}

function durchZahl(a) {
  const { p, q, n } = a.sok, en = q * n, w = p / en;
  const z = Zeichnung();
  streifenZ(z, "sa", q, p, 1.6, { text: frRoh(p, q), fein: en <= 60 ? en : 0 });
  streifenZ(z, "e1", en <= 60 ? en : 1, en <= 60 ? p : 0, 0, { farbe: "gruen", an: false, text: "=" });
  if (en > 60) z.liste("e1Voll", [z.eck(0, 0, (W * p) / en, 1)], { farbe: "gruen", dicke: 1, fuellung: 0.6 }, false);
  const feine = z.befehle.some((b) => b.startsWith("saFein=")) ? ["saFein"] : [];
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wir rechnen $${frRoh(p, q)} : ${n}$. Das heißt: [[${p} ${tel(q)}|saVoll]] werden auf ${n} gleiche Portionen verteilt.` },
    { id: "nenner", typ: "zahl", text: `Zerlege jedes ${q === 2 ? "Halbe" : tel(q).replace(/el$/, "el")} in ${n} Stücke. In wie viele Teile ist das Ganze dann zerlegt?`,
      loesung: en, toleranz: GANZ, falsch: `${q} Teile, jeder in ${n} Stücke.`,
      fehler: fe([{ wert: q, text: "So ist es vor dem Teilen. Jeder Teil wird noch einmal zerlegt." }, { wert: q + n, text: "Malnehmen, nicht addieren." }], en),
      tipps: [`${q} · ${n} = ?`], richtig: `${lob()} Das Ganze hat jetzt ${en} Teile.`, zeigeNachRichtig: feine },
    { id: "zaehler", typ: "wahl", text: `Eine Portion bekommt von jedem der ${p} gefärbten Teile ein Stück. Wie viele Stücke sind das?`,
      optionen: ohneDoppelte([
        { text: `${p} Stücke`, richtig: true },
        { text: `${p * n} Stücke`, hinweis: `Das wären alle Stücke zusammen. Eine Portion ist nur ${frRoh(1, n).replace(/\\frac\{1\}\{(\d+)\}/, "ein $1tel")} davon.`.replace(/ein (\d+)tel/, "der $1. Teil") },
        { text: "1 Stück", hinweis: `Es sind ${p} gefärbte Teile, und von jedem bekommt die Portion ein Stück.` },
      ]),
      tipps: ["Jeder gefärbte Teil wird gerecht verteilt: ein Stück pro Portion."], richtig: `${lob()} Der Zähler bleibt ${p}.`, zeigeNachRichtig: ["e1Rahmen", "e1Voll", "e1Text"].concat(en > 1 && en <= 60 ? ["e1Teile"] : []) },
    { id: "erg", typ: "zahl", text: "Wie heißt das Ergebnis als Bruch?",
      loesung: w, toleranz: TB, falsch: `${p} Stücke von ${en}.`,
      fehler: fehlerAus(feld(a, "erg").fallen, w, TB),
      tipps: [`Zähler ${p}, Nenner ${en}.`], richtig: `${lob()} $$${frRoh(p, q)} : ${n} = ${kette(p, en)}$$` },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Bei Bruch geteilt durch eine Zahl wird der Nenner malgenommen. Die Teile werden feiner. $$${frRoh(p, q)} : ${n} = \\frac{${p}}{${q} \\cdot ${n}} = ${kette(p, en)}$$ Schreibe dir den Hefteintrag ab.` },
  ];
  return gespraech(a, {
    titel: "Bruch geteilt durch eine Zahl", gegeben: `$${frRoh(p, q)} : ${n}$`,
    vorwissen: ["Zähler und Nenner", "Erweitern"], merkzettel: [MERK.mal],
    selbst: [frage(feld(a, "erg"), "nenner", { kurz: "Ergebnis (als Bruch)", tol: TB })],
    hefteintrag: `$${frRoh(p, q)} : ${n} = \\frac{${p}}{${q} \\cdot ${n}} = ${kette(p, en)}$\n\nDer Nenner wird malgenommen, der Zähler bleibt.`,
    rueckblick: {
      titel: "Feiner verteilen", frage: `Wie rechnet man $${frRoh(p, q)} : ${n}$?`,
      schritte: [
        { kurz: "Zerlegen", text: `Jeder Teil kommt in ${n} Stücke: ${q} · ${n} = ${en}.` },
        { kurz: "Verteilen", text: `Eine Portion bekommt ${p} Stücke.` },
        { kurz: "Ergebnis", text: `$${kette(p, en)}$` },
      ],
      einsicht: "Teilen durch eine Zahl macht die Teile kleiner, nicht weniger: Der Nenner wächst.",
      mitnehmen: "Ich nehme den Nenner mal die Zahl. Das Ergebnis ist kleiner als der Bruch vorher.",
    },
    geogebra: z.fertig(STREIFEN_SICHT(2)), schritte,
  });
}

function malBruch(a) {
  const { p, q, r, s, von } = a.sok, ez = p * r, en = q * s, w = ez / en;
  const z = Zeichnung(), L = 6, cw = L / s, ch = L / q;
  const lin = [];
  for (let j = 1; j < s; j++) lin.push(z.seg(j * cw, 0, j * cw, L));
  for (let i = 1; i < q; i++) lin.push(z.seg(0, i * ch, L, i * ch));
  z.liste("spalten", [z.eck(0, 0, r * cw, L)], { farbe: "wasser", dicke: 1, fuellung: 0.35 }, true);
  z.liste("zeilen", [z.eck(0, L - p * ch, L, L)], { farbe: "gold", dicke: 1, fuellung: 0.35 }, true);
  z.liste("doppelt", [z.eck(0, L - p * ch, r * cw, L)], { farbe: "leucht", dicke: 5, fuellung: 0.25 }, false);
  if (lin.length) z.liste("gitter", lin, { farbe: "matt", dicke: 1 }, true);
  z.obj("quadrat", z.eck(0, 0, L, L), { farbe: "matt", dicke: 3, fuellung: 0 }, true);
  z.text("zeilenText", frRoh(p, q), -1.5, L - (p * ch) / 2 - 0.35, "hellgold", true);
  z.text("spaltenText", frRoh(r, s), (r * cw) / 2 - 0.35, -1.3, "wasser", true);
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wir rechnen $${frRoh(p, q)} \\cdot ${frRoh(r, s)}$.${von ? ` „$${frRoh(p, q)}$ von $${frRoh(r, s)}$“ heißt genau das.` : ""}\n\nDas [[Quadrat|quadrat]] ist ein Ganzes. Senkrecht ist es in ${s} Streifen zerlegt, [[${r === 1 ? "einer davon ist" : `${r} davon sind`} blau|spalten]]: $${frRoh(r, s)}$. Waagerecht in ${q} Streifen, [[${p === 1 ? "einer davon ist" : `${p} davon sind`} gold|zeilen]]: $${frRoh(p, q)}$ davon.` },
    { id: "doppelt", typ: "zahl", text: "Wie viele Kästchen sind doppelt gefärbt, also blau und gold zugleich?",
      loesung: ez, toleranz: GANZ, falsch: `Das doppelt gefärbte Rechteck ist ${r} Kästchen breit und ${p} hoch.`,
      fehler: fe([{ wert: p + r, text: "Das sind die gefärbten Streifen zusammengezählt. Gefragt sind nur die Kästchen, die zu beiden gehören." }], ez),
      tipps: [`${r} Kästchen breit, ${p} Kästchen hoch.`], richtig: `${lob()} [[${p} · ${r} = ${ez} Kästchen|doppelt]].`, zeigeNachRichtig: ["doppelt"] },
    { id: "alle", typ: "zahl", text: "Wie viele Kästchen hat das ganze Quadrat?",
      loesung: en, toleranz: GANZ, falsch: `${s} Spalten, ${q} Zeilen.`,
      fehler: fe([{ wert: q + s, text: "Das sind die Streifen. Gefragt sind die Kästchen: Zeilen mal Spalten." }], en),
      tipps: [`${q} · ${s} = ?`], richtig: `${lob()} ${q} · ${s} = ${en} Kästchen. Also ist das Ergebnis $${frRoh(ez, en)}$.` },
    { id: "regel", typ: "wahl", text: "Was fällt dir auf?",
      optionen: [
        { text: "Zähler mal Zähler, Nenner mal Nenner", richtig: true },
        { text: "Zähler plus Zähler, Nenner plus Nenner", hinweis: `Zähle nach: ${p} + ${r} = ${p + r}, aber es sind ${ez} doppelt gefärbte Kästchen.` },
        { text: "Man muss erst gleichnamig machen", hinweis: "Das brauchst du beim Addieren. Beim Malnehmen nicht." },
      ],
      tipps: [`${ez} = ${p} · ${r} und ${en} = ${q} · ${s}.`], richtig: `${lob()} $$${frRoh(p, q)} \\cdot ${frRoh(r, s)} = \\frac{${p} \\cdot ${r}}{${q} \\cdot ${s}} = ${frRoh(ez, en)}$$` },
    ...kuerzenSchritt(ez, en),
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Zähler mal Zähler, Nenner mal Nenner. Gleichnamig machen musst du dafür nicht. $$${frRoh(p, q)} \\cdot ${frRoh(r, s)} = ${kette(ez, en)}$$ Schreibe dir den Hefteintrag ab.` },
  ];
  return gespraech(a, {
    titel: von ? "Bruchteil von einem Bruch" : "Bruch mal Bruch", gegeben: `$${frRoh(p, q)} \\cdot ${frRoh(r, s)}$`,
    vorwissen: ["Anteile", "Kürzen"], merkzettel: [MERK.mal],
    selbst: [frage(feld(a, "erg"), "doppelt", { kurz: "Ergebnis (als Bruch)", tol: TB })],
    hefteintrag: `$${frRoh(p, q)} \\cdot ${frRoh(r, s)} = \\frac{${p} \\cdot ${r}}{${q} \\cdot ${s}} = ${kette(ez, en)}$\n\nZähler mal Zähler, Nenner mal Nenner.`,
    rueckblick: {
      titel: "Kästchen zählen", frage: `Warum ist $${frRoh(p, q)} \\cdot ${frRoh(r, s)} = ${frRoh(ez, en)}$?`,
      schritte: [
        { kurz: "Modell", text: `Das Quadrat in ${q} Zeilen und ${s} Spalten: ${en} Kästchen.` },
        { kurz: "Doppelt", text: `$${frRoh(p, q)}$ von $${frRoh(r, s)}$ sind ${p} · ${r} = ${ez} Kästchen.` },
        { kurz: "Regel", text: "Zähler mal Zähler, Nenner mal Nenner." },
      ],
      einsicht: "Ein Bruchteil von einem Bruchteil ist ein Rechteck im Rechteck. Darum wird multipliziert.",
      mitnehmen: "Beim Malnehmen brauche ich keinen gemeinsamen Nenner. Kürzen darf ich vorher oder hinterher.",
    },
    geogebra: z.fertig([-2, L + 0.6, -1.8, L + 0.6]), schritte,
  });
}

function geteiltBruch(a) {
  const { p, q, r, s } = a.sok, ez = p * s, en = q * r, w = ez / en;
  const z = Zeichnung();
  streifenZ(z, "sa", q, p, 1.6, { text: frRoh(p, q) });
  streifenZ(z, "sb", s, r, 0, { farbe: "wasser", text: frRoh(r, s) });
  const kehrOpt = ohneDoppelte([
    { text: `$${frRoh(s, r)}$`, richtig: true },
    { text: `$${frRoh(q, p)}$`, hinweis: `Umgedreht wird der Bruch, <b>durch</b> den du teilst, also $${frRoh(r, s)}$.`.replace(/<\/?b>/g, "") },
    { text: `$${frRoh(r, s)}$`, hinweis: "Das ist der Bruch selbst. Beim Kehrbruch tauschen Zähler und Nenner die Plätze." },
  ]);
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wir rechnen $${frRoh(p, q)} : ${frRoh(r, s)}$. Die Frage dahinter: Wie oft passt [[$${frRoh(r, s)}$|sbVoll]] in [[$${frRoh(p, q)}$|saVoll]]?\n\nDafür gibt es eine Regel: Teilen durch einen Bruch heißt malnehmen mit seinem Kehrbruch.` },
    { id: "kehr", typ: "wahl", text: `Was ist der Kehrbruch von $${frRoh(r, s)}$?`, optionen: kehrOpt,
      tipps: ["Beim Kehrbruch tauschen Zähler und Nenner die Plätze."], richtig: `${lob()} Also: $$${frRoh(p, q)} : ${frRoh(r, s)} = ${frRoh(p, q)} \\cdot ${frRoh(s, r)}$$` },
    { id: "zaehler", typ: "zahl", text: "Jetzt Zähler mal Zähler. Wie heißt der neue Zähler?",
      loesung: ez, toleranz: GANZ, falsch: `${p} · ${s} = ?`,
      fehler: fe([{ wert: p * r, text: `Du hast mit $${frRoh(r, s)}$ statt mit dem Kehrbruch $${frRoh(s, r)}$ gerechnet.` }], ez),
      tipps: [`${p} · ${s} = ?`], richtig: `${lob()} Der Zähler ist ${ez}.` },
    { id: "nenner", typ: "zahl", text: "Und Nenner mal Nenner?",
      loesung: en, toleranz: GANZ, falsch: `${q} · ${r} = ?`,
      fehler: fe([{ wert: q * s, text: `Auch hier zählt der Kehrbruch: Sein Nenner ist ${r}.` }], en),
      tipps: [`${q} · ${r} = ?`], richtig: `${lob()} $$${frRoh(p, q)} \\cdot ${frRoh(s, r)} = ${frRoh(ez, en)}$$` },
    ...kuerzenSchritt(ez, en),
    { id: "probe", typ: "wahl", text: `Zur Probe: Ergibt $${fr(ez, en)} \\cdot ${frRoh(r, s)}$ wieder $${frRoh(p, q)}$?`,
      optionen: [
        { text: "Ja, Malnehmen macht das Teilen rückgängig", richtig: true },
        { text: "Nein, das muss nicht so sein", hinweis: `Rechne nach: $${frRoh(ez, en)} \\cdot ${frRoh(r, s)} = ${frRoh(ez * r, en * s)} = ${fr(p, q)}$.` },
      ],
      tipps: ["Teilen und Malnehmen heben sich auf."], richtig: `So ist es: $${frRoh(ez, en)} \\cdot ${frRoh(r, s)} = ${frRoh(ez * r, en * s)} = ${fr(p, q)}$.` },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Durch einen Bruch teilt man, indem man mit dem Kehrbruch malnimmt. $$${frRoh(p, q)} : ${frRoh(r, s)} = ${frRoh(p, q)} \\cdot ${frRoh(s, r)} = ${kette(ez, en)}$$ Schreibe dir den Hefteintrag ab.` },
  ];
  return gespraech(a, {
    titel: "Durch einen Bruch teilen", gegeben: `$${frRoh(p, q)} : ${frRoh(r, s)}$`,
    vorwissen: ["Bruch mal Bruch", "Kürzen"], merkzettel: [MERK.mal],
    selbst: [frage(feld(a, "erg"), "kehr", { kurz: "Ergebnis (als Bruch)", tol: TB })],
    hefteintrag: `$${frRoh(p, q)} : ${frRoh(r, s)} = ${frRoh(p, q)} \\cdot ${frRoh(s, r)} = \\frac{${p} \\cdot ${s}}{${q} \\cdot ${r}} = ${kette(ez, en)}$\n\nMit dem Kehrbruch malnehmen.`,
    rueckblick: {
      titel: "Umdrehen und malnehmen", frage: `Wie rechnet man $${frRoh(p, q)} : ${frRoh(r, s)}$?`,
      schritte: [
        { kurz: "Kehrbruch", text: `Aus $${frRoh(r, s)}$ wird $${frRoh(s, r)}$.` },
        { kurz: "Malnehmen", text: `$${frRoh(p, q)} \\cdot ${frRoh(s, r)} = ${frRoh(ez, en)}$` },
        { kurz: "Kürzen", text: ggt(ez, en) > 1 ? `$${frRoh(ez, en)} = ${fr(ez, en)}$` : "Nichts mehr zu kürzen." },
        { kurz: "Probe", text: `Mal $${frRoh(r, s)}$ ergibt wieder $${fr(p, q)}$.` },
      ],
      einsicht: "Teilen durch einen Bruch ist dasselbe wie Malnehmen mit seinem Kehrbruch.",
      mitnehmen: "Ich drehe nur den zweiten Bruch um, den, durch den ich teile.",
    },
    geogebra: z.fertig(STREIFEN_SICHT(2)), schritte,
  });
}

/* Gemischte Station nimmt den Baukasten ihrer Herkunft */
BAU["b-mix"] = (a) => BAU[a.herkunft](a);
})(typeof window !== "undefined" ? window : globalThis);
