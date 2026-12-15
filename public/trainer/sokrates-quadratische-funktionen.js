/* =====================================================================
   SOKRATISCHER TRAINER · Quadratische Funktionen (Klasse 9)
   Baukästen je Station (q-…); Gerüst aus sokrates-trainer.js.
   Die Aufgabe liefert in  sok  die gewürfelten Größen (siehe
   trainer-bau/stationen_q.js); sok.v sagt, welche Aufgabenart es ist.
   Zeichnung: Koordinatensystem, gestrichelt die Normalparabel, in Gold
   die Parabel der Aufgabe, Punkte (Scheitel, Nullstellen) erst nach der
   richtigen Antwort.
   ===================================================================== */
(function (g) {
"use strict";
const S = g.TrainerSokrates;
if (!S) return;
const { BAU, gespraech, Zeichnung, fehlerAus, frage, feld, dz, lob } = S;

const EX = 0.001;
const r6 = (x) => Math.round(x * 1e6) / 1e6;                                     // exakte Werte (ganze Zahlen, kurze Dezimalzahlen)
const z4 = (x) => dz(x, 4);                           // TeX-Zahl: 0{,}25 · -3
const vz = (x) => (!x ? "" : x < 0 ? ` - ${z4(-x)}` : ` + ${z4(x)}`);
const kl = (d) => (d === 0 ? "x" : `(x${vz(-d)})`);
const ohneK = (t) => t.replace(/^\(|\)$/g, "");
const vorA = (a) => (a === 1 ? "" : a === -1 ? "-" : z4(a));
const scheitelT = (a, d, e) => vorA(a) + (d === 0 ? "x^2" : `${kl(d)}^2`) + vz(e);
function glied(k, v, erstes) {
  const b = Math.abs(k), s = (v && b === 1 ? "" : z4(b)) + v;
  return erstes ? (k < 0 ? "-" : "") + s : (k < 0 ? " - " : " + ") + s;
}
function normT(a, b, c) {
  const t = [[a, "x^2"], [b, "x"], [c, ""]].filter(([k]) => k);
  return t.length ? t.map(([k, v], i) => glied(k, v, i === 0)).join("") : "0";
}
const P = (x, y) => `(${z4(x)} | ${z4(y)})`;
const F = (a, id, ab, kurz, tol = EX) => frage(feld(a, id), ab, { kurz, tol });
const fall = (a, id, loesung, tol = EX) => fehlerAus(feld(a, id).fallen, loesung, tol);
const schluss = (satz) => ({ id: "schluss", typ: "rede", text: `So halten wir fest, {name}: ${satz} Schreibe dir den Hefteintrag ab.` });
const MERK = {
  scheitel: { begriff: "Scheitelpunktform", text: "$y = a(x - d)^2 + e$ hat den Scheitel $S(d | e)$." },
  streck: { begriff: "Faktor a", text: "$a > 0$: nach oben offen, $a < 0$: nach unten. $|a| > 1$: schmaler, $|a| < 1$: breiter." },
  ergaenz: { begriff: "Quadratische Ergänzung", text: "$x^2 + px = (x + \\frac{p}{2})^2 - (\\frac{p}{2})^2$" },
  pq: { begriff: "pq-Formel", text: "$x^2 + px + q = 0$: $x = -\\frac{p}{2} \\pm \\sqrt{(\\frac{p}{2})^2 - q}$" },
  diskr: { begriff: "Diskriminante", text: "$D = (\\frac{p}{2})^2 - q$. $D > 0$: zwei Lösungen, $D = 0$: eine, $D < 0$: keine." },
  produkt: { begriff: "Nullprodukt", text: "Ein Produkt ist 0, wenn einer der Faktoren 0 ist." },
};

/* ---------- Zeichnung ----------
   o = {sicht:[x0,x1,y0,y1], kurven:[{name, f(t), von?, bis?, farbe?, an?, strich?, dicke?}],
        punkte:[{name, x, y, label, farbe?, an?}]}
   Kurven als Curve(t, t, f(t), t, von, bis): ein eindeutiges Objekt je Name. */
const gz = (x) => String(Math.round(x * 1e4) / 1e4);
const parT = (a, d, e) => `${gz(a)}*(t-(${gz(d)}))^2+(${gz(e)})`;
const gerT = (m, n) => `${gz(m)}*t+(${gz(n)})`;
function bild(o) {
  const z = Zeichnung(), [x0, x1] = o.sicht;
  for (const k of o.kurven || []) {
    const st = { farbe: k.farbe || "gold", dicke: k.dicke || 4 };
    if (k.strich) st.strich = k.strich;
    z.obj(k.name, `Curve(t,${k.f},t,${gz(k.von ?? x0 - 1)},${gz(k.bis ?? x1 + 1)})`, st, k.an !== false);
  }
  /* Point({…}): Ein Name mit kleinem Anfangsbuchstaben machte aus „pS=(x,y)“ sonst einen Vektor */
  for (const p of o.punkte || []) z.obj(p.name, `Point({${gz(p.x)},${gz(p.y)}})`, { farbe: p.farbe || "leucht", punkt: 5, name: p.label }, !!p.an);
  return { ...z.fertig(o.sicht), frei: true, achsen: { x: "x", y: "y" } };
}
const NORMAL = { name: "fn", f: "t^2", farbe: "matt", dicke: 2, strich: "gestrichelt" };
/* Ausschnitt um die wichtigen Punkte, dazu die Parabel bis knapp über den Rand */
function sicht(xs, ys, rand = 1.5) {
  let x0 = Math.min(...xs) - rand, x1 = Math.max(...xs) + rand, y0 = Math.min(...ys, 0) - rand, y1 = Math.max(...ys, 0) + rand;
  if (x1 - x0 < 8) { const m = (x0 + x1) / 2; x0 = m - 4; x1 = m + 4; }
  if (y1 - y0 < 8) { const m = (y0 + y1) / 2; y0 = m - 4; y1 = m + 4; }
  return [Math.floor(x0), Math.ceil(x1), Math.floor(y0), Math.ceil(y1)];
}
/* Parabel a(x−d)²+e: Scheitel und die Punkte zwei Einheiten daneben gehören ins Bild */
function parSicht(a, d, e, mehrX = [], mehrY = []) {
  const w = Math.min(3, Math.sqrt(6 / Math.abs(a)));
  return sicht([d - w, d + w, 0, ...mehrX], [e, e + a * w * w, ...mehrY]);
}

/* ================= 1 · Scheitelpunktform ================= */
function ablesen(a) {
  const { a: f, d, e } = a.sok, T = scheitelT(f, d, e);
  return gespraech(a, {
    titel: "Den Scheitel ablesen", gegeben: `$y = ${T}$`,
    vorwissen: ["Normalparabel $y = x^2$ mit Scheitel $(0 | 0)$", "Verschieben nach rechts, links, oben, unten"],
    merkzettel: [MERK.scheitel],
    selbst: [F(a, "d", "x", "x-Koordinate des Scheitels"), F(a, "e", "y", "y-Koordinate des Scheitels")],
    hefteintrag: `$y = ${T}$\n\nDie Klammer $${kl(d)}$ wird 0 für $x = ${z4(d)}$.\n\nDahinter steht $${z4(e)}$.\n\nScheitel $S${P(d, e)}$`,
    rueckblick: {
      titel: "Den Scheitel ablesen", frage: `Wo liegt der Scheitel von $y = ${T}$?`,
      schritte: [
        { kurz: "Klammer", text: `$${kl(d)}$ wird 0 für $x = ${z4(d)}$.` },
        { kurz: "Dahinter", text: `Die Zahl hinter der Klammer ist $${z4(e)}$.` },
        { kurz: "Scheitel", text: `$S${P(d, e)}$` },
      ],
      einsicht: "Der Scheitel ist der Punkt, an dem die Klammer 0 wird. Dort bleibt von y nur die Zahl hinter der Klammer übrig.",
      mitnehmen: "In der Klammer dreht sich das Vorzeichen um, hinter der Klammer nicht.",
    },
    geogebra: bild({ sicht: parSicht(f, d, e), kurven: [NORMAL, { name: "fp", f: parT(f, d, e) }], punkte: [{ name: "pS", x: d, y: e, label: "S" }] }),
    schritte: [
      { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Vor uns liegt $y = ${T}$. Gestrichelt siehst du die [[Normalparabel|fn]], in Gold unsere [[Parabel|fp]]. Ihr tiefster oder höchster Punkt ist der Scheitel.` },
      { id: "x", typ: "zahl", text: `Ein Quadrat ist nie negativ. Am kleinsten ist es, wenn es $0$ ist. Für welches x gilt $${ohneK(kl(d))} = 0$?`,
        loesung: d, toleranz: EX, fehler: fall(a, "d", d), tipps: [`Setze ein paar Werte ein: Bei welchem x steht in der Klammer $0$?`, `$x${vz(-d)} = 0$, also $x = ${z4(d)}$.`],
        richtig: `${lob()} Bei $x = ${z4(d)}$ wird die Klammer 0. Dort liegt der Scheitel.` },
      { id: "y", typ: "zahl", text: `Setze $x = ${z4(d)}$ ein. Die Klammer ist dann $0$, also auch alles, was mit ihr malgenommen wird. Welcher y-Wert bleibt übrig?`,
        loesung: e, toleranz: EX, fehler: fall(a, "e", e), tipps: ["Was steht hinter der Klammer?"],
        richtig: `${lob()} Der [[Scheitel|pS]] liegt bei $S${P(d, e)}$.`, zeigeNachRichtig: ["pS"] },
      schluss(`Bei $y = a(x - d)^2 + e$ liegt der Scheitel bei $S(d | e)$, hier also $S${P(d, e)}$.`),
    ],
  });
}

function verschoben(a) {
  const { d, e, y0 } = a.sok, rl = d > 0 ? "rechts" : "links", ou = e > 0 ? "oben" : "unten", T = scheitelT(1, d, e);
  return gespraech(a, {
    titel: "Die Normalparabel verschieben", gegeben: `${Math.abs(d)} nach ${rl}, ${Math.abs(e)} nach ${ou}`,
    vorwissen: ["Normalparabel $y = x^2$", "Scheitelpunktform"],
    merkzettel: [MERK.scheitel],
    selbst: [F(a, "d", "gleichung", "x-Koordinate des Scheitels"), F(a, "e", "gleichung", "y-Koordinate des Scheitels"), F(a, "y0", "y0", "y-Achsenabschnitt")],
    hefteintrag: `Verschiebung: ${Math.abs(d)} nach ${rl}, ${Math.abs(e)} nach ${ou}\n\n$y = ${T}$, Scheitel $S${P(d, e)}$\n\nBei $x = 0$: $y = (0${vz(-d)})^2${vz(e)} = ${z4(y0)}$`,
    rueckblick: {
      titel: "Verschieben", frage: `Wie heißt die Normalparabel, ${Math.abs(d)} nach ${rl} und ${Math.abs(e)} nach ${ou} verschoben?`,
      schritte: [
        { kurz: "Seitwärts", text: `Nach ${rl}: in der Klammer $${kl(d)}$.` },
        { kurz: "Hoch, runter", text: `Nach ${ou}: hinter der Klammer $${vz(e).trim()}$.` },
        { kurz: "Achsenabschnitt", text: `$x = 0$ einsetzen: $y = ${z4(y0)}$.` },
      ],
      einsicht: `Wer nach ${rl} verschiebt, braucht das x, das um ${Math.abs(d)} ${d > 0 ? "größer" : "kleiner"} ist, damit die Klammer 0 wird. Deshalb steht in der Klammer das umgekehrte Vorzeichen.`,
      mitnehmen: "Rechts heißt Minus in der Klammer, links heißt Plus.",
    },
    geogebra: bild({ sicht: sicht([d - 3, d + 3, 0], [e, e + 6, y0, 0]), kurven: [NORMAL, { name: "fp", f: parT(1, d, e), an: false }],
      punkte: [{ name: "pO", x: 0, y: 0, label: "O", an: true, farbe: "matt" }, { name: "pS", x: d, y: e, label: "S" }, { name: "pY", x: 0, y: y0, label: "", farbe: "wasser" }] }),
    schritte: [
      { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Die [[Normalparabel|fn]] mit dem Scheitel [[O(0 | 0)|pO]] soll um ${Math.abs(d)} nach ${rl} und um ${Math.abs(e)} nach ${ou} wandern.` },
      { id: "scheitel", typ: "zahl", text: `Der Scheitel wandert mit. Welche x-Koordinate hat er danach?`, loesung: d, toleranz: EX, fehler: fall(a, "d", d),
        tipps: [`Von $0$ aus ${Math.abs(d)} nach ${rl}.`], richtig: `${lob()} Und die y-Koordinate ist $${z4(e)}$. Der [[Scheitel|pS]] liegt bei $S${P(d, e)}$.`, zeigeNachRichtig: ["pS"] },
      { id: "gleichung", typ: "wahl", text: "Wie heißt die Gleichung der verschobenen Parabel?",
        optionen: [
          { text: `$y = ${T}$`, richtig: true },
          { text: `$y = ${scheitelT(1, -d, e)}$`, hinweis: `Setze $x = ${z4(d)}$ ein: Die Klammer muss dort 0 werden.` },
          { text: `$y = ${scheitelT(1, d, -e)}$`, hinweis: `Nach ${ou} heißt: zu jedem y-Wert ${e > 0 ? "kommt" : "fehlt"} ${Math.abs(e)}.` },
        ],
        tipps: [`Die Klammer muss bei $x = ${z4(d)}$ 0 werden.`], richtig: `${lob()} $y = ${T}$ ist die neue [[Parabel|fp]].`, zeigeNachRichtig: ["fp"] },
      { id: "y0", typ: "zahl", text: "Wo schneidet die neue Parabel die y-Achse? Dort ist $x = 0$.", loesung: y0, toleranz: EX, fehler: fall(a, "y0", y0),
        tipps: [`$y = (0${vz(-d)})^2${vz(e)}$`, `$(${z4(-d)})^2 = ${z4(d * d)}$`], richtig: `${lob()} $y = ${z4(d * d)}${vz(e)} = ${z4(y0)}$. Dort liegt der [[Schnittpunkt|pY]].`, zeigeNachRichtig: ["pY"] },
      schluss(`Um ${Math.abs(d)} nach ${rl} und ${Math.abs(e)} nach ${ou} verschoben heißt die Normalparabel $y = ${T}$.`),
    ],
  });
}

function form(a) {
  const { a: f, d, e } = a.sok, b = Math.abs(f), T = scheitelT(f, d, e);
  const auf = f > 0 ? "nach oben offen" : "nach unten offen", weite = b > 1 ? "schmaler" : b < 1 ? "breiter" : "gleich weit";
  return gespraech(a, {
    titel: "Wie verläuft die Parabel?", gegeben: `$y = ${T}$`,
    vorwissen: ["Normalparabel $y = x^2$"], merkzettel: [MERK.streck], selbst: [],
    hefteintrag: `$y = ${T}$, also $a = ${z4(f)}$\n\n${f > 0 ? "$a > 0$" : "$a < 0$"}: ${auf}\n\n$|a| = ${z4(b)}$: ${b === 1 ? "so weit wie die Normalparabel" : weite + " als die Normalparabel"}`,
    rueckblick: {
      titel: "Der Faktor a", frage: `Wie verläuft $y = ${T}$?`,
      schritte: [
        { kurz: "Vorzeichen", text: `$a = ${z4(f)}$: ${auf}.` },
        { kurz: "Betrag", text: `$|a| = ${z4(b)}$: ${b === 1 ? "so weit wie die Normalparabel" : weite}.` },
        { kurz: "Ein Schritt", text: `Eine Einheit neben dem Scheitel ändert sich y um $${z4(f)}$.` },
      ],
      einsicht: "Der Faktor a sagt, um wie viel die Parabel eine Einheit neben dem Scheitel steigt oder fällt. Bei der Normalparabel ist das 1.",
      mitnehmen: "Nur a entscheidet über Öffnung und Weite. d und e verschieben bloß.",
    },
    geogebra: bild({ sicht: parSicht(f, d, e, [], [e + 1]), kurven: [{ ...NORMAL, f: parT(1, d, e) }, { name: "fp", f: parT(f, d, e), an: false }],
      punkte: [{ name: "pS", x: d, y: e, label: "S", an: true }, { name: "pE", x: d + 1, y: e + f, label: "", farbe: "wasser" }] }),
    schritte: [
      { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Vor uns liegt $y = ${T}$. Ich habe eine [[Normalparabel|fn]] gestrichelt an denselben [[Scheitel|pS]] gesetzt. Wie weicht unsere Parabel von ihr ab?` },
      { id: "offen", typ: "wahl", text: `Der Faktor vor der Klammer ist $a = ${z4(f)}$. Ist die Parabel nach oben oder nach unten offen?`,
        optionen: [
          { text: "nach oben offen", ...(f > 0 ? { richtig: true } : { hinweis: `$a = ${z4(f)}$ ist negativ. Das Quadrat ist nie negativ, mal einer negativen Zahl wird es nie positiv.` }) },
          { text: "nach unten offen", ...(f < 0 ? { richtig: true } : { hinweis: `$a = ${z4(f)}$ ist positiv. Das Quadrat ist nie negativ, mal einer positiven Zahl auch nicht.` }) },
        ],
        tipps: ["Schau auf das Vorzeichen von a."], richtig: `${lob()} ${auf[0].toUpperCase() + auf.slice(1)}.` },
      { id: "schritt", typ: "zahl", text: "Gehe vom Scheitel eine Einheit nach rechts. Um wie viel ändert sich y dort? Steigt es, ist die Zahl positiv, fällt es, negativ.",
        loesung: f, toleranz: EX, fehler: fehlerAus([{ wert: 1, text: "So wäre es bei der Normalparabel. Die Klammer ist dort 1, und das wird noch mit a malgenommen." }, { wert: -f, text: "Vorzeichen: Bei a > 0 steigt die Parabel, bei a < 0 fällt sie." }], f, EX),
        tipps: [`Bei $x = ${z4(d + 1)}$ ist die Klammer $1$, ihr Quadrat auch.`, `$${z4(f)} \\cdot 1^2 = ${z4(f)}$`], richtig: `${lob()} Die Parabel ${f > 0 ? "steigt" : "fällt"} dort um $${z4(b)}$, die Normalparabel nur um $1$. Hier ist der [[Punkt|pE]].`, zeigeNachRichtig: ["pE", "fp"] },
      { id: "weite", typ: "wahl", text: "Ist sie also schmaler, breiter oder so weit wie die Normalparabel?",
        optionen: [
          { text: "schmaler", ...(b > 1 ? { richtig: true } : { hinweis: `$|a| = ${z4(b)}$ ist ${b < 1 ? "kleiner als" : "gleich"} 1. Die Parabel steigt langsamer${b === 1 ? " nicht schneller" : ""} als die Normalparabel.` }) },
          { text: "breiter", ...(b < 1 ? { richtig: true } : { hinweis: `$|a| = ${z4(b)}$ ist ${b > 1 ? "größer als" : "gleich"} 1. Die Parabel steigt ${b > 1 ? "schneller" : "genauso schnell"}.` }) },
          { text: "gleich weit", ...(b === 1 ? { richtig: true } : { hinweis: `Der Betrag von a ist ${z4(b)}, nicht 1.` }) },
        ],
        tipps: ["Wer schneller steigt, ist schmaler."], richtig: `${lob()} Sieh die [[Parabel|fp]] neben der [[Normalparabel|fn]].`, zeigeNachRichtig: ["fp"] },
      schluss(`$a = ${z4(f)}$: ${auf}, ${b === 1 ? "so weit wie die Normalparabel" : weite + " als die Normalparabel"}.`),
    ],
  });
}

function punkt(a) {
  const { a: f, d, e, x0, t, y } = a.sok, T = scheitelT(f, d, e);
  const rest = f === 1 ? (e ? `Jetzt kommt noch $${vz(e).trim()}$ dazu.` : "Mehr ist nicht zu tun.") : `Jetzt mal $${z4(f)}$${e ? `, dann $${vz(e).trim()}$` : ""}.`;
  return gespraech(a, {
    titel: "Einen Punkt berechnen", gegeben: `$y = ${T}$, $x = ${z4(x0)}$`,
    vorwissen: ["Klammer zuerst", "Hoch 2 heißt mal sich selbst"], merkzettel: [MERK.scheitel],
    selbst: [F(a, "y", "klammer", "y-Wert")],
    hefteintrag: `$y = ${T}$ bei $x = ${z4(x0)}$:\n\n$${z4(x0)}${vz(-d)} = ${z4(t)}$\n\n$(${z4(t)})^2 = ${z4(t * t)}$\n\n$y = ${f === 1 ? "" : z4(f) + " \\cdot "}${z4(t * t)}${vz(e)} = ${z4(y)}$`,
    rueckblick: {
      titel: "Einsetzen in der richtigen Reihenfolge", frage: `Welchen y-Wert hat $y = ${T}$ bei $x = ${z4(x0)}$?`,
      schritte: [
        { kurz: "Klammer", text: `$${z4(x0)}${vz(-d)} = ${z4(t)}$` },
        { kurz: "Quadrieren", text: `$(${z4(t)})^2 = ${z4(t * t)}$` },
        { kurz: "Rest", text: `$y = ${z4(y)}$` },
      ],
      einsicht: "Erst die Klammer, dann die Potenz, dann Punkt, dann Strich: Die Rechenregeln legen die Reihenfolge fest.",
      mitnehmen: "Quadriert wird nur die Klammer, nicht der Faktor davor.",
    },
    geogebra: bild({ sicht: parSicht(f, d, e, [x0], [y]), kurven: [{ name: "fp", f: parT(f, d, e) }], punkte: [{ name: "pS", x: d, y: e, label: "S", an: true, farbe: "matt" }, { name: "pP", x: x0, y, label: "P" }] }),
    schritte: [
      { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Auf der [[Parabel|fp]] $y = ${T}$ suchen wir den Punkt bei $x = ${z4(x0)}$.` },
      { id: "klammer", typ: "zahl", text: `Zuerst die Klammer. Was ergibt $${z4(x0)}${vz(-d)}$?`, loesung: t, toleranz: EX,
        fehler: fehlerAus([{ wert: x0 + d, text: `In der Klammer steht $x${vz(-d)}$. Also $${z4(x0)}${vz(-d)}$.` }], t, EX), tipps: [`$${z4(x0)}${vz(-d)}$`], richtig: `${lob()} $${z4(t)}$.` },
      { id: "quadrat", typ: "zahl", text: `Nun quadrieren: $(${z4(t)})^2 = ?$`, loesung: t * t, toleranz: EX,
        fehler: fehlerAus([{ wert: 2 * t, text: "Hoch 2 heißt mal sich selbst, nicht mal 2." }, { wert: -t * t, text: "Minus mal Minus ergibt Plus. Ein Quadrat ist nie negativ." }], t * t, EX),
        tipps: [`$${z4(t)} \\cdot ${z4(t)}$`], richtig: `${lob()} $${z4(t * t)}$.` },
      { id: "y", typ: "zahl", text: `${rest} Welcher y-Wert kommt heraus?`, loesung: y, toleranz: EX, fehler: fall(a, "y", y),
        tipps: [`$${f === 1 ? "" : z4(f) + " \\cdot "}${z4(t * t)}${vz(e)}$`], richtig: `${lob()} Der [[Punkt|pP]] ist $P${P(x0, y)}$.`, zeigeNachRichtig: ["pP"] },
      schluss(`Einsetzen heißt: Klammer, Quadrat, mal a, plus e. Hier $P${P(x0, y)}$.`),
    ],
  });
}

function streck(a) {
  const { a: f, d, e, x0, y0, t } = a.sok;
  return gespraech(a, {
    titel: "Den Faktor a bestimmen", gegeben: `$S${P(d, e)}$, $P${P(x0, y0)}$`,
    vorwissen: ["Scheitelpunktform", "Gleichung umstellen"], merkzettel: [MERK.scheitel, MERK.streck],
    selbst: [F(a, "a", "quadrat", "Faktor a")],
    hefteintrag: `Ansatz: $y = a${d === 0 ? "x^2" : kl(d) + "^2"}${vz(e)}$\n\nP einsetzen: $${z4(y0)} = a \\cdot (${z4(x0)}${vz(-d)})^2${vz(e)}$\n\n$${z4(y0 - e)} = a \\cdot ${z4(t * t)}$, also $a = ${z4(f)}$\n\n$y = ${scheitelT(f, d, e)}$`,
    rueckblick: {
      titel: "Ein Punkt verrät a", frage: `Welches a hat die Parabel mit $S${P(d, e)}$ durch $P${P(x0, y0)}$?`,
      schritte: [
        { kurz: "Ansatz", text: `$y = a${d === 0 ? "x^2" : kl(d) + "^2"}${vz(e)}$` },
        { kurz: "Einsetzen", text: `$${z4(y0)} = a \\cdot ${z4(t * t)}${vz(e)}$` },
        { kurz: "Auflösen", text: `$a = ${z4(y0 - e)} : ${z4(t * t)} = ${z4(f)}$` },
      ],
      einsicht: "Der Scheitel legt d und e fest. Übrig bleibt eine Unbekannte, und dafür reicht ein einziger weiterer Punkt.",
      mitnehmen: "Erst e abziehen, dann durch das Quadrat teilen.",
    },
    geogebra: bild({ sicht: parSicht(f, d, e, [x0], [y0]), kurven: [{ name: "fp", f: parT(f, d, e), an: false }],
      punkte: [{ name: "pS", x: d, y: e, label: "S", an: true }, { name: "pP", x: x0, y: y0, label: "P", an: true, farbe: "wasser" }] }),
    schritte: [
      { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wir kennen den [[Scheitel|pS]] $S${P(d, e)}$ und einen [[Punkt|pP]] $P${P(x0, y0)}$. Also gilt $y = a${d === 0 ? "x^2" : kl(d) + "^2"}${vz(e)}$, nur a fehlt.` },
      { id: "quadrat", typ: "zahl", text: `Setze $x = ${z4(x0)}$ ein. Welchen Wert hat $(${z4(x0)}${vz(-d)})^2$?`, loesung: t * t, toleranz: EX,
        fehler: fehlerAus([{ wert: t, text: "Das ist die Klammer. Sie wird noch quadriert." }, { wert: (x0 + d) ** 2, text: `Vorzeichen: In der Klammer steht $x${vz(-d)}$.` }], t * t, EX),
        tipps: [`$${z4(x0)}${vz(-d)} = ${z4(t)}$`], richtig: `${lob()} Also $${z4(y0)} = a \\cdot ${z4(t * t)}${vz(e)}$.` },
      { id: "abzug", typ: "zahl", text: `Bringe $${z4(e)}$ auf die linke Seite. Was steht dann links?`, loesung: y0 - e, toleranz: EX,
        fehler: fehlerAus([{ wert: y0 + e, text: `Auf der anderen Seite dreht sich das Vorzeichen: $${z4(y0)}${vz(-e)}$.` }], y0 - e, EX),
        tipps: [`$${z4(y0)}${vz(-e)}$`], richtig: `${lob()} $${z4(y0 - e)} = a \\cdot ${z4(t * t)}$.` },
      { id: "a", typ: "zahl", text: "Wie groß ist a?", loesung: f, toleranz: EX, fehler: fall(a, "a", f),
        tipps: [`Teile durch $${z4(t * t)}$.`], richtig: `${lob()} $a = ${z4(f)}$. Die [[Parabel|fp]] geht durch S und P.`, zeigeNachRichtig: ["fp"] },
      schluss(`Scheitel einsetzen, Punkt einsetzen, nach a auflösen: $y = ${scheitelT(f, d, e)}$.`),
    ],
  });
}

BAU["q-scheitel"] = (a) => ({ ablesen, verschoben, form, punkt, streck })[a.sok.v](a);

/* ================= 2 · Quadratische Ergänzung ================= */
function ergaenzung(a) {
  const { p, q, h, d, e } = a.sok, N = normT(1, p, q);
  return gespraech(a, {
    titel: "Quadratische Ergänzung", gegeben: `$y = ${N}$`,
    vorwissen: ["Binomische Formeln", "Scheitelpunktform"], merkzettel: [MERK.ergaenz, MERK.scheitel],
    selbst: [F(a, "d", "halb", "x-Koordinate des Scheitels"), F(a, "e", "halb", "y-Koordinate des Scheitels")],
    hefteintrag: `$y = ${N}$\n\n$y = ${normT(1, p, 0)} + ${z4(h * h)} - ${z4(h * h)}${vz(q)}$\n\n$y = ${scheitelT(1, d, e)}$\n\nScheitel $S${P(d, e)}$`,
    rueckblick: {
      titel: "Ergänzen und wieder abziehen", frage: `Welchen Scheitel hat $y = ${N}$?`,
      schritte: [
        { kurz: "Halbieren", text: `$${z4(p)} : 2 = ${z4(h)}$` },
        { kurz: "Quadrieren", text: `$${z4(h)}^2 = ${z4(h * h)}$` },
        { kurz: "Ergänzen", text: `$y = ${scheitelT(1, d, e)}$` },
        { kurz: "Ablesen", text: `$S${P(d, e)}$` },
      ],
      einsicht: "Man darf jede Zahl addieren, wenn man sie gleich wieder abzieht. So entsteht aus einem Teil des Terms eine binomische Formel.",
      mitnehmen: "Halbieren, quadrieren, ergänzen, wieder abziehen.",
    },
    geogebra: bild({ sicht: parSicht(1, d, e), kurven: [{ name: "fp", f: parT(1, d, e), an: false }], punkte: [{ name: "pS", x: d, y: e, label: "S" }] }),
    schritte: [
      { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Aus $y = ${N}$ liest man den Scheitel nicht ab. Wir bauen den Term um, bis eine Klammer im Quadrat dasteht.` },
      { id: "halb", typ: "zahl", text: `In $(x + h)^2 = x^2 + 2hx + h^2$ steht vor dem x das Doppelte von h. Bei uns steht dort $${z4(p)}$. Wie groß ist h?`, loesung: h, toleranz: EX,
        fehler: fehlerAus([{ wert: p, text: "Das ist 2h. Halbiere noch." }, { wert: -h, text: `Das Vorzeichen bleibt: $${z4(p)} : 2 = ${z4(h)}$.` }], h, EX),
        tipps: [`$${z4(p)} : 2$`], richtig: `${lob()} $h = ${z4(h)}$, also gehört $${normT(1, p, 0)}$ zu $(x${vz(h)})^2$.` },
      { id: "quadrat", typ: "zahl", text: `Für die binomische Formel fehlt noch $h^2$. Wie viel ist das?`, loesung: h * h, toleranz: EX,
        fehler: fehlerAus([{ wert: 2 * Math.abs(h), text: "Quadrieren heißt mal sich selbst, nicht mal 2." }, { wert: p * p, text: "Quadriert wird die Hälfte, nicht die ganze Zahl." }], h * h, EX),
        tipps: [`$${z4(h)} \\cdot ${z4(h)}$`], richtig: `${lob()} Wir ergänzen $${z4(h * h)}$ und ziehen es gleich wieder ab: $y = ${normT(1, p, 0)} + ${z4(h * h)} - ${z4(h * h)}${vz(q)}$.` },
      { id: "e", typ: "zahl", text: `Die ersten drei Glieder ergeben $(x${vz(h)})^2$. Welche Zahl bleibt hinter der Klammer, wenn du $-${z4(h * h)}${vz(q)}$ zusammenrechnest?`, loesung: e, toleranz: EX,
        fehler: fall(a, "e", e), tipps: [`$-${z4(h * h)}${vz(q)}$`], richtig: `${lob()} $y = ${scheitelT(1, d, e)}$.` },
      { id: "scheitel", typ: "wahl", text: "Wo liegt also der Scheitel?",
        optionen: [
          { text: `$S${P(d, e)}$`, richtig: true },
          { text: `$S${P(-d, e)}$`, hinweis: `Die Klammer $(x${vz(h)})$ wird 0 bei $x = ${z4(d)}$.` },
          { text: `$S${P(d, q)}$`, hinweis: `$${z4(q)}$ ist das alte Absolutglied. Hinter der Klammer steht jetzt $${z4(e)}$.` },
        ].filter((o, i, l) => l.findIndex((x) => x.text === o.text) === i),
        tipps: ["In der Klammer dreht sich das Vorzeichen um."], richtig: `${lob()} Der [[Scheitel|pS]] der [[Parabel|fp]] liegt bei $S${P(d, e)}$.`, zeigeNachRichtig: ["fp", "pS"] },
      schluss(`$y = ${N} = ${scheitelT(1, d, e)}$, Scheitel $S${P(d, e)}$.`),
    ],
  });
}

function mitA(a) {
  const { a: f, b, c, d, e } = a.sok, N = normT(f, b, c), inn = normT(1, -2 * d, 0);
  return gespraech(a, {
    titel: "Ergänzen mit Faktor vor x²", gegeben: `$y = ${N}$`,
    vorwissen: ["Ausklammern", "Quadratische Ergänzung ohne Faktor"], merkzettel: [MERK.ergaenz, MERK.scheitel],
    selbst: [F(a, "d", "innen", "x-Koordinate des Scheitels"), F(a, "e", "innen", "y-Koordinate des Scheitels")],
    hefteintrag: `$y = ${N}$\n\n$y = ${vorA(f)}[${inn}]${vz(c)}$\n\n$y = ${vorA(f)}[${kl(d)}^2 - ${z4(d * d)}]${vz(c)}$\n\n$y = ${scheitelT(f, d, e)}$, Scheitel $S${P(d, e)}$`,
    rueckblick: {
      titel: "Erst ausklammern", frage: `Welchen Scheitel hat $y = ${N}$?`,
      schritte: [
        { kurz: "Ausklammern", text: `$y = ${vorA(f)}[${inn}]${vz(c)}$` },
        { kurz: "Ergänzen", text: `$${inn} = ${kl(d)}^2 - ${z4(d * d)}$` },
        { kurz: "Ausmultiplizieren", text: `$${z4(f)} \\cdot (-${z4(d * d)})${vz(c)} = ${z4(e)}$` },
        { kurz: "Ablesen", text: `$S${P(d, e)}$` },
      ],
      einsicht: "Die quadratische Ergänzung funktioniert nur, wenn vor x² eine 1 steht. Deshalb klammert man den Faktor zuerst aus und nimmt ihn am Ende wieder mal.",
      mitnehmen: "Das Abgezogene steht in der Klammer und wird mit a malgenommen.",
    },
    geogebra: bild({ sicht: parSicht(f, d, e), kurven: [{ name: "fp", f: parT(f, d, e), an: false }], punkte: [{ name: "pS", x: d, y: e, label: "S" }] }),
    schritte: [
      { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Vor $x^2$ steht bei $y = ${N}$ die Zahl $${z4(f)}$. Die binomische Formel beginnt aber mit $x^2$. Also klammern wir $${z4(f)}$ aus den ersten beiden Gliedern aus.` },
      { id: "innen", typ: "zahl", text: `$y = ${vorA(f)}[x^2 + \\square x]${vz(c)}$. Welche Zahl gehört vor das x in der eckigen Klammer?`, loesung: -2 * d, toleranz: EX,
        fehler: fehlerAus([{ wert: b, text: `Auch $${z4(b)}x$ wird durch $${z4(f)}$ geteilt.` }, { wert: 2 * d, text: "Vorzeichen prüfen: Beim Teilen durch eine positive Zahl bleibt es, durch eine negative dreht es sich." }], -2 * d, EX),
        tipps: [`$${z4(b)} : ${z4(f)}$`], richtig: `${lob()} $y = ${vorA(f)}[${inn}]${vz(c)}$.` },
      { id: "halb", typ: "zahl", text: `Jetzt wie gewohnt in der eckigen Klammer: Wie viel ist die Hälfte von $${z4(-2 * d)}$?`, loesung: -d, toleranz: EX,
        fehler: fehlerAus([{ wert: d, text: "Das Vorzeichen bleibt beim Halbieren." }, { wert: -2 * d, text: "Noch halbieren." }], -d, EX),
        tipps: [`$${z4(-2 * d)} : 2$`], richtig: `${lob()} Also $${inn} = ${kl(d)}^2 - ${z4(d * d)}$.` },
      { id: "e", typ: "zahl", text: `$y = ${vorA(f)}[${kl(d)}^2 - ${z4(d * d)}]${vz(c)}$. Multipliziere die eckige Klammer aus. Welche Zahl steht am Ende hinter $${kl(d)}^2$?`, loesung: e, toleranz: EX,
        fehler: fall(a, "e", e), tipps: [`$${z4(f)} \\cdot (-${z4(d * d)})${vz(c)}$`], richtig: `${lob()} $y = ${scheitelT(f, d, e)}$. Der [[Scheitel|pS]] der [[Parabel|fp]] liegt bei $S${P(d, e)}$.`, zeigeNachRichtig: ["fp", "pS"] },
      schluss(`$y = ${N} = ${scheitelT(f, d, e)}$, Scheitel $S${P(d, e)}$.`),
    ],
  });
}

BAU["q-ergaenzung"] = (a) => (a.sok.v === "mitA" ? mitA(a) : ergaenzung(a));

/* ================= 3 · Quadratische Gleichungen ================= */
function rein(a) {
  const { r, form: fo, k } = a.sok, G = fo === "quadrat" ? `x^2 = ${r * r}` : fo === "minus" ? `x^2 - ${r * r} = 0` : `${k}x^2 - ${k * r * r} = 0`;
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Vor uns liegt $${G}$. Ein x kommt nur als $x^2$ vor. Gesucht sind die Stellen, an denen die [[Parabel|fp]] $y = x^2$ die Höhe [[${r * r}|fh]] erreicht.` },
  ];
  if (fo !== "quadrat") schritte.push({ id: "umstellen", typ: "zahl", text: fo === "faktor" ? `Bringe $${k * r * r}$ nach rechts und teile durch $${k}$. $x^2 = ?$` : `Bringe $${r * r}$ nach rechts. $x^2 = ?$`,
    loesung: r * r, toleranz: EX, fehler: fehlerAus([{ wert: k * r * r, text: `Noch durch $${k}$ teilen.` }, { wert: -r * r, text: "Auf der anderen Seite dreht sich das Vorzeichen." }], r * r, EX),
    tipps: ["Auf der anderen Seite dreht sich das Vorzeichen."], richtig: `${lob()} $x^2 = ${r * r}$.` });
  schritte.push(
    { id: "wurzel", typ: "zahl", text: `Welche positive Zahl ergibt mal sich selbst $${r * r}$?`, loesung: r, toleranz: EX,
      fehler: fehlerAus([{ wert: (r * r) / 2, text: "Gesucht ist die Wurzel, nicht die Hälfte." }, { wert: r * r, text: "Noch die Wurzel ziehen." }], r, EX),
      tipps: [`$\\sqrt{${r * r}}$`], richtig: `${lob()} $${r} \\cdot ${r} = ${r * r}$. Hier ist der [[Schnittpunkt|pN2]].`, zeigeNachRichtig: ["pN2"] },
    { id: "zweite", typ: "wahl", text: "Gibt es noch eine Lösung?",
      optionen: [{ text: `Ja, $x = -${r}$`, richtig: true }, { text: "Nein, nur diese eine", hinweis: `Rechne nach: $(-${r})^2 = (-${r}) \\cdot (-${r}) = ${r * r}$.` }, { text: `Ja, $x = ${r * r}$`, hinweis: `$${r * r}^2$ ist viel größer als $${r * r}$.` }],
      tipps: ["Minus mal Minus ergibt Plus."], richtig: `${lob()} Die Parabel ist symmetrisch: Auch bei $x = -${r}$ erreicht sie die [[Höhe ${r * r}|pN1]].`, zeigeNachRichtig: ["pN1"] },
    schluss(`$${G}$ hat zwei Lösungen: $x = -${r}$ und $x = ${r}$.`),
  );
  return gespraech(a, {
    titel: "Rein quadratische Gleichung", gegeben: `$${G}$`,
    vorwissen: ["Quadratzahlen", "Wurzel ziehen"], merkzettel: [{ begriff: "Zwei Lösungen", text: "$x^2 = c$ mit $c > 0$: $x = \\sqrt{c}$ oder $x = -\\sqrt{c}$" }],
    selbst: [F(a, "x1", "zweite", "kleinere Lösung"), F(a, "x2", "wurzel", "größere Lösung")],
    hefteintrag: `$${G}$\n\n${fo === "quadrat" ? "" : `$x^2 = ${r * r}$\n\n`}$x = ${r}$ oder $x = -${r}$`,
    rueckblick: {
      titel: "Zwei Wurzeln", frage: `Welche Lösungen hat $${G}$?`,
      schritte: [
        ...(fo === "quadrat" ? [] : [{ kurz: "Umstellen", text: `$x^2 = ${r * r}$` }]),
        { kurz: "Wurzel", text: `$\\sqrt{${r * r}} = ${r}$` },
        { kurz: "Zweite Lösung", text: `$(-${r})^2 = ${r * r}$, also auch $x = -${r}$.` },
      ],
      einsicht: "Ein Quadrat vergisst das Vorzeichen. Deshalb führen eine positive und eine negative Zahl zum selben Ergebnis.",
      mitnehmen: "Bei x² = Zahl immer an die negative Lösung denken.",
    },
    geogebra: bild({ sicht: [-r - 2, r + 2, -2, r * r + 3], kurven: [{ name: "fp", f: "t^2" }, { name: "fh", f: String(r * r), farbe: "wasser", dicke: 3 }],
      punkte: [{ name: "pN1", x: -r, y: r * r, label: "" }, { name: "pN2", x: r, y: r * r, label: "" }] }),
    schritte,
  });
}

function ausklammern(a) {
  const { a: f, b, r, x1, x2 } = a.sok, G = `${normT(f, b, 0)} = 0`, kla = normT(0, f, b);
  return gespraech(a, {
    titel: "Lösen durch Ausklammern", gegeben: `$${G}$`,
    vorwissen: ["Ausklammern", "Nullprodukt"], merkzettel: [MERK.produkt],
    selbst: [F(a, "x1", "zweite", "kleinere Lösung"), F(a, "x2", "zweite", "größere Lösung")],
    hefteintrag: `$${G}$\n\n$x \\cdot (${kla}) = 0$\n\n$x = 0$ oder $${kla} = 0$, also $x = ${z4(r)}$`,
    rueckblick: {
      titel: "x ausklammern", frage: `Welche Lösungen hat $${G}$?`,
      schritte: [
        { kurz: "Ausklammern", text: `$x \\cdot (${kla}) = 0$` },
        { kurz: "Erster Faktor", text: "$x = 0$" },
        { kurz: "Zweiter Faktor", text: `$${kla} = 0$, also $x = ${z4(r)}$` },
      ],
      einsicht: "Fehlt die Zahl ohne x, steckt in jedem Glied ein x. Klammert man es aus, entsteht ein Produkt, und ein Produkt ist nur 0, wenn ein Faktor 0 ist.",
      mitnehmen: "Nie durch x teilen: Dabei geht die Lösung x = 0 verloren.",
    },
    geogebra: bild({ sicht: sicht([x1, x2], [f * r * r / -4, 0], 2), kurven: [{ name: "fp", f: `${gz(f)}*t^2+(${gz(b)})*t` }],
      punkte: [{ name: "pN1", x: x1, y: 0, label: "" }, { name: "pN2", x: x2, y: 0, label: "" }] }),
    schritte: [
      { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Vor uns liegt $${G}$. Gesucht sind die Stellen, an denen die [[Parabel|fp]] die x-Achse trifft. Eine Zahl ohne x gibt es hier nicht.` },
      { id: "aus", typ: "wahl", text: "Welchen Faktor kann man aus beiden Gliedern ausklammern?",
        optionen: [{ text: "$x$", richtig: true }, { text: "$x^2$", hinweis: "Im zweiten Glied steht nur ein einfaches x." }, { text: "keinen", hinweis: "Schau genau: In beiden Gliedern steckt ein x." }],
        tipps: ["Was steht in beiden Gliedern?"], richtig: `${lob()} $x \\cdot (${kla}) = 0$.` },
      { id: "erste", typ: "wahl", text: "Ein Produkt ist 0, wenn einer der Faktoren 0 ist. Was folgt aus dem ersten Faktor x?",
        optionen: [{ text: "$x = 0$ ist eine Lösung", richtig: true }, { text: "Er liefert keine Lösung", hinweis: "Setze $x = 0$ ein: Der erste Faktor ist dann $0$, das ganze Produkt also auch." }],
        tipps: ["Wann ist x selbst 0?"], richtig: `${lob()} [[x = 0|pN${x1 === 0 ? 1 : 2}]] ist eine Lösung.`, zeigeNachRichtig: [`pN${x1 === 0 ? 1 : 2}`] },
      { id: "zweite", typ: "zahl", text: `Für welches x gilt $${kla} = 0$?`, loesung: r, toleranz: EX,
        fehler: fehlerAus([{ wert: -r, text: "Vorzeichen: Bringe die Zahl auf die andere Seite, dann dreht es sich." }, ...(f !== 1 ? [{ wert: -b, text: `Noch durch $${z4(f)}$ teilen.` }] : [])], r, EX),
        tipps: [`$${kla} = 0$ umstellen.`], richtig: `${lob()} [[x = ${z4(r)}|pN${x1 === 0 ? 2 : 1}]] ist die zweite Lösung.`, zeigeNachRichtig: [`pN${x1 === 0 ? 2 : 1}`] },
      schluss(`$${G}$ hat die Lösungen $x = ${z4(x1)}$ und $x = ${z4(x2)}$.`),
    ],
  });
}

function pq(a) {
  const { a: f, p, q, x1, x2, D, v } = a.sok, h = -p / 2, w = Math.sqrt(D), N = `${normT(1, p, q)} = 0`, G = `${normT(f, f * p, f * q)} = 0`;
  const schritte = [{ id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Vor uns liegt $${G}$. Ihre Lösungen sind die Stellen, an denen die [[Parabel|fp]] die x-Achse schneidet.` }];
  if (v === "normieren") schritte.push({ id: "teilen", typ: "zahl", text: `Die pq-Formel braucht eine 1 vor $x^2$. Teile die ganze Gleichung durch $${z4(f)}$. Welche Zahl steht dann vor dem x?`, loesung: p, toleranz: EX,
    fehler: fehlerAus([{ wert: f * p, text: `Auch dieses Glied wird durch $${z4(f)}$ geteilt.` }, ...(f * p !== -p ? [{ wert: -p, text: "Vorzeichen prüfen: Nur beim Teilen durch eine negative Zahl dreht es sich." }] : [])], p, EX),
    tipps: [`$${z4(f * p)} : ${z4(f)}$`], richtig: `${lob()} $${N}$, also $p = ${z4(p)}$ und $q = ${z4(q)}$.` });
  schritte.push(
    { id: "minusp", typ: "zahl", text: `${v === "normieren" ? "" : `Hier ist $p = ${z4(p)}$ und $q = ${z4(q)}$. `}Die Formel beginnt mit $-\\frac{p}{2}$. Wie viel ist das?`, loesung: h, toleranz: EX,
      fehler: fehlerAus([{ wert: -h, text: `Das Minus vor $\\frac{p}{2}$ dreht das Vorzeichen: $-\\frac{${z4(p)}}{2} = ${z4(h)}$.` }, { wert: -p, text: "Noch halbieren." }], h, EX),
      tipps: [`$-(${z4(p)}) : 2$`], richtig: `${lob()} $-\\frac{p}{2} = ${z4(h)}$.` },
    { id: "D", typ: "zahl", text: "Unter der Wurzel steht $(\\frac{p}{2})^2 - q$. Wie viel ist das?", loesung: D, toleranz: EX,
      fehler: fehlerAus([{ wert: h * h + q, text: `Von $(\\frac{p}{2})^2$ wird q abgezogen: $${z4(h * h)}${vz(-q)}$.` }, { wert: p * p - q, text: "Erst halbieren, dann quadrieren." }], D, EX),
      tipps: [`$${z4(h * h)}${vz(-q)}$`], richtig: `${lob()} $${z4(D)}$, und $\\sqrt{${z4(D)}} = ${z4(w)}$.` },
    { id: "x1", typ: "zahl", text: `Die kleinere Lösung ist $${z4(h)} - ${z4(w)}$. Wie viel ist das?`, loesung: x1, toleranz: EX, fehler: fall(a, "x1", x1),
      tipps: [`$${z4(h)} - ${z4(w)}$`], richtig: `${lob()} [[x = ${z4(x1)}|pN1]].`, zeigeNachRichtig: ["pN1"] },
    { id: "x2", typ: "zahl", text: `Und die größere, $${z4(h)} + ${z4(w)}$?`, loesung: x2, toleranz: EX, fehler: fall(a, "x2", x2),
      tipps: [`$${z4(h)} + ${z4(w)}$`], richtig: `${lob()} [[x = ${z4(x2)}|pN2]].`, zeigeNachRichtig: ["pN2"] },
    schluss(`$${G}$ hat die Lösungen $x = ${z4(x1)}$ und $x = ${z4(x2)}$.`),
  );
  return gespraech(a, {
    titel: v === "normieren" ? "Erst normieren, dann pq-Formel" : "Die pq-Formel", gegeben: `$${G}$`,
    vorwissen: ["Wurzel ziehen", "Vorzeichenregeln"], merkzettel: [MERK.pq],
    selbst: [F(a, "x1", "D", "kleinere Lösung"), F(a, "x2", "D", "größere Lösung")],
    hefteintrag: `${v === "normieren" ? `$${G}$ $\\quad | : ${z4(f)}$\n\n` : ""}$${N}$, $p = ${z4(p)}$, $q = ${z4(q)}$\n\n$x = ${z4(h)} \\pm \\sqrt{${z4(h * h)}${vz(-q)}} = ${z4(h)} \\pm ${z4(w)}$\n\n$x = ${z4(x1)}$ oder $x = ${z4(x2)}$`,
    rueckblick: {
      titel: "Die pq-Formel", frage: `Welche Lösungen hat $${G}$?`,
      schritte: [
        ...(v === "normieren" ? [{ kurz: "Normieren", text: `$${N}$` }] : []),
        { kurz: "Minus p halbe", text: `$-\\frac{p}{2} = ${z4(h)}$` },
        { kurz: "Unter der Wurzel", text: `$${z4(h * h)}${vz(-q)} = ${z4(D)}$` },
        { kurz: "Lösungen", text: `$${z4(h)} \\pm ${z4(w)}$: $x = ${z4(x1)}$ oder $x = ${z4(x2)}$` },
      ],
      einsicht: `Die Lösungen liegen symmetrisch um $${z4(h)}$, die Mitte zwischen den Nullstellen. Dort liegt auch der Scheitel.`,
      mitnehmen: "Vor der Formel normieren, dann p und q mit Vorzeichen ablesen.",
    },
    geogebra: bild({ sicht: sicht([x1, x2], [-D, 0], 2), kurven: [{ name: "fp", f: parT(1, h, -D) }],
      punkte: [{ name: "pN1", x: x1, y: 0, label: "" }, { name: "pN2", x: x2, y: 0, label: "" }] }),
    schritte,
  });
}

function anzahl(a) {
  const { p, q, D, typ, opt } = a.sok, h = p / 2, N = `${normT(1, p, q)} = 0`;
  const erkl = D > 0 ? "Positiv: Die Wurzel gibt es, mit Plus und mit Minus. Zwei Lösungen." : D === 0 ? "Null: Plus und Minus 0 ist dasselbe. Eine Lösung." : "Negativ: Aus einer negativen Zahl gibt es keine Wurzel. Keine Lösung.";
  return gespraech(a, {
    titel: "Wie viele Lösungen?", gegeben: `$${N}$`,
    vorwissen: ["pq-Formel"], merkzettel: [MERK.diskr], selbst: [],
    hefteintrag: `$${N}$, $p = ${z4(p)}$, $q = ${z4(q)}$\n\n$D = ${z4(h * h)}${vz(-q)} = ${z4(D)}$\n\n${D > 0 ? "$D > 0$" : D === 0 ? "$D = 0$" : "$D < 0$"}: ${opt[typ]}`,
    rueckblick: {
      titel: "Die Diskriminante", frage: `Wie viele Lösungen hat $${N}$?`,
      schritte: [
        { kurz: "Unter der Wurzel", text: `$D = ${z4(h * h)}${vz(-q)} = ${z4(D)}$` },
        { kurz: "Vorzeichen", text: erkl },
      ],
      einsicht: "Die Zahl unter der Wurzel entscheidet, bevor man irgendetwas ausrechnet. An der Parabel sieht man es auch: Sie schneidet die x-Achse, berührt sie oder bleibt darüber.",
      mitnehmen: "D > 0: zwei, D = 0: eine, D < 0: keine Lösung.",
    },
    geogebra: bild({ sicht: sicht([-h - 3, -h + 3], [-D, -D + 6], 1.5), kurven: [{ name: "fp", f: parT(1, -h, -D), an: false }] }),
    schritte: [
      { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Vor uns liegt $${N}$. Bevor wir rechnen: Wie viele Lösungen dürfen wir überhaupt erwarten? Das verrät die Zahl unter der Wurzel der pq-Formel.` },
      { id: "D", typ: "zahl", text: `Hier ist $p = ${z4(p)}$ und $q = ${z4(q)}$. Berechne $D = (\\frac{p}{2})^2 - q$.`, loesung: D, toleranz: EX,
        fehler: fehlerAus([{ wert: h * h + q, text: `Von $(\\frac{p}{2})^2$ wird q abgezogen: $${z4(h * h)}${vz(-q)}$.` }, { wert: p * p - q, text: "Erst halbieren, dann quadrieren." }, { wert: -h * h - q, text: "Ein Quadrat ist nie negativ." }], D, EX),
        tipps: [`$(\\frac{${z4(p)}}{2})^2 = ${z4(h * h)}$`], richtig: `${lob()} $D = ${z4(D)}$.` },
      { id: "anzahl", typ: "wahl", text: "Wie viele Lösungen hat die Gleichung also?",
        optionen: opt.map((o, i) => (i === typ ? { text: o, richtig: true } : { text: o, hinweis: `$D = ${z4(D)}$. ${erkl}` })),
        tipps: ["Positiv, 0 oder negativ?"], richtig: `${lob()} Sieh dir die [[Parabel|fp]] $y = ${normT(1, p, q)}$ an: ${D > 0 ? "Sie schneidet die x-Achse zweimal." : D === 0 ? "Sie berührt die x-Achse genau einmal." : "Sie bleibt über der x-Achse."}`, zeigeNachRichtig: ["fp"] },
      schluss(`$D = ${z4(D)}$, also ${opt[typ]}.`),
    ],
  });
}

BAU["q-gleichung"] = (a) => ({ rein, ausklammern, pq, normieren: pq, anzahl })[a.sok.v](a);

/* ================= 4 · Nullstellen und Schnittpunkte ================= */
function nullScheitel(a) {
  const { a: f, d, e, k, x1, x2 } = a.sok, T = scheitelT(f, d, e);
  return gespraech(a, {
    titel: "Nullstellen aus der Scheitelform", gegeben: `$y = ${T}$`,
    vorwissen: ["Scheitelpunktform", "Wurzel ziehen"], merkzettel: [MERK.scheitel],
    selbst: [F(a, "x1", "wurzel", "kleinere Nullstelle"), F(a, "x2", "wurzel", "größere Nullstelle")],
    hefteintrag: `$${T} = 0$\n\n$${kl(d)}^2 = ${z4(k * k)}$\n\n$${ohneK(kl(d))} = ${k}$ oder $${ohneK(kl(d))} = -${k}$\n\n$x = ${z4(x1)}$ oder $x = ${z4(x2)}$`,
    rueckblick: {
      titel: "Rückwärts zur Klammer", frage: `Wo schneidet $y = ${T}$ die x-Achse?`,
      schritte: [
        { kurz: "y = 0", text: `$${kl(d)}^2 = ${z4(k * k)}$` },
        { kurz: "Wurzel", text: `$${ohneK(kl(d))} = \\pm ${k}$` },
        { kurz: "Nullstellen", text: `$x = ${z4(x1)}$ oder $x = ${z4(x2)}$` },
      ],
      einsicht: `Die Nullstellen liegen symmetrisch zum Scheitel, je ${k} links und rechts von $x = ${z4(d)}$.`,
      mitnehmen: "Erst das Quadrat allein stellen, dann die Wurzel mit Plus und Minus.",
    },
    geogebra: bild({ sicht: parSicht(f, d, e, [x1, x2]), kurven: [{ name: "fp", f: parT(f, d, e) }],
      punkte: [{ name: "pS", x: d, y: e, label: "S", an: true, farbe: "matt" }, { name: "pN1", x: x1, y: 0, label: "" }, { name: "pN2", x: x2, y: 0, label: "" }] }),
    schritte: [
      { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Die [[Parabel|fp]] $y = ${T}$ hat ihren [[Scheitel|pS]] bei $S${P(d, e)}$. Wo schneidet sie die x-Achse? Dort ist $y = 0$.` },
      { id: "quadrat", typ: "zahl", text: `$${T} = 0$. Bringe $${z4(e)}$ nach rechts${f !== 1 ? ` und teile durch $${z4(f)}$` : ""}. $${kl(d)}^2 = ?$`, loesung: k * k, toleranz: EX,
        fehler: fehlerAus([{ wert: e / f, text: "Auf der anderen Seite dreht sich das Vorzeichen." }, ...(f !== 1 ? [{ wert: -e, text: `Noch durch $${z4(f)}$ teilen.` }] : [])], k * k, EX),
        tipps: [`$${vorA(f)}${kl(d)}^2 = ${z4(-e)}$`], richtig: `${lob()} $${kl(d)}^2 = ${z4(k * k)}$.` },
      { id: "wurzel", typ: "zahl", text: `Die Klammer ist also eine Zahl, deren Quadrat $${z4(k * k)}$ ist. Welche positive Zahl ist das?`, loesung: k, toleranz: EX,
        fehler: fehlerAus([{ wert: k * k, text: "Noch die Wurzel ziehen." }], k, EX), tipps: [`$\\sqrt{${z4(k * k)}}$`],
        richtig: `${lob()} Die Klammer ist $${k}$ oder $-${k}$.` },
      { id: "x1", typ: "zahl", text: `Aus $${ohneK(kl(d))} = -${k}$: Welche Nullstelle ist das?`, loesung: x1, toleranz: EX, fehler: fall(a, "x1", x1),
        tipps: [`$x = ${z4(d)} - ${k}$`], richtig: `${lob()} [[x = ${z4(x1)}|pN1]].`, zeigeNachRichtig: ["pN1"] },
      { id: "x2", typ: "zahl", text: `Und aus $${ohneK(kl(d))} = ${k}$?`, loesung: x2, toleranz: EX, fehler: fall(a, "x2", x2),
        tipps: [`$x = ${z4(d)} + ${k}$`], richtig: `${lob()} [[x = ${z4(x2)}|pN2]]. Beide liegen ${k} vom Scheitel entfernt.`, zeigeNachRichtig: ["pN2"] },
      schluss(`$y = ${T}$ hat die Nullstellen $x = ${z4(x1)}$ und $x = ${z4(x2)}$.`),
    ],
  });
}

function produkt(a) {
  const { a: f, x1, x2 } = a.sok, T = vorA(f) + kl(x1) + kl(x2), m = (x1 + x2) / 2, ys = f * (m - x1) * (m - x2);
  return gespraech(a, {
    titel: "Nullstellen aus der Produktform", gegeben: `$y = ${T}$`,
    vorwissen: ["Nullprodukt"], merkzettel: [MERK.produkt],
    selbst: [F(a, "x1", "x1", "kleinere Nullstelle"), F(a, "x2", "x1", "größere Nullstelle")],
    hefteintrag: `$y = ${T}$\n\n$${kl(x1)} = 0$ oder $${kl(x2)} = 0$\n\n$x = ${z4(x1)}$ oder $x = ${z4(x2)}$`,
    rueckblick: {
      titel: "Ablesen statt rechnen", frage: `Wo schneidet $y = ${T}$ die x-Achse?`,
      schritte: [
        { kurz: "Nullprodukt", text: "Ein Faktor muss 0 sein." },
        { kurz: "Erste Klammer", text: `$${kl(x1)} = 0$: $x = ${z4(x1)}$` },
        { kurz: "Zweite Klammer", text: `$${kl(x2)} = 0$: $x = ${z4(x2)}$` },
      ],
      einsicht: "In der Produktform stehen die Nullstellen schon da, nur mit umgedrehtem Vorzeichen. Der Faktor davor ändert sie nicht.",
      mitnehmen: "(x − r) wird 0 bei x = r.",
    },
    geogebra: bild({ sicht: sicht([x1, x2], [ys, 0], 2), kurven: [{ name: "fp", f: `${gz(f)}*(t-(${gz(x1)}))*(t-(${gz(x2)}))` }],
      punkte: [{ name: "pN1", x: x1, y: 0, label: "" }, { name: "pN2", x: x2, y: 0, label: "" }] }),
    schritte: [
      { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Die [[Parabel|fp]] $y = ${T}$ steht als Produkt da. Das ist ein Glücksfall.` },
      { id: "regel", typ: "wahl", text: "Wann ist ein Produkt 0?",
        optionen: [{ text: "wenn einer der Faktoren 0 ist", richtig: true }, { text: "nur wenn alle Faktoren 0 sind", hinweis: "$0 \\cdot 5 = 0$: Ein einziger Faktor 0 genügt." }, { text: "wenn die Faktoren gleich sind", hinweis: "$3 \\cdot 3 = 9$, nicht 0." }],
        tipps: ["Denk an $0 \\cdot 7$."], richtig: `${lob()} Wir suchen, wo eine der Klammern 0 wird.` },
      { id: "x1", typ: "zahl", text: `Für welches x gilt $${ohneK(kl(x1))} = 0$?`, loesung: x1, toleranz: EX, fehler: fall(a, "x1", x1),
        tipps: [`$${kl(x1).replace(/^\(|\)$/g, "")} = 0$`], richtig: `${lob()} [[x = ${z4(x1)}|pN1]].`, zeigeNachRichtig: ["pN1"] },
      { id: "x2", typ: "zahl", text: `Und für welches x gilt $${ohneK(kl(x2))} = 0$?`, loesung: x2, toleranz: EX, fehler: fall(a, "x2", x2),
        tipps: [`$${kl(x2).replace(/^\(|\)$/g, "")} = 0$`], richtig: `${lob()} [[x = ${z4(x2)}|pN2]].`, zeigeNachRichtig: ["pN2"] },
      schluss(`$y = ${T}$ hat die Nullstellen $x = ${z4(x1)}$ und $x = ${z4(x2)}$.`),
    ],
  });
}

function schnitt(a) {
  const { b, c, m, n, p, q, x1, x2, y1, y2 } = a.sok, PT = normT(1, b, c), GT = normT(0, m, n), N = `${normT(1, p, q)} = 0`;
  const hS = -b / 2, eS = c - hS * hS;
  return gespraech(a, {
    titel: "Parabel und Gerade schneiden", gegeben: `$y = ${PT}$ und $y = ${GT}$`,
    vorwissen: ["Gleichsetzen", "pq-Formel"], merkzettel: [MERK.pq],
    selbst: [F(a, "x1", "ansatz", "x-Koordinate des linken Schnittpunkts"), F(a, "x2", "ansatz", "x-Koordinate des rechten Schnittpunkts")],
    hefteintrag: `$${PT} = ${GT}$\n\n$${N}$\n\n$x = ${z4(x1)}$ oder $x = ${z4(x2)}$\n\nSchnittpunkte $${P(x1, y1)}$ und $${P(x2, y2)}$`,
    rueckblick: {
      titel: "Gleichsetzen", frage: `Wo schneiden sich $y = ${PT}$ und $y = ${GT}$?`,
      schritte: [
        { kurz: "Gleichsetzen", text: `$${PT} = ${GT}$` },
        { kurz: "Nach links", text: `$${N}$` },
        { kurz: "pq-Formel", text: `$x = ${z4(x1)}$ oder $x = ${z4(x2)}$` },
        { kurz: "y dazu", text: `$${P(x1, y1)}$ und $${P(x2, y2)}$` },
      ],
      einsicht: "Im Schnittpunkt haben beide Graphen dasselbe x und dasselbe y. Deshalb darf man die beiden Terme gleichsetzen.",
      mitnehmen: "Alles auf eine Seite, dann ist es eine gewöhnliche quadratische Gleichung.",
    },
    geogebra: bild({ sicht: sicht([x1, x2, hS], [y1, y2, eS], 2), kurven: [{ name: "fp", f: parT(1, hS, eS) }, { name: "fg", f: gerT(m, n), farbe: "wasser", dicke: 3 }],
      punkte: [{ name: "pS1", x: x1, y: y1, label: "" }, { name: "pS2", x: x2, y: y2, label: "" }] }),
    schritte: [
      { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Die [[Parabel|fp]] $y = ${PT}$ und die [[Gerade|fg]] $y = ${GT}$ kreuzen sich zweimal. In den Schnittpunkten haben beide dasselbe y.` },
      { id: "ansatz", typ: "wahl", text: "Setze gleich und bringe alles auf die linke Seite. Welche Gleichung entsteht?",
        optionen: [
          { text: `$${N}$`, richtig: true },
          { text: `$${normT(1, b + m, c + n)} = 0$`, hinweis: `Beim Hinüberbringen dreht sich das Vorzeichen: Aus $${GT}$ wird links $${normT(0, -m, -n)}$.` },
          { text: `$${PT} = 0$`, hinweis: "Das wären die Nullstellen der Parabel. Die Gerade muss mit hinein." },
        ],
        tipps: [`$${PT} = ${GT}$`], richtig: `${lob()} $${N}$.` },
      { id: "x1", typ: "zahl", text: `Löse mit der pq-Formel. Wie heißt die kleinere Lösung?`, loesung: x1, toleranz: EX, fehler: fall(a, "x1", x1),
        tipps: [`$p = ${z4(p)}$, $q = ${z4(q)}$`, `$x = ${z4(-p / 2)} \\pm \\sqrt{${z4((p / 2) ** 2)}${vz(-q)}}$`], richtig: `${lob()} $x = ${z4(x1)}$.` },
      { id: "x2", typ: "zahl", text: "Und die größere?", loesung: x2, toleranz: EX, fehler: fall(a, "x2", x2),
        tipps: [`$${z4(-p / 2)} + \\sqrt{${z4((p / 2) ** 2 - q)}}$`], richtig: `${lob()} $x = ${z4(x2)}$.` },
      { id: "y1", typ: "zahl", text: `Welche y-Koordinate hat der linke Schnittpunkt? Setze $x = ${z4(x1)}$ in die Gerade ein.`, loesung: y1, toleranz: EX,
        fehler: fehlerAus([{ wert: x1, text: "Das ist die x-Koordinate." }, { wert: -m * x1 + n, text: `$${z4(m)} \\cdot (${z4(x1)})$: Vorzeichen prüfen.` }], y1, EX),
        tipps: [`$${z4(m)} \\cdot (${z4(x1)})${vz(n)}$`], richtig: `${lob()} Die Schnittpunkte sind [[${P(x1, y1)}|pS1]] und [[${P(x2, y2)}|pS2]].`, zeigeNachRichtig: ["pS1", "pS2"] },
      schluss(`Gleichsetzen, alles nach links, pq-Formel: Schnittpunkte $${P(x1, y1)}$ und $${P(x2, y2)}$.`),
    ],
  });
}

BAU["q-nullstellen"] = (a) => ({ nullScheitel, produkt, schnitt })[a.sok.v](a);

/* ================= 5 · Sachaufgaben ================= */
const WURF_WER = { kugel: "die Kugel", ball: "der Ball", brunnen: "der Strahl", fussball: "der Ball" };
function wurf(a) {
  const { g: art, a: f, d, e, k, h0, weite, wR, start } = a.sok, T = scheitelT(f, d, e), wer = WURF_WER[art], A = -f;
  const wTol = start ? 0.051 : EX, wZiel = start ? wR : weite, Q = r6(e / A);
  return gespraech(a, {
    titel: "Eine Wurfbahn", gegeben: `$h(x) = ${T}$`,
    vorwissen: ["Scheitelpunktform", "Nullstellen"], merkzettel: [MERK.scheitel],
    selbst: [F(a, "hoch", "hoch", "größte Höhe (in m)"), F(a, "weit", "quadrat", start ? "Weite (in m, eine Nachkommastelle)" : "Weite (in m)", wTol)],
    hefteintrag: `$h(x) = ${T}$\n\nHöchster Punkt: Scheitel $S${P(d, e)}$, also $${z4(e)}$ m hoch\n\nLandung: $h = 0$, $(x${vz(-d)})^2 = ${z4(Q)}$\n\n$x = ${z4(d)} + ${start ? `\\sqrt{${z4(Q)}} \\approx ${z4(wR)}` : z4(k)} ${start ? "" : `= ${z4(weite)}`}$ m`,
    rueckblick: {
      titel: "Scheitel und Nullstelle in der Sache", frage: `Wie hoch und wie weit kommt ${wer}?`,
      schritte: [
        { kurz: "Höhe", text: `Scheitel $S${P(d, e)}$: $${z4(e)}$ m` },
        { kurz: "Landung", text: `$h = 0$: $(x${vz(-d)})^2 = ${z4(Q)}$` },
        { kurz: "Weite", text: `$x ${start ? "\\approx" : "="} ${z4(wZiel)}$ m` },
      ],
      einsicht: `Der höchste Punkt einer Wurfbahn ist ihr Scheitel, die Landung eine Nullstelle. Die zweite Nullstelle ${start ? "liegt hinter dem Abwurfpunkt und gehört nicht zum Wurf" : "ist der Startpunkt"}.`,
      mitnehmen: "In der Sache prüfen, welche Lösung passt.",
    },
    geogebra: bild({ sicht: sicht([0, weite], [0, e], 1), kurven: [{ name: "fp", f: parT(f, d, e), von: 0, bis: weite }],
      punkte: [{ name: "pA", x: 0, y: h0, label: "", an: true, farbe: "wasser" }, { name: "pS", x: d, y: e, label: "S" }, { name: "pL", x: weite, y: 0, label: "" }] }),
    schritte: [
      { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. ${wer[0].toUpperCase() + wer.slice(1)} folgt der [[Bahn|fp]] $h(x) = ${T}$. Gestartet wird am [[Abwurfpunkt|pA]] bei $x = 0$.` },
      { id: "hoechst", typ: "wahl", text: "Wo auf der Bahn ist der höchste Punkt?",
        optionen: [{ text: "im Scheitel", richtig: true }, { text: "beim Abwurf", hinweis: `Beim Abwurf ist die Höhe $${z4(h0)}$ m, danach steigt die Bahn noch.` }, { text: "bei der Landung", hinweis: "Bei der Landung ist die Höhe 0." }],
        tipps: ["Die Parabel ist nach unten offen."], richtig: `${lob()} Im Scheitel.` },
      { id: "hoch", typ: "zahl", text: `Wie hoch kommt ${wer} also? (in m)`, loesung: e, toleranz: EX, fehler: fall(a, "hoch", e),
        tipps: ["Die y-Koordinate des Scheitels steht hinter der Klammer."], richtig: `${lob()} $${z4(e)}$ m, bei $x = ${z4(d)}$ m. Das ist der [[Scheitel|pS]].`, zeigeNachRichtig: ["pS"] },
      { id: "quadrat", typ: "zahl", text: `Bei der Landung ist $h = 0$. Bringe $${z4(e)}$ nach rechts und teile durch $${z4(f)}$. $(x${vz(-d)})^2 = ?$`, loesung: Q, toleranz: EX,
        fehler: fehlerAus([{ wert: e, text: `Noch durch $${z4(A)}$ teilen.` }, { wert: -Q, text: "Zweimal Minus: Beim Hinüberbringen und beim Teilen durch eine negative Zahl dreht sich das Vorzeichen." }, { wert: e * A, text: "Teilen, nicht malnehmen." }], Q, EX),
        tipps: [`$${z4(f)}(x${vz(-d)})^2 = ${z4(-e)}$`], richtig: `${lob()} $(x${vz(-d)})^2 = ${z4(Q)}$.` },
      { id: "weit", typ: "zahl", text: `Also ist $x${vz(-d)}$ gleich $\\sqrt{${z4(Q)}}$ oder $-\\sqrt{${z4(Q)}}$. Mit $-\\sqrt{${z4(Q)}}$ kommt man ${start ? "hinter den Abwurfpunkt, zu einem x unter 0" : "zurück zum Start bei x = 0"}. Wo landet ${wer}? (in m${start ? ", eine Nachkommastelle" : ""})`,
        loesung: wZiel, toleranz: wTol, fehler: fehlerAus(feld(a, "weit").fallen, wZiel, wTol),
        tipps: [`$x = ${z4(d)} + \\sqrt{${z4(Q)}}$`], richtig: `${lob()} Bei $x ${start ? "\\approx" : "="} ${z4(wZiel)}$ m ist die [[Landestelle|pL]].`, zeigeNachRichtig: ["pL"] },
      schluss(`${wer[0].toUpperCase() + wer.slice(1)} kommt $${z4(e)}$ m hoch und ${art === "brunnen" ? "reicht" : "fliegt"} ${start ? "etwa " : ""}$${z4(wZiel)}$ m weit.`),
    ],
  });
}

function bruecke(a) {
  const { A, w, h } = a.sok, T = scheitelT(-A, 0, h);
  return gespraech(a, {
    titel: "Ein Brückenbogen", gegeben: `$y = ${T}$`,
    vorwissen: ["Scheitel ablesen", "Wurzel ziehen"], merkzettel: [MERK.scheitel],
    selbst: [F(a, "hoch", "hoch", "Höhe des Bogens (in m)"), F(a, "weit", "quadrat", "Abstand der Fußpunkte (in m)")],
    hefteintrag: `$y = ${T}$\n\nScheitel $S(0 | ${z4(h)})$: Höhe $${z4(h)}$ m\n\n$${z4(A)}x^2 = ${z4(h)}$, $x^2 = ${z4(w * w)}$, $x = \\pm ${w}$\n\nAbstand der Fußpunkte: $${2 * w}$ m`,
    rueckblick: {
      titel: "Höhe und Spannweite", frage: `Wie hoch und wie weit ist der Bogen $y = ${T}$?`,
      schritte: [
        { kurz: "Höhe", text: `Scheitel $S(0 | ${z4(h)})$` },
        { kurz: "Fußpunkte", text: `$x^2 = ${z4(w * w)}$, $x = \\pm ${w}$` },
        { kurz: "Spannweite", text: `$${w} + ${w} = ${2 * w}$ m` },
      ],
      einsicht: "Der Bogen ist symmetrisch zur y-Achse. Ein Fußpunkt genügt, der andere liegt spiegelbildlich.",
      mitnehmen: "Spannweite = Abstand der beiden Nullstellen.",
    },
    geogebra: bild({ sicht: sicht([-w, w], [0, h], Math.max(2, w / 6)), kurven: [{ name: "fp", f: parT(-A, 0, h), von: -w - 2, bis: w + 2 }],
      punkte: [{ name: "pS", x: 0, y: h, label: "S" }, { name: "pN1", x: -w, y: 0, label: "" }, { name: "pN2", x: w, y: 0, label: "" }] }),
    schritte: [
      { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Der [[Bogen|fp]] $y = ${T}$ steht auf der x-Achse. Die Mitte liegt auf der y-Achse.` },
      { id: "hoch", typ: "zahl", text: "Wie hoch ist der Bogen? (in m)", loesung: h, toleranz: EX, fehler: fall(a, "hoch", h),
        tipps: ["Der höchste Punkt ist der Scheitel. Bei $x = 0$ fällt das $x^2$-Glied weg."], richtig: `${lob()} Der [[Scheitel|pS]] liegt $${z4(h)}$ m hoch.`, zeigeNachRichtig: ["pS"] },
      { id: "quadrat", typ: "zahl", text: `Die Fußpunkte liegen bei $y = 0$: $${z4(A)}x^2 = ${z4(h)}$. Wie groß ist $x^2$?`, loesung: w * w, toleranz: EX,
        fehler: fehlerAus([{ wert: h * A, text: "Teilen, nicht malnehmen." }, { wert: -w * w, text: "Beim Hinüberbringen dreht sich das Vorzeichen: Das Minus vor dem x²-Glied verschwindet." }], w * w, EX),
        tipps: [`$${z4(h)} : ${z4(A)}$`], richtig: `${lob()} $x^2 = ${z4(w * w)}$.` },
      { id: "w", typ: "zahl", text: "Wie weit liegt der rechte Fußpunkt von der Mitte entfernt? (in m)", loesung: w, toleranz: EX,
        fehler: fehlerAus([{ wert: w * w, text: "Noch die Wurzel ziehen." }], w, EX), tipps: [`$\\sqrt{${z4(w * w)}}$`], richtig: `${lob()} $${w}$ m, der linke liegt bei $-${w}$.`, zeigeNachRichtig: ["pN1", "pN2"] },
      { id: "weit", typ: "zahl", text: "Wie weit liegen die [[Fußpunkte|pN1,pN2]] auseinander? (in m)", loesung: 2 * w, toleranz: EX, fehler: fall(a, "weit", 2 * w),
        tipps: [`Von $-${w}$ bis $${w}$.`], richtig: `${lob()} $${2 * w}$ m.` },
      schluss(`Der Bogen ist $${z4(h)}$ m hoch und spannt sich über $${2 * w}$ m.`),
    ],
  });
}

function gehege(a) {
  const { wand, L, x, A, y } = a.sok, T = wand ? `x(${L} - 2x)` : `x(${L / 2} - x)`, n2 = L / 2;
  return gespraech(a, {
    titel: "Die größte Fläche", gegeben: `${L} m Zaun${wand ? ", an einer Hauswand" : ""}`,
    vorwissen: ["Rechtecksfläche", "Nullstellen der Produktform"], merkzettel: [MERK.produkt],
    selbst: [F(a, "x", "mitte", wand ? "Seite quer zur Wand (in m)" : "Seitenlänge x (in m)"), F(a, "A", "A", "größte Fläche (in m²)")],
    hefteintrag: `Eine Seite $x$, die andere $${wand ? `${L} - 2x` : `${L / 2} - x`}$\n\n$A(x) = ${T}$, Nullstellen $0$ und $${n2}$\n\nScheitel in der Mitte: $x = ${z4(x)}$ m\n\n$A = ${z4(x)} \\cdot ${z4(y)} = ${z4(A)}$ m²`,
    rueckblick: {
      titel: "Die Mitte zwischen den Nullstellen", frage: `Wie wird die Fläche mit ${L} m Zaun am größten?`,
      schritte: [
        { kurz: "Term", text: `$A(x) = ${T}$` },
        { kurz: "Nullstellen", text: `$x = 0$ und $x = ${n2}$` },
        { kurz: "Mitte", text: `$x = ${z4(x)}$ m` },
        { kurz: "Fläche", text: `$${z4(x)} \\cdot ${z4(y)} = ${z4(A)}$ m²` },
      ],
      einsicht: "Die Fläche ist eine nach unten offene Parabel. Ihr höchster Punkt liegt genau in der Mitte zwischen den Nullstellen, also braucht man die Scheitelform gar nicht.",
      mitnehmen: "Maximum gesucht: Scheitel. Scheitel = Mitte der Nullstellen.",
    },
    geogebra: bild({ sicht: [-1, Math.ceil(n2) + 1, -A / 10, Math.ceil(A * 1.15)], kurven: [{ name: "fp", f: wand ? `t*(${L}-2*t)` : `t*(${L / 2}-t)`, von: 0, bis: n2 }],
      punkte: [{ name: "pN", x: n2, y: 0, label: "" }, { name: "pS", x, y: A, label: "S" }] }),
    schritte: [
      { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Mit ${L} m Zaun soll ${wand ? "an einer Hauswand ein Gehege" : "ein Beet"} entstehen, so groß wie möglich. Nennen wir eine Seite x.` },
      { id: "term", typ: "wahl", text: wand ? "Die beiden Seiten quer zur Wand sind je x lang. Wie lang ist die Seite gegenüber der Wand?" : "Wie lang ist die andere Seite, wenn eine x lang ist?",
        optionen: wand
          ? [{ text: `$${L} - 2x$`, richtig: true }, { text: `$${L} - x$`, hinweis: "Es gibt zwei Seiten quer zur Wand. Beide brauchen Zaun." }, { text: `$${L / 2} - x$`, hinweis: "An der Wand ist kein Zaun. Der Zaun bildet nur drei Seiten." }]
          : [{ text: `$${L / 2} - x$`, richtig: true }, { text: `$${L} - x$`, hinweis: "Der Zaun läuft um alle vier Seiten. Zwei Seiten zusammen sind der halbe Umfang." }, { text: `$${L} - 2x$`, hinweis: `Das sind die zwei anderen Seiten zusammen. Eine davon ist halb so lang: $${L / 2} - x$.` }],
        tipps: [wand ? `Zaun: $x + x + \\text{Rest} = ${L}$` : `Zaun: $2x + 2 \\cdot \\text{Rest} = ${L}$`], richtig: `${lob()} Die Fläche ist $A(x) = ${T}$, eine [[Parabel|fp]].` },
      { id: "null2", typ: "zahl", text: `$A(x) = ${T}$ ist 0 für $x = 0$ und für welches andere x?`, loesung: n2, toleranz: EX,
        fehler: fehlerAus([{ wert: L, text: wand ? `$${L} - 2x = 0$: Noch durch 2 teilen.` : `Die Klammer heißt $${L / 2} - x$.` }, { wert: -n2, text: "Eine Länge ist positiv." }], n2, EX),
        tipps: [`Wann ist die Klammer 0?`], richtig: `${lob()} Bei [[x = ${n2}|pN]] bliebe keine Fläche übrig.`, zeigeNachRichtig: ["pN"] },
      { id: "mitte", typ: "zahl", text: "Der höchste Punkt einer Parabel liegt in der Mitte zwischen ihren Nullstellen. Welches x ist das? (in m)", loesung: x, toleranz: EX, fehler: fall(a, "x", x),
        tipps: [`Die Mitte zwischen $0$ und $${n2}$.`], richtig: `${lob()} $x = ${z4(x)}$ m.` },
      { id: "A", typ: "zahl", text: `Wie groß ist die Fläche dann? Die andere Seite ist $${z4(y)}$ m lang. (in m²)`, loesung: A, toleranz: EX, fehler: fall(a, "A", A),
        tipps: [`$${z4(x)} \\cdot ${z4(y)}$`], richtig: `${lob()} $${z4(A)}$ m², der [[Scheitel|pS]] der Flächenparabel.`, zeigeNachRichtig: ["pS"] },
      schluss(`Mit ${L} m Zaun wird die Fläche am größten bei $x = ${z4(x)}$ m: $${z4(A)}$ m².`),
    ],
  });
}

BAU["q-sach"] = (a) => ({ wurf, bruecke, gehege })[a.sok.v](a);

/* Gemischte Station nimmt den Baukasten ihrer Herkunft */
BAU["q-mix"] = (a) => BAU[a.herkunft](a);
})(typeof window !== "undefined" ? window : globalThis);
