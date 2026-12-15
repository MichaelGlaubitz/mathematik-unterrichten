/* =====================================================================
   SOKRATISCHER TRAINER · Dezimalzahlen (Klasse 6)
   Baukästen je Station (d-…) für /trainer/dezimalzahlen.html; Helfer und
   Gerüst aus sokrates-trainer.js. Die Station liefert in aufgabe.sok die
   gewürfelten Größen (trainer-bau/stationen_d.js), hier entsteht daraus
   das Gespräch samt GeoGebra-Zeichnung: Stellenwerttafel, Zahlenstrahl,
   Rechnung untereinander.
   ===================================================================== */
(function (g) {
"use strict";
const S = g.TrainerSokrates;
if (!S) return;
const { BAU, frage, feld, fehlerAus, gespraech, Zeichnung, dz, tx, lob, GANZ } = S;

const EX = 1e-6;
const r6 = (x) => Math.round(x * 1e6) / 1e6;
const D = (x) => dz(r6(x), 6);                                        // TeX: 0{,}375
const K = (x) => String(r6(x)).replace(".", ",");                      // Text: 0,375
const nks = (x) => (String(r6(x)).split(".")[1] || "").length;
const mitN = (x, st) => r6(x).toFixed(st).replace(".", ",");           // 0,70
const mitNT = (x, st) => mitN(x, st).replace(",", "{,}");
const hoch = (k) => 10 ** k;
const fehlerVon = (a, id, loesung) => fehlerAus((feld(a, id) || {}).fallen, loesung, EX);
const F = (a, id, ab, kurz) => frage(feld(a, id), ab, { kurz, tol: EX });
const STELLE = ["Zehntel", "Hundertstel", "Tausendstel"];
const SPN = { T: "Tausender", H: "Hunderter", Z: "Zehner", E: "Einer", z: "Zehntel", h: "Hundertstel", t: "Tausendstel" };
const WERT = { Zehner: 10, Einer: 1, Zehntel: 0.1, Hundertstel: 0.01, Tausendstel: 0.001 };
const DATIV = { Zehner: "Zehnern", Einer: "Einern", Zehntel: "Zehnteln", Hundertstel: "Hundertsteln", Tausendstel: "Tausendsteln" };
const schluss = (satz) => ({ id: "schluss", typ: "rede", text: `So halten wir fest, {name}: ${satz} Schreibe dir den Hefteintrag ab.` });
const stellen = (n) => (n === 1 ? "eine Stelle" : `${n} Stellen`);

/* ---------- Zeichnungen ---------- */
/* Stellenwerttafel. zeilen: [{x, name, farbe?, an?, nullen?, beschr?}]
   Namen: tafelGitter · kommaLinie · kopf<Stelle> · spalte<Stelle> (verdeckt) ·
   <name>g<i> / <name>d<i> (Ziffern) · Rückgabe namen[r] = {alle, nullen} */
function stellenZ(z, zeilen, o = {}) {
  const ganz = (x) => String(Math.floor(r6(x) + 1e-9));
  const nach = (x) => String(r6(x)).split(".")[1] || "";
  const gM = Math.min(4, Math.max(o.ganz || 1, ...zeilen.map((r) => ganz(r.x).length)));
  const dM = Math.min(3, Math.max(o.dez || 1, ...zeilen.map((r) => Math.max(nach(r.x).length, r.nullen || 0))));
  const kopf = ["T", "H", "Z", "E"].slice(4 - gM).concat(["z", "h", "t"].slice(0, dM));
  const W = 1.1, R = zeilen.length, C = kopf.length, oben = R + 1;
  const lin = [];
  for (let c = 0; c <= C; c++) if (c !== gM) lin.push(z.seg(c * W, 0, c * W, oben));
  for (let r = 0; r <= R + 1; r++) lin.push(z.seg(0, r, C * W, r));
  kopf.forEach((k, c) => z.liste("spalte" + SPN[k], [z.eck(c * W, 0, (c + 1) * W, oben)], { farbe: "gold", dicke: 1, fuellung: 0.3 }, false));
  z.liste("tafelGitter", lin, { farbe: "matt", dicke: 2 }, true);
  z.strecke("kommaLinie", gM * W, 0, gM * W, oben, { farbe: "gold", dicke: 6 }, true);
  kopf.forEach((k, c) => z.text("kopf" + SPN[k], k, c * W + W / 2 - 0.12, R + 0.75, c >= gM ? "wasser" : "hellgold", true));
  const namen = zeilen.map((zl, r) => {
    const y = R - 1 - r + 0.75, gs = ganz(zl.x), d = nach(zl.x), dn = d.padEnd(zl.nullen || 0, "0"), alle = [], nullen = [], an = zl.an !== false;
    gs.split("").forEach((ch, i) => alle.push(z.text(`${zl.name}g${i}`, ch, (gM - gs.length + i) * W + W / 2 - 0.12, y, zl.farbe || "creme", an)));
    dn.split("").forEach((ch, i) => {
      const nm = z.text(`${zl.name}d${i}`, ch, (gM + i) * W + W / 2 - 0.12, y, i >= d.length ? "matt" : zl.farbe || "creme", an && i < d.length);
      (i >= d.length ? nullen : alle).push(nm);
    });
    if (zl.beschr) alle.push(z.text(`${zl.name}b`, tx(zl.beschr), -0.3 - 0.15 * zl.beschr.length, y, "hellgold", an, true));
    return { alle, nullen };
  });
  z.text("tafelLegende", tx("z: Zehntel,  h: Hundertstel,  t: Tausendstel"), 0, -0.7, "matt", true, true);
  const breit = Math.max(0, ...zeilen.map((zl) => (zl.beschr ? 0.15 * zl.beschr.length + 0.4 : 0)));
  return { sicht: [-0.5 - breit, Math.max(C * W, 4.6) + 0.5, -1.2, oben + 0.5], namen, kopf, gM };
}
/* Zahlenstrahl über 10 Einheiten. Namen: strahlLinie · strahlStriche · strahlMarken ·
   strahlZahl<j> · Marken m.name (+ m.name+"Text") */
function strahlZ(z, von, bis, schritt, beschr, marken = []) {
  const L = 10, X = (v) => ((v - von) / (bis - von)) * L;
  const n = Math.round((bis - von) / schritt), jede = Math.round(beschr / schritt);
  z.strecke("strahlLinie", -0.4, 0, L + 0.6, 0, { farbe: "creme", dicke: 3 }, true);
  const klein = [], gross = [];
  for (let i = 0; i <= n; i++) { const xv = X(von + i * schritt), gr = i % jede === 0; (gr ? gross : klein).push(z.seg(xv, gr ? -0.32 : -0.16, xv, gr ? 0.32 : 0.16)); }
  if (klein.length) z.liste("strahlStriche", klein, { farbe: "matt", dicke: 2 }, true);
  z.liste("strahlMarken", gross, { farbe: "creme", dicke: 3 }, true);
  let j = 0;
  for (let i = 0; i <= n; i += jede) { const v = r6(von + i * schritt); z.text(`strahlZahl${j++}`, D(v), X(v) - 0.09 * K(v).length, -0.9, "matt", true, true); }
  for (const m of marken) {
    z.strecke(m.name, X(m.x), -0.45, X(m.x), 0.45, { farbe: m.farbe || "gold", dicke: 8 }, m.an !== false);
    if (m.text) z.text(m.name + "Text", m.text, X(m.x) - 0.1 * m.text.replace(/\{,\}/g, ",").length, 1.15, m.farbe || "gold", m.an !== false, true);
  }
  return [-0.8, L + 0.9, -1.7, 1.7];
}
/* Rechnung untereinander, Komma unter Komma. zeilen: [{t:"12,50", name, op?, farbe?, an?, nullen?, strich?}]
   Namen: <name><i> (Zeichen), <name>k (Komma), <name>s (Strich), kommaSpalte(Zwei); namen[r] = {alle, nullen} */
function spaltenZ(z, zeilen, o = {}) {
  const W = 0.55, dx = o.dx || 0, R = zeilen.length;
  const teile = zeilen.map((r) => { const [gs, d = ""] = r.t.split(","); return { ...r, gs, d }; });
  const gM = Math.max(...teile.map((r) => r.gs.length)), dM = Math.max(...teile.map((r) => r.d.length));
  const xK = dx + gM * W;
  const namen = teile.map((r, ri) => {
    const y = R - 1 - ri, an = r.an !== false, alle = [], nullen = [];
    let i = 0;
    if (r.op) alle.push(z.text(`${r.name}${i++}`, r.op, dx - W - 0.1, y, "matt", an));
    r.gs.split("").forEach((ch, j) => alle.push(z.text(`${r.name}${i++}`, ch, dx + (gM - r.gs.length + j) * W + 0.12, y, r.farbe || "creme", an)));
    if (r.d.length) alle.push(z.text(`${r.name}k`, "{,}", xK - 0.02, y, r.farbe || "creme", an));
    r.d.split("").forEach((ch, j) => {
      const null_ = j >= r.d.length - (r.nullen || 0);
      const nm = z.text(`${r.name}${i++}`, ch, xK + 0.2 + j * W, y, null_ ? "matt" : r.farbe || "creme", an && !null_);
      (null_ ? nullen : alle).push(nm);
    });
    if (r.strich) alle.push(z.strecke(`${r.name}s`, dx - W - 0.2, y + 0.22, xK + 0.2 + dM * W, y + 0.22, { farbe: "creme", dicke: 3 }, an));
    return { alle, nullen };
  });
  const kn = "kommaSpalte" + (o.dx ? "Zwei" : "");
  z.liste(kn, [z.eck(xK - 0.06, -0.62, xK + 0.22, R - 0.42)], { farbe: "wasser", dicke: 1, fuellung: 0.3 }, false);
  return { sicht: [dx - W - 0.6, xK + 0.4 + dM * W + 0.5, -0.9, R + 0.3], namen, kommaName: kn };
}
const vereinige = (...s) => [Math.min(...s.map((v) => v[0])), Math.max(...s.map((v) => v[1])), Math.min(...s.map((v) => v[2])), Math.max(...s.map((v) => v[3]))];
/* Zahl Zeichen für Zeichen (für Hervorhebungen der Nachkommastellen) */
function zahlZ(z, name, x, x0, y, farbe, an = true) {
  const s = K(x), W = 0.36, alle = [];
  let px = x0, nachVon = null;
  for (const [i, ch] of [...s].entries()) {
    if (ch === ",") { alle.push(z.text(`${name}k`, "{,}", px - 0.04, y, farbe, an)); px += 0.2; nachVon = px; continue; }
    alle.push(z.text(`${name}${i}`, ch, px, y, farbe, an)); px += W;
  }
  return { alle, ende: px, nachVon, nachBis: px };
}

/* ================= 1 · Bruch ↔ Dezimalzahl ================= */
BAU["d-umwandeln"] = (a) => (a.sok.art === "zuDezimal" ? zuDezimal(a) : a.sok.art === "zuBruch" ? zuBruch(a) : stelle(a));

function zuDezimal(a) {
  const { z: zae, n, f, N, w } = a.sok, st = String(N).length - 1, name = STELLE[st - 1];
  const zz = zae * f;
  const zg = Zeichnung();
  const T = stellenZ(zg, [{ x: w, name: "erg", an: false, farbe: "hellgold", nullen: st }], { dez: st });
  const spalte = "spalte" + name;
  const fw = fehlerVon(a, "w", w);
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wir schreiben $\\frac{${zae}}{${n}}$ als Dezimalzahl.\n\nNach dem [[Komma|kommaLinie]] kennt eine Dezimalzahl nur [[Zehntel|spalteZehntel]], Hundertstel und Tausendstel. Also brauchen wir einen Bruch mit dem Nenner 10, 100 oder 1000.` },
    { id: "faktor", typ: "zahl", text: `Der Nenner ${n} soll ${N} werden. Mit welcher Zahl musst du ${n} malnehmen?`,
      loesung: f, toleranz: GANZ, falsch: `Frage dich: ${n} mal wie viel ergibt ${N}?`,
      fehler: fehlerAus([{ wert: N - n, text: "Erweitern heißt malnehmen, nicht addieren." }], f, GANZ),
      tipps: [`Rechne ${N} : ${n}.`], richtig: `${lob()} $${n} \\cdot ${f} = ${N}$.` },
    { id: "zaehler", typ: "zahl", text: `Beim Erweitern wird auch der Zähler mit ${f} malgenommen. Wie heißt der neue Zähler?`,
      loesung: zz, toleranz: GANZ, falsch: `Rechne ${zae} · ${f}.`,
      fehler: fehlerAus([{ wert: zae, text: "Der Zähler muss genauso malgenommen werden wie der Nenner, sonst ändert sich der Wert." }, { wert: zae + f, text: "Erweitern heißt malnehmen, nicht addieren." }], zz, GANZ),
      tipps: [`$${zae} \\cdot ${f}$`], richtig: `${lob()} $\\frac{${zae}}{${n}} = \\frac{${zz}}{${N}}$. Das sind ${zz} ${name}.` },
    { id: "dezimal", typ: "zahl", text: `${zz} ${name}: Die letzte Ziffer gehört in die Spalte der [[${name}|${spalte}]]. Wie heißt die Dezimalzahl?`,
      loesung: w, toleranz: EX, falsch: `${name} heißt: ${stellen(st)} nach dem Komma.`, fehler: fw,
      tipps: [`Die letzte Ziffer von ${zz} steht an der ${st}. Stelle nach dem Komma.`, `${zz} ${name} = $${D(w)}$`],
      richtig: `${lob()} $\\frac{${zae}}{${n}} = ${D(w)}$.`, zeigeNachRichtig: T.namen[0].alle },
    { id: "probe", typ: "wahl", text: `Es gibt noch einen zweiten Weg: Ein Bruch ist eine Geteiltaufgabe. Welche?`,
      optionen: [
        { text: `$${zae} : ${n}$`, richtig: true },
        { text: `$${n} : ${zae}$`, hinweis: "Der Zähler wird geteilt, der Nenner teilt." },
        { text: `$${zae} \\cdot ${n}$`, hinweis: "Der Bruchstrich ist ein Geteiltzeichen." },
      ],
      tipps: ["Lies den Bruchstrich als „geteilt durch“."], richtig: `Genau. $${zae} : ${n} = ${D(w)}$, dasselbe Ergebnis.` },
    schluss(`Den Nenner auf 10, 100 oder 1000 bringen, dann die Stellen ablesen. $$\\frac{${zae}}{${n}} = \\frac{${zz}}{${N}} = ${D(w)}$$`),
  ];
  return gespraech(a, {
    titel: "Vom Bruch zur Dezimalzahl", gegeben: `$\\frac{${zae}}{${n}}$`,
    vorwissen: ["Erweitern: Zähler und Nenner mit derselben Zahl malnehmen", "Stellen nach dem Komma: Zehntel, Hundertstel, Tausendstel"],
    merkzettel: [{ begriff: "Zehnerbruch", text: "Ein Bruch mit Nenner 10, 100 oder 1000. Er lässt sich sofort als Dezimalzahl schreiben." }],
    selbst: [F(a, "w", "dezimal", "Dezimalzahl")],
    hefteintrag: `$\\frac{${zae}}{${n}} = \\frac{${zae} \\cdot ${f}}{${n} \\cdot ${f}} = \\frac{${zz}}{${N}} = ${D(w)}$\n\nProbe: $${zae} : ${n} = ${D(w)}$`,
    rueckblick: {
      titel: "Erweitern auf Zehntel, Hundertstel, Tausendstel", frage: `Wie wird aus $\\frac{${zae}}{${n}}$ eine Dezimalzahl?`,
      schritte: [
        { kurz: "Ziel", text: "Dezimalzahlen zählen in Zehnteln, Hundertsteln und Tausendsteln. Also soll der Nenner 10, 100 oder 1000 werden." },
        { kurz: "Erweitern", text: `Mit ${f} erweitert: $\\frac{${zae}}{${n}} = \\frac{${zz}}{${N}}$.` },
        { kurz: "Ablesen", text: `${zz} ${name} sind $${D(w)}$.` },
        { kurz: "Probe", text: `Der Bruchstrich ist ein Geteiltzeichen: $${zae} : ${n} = ${D(w)}$.` },
      ],
      einsicht: `Ein Bruch und eine Dezimalzahl können dieselbe Zahl sein: $$\\frac{${zae}}{${n}} = ${D(w)}$$`,
      mitnehmen: "Ich erweitere auf 10, 100 oder 1000. Klappt das nicht gut, rechne ich Zähler durch Nenner.",
    },
    geogebra: zg.fertig(T.sicht), schritte,
  });
}

function zuBruch(a) {
  const { x, st, zz, N, g: gt, Z, Nn } = a.sok, name = STELLE[st - 1];
  const zg = Zeichnung();
  const T = stellenZ(zg, [{ x, name: "zahl" }], { dez: st });
  const spalte = "spalte" + name;
  const andere = [10, 100, 1000].filter((v) => v !== N);
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wir schreiben $${D(x)}$ als Bruch. In der [[Stellenwerttafel|tafelGitter]] siehst du, wo jede Ziffer steht.` },
    { id: "nenner", typ: "wahl", text: `Die letzte Ziffer steht in der Spalte der [[${name}|${spalte}]]. Welchen Nenner bekommt der Bruch also zuerst?`,
      optionen: [
        { text: `$${N}$`, richtig: true },
        ...andere.map((v) => ({ text: `$${v}$`, hinweis: `${K(x)} hat ${stellen(st)} nach dem Komma. Das sind ${name}, also Nenner ${N}.` })),
      ],
      tipps: ["Eine Stelle nach dem Komma: Zehntel. Zwei: Hundertstel. Drei: Tausendstel."], richtig: `${lob()} Es sind ${name}, also Nenner ${N}.`, zeigeNachRichtig: [spalte] },
    { id: "zaehler", typ: "zahl", text: `Wie viele ${name} sind es? Das ist der Zähler.`,
      loesung: zz, toleranz: GANZ, falsch: `Lies die Ziffern nach dem Komma als eine Zahl: ${zz}.`,
      tipps: [`Die Ziffern nach dem Komma ergeben ${zz}.`], richtig: `${lob()} $${D(x)} = \\frac{${zz}}{${N}}$.` },
  ];
  const selbst = [];
  if (gt > 1) {
    const teilF = [2, 5, 4, 25, 8, 125].filter((t) => gt % t === 0 && t !== gt);
    schritte.push(
      { id: "teiler", typ: "zahl", text: `Nun kürzen wir. Welches ist die größte Zahl, durch die sich ${zz} und ${N} beide teilen lassen?`,
        loesung: gt, toleranz: GANZ, falsch: "Probiere 2, 4, 5, 8, 10, 25 … Welche größte Zahl teilt beide?",
        fehler: fehlerAus(teilF.map((t) => ({ wert: t, text: `Durch ${t} geht es, aber danach kannst du noch weiter kürzen. Gesucht ist der größte gemeinsame Teiler.` })), gt, GANZ),
        tipps: [`${zz} : ${gt} = ${Z} und ${N} : ${gt} = ${Nn}.`], richtig: `${lob()} Beide lassen sich durch ${gt} teilen.` },
      { id: "neuZ", typ: "zahl", text: `Wie heißt der gekürzte Zähler?`, loesung: Z, toleranz: GANZ, falsch: `Rechne ${zz} : ${gt}.`,
        fehler: fehlerVon(a, "z", Z).map((f) => ({ ...f, toleranz: GANZ })), tipps: [`$${zz} : ${gt}$`], richtig: `${lob()} Zähler ${Z}.` },
      { id: "neuN", typ: "zahl", text: `Und der gekürzte Nenner?`, loesung: Nn, toleranz: GANZ, falsch: `Rechne ${N} : ${gt}.`,
        fehler: fehlerVon(a, "n", Nn).map((f) => ({ ...f, toleranz: GANZ })), tipps: [`$${N} : ${gt}$`], richtig: `${lob()} $\\frac{${zz}}{${N}} = \\frac{${Z}}{${Nn}}$.` },
    );
    selbst.push(F(a, "z", "neuZ", "Zähler"), F(a, "n", "neuN", "Nenner"));
  } else {
    schritte.push({ id: "kuerzen", typ: "wahl", text: `Lässt sich $\\frac{${zz}}{${N}}$ noch kürzen?`,
      optionen: [
        { text: `Nein, ${zz} und ${N} haben keinen gemeinsamen Teiler`, richtig: true },
        { text: "Ja, durch 2", hinweis: `${zz} ist ungerade, also nicht durch 2 teilbar.` },
        { text: "Ja, durch 5", hinweis: `${zz} endet nicht auf 0 oder 5, also ist es nicht durch 5 teilbar.` },
      ],
      tipps: [`${N} hat nur die Teiler 2 und 5 (und ihre Produkte). Prüfe, ob ${zz} durch 2 oder 5 teilbar ist.`], richtig: `Recht so. $\\frac{${zz}}{${N}}$ ist schon vollständig gekürzt.` });
    selbst.push(F(a, "z", "zaehler", "Zähler"), F(a, "n", "nenner", "Nenner"));
  }
  schritte.push(schluss(`Stellen zählen gibt den Nenner, die Ziffern nach dem Komma den Zähler, dann kürzen. $$${D(x)} = \\frac{${zz}}{${N}}${gt > 1 ? ` = \\frac{${Z}}{${Nn}}` : ""}$$`));
  return gespraech(a, {
    titel: "Von der Dezimalzahl zum Bruch", gegeben: `$${D(x)}$`,
    vorwissen: ["Stellen nach dem Komma: Zehntel, Hundertstel, Tausendstel", "Kürzen: Zähler und Nenner durch dieselbe Zahl teilen"],
    merkzettel: [{ begriff: "vollständig gekürzt", text: "Zähler und Nenner haben keinen gemeinsamen Teiler außer 1 mehr." }],
    selbst,
    hefteintrag: `$${D(x)} = \\frac{${zz}}{${N}}${gt > 1 ? ` = \\frac{${zz} : ${gt}}{${N} : ${gt}} = \\frac{${Z}}{${Nn}}` : ""}$`,
    rueckblick: {
      titel: "Stellen zählen, dann kürzen", frage: `Welcher Bruch ist $${D(x)}$?`,
      schritte: [
        { kurz: "Stellen zählen", text: `${stellen(st)} nach dem Komma: ${name}, also Nenner ${N}.` },
        { kurz: "Zähler", text: `Die Ziffern nach dem Komma ergeben ${zz}: $\\frac{${zz}}{${N}}$.` },
        { kurz: "Kürzen", text: gt > 1 ? `Durch ${gt} gekürzt: $\\frac{${Z}}{${Nn}}$.` : "Es gibt keinen gemeinsamen Teiler, der Bruch ist schon gekürzt." },
      ],
      einsicht: `Die Stellenzahl verrät den Nenner: $$${D(x)} = \\frac{${zz}}{${N}}$$`,
      mitnehmen: "Ich zähle die Stellen nach dem Komma, schreibe den Zehnerbruch und kürze so weit wie möglich.",
    },
    geogebra: zg.fertig(T.sicht), schritte,
  });
}

function stelle(a) {
  const { x, d, pos, namen } = a.sok, nm = namen[pos], wert = r6(d * WERT[nm]);
  const zg = Zeichnung();
  const T = stellenZ(zg, [{ x, name: "zahl" }]);
  const opt = namen.slice(-4);
  const nachKomma = { Zehntel: 1, Hundertstel: 2, Tausendstel: 3 }[nm] || 0;
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Welchen Wert hat die Ziffer ${d} in $${D(x)}$? Jede Ziffer bekommt ihren Wert von ihrer Spalte in der [[Stellenwerttafel|tafelGitter]].` },
    { id: "nachKomma", typ: "wahl", text: `Welche Stelle steht direkt rechts vom [[Komma|kommaLinie]]?`,
      optionen: [
        { text: "Die Zehntel", richtig: true },
        { text: "Die Einer", hinweis: "Die Einer stehen links vom Komma. Rechts beginnen die Teile eines Ganzen." },
        { text: "Die Zehner", hinweis: "Die Zehner stehen links vom Komma, noch vor den Einern." },
      ],
      tipps: ["Rechts vom Komma wird ein Ganzes in 10 Teile geteilt."], richtig: `${lob()} Dann folgen Hundertstel und Tausendstel.`, zeigeNachRichtig: ["spalteZehntel"] },
    { id: "spalte", typ: "wahl", text: `In welcher Spalte steht die ${d}?`,
      optionen: opt.map((o) => (o === nm ? { text: o, richtig: true } : { text: o, hinweis: `In der Spalte ${o} steht eine andere Ziffer. Suche die ${d} in der Tafel.` })),
      tipps: [`Zähle vom Komma aus. Die ${d} steht ${nachKomma ? `an der ${nachKomma}. Stelle nach dem Komma` : "vor dem Komma"}.`], richtig: `${lob()} Die ${d} steht bei den [[${DATIV[nm]}|spalte${nm}]].`, zeigeNachRichtig: ["spalte" + nm] },
    { id: "wert", typ: "zahl", text: `Wie viel sind ${d} ${nm} als Zahl geschrieben?`,
      loesung: wert, toleranz: EX, falsch: nachKomma ? `${nm}: ${stellen(nachKomma)} nach dem Komma.` : `${d} ${nm} sind ${K(wert)}.`,
      fehler: fehlerAus([{ wert: r6(wert * 10), text: "Das ist eine Stelle zu weit links, also zehnmal so viel." }, { wert: r6(wert / 10), text: "Das ist eine Stelle zu weit rechts, also nur ein Zehntel davon." }], wert, EX),
      tipps: [nachKomma ? `Schreibe 0, dann Nullen bis zur ${nachKomma}. Stelle und dort die ${d}.` : `${nm} vor dem Komma.`],
      richtig: `${lob()} ${d} ${nm} sind $${D(wert)}${nachKomma ? ` = \\frac{${d}}{${hoch(nachKomma)}}` : ""}$.` },
    schluss(`Den Wert einer Ziffer bestimmt ihre Stelle. In $${D(x)}$ bedeutet die ${d}: ${d} ${nm} $= ${D(wert)}$.`),
  ];
  return gespraech(a, {
    titel: "Welchen Wert hat die Ziffer?", gegeben: `Ziffer ${d} in $${D(x)}$`,
    vorwissen: ["Stellenwerttafel: Einer, Zehner, Hunderter"],
    merkzettel: [{ begriff: "Stellen nach dem Komma", text: "1. Stelle Zehntel, 2. Stelle Hundertstel, 3. Stelle Tausendstel." }],
    selbst: [],
    hefteintrag: `In $${D(x)}$ steht die ${d} bei den ${DATIV[nm]}.\n\n${d} ${nm} $= ${D(wert)}$`,
    rueckblick: {
      titel: "Die Stelle gibt den Wert", frage: `Was bedeutet die ${d} in $${D(x)}$?`,
      schritte: [
        { kurz: "Komma finden", text: "Links vom Komma stehen Einer und Zehner, rechts Zehntel, Hundertstel, Tausendstel." },
        { kurz: "Spalte suchen", text: `Die ${d} steht bei den ${DATIV[nm]}.` },
        { kurz: "Wert", text: `${d} ${nm} sind $${D(wert)}$.` },
      ],
      einsicht: "Dieselbe Ziffer ist an jeder Stelle etwas anderes wert: Ein Schritt nach rechts heißt ein Zehntel davon.",
      mitnehmen: "Ich zähle vom Komma aus: Zehntel, Hundertstel, Tausendstel.",
    },
    geogebra: zg.fertig(T.sicht), schritte,
  });
}

/* ================= 2 · Ordnen und runden ================= */
BAU["d-runden"] = (a) => (a.sok.art === "vergleich" ? vergleich(a) : a.sok.art === "runden" ? runden(a) : ablesen(a));

function vergleich(a) {
  const { zahlen, wer, e, gr, richtig } = a.sok;
  const st = Math.max(...zahlen.map(nks)), ziel = zahlen[richtig];
  const zg = Zeichnung();
  const T = stellenZ(zg, zahlen.map((x, i) => ({ x, name: "reihe" + "abcd"[i], nullen: st, beschr: wer ? wer[i] : "" })), { dez: st });
  const nullen = T.namen.flatMap((n) => n.nullen);
  const zehntel = zahlen.map((x) => Math.floor(r6(x * 10)) % 10), ganz = Math.floor(zahlen[0]);
  const zielZ = gr ? Math.max(...zehntel) : Math.min(...zehntel);
  const mitZiel = zahlen.filter((x, i) => zehntel[i] === zielZ).length;
  const wort = gr ? "größte" : "kleinste";
  const opt = zahlen.map((x, i) => (wer ? `${wer[i]}: ${K(x)}${e ? " " + e : ""}` : K(x)));
  const lang = zahlen.map((x) => mitN(x, st));
  const sortiert = zahlen.slice().sort((p, q) => p - q).map((x) => D(x));
  const frageText = { rein: `Welche Zahl ist die ${wort}?`, weitsprung: "Wer ist am weitesten gesprungen?", schwimmen: "Wer war am schnellsten? Wer schneller schwimmt, braucht weniger Zeit.", paket: "Welches Paket ist am leichtesten?" }[a.sok.kontext] || `Welche Zahl ist die ${wort}?`;
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. ${frageText}${a.sok.kontext === "rein" ? "" : ` Gesucht ist also die ${wort} Zahl.`} Ich habe alle Zahlen in die [[Stellenwerttafel|tafelGitter]] geschrieben.` },
    { id: "nullen", typ: "wahl", text: "Was machen wir zuerst, damit wir gut vergleichen können?",
      optionen: [
        { text: "Nullen anhängen, bis alle gleich viele Stellen nach dem Komma haben", richtig: true },
        gr ? { text: "Die Zahl mit den meisten Ziffern ist die größte", hinweis: "Mehr Ziffern heißt nicht größer: 0,7 ist größer als 0,695." }
          : { text: "Die Zahl mit den wenigsten Ziffern ist die kleinste", hinweis: "Weniger Ziffern heißt nicht kleiner: 0,7 hat weniger Ziffern als 0,695 und ist trotzdem größer." },
        { text: "Die Ziffern nach dem Komma wie eine ganze Zahl lesen", hinweis: "Dann wäre 0,68 größer als 0,7. Aber 68 Hundertstel sind weniger als 70 Hundertstel." },
      ],
      tipps: ["Angehängte Nullen ändern eine Dezimalzahl nicht: 0,7 = 0,70."], richtig: `${lob()} ${lang.join("; ")}.`, zeigeNachRichtig: nullen },
    { id: "zehntel", typ: "zahl", text: `Vor dem Komma steht überall ${ganz}. Also entscheiden die [[Zehntel|spalteZehntel]]. Welches ist die ${gr ? "größte" : "kleinste"} Ziffer bei den Zehnteln?`,
      loesung: zielZ, toleranz: GANZ, falsch: `Schau nur in die Spalte der Zehntel: ${zehntel.join(", ")}.`,
      fehler: fehlerAus([{ wert: gr ? Math.min(...zehntel) : Math.max(...zehntel), text: `Gesucht ist die ${gr ? "größte" : "kleinste"} Zehntelziffer.` }], zielZ, GANZ),
      tipps: [`Die Zehntel sind ${zehntel.join(", ")}.`], richtig: `${lob()} ${mitZiel > 1 ? `Diese Zehntelziffer haben ${mitZiel} Zahlen. Dann entscheiden bei ihnen die Hundertstel, notfalls die Tausendstel.` : "Nur eine Zahl hat diese Zehntelziffer."}`, zeigeNachRichtig: ["spalteZehntel"] },
    { id: "wahl", typ: "wahl", text: `Welche Zahl ist also die ${wort}?`,
      optionen: opt.map((o, i) => (i === richtig ? { text: o, richtig: true } : { text: o, hinweis: `Vergleiche mit Nullen: ${lang[i]} und ${lang[richtig]}. Von links Stelle für Stelle: Wo unterscheiden sie sich zuerst?` })),
      tipps: [`Vergleiche ${lang.join("; ")} Stelle für Stelle von links.`], richtig: `${lob()} $${D(ziel)}$${e ? " " + e : ""} ist die ${wort} Zahl.` },
    schluss(`Gleich viele Stellen machen, dann von links vergleichen. Der Größe nach: $${sortiert.join(" < ")}$.`),
  ];
  return gespraech(a, {
    titel: "Dezimalzahlen vergleichen", gegeben: `$${zahlen.map(D).join("; \\;")}$${e ? " (" + e + ")" : ""}`,
    vorwissen: ["Stellenwerttafel mit Zehnteln, Hundertsteln, Tausendsteln"],
    merkzettel: [{ begriff: "Nullen anhängen", text: "0,7 = 0,70 = 0,700. Angehängte Nullen ändern den Wert nicht." }],
    selbst: [],
    hefteintrag: `Mit gleich vielen Stellen: ${lang.join("; ")}\n\n$${sortiert.join(" < ")}$\n\n${gr ? "Am größten" : "Am kleinsten"}: $${D(ziel)}$${e ? " " + e : ""}`,
    rueckblick: {
      titel: "Mehr Ziffern heißt nicht größer", frage: `Welche Zahl ist die ${wort}?`,
      schritte: [
        { kurz: "Gleich lang", text: `Nullen anhängen: ${lang.join("; ")}.` },
        { kurz: "Von links", text: `Einer gleich, dann entscheiden die Zehntel, danach die Hundertstel.` },
        { kurz: "Ergebnis", text: `$${sortiert.join(" < ")}$` },
      ],
      einsicht: "Dezimalzahlen vergleicht man Stelle für Stelle von links, nicht nach ihrer Länge.",
      mitnehmen: "Ich hänge Nullen an, bis alle gleich viele Stellen haben, und vergleiche dann von links.",
    },
    geogebra: zg.fertig(T.sicht), schritte,
  });
}

function runden(a) {
  const { x, u, st, ziel, r, ab, auf, entsch, uebertrag, e } = a.sok;
  const sp = u / 1000, rT = mitNT(r, st), rK = mitN(r, st);
  const zg = Zeichnung();
  const sicht = strahlZ(zg, ab, r6(ab + sp), sp / 10, sp / 2, [
    { name: "zahlMarke", x, text: D(x), farbe: "gold" },
    { name: "randLinks", x: ab, farbe: "wasser", an: false },
    { name: "randRechts", x: auf, farbe: "wasser", an: false },
  ]);
  const zielText = st === 0 ? "eine ganze Zahl" : ziel;
  const stelleText = st === 0 ? "die Einer" : `die ${st}. Stelle nach dem Komma`;
  const mitSt = st === 0 ? "keiner Stelle" : st === 1 ? "einer Stelle" : `${st} Stellen`;
  const paar = (p, q) => `${mitN(p, st)} und ${mitN(q, st)}`;
  const optPaar = [{ text: paar(ab, auf), richtig: true },
    { text: paar(r6(ab - sp), ab), hinweis: `Prüfe: Liegt ${K(x)} wirklich zwischen diesen Zahlen?` },
    { text: st < 2 ? `${mitN(Math.floor(r6(x * hoch(st + 1))) / hoch(st + 1), st + 1)} und ${mitN(Math.ceil(r6(x * hoch(st + 1))) / hoch(st + 1), st + 1)}` : paar(auf, r6(auf + sp)),
      hinweis: st < 2 ? `Diese Zahlen haben ${stellen(st + 1)} nach dem Komma. Gerundet wird auf ${zielText}.` : `Prüfe: Liegt ${K(x)} wirklich zwischen diesen Zahlen?` }];
  const optEindeutig = optPaar.filter((o, i) => optPaar.findIndex((p) => p.text === o.text) === i);
  const auf_ = entsch >= 5;
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wir runden $${D(x)}$${e ? " " + e : ""} auf ${zielText}. Runden heißt: die nächstgelegene Zahl mit ${mitSt} nach dem Komma suchen. Am [[Zahlenstrahl|strahlLinie]] siehst du, wo [[unsere Zahl|zahlMarke]] liegt.` },
    { id: "nachbarn", typ: "wahl", text: `Zwischen welchen beiden Zahlen mit ${mitSt} nach dem Komma liegt $${D(x)}$?`,
      optionen: optEindeutig, tipps: [`Schneide $${D(x)}$ nach ${stelleText} ab. Das ist die untere Zahl.`],
      richtig: `${lob()} $${D(x)}$ liegt zwischen [[${mitN(ab, st)}|randLinks]] und [[${mitN(auf, st)}|randRechts]].`, zeigeNachRichtig: ["randLinks", "randRechts"] },
    { id: "ziffer", typ: "zahl", text: `Die Rundungsstelle ist ${stelleText}. Welche Ziffer steht rechts daneben?`,
      loesung: entsch, toleranz: GANZ, falsch: `Geh von der Rundungsstelle eine Stelle nach rechts.`,
      tipps: [`Schreibe $${D(x)}$ ab und zeige auf ${stelleText}. Was kommt danach?`], richtig: `${lob()} Rechts daneben steht ${entsch}.` },
    { id: "richtung", typ: "wahl", text: `Rundest du ab oder auf?`,
      optionen: [
        { text: `Aufrunden, denn ${entsch} ist 5 oder mehr`, richtig: auf_, hinweis: auf_ ? undefined : `${entsch} ist kleiner als 5. Bei 0 bis 4 wird abgerundet.` },
        { text: `Abrunden, denn ${entsch} ist kleiner als 5`, richtig: !auf_, hinweis: auf_ ? `${entsch} ist nicht kleiner als 5. Bei 5 bis 9 wird aufgerundet.` : undefined },
      ],
      tipps: ["0, 1, 2, 3, 4: abrunden. 5, 6, 7, 8, 9: aufrunden."], richtig: `${lob()} Am Strahl siehst du es auch: [[Unsere Zahl|zahlMarke]] liegt näher bei [[${mitN(auf_ ? auf : ab, st)}|${auf_ ? "randRechts" : "randLinks"}]]${entsch === 5 ? " oder genau auf der Mitte, dann rundet man auf" : ""}.` },
    { id: "ergebnis", typ: "zahl", text: `Wie lautet die gerundete Zahl?${uebertrag ? " Achtung, hier gibt es einen Übertrag." : ""}`,
      loesung: r, toleranz: EX, falsch: `${auf_ ? "Aufrunden: Die Ziffer an der Rundungsstelle wird um 1 größer." : "Abrunden: Die Ziffer an der Rundungsstelle bleibt."} Alles rechts davon fällt weg.`,
      fehler: fehlerVon(a, "r", r),
      tipps: [`Die Zahl ist [[${mitN(auf_ ? auf : ab, st)}|${auf_ ? "randRechts" : "randLinks"}]].`],
      richtig: `${lob()} $${D(x)} \\approx ${rT}$${e ? " " + e : ""}.${st > 0 && /0$/.test(rK) ? ` Die Null am Ende bleibt stehen: Sie zeigt, dass auf ${ziel} gerundet ist.` : ""}` },
    schluss(`Rundungsstelle finden, auf die Ziffer rechts daneben schauen: 0 bis 4 ab, 5 bis 9 auf. $$${D(x)} \\approx ${rT}$$`),
  ];
  return gespraech(a, {
    titel: "Dezimalzahlen runden", gegeben: `$${D(x)}$${e ? " " + e : ""}, auf ${zielText}`,
    vorwissen: ["Stellen nach dem Komma: Zehntel, Hundertstel, Tausendstel", "Runden bei natürlichen Zahlen"],
    merkzettel: [{ begriff: "Runden", text: "Auf die Ziffer rechts neben der Rundungsstelle schauen: 0 bis 4 abrunden, 5 bis 9 aufrunden." }],
    selbst: [F(a, "r", "ergebnis", "gerundet")],
    hefteintrag: `$${D(x)}$ auf ${zielText}: Rechts von der Rundungsstelle steht ${entsch}, also ${auf_ ? "aufrunden" : "abrunden"}.\n\n$${D(x)} \\approx ${rT}$${e ? " " + e : ""}`,
    rueckblick: {
      titel: "Die Ziffer rechts daneben entscheidet", frage: `Was ist $${D(x)}$ auf ${zielText} gerundet?`,
      schritte: [
        { kurz: "Nachbarn", text: `Die Zahl liegt zwischen ${mitN(ab, st)} und ${mitN(auf, st)}.` },
        { kurz: "Ziffer", text: `Rechts von der Rundungsstelle steht ${entsch}.` },
        { kurz: "Entscheiden", text: `${auf_ ? "5 oder mehr: aufrunden" : "kleiner als 5: abrunden"}, also $${rT}$.` },
      ],
      einsicht: "Runden heißt: die nächstgelegene Zahl mit weniger Stellen nehmen.",
      mitnehmen: uebertrag ? `Ich achte auf den Übertrag: Aus 10 ${st === 1 ? "Zehnteln wird ein Einer" : "Hundertsteln wird ein Zehntel"}. Eine Null am Ende lasse ich stehen.` : "Ich schaue nur auf die eine Ziffer rechts neben der Rundungsstelle.",
    },
    geogebra: zg.fertig(sicht), schritte,
  });
}

function ablesen(a) {
  const { von, sp, k, x, fein } = a.sok, bis = r6(von + 10 * sp);
  const zg = Zeichnung();
  const sicht = strahlZ(zg, von, bis, sp, r6(10 * sp), [{ name: "punktMarke", x, text: "?", farbe: "gold" }]);
  const teil = fein ? "Hundertstel" : "Zehntel";
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Welche Zahl gehört zum [[markierten Punkt|punktMarke]]? Beschriftet sind nur [[${K(von)}|strahlZahl0]] und [[${K(bis)}|strahlZahl1]].` },
    { id: "teile", typ: "zahl", text: `In wie viele gleiche Abschnitte ist der Weg von ${K(von)} bis ${K(bis)} geteilt?`,
      loesung: 10, toleranz: GANZ, falsch: "Zähle die Abstände zwischen den Strichen, nicht die Striche.",
      fehler: fehlerAus([{ wert: 11, text: "Das sind die Striche. Gezählt werden die Abstände dazwischen: einer weniger." }, { wert: 9, text: "Zähle noch einmal: von ganz links bis ganz rechts." }], 10, GANZ),
      tipps: ["Zähle die Lücken zwischen den Strichen."], richtig: `${lob()} Zehn Abschnitte.`, zeigeNachRichtig: ["strahlStriche"] },
    { id: "schritt", typ: "wahl", text: `${K(bis)} − ${K(von)} = ${K(10 * sp)}. Wie groß ist dann ein Abschnitt?`,
      optionen: [
        { text: K(sp), richtig: true },
        { text: K(r6(sp * 10)), hinweis: `Das ist der ganze Weg. Er wird in 10 Teile geteilt: ${K(10 * sp)} : 10.` },
        { text: K(r6(sp / 10)), hinweis: `Zu klein. ${K(10 * sp)} : 10 = ${K(sp)}.` },
      ],
      tipps: [`Rechne ${K(10 * sp)} : 10.`], richtig: `${lob()} Ein Abschnitt ist ein ${teil}: ${K(sp)}.` },
    { id: "zaehlen", typ: "zahl", text: `Wie viele Abschnitte liegt der [[Punkt|punktMarke]] rechts von ${K(von)}?`,
      loesung: k, toleranz: GANZ, falsch: "Zähle die Abschnitte von links bis zum Punkt.",
      fehler: fehlerAus([{ wert: 10 - k, text: `Das ist der Abstand bis ${K(bis)}. Zähle von links, von ${K(von)} aus.` }], k, GANZ),
      tipps: ["Tippe Abschnitt für Abschnitt mit dem Finger ab."], richtig: `${lob()} ${k} Abschnitte.` },
    { id: "zahl", typ: "zahl", text: `Welche Zahl gehört also zum Punkt?`,
      loesung: x, toleranz: EX, falsch: `${K(von)} + ${k} · ${K(sp)}`, fehler: fehlerVon(a, "x", x),
      tipps: [`$${D(von)} + ${k} \\cdot ${D(sp)}$`], richtig: `${lob()} $${D(von)} + ${k} \\cdot ${D(sp)} = ${D(x)}$.` },
    schluss(`Erst die Länge eines Abschnitts bestimmen, dann vom Anfang aus zählen. $$${D(von)} + ${k} \\cdot ${D(sp)} = ${D(x)}$$`),
  ];
  return gespraech(a, {
    titel: "Am Zahlenstrahl ablesen", gegeben: `Zahlenstrahl von $${D(von)}$ bis $${D(bis)}$`,
    vorwissen: ["Zehntel und Hundertstel"],
    merkzettel: [{ begriff: "Abschnitt", text: "Länge des Weges geteilt durch die Zahl der Abschnitte." }],
    selbst: [F(a, "x", "zahl", "Zahl am Punkt")],
    hefteintrag: `Ein Abschnitt: $${D(10 * sp)} : 10 = ${D(sp)}$\n\nPunkt: $${D(von)} + ${k} \\cdot ${D(sp)} = ${D(x)}$`,
    rueckblick: {
      titel: "Abschnitte zählen", frage: "Welche Zahl gehört zum Punkt?",
      schritte: [
        { kurz: "Einteilung", text: `Von ${K(von)} bis ${K(bis)}: 10 Abschnitte zu je ${K(sp)}.` },
        { kurz: "Zählen", text: `Der Punkt liegt ${k} Abschnitte rechts von ${K(von)}.` },
        { kurz: "Rechnen", text: `$${D(von)} + ${k} \\cdot ${D(sp)} = ${D(x)}$` },
      ],
      einsicht: "Zwischen zwei Zehnteln liegen zehn Hundertstel, so wie zwischen zwei Einern zehn Zehntel.",
      mitnehmen: "Ich bestimme zuerst, was ein Abschnitt wert ist.",
    },
    geogebra: zg.fertig(sicht), schritte,
  });
}

/* ================= 3 · Addieren und subtrahieren ================= */
/* Block untereinander: zahlen, op, Ergebnis c; Namen mit Vorsilbe vs (a, b, …, Ergebnis r) */
function block(z, vs, zahlen, op, c, o = {}) {
  const st = Math.max(...zahlen.map(nks), nks(c));
  const zeilen = zahlen.map((v, i) => ({ t: st ? mitN(v, st) : String(v), name: vs + "abcde"[i], op: i ? op.replace("−", "-") : "", nullen: st - nks(v), an: o.an !== false }));
  zeilen.push({ t: st ? mitN(c, st) : String(c), name: vs + "r", strich: true, farbe: "hellgold", an: false });
  const B = spaltenZ(z, zeilen, { dx: o.dx });
  const n = B.namen, erg = n[n.length - 1];
  return { sicht: B.sicht, nullen: n.slice(0, -1).flatMap((v) => v.nullen), ergebnis: [...erg.alle, ...erg.nullen].filter((nm) => !nm.endsWith("s")), strich: erg.alle.filter((nm) => nm.endsWith("s")), kopf: n.slice(0, -1).flatMap((v) => v.alle), komma: B.kommaName, st };
}

BAU["d-plus"] = (a) => {
  const s = a.sok;
  if (s.art === "geld") return zweiSchritte(a, { zahlen: s.teile.map((t) => t[1]), c1: s.summe, gross: s.schein, c2: s.rueck, f1: "s", f2: "r", e: "€",
    intro: `Sei gegrüßt, {name}. Du kaufst ein: ${s.teile.map((t) => `${t[0]} für ${mitN(t[1], 2)} €`).join(", ")}. Du zahlst mit einem ${s.schein}-€-Schein.`,
    frage1: "Wie viel kostet der Einkauf zusammen (in €)?", satz1: (v) => `Der Einkauf kostet ${mitN(v, 2)} €.`,
    frage2: `Nun das Rückgeld: Schreibe den Schein als ${s.schein},00 €. Wie viel bekommst du zurück?`, satz2: (v) => `Du bekommst ${mitN(v, 2)} € zurück.`,
    titel: "Einkaufen mit Dezimalzahlen", wort1: "Einkauf", wort2: "Rückgeld" });
  if (s.art === "wandern") return zweiSchritte(a, { zahlen: [s.e1, s.e2], c1: s.bisher, gross: s.ziel, c2: s.rest, f1: "b", f2: "r", e: "km",
    intro: `Sei gegrüßt, {name}. Der Wanderweg ist ${s.ziel} km lang. Familie Kaya geht erst ${K(s.e1)} km, dann ${K(s.e2)} km.`,
    frage1: "Wie weit ist Familie Kaya bisher gegangen (in km)?", satz1: (v) => `Bisher sind es ${K(v)} km.`,
    frage2: `Wie weit ist es noch bis zum Ziel? Schreibe ${s.ziel} als ${mitN(s.ziel, nks(s.bisher))}.`, satz2: (v) => `Bis zum Ziel sind es noch ${K(v)} km.`,
    titel: "Unterwegs mit Dezimalzahlen", wort1: "bisher", wort2: "noch" });
  const zahlen = s.art === "staffel" ? s.zeiten : [s.a, s.b], op = s.art === "staffel" ? "+" : s.op, c = s.c;
  const e = s.art === "staffel" ? "s" : s.kontext === "weit" ? "m" : "";
  const zg = Zeichnung();
  const B = block(zg, "z", zahlen, op, c);
  const st = B.st, fehlNullen = zahlen.reduce((t, v) => t + (st - nks(v)), 0);
  const ue = zahlen.map((v) => Math.round(v)), ueErg = op === "+" ? ue.reduce((p, q) => p + q, 0) : ue[0] - ue[1];
  const opWort = op === "+" ? "addieren" : "subtrahieren", mitUe = Math.abs(ueErg) >= 2 || zahlen.length > 2;
  const opT = op === "+" ? " + " : " - ";
  const pOp = op === "+" ? "-" : "+", pZ = `${D(c)} ${pOp} ${D(zahlen[1])}`;
  const intro = s.art === "staffel" ? `Sei gegrüßt, {name}. Drei Schwimmer, drei Zeiten: ${zahlen.map((v) => K(v) + " s").join(", ")}. Wie lange braucht die Staffel zusammen?`
    : s.kontext === "weit" ? `Sei gegrüßt, {name}. ${s.namen[0]} springt ${K(s.a)} m, ${s.namen[1]} ${K(s.b)} m. Den Unterschied finden wir mit einer Minusaufgabe.`
    : `Sei gegrüßt, {name}. Wir rechnen $${zahlen.map(D).join(opT)}$ schriftlich.`;
  const schritte = [
    { id: "anfang", typ: "rede", text: `${intro}\n\nDazu schreiben wir die Zahlen [[untereinander|${B.kopf.join(",")}]].` },
    { id: "untereinander", typ: "wahl", text: "Wie müssen die Zahlen untereinanderstehen?",
      optionen: [
        { text: "Komma unter Komma", richtig: true },
        { text: "Letzte Ziffer unter letzter Ziffer", hinweis: "Dann stünden Hundertstel unter Zehnteln. Man darf aber nur Gleiches zusammenzählen." },
        { text: "Erste Ziffer unter erster Ziffer", hinweis: "Dann stünden bei verschieden großen Zahlen Zehner unter Einern." },
      ],
      tipps: ["Einer unter Einern, Zehntel unter Zehnteln …"], richtig: `${lob()} Dann steht jede Stelle unter derselben Stelle. Die [[Kommaspalte|${B.komma}]] geht glatt durch.`, zeigeNachRichtig: [B.komma] },
  ];
  if (fehlNullen > 0) schritte.push({ id: "nullen", typ: "zahl", text: `Nicht alle Zahlen haben ${stellen(st)} nach dem Komma. Wie viele Nullen musst du insgesamt anhängen, damit alle gleich lang sind?`,
    loesung: fehlNullen, toleranz: GANZ, falsch: `Jede Zahl soll ${stellen(st)} nach dem Komma haben. Zähle, was fehlt.`,
    tipps: [zahlen.map((v) => `${K(v)} hat ${nks(v)}`).join(", ") + "."], richtig: `${lob()} Die [[Nullen|${B.nullen.join(",")}]] ändern den Wert nicht, sie halten nur die Plätze frei.`, zeigeNachRichtig: B.nullen });
  schritte.push(
    { id: "rechnen", typ: "zahl", text: `Nun ${opWort} wir Stelle für Stelle, von rechts nach links${op === "−" ? " (beim Entbündeln borgst du von der nächsten Stelle)" : ""}. Was kommt heraus?`,
      loesung: c, toleranz: EX, falsch: "Rechne Spalte für Spalte und setze das Komma unter die anderen Kommas.", fehler: fehlerVon(a, "c", c),
      tipps: [`$${zahlen.map((v) => mitNT(v, st)).join(opT)}$`], richtig: `${lob()} $${zahlen.map(D).join(opT)} = ${D(c)}$${e ? " " + e : ""}.`, zeigeNachRichtig: [...B.ergebnis, ...B.strich] },
    mitUe
      ? { id: "ueberschlag", typ: "zahl", text: `Prüfe mit einem Überschlag: Runde jede Zahl auf Ganze und rechne. Was ergibt sich?`,
        loesung: ueErg, toleranz: GANZ, falsch: `Gerundet: ${ue.join(op === "+" ? " + " : " − ")}.`,
        tipps: [`$${ue.join(opT)}$`], richtig: `${lob()} ${ueErg} liegt nah bei ${K(c)}. Das Komma sitzt richtig.` }
      : { id: "probe", typ: "zahl", text: `Mach die Probe: Was ergibt $${pZ}$?`,
        loesung: zahlen[0], toleranz: EX, falsch: "Rechne wieder Komma unter Komma.",
        tipps: [`$${mitNT(c, st)} ${pOp} ${mitNT(zahlen[1], st)}$`], richtig: `${lob()} Es kommt wieder ${K(zahlen[0])} heraus. Die Rechnung stimmt.` },
    schluss(`Komma unter Komma, fehlende Stellen mit Nullen füllen, dann rechnen wie gewohnt. $$${zahlen.map(D).join(opT)} = ${D(c)}$$`),
  );
  const pruef = mitUe ? `Überschlag: $${ue.join(opT)} = ${ueErg}$` : `Probe: $${pZ} = ${D(zahlen[0])}$`;
  return gespraech(a, {
    titel: op === "+" ? "Dezimalzahlen addieren" : "Dezimalzahlen subtrahieren", gegeben: `$${zahlen.map(D).join(opT)}$${e ? " (" + e + ")" : ""}`,
    vorwissen: ["Schriftlich addieren und subtrahieren", "Stellenwerte nach dem Komma"],
    merkzettel: [{ begriff: "Komma unter Komma", text: "Gleiche Stellen untereinander, fehlende Stellen mit Nullen füllen." }],
    selbst: [F(a, "c", "rechnen", "Ergebnis")],
    hefteintrag: `$${zahlen.map((v) => mitNT(v, st)).join(opT)} = ${mitNT(c, st)}$${e ? " " + e : ""}\n\n${pruef}`,
    rueckblick: {
      titel: "Komma unter Komma", frage: `Wie rechnet man $${zahlen.map(D).join(opT)}$?`,
      schritte: [
        { kurz: "Untereinander", text: "Komma unter Komma, damit gleiche Stellen untereinanderstehen." },
        { kurz: "Auffüllen", text: `Mit Nullen auf ${stellen(st)} nach dem Komma: ${zahlen.map((v) => mitN(v, st)).join("; ")}.` },
        { kurz: "Rechnen", text: `Spalte für Spalte von rechts: $${D(c)}$.` },
        { kurz: "Prüfen", text: pruef },
      ],
      einsicht: "Man darf nur Gleiches zusammenzählen: Zehntel zu Zehnteln, Hundertstel zu Hundertsteln.",
      mitnehmen: "Ich schreibe Komma unter Komma und fülle mit Nullen auf. Ein Überschlag oder eine Probe zeigt, ob das Komma stimmt.",
    },
    geogebra: zg.fertig(B.sicht), schritte,
  });
};

/* Einkauf mit Rückgeld, Wanderweg mit Rest: erst addieren, dann vom Ganzen abziehen */
function zweiSchritte(a, o) {
  const zg = Zeichnung();
  const B1 = block(zg, "z", o.zahlen, "+", o.c1);
  const B2 = block(zg, "w", [o.gross, o.c1], "-", o.c2, { dx: B1.sicht[1] + 1.6, an: false });
  const zeige2 = [...B2.kopf, ...B2.nullen];
  const ue1 = o.zahlen.map((v) => Math.round(v)), ue1e = ue1.reduce((p, q) => p + q, 0);
  const st1 = B1.st;
  const schritte = [
    { id: "anfang", typ: "rede", text: `${o.intro}\n\nZuerst rechnen wir zusammen, dann ziehen wir ab. Die Zahlen stehen [[untereinander|${B1.kopf.join(",")}]].` },
    { id: "untereinander", typ: "wahl", text: "Wie müssen die Zahlen beim Addieren untereinanderstehen?",
      optionen: [
        { text: "Komma unter Komma", richtig: true },
        { text: "Letzte Ziffer unter letzter Ziffer", hinweis: "Dann stünden Hundertstel unter Zehnteln. Man darf nur Gleiches zusammenzählen." },
      ],
      tipps: [o.e === "€" ? "Euro unter Euro, Cent unter Cent." : "Einer unter Einern, Zehntel unter Zehnteln."], richtig: `${lob()} Die [[Kommaspalte|${B1.komma}]] geht glatt durch.`, zeigeNachRichtig: [B1.komma, ...B1.nullen] },
    { id: "summe", typ: "zahl", text: o.frage1,
      loesung: o.c1, toleranz: EX, falsch: "Addiere Spalte für Spalte von rechts.", fehler: fehlerVon(a, o.f1, o.c1),
      tipps: [`$${o.zahlen.map((v) => mitNT(v, st1)).join(" + ")}$`, `Überschlag: $${ue1.join(" + ")} = ${ue1e}$`], richtig: `${lob()} ${o.satz1(o.c1)}`, zeigeNachRichtig: [...B1.ergebnis, ...B1.strich] },
    { id: "nullen", typ: "wahl", text: `Jetzt ${o.gross} − ${K(o.c1)}. Bei ${o.gross} fehlen die Stellen nach dem Komma. Was tust du?`,
      optionen: [
        { text: `${o.gross} als ${mitN(o.gross, B2.st)} schreiben`, richtig: true },
        { text: `Nur die ganzen Zahlen abziehen und die Nachkommastellen übernehmen`, hinweis: `Dann bekämst du zu viel heraus. Auch die ${o.e === "€" ? "Cent" : "Nachkommastellen"} müssen abgezogen werden.` },
      ],
      tipps: [`${o.gross} = ${mitN(o.gross, B2.st)}`], richtig: `${lob()} Die Nullen ändern den Wert nicht.`, zeige: zeige2 },
    { id: "rest", typ: "zahl", text: o.frage2,
      loesung: o.c2, toleranz: EX, falsch: `Rechne $${mitNT(o.gross, B2.st)} - ${mitNT(o.c1, B2.st)}$ Stelle für Stelle mit Entbündeln.`, fehler: fehlerVon(a, o.f2, o.c2),
      tipps: [`$${mitNT(o.gross, B2.st)} - ${mitNT(o.c1, B2.st)}$`, `Probe: $${D(o.c2)} + ${D(o.c1)} = ${o.gross}$`], richtig: `${lob()} ${o.satz2(o.c2)} Probe: $${D(o.c2)} + ${D(o.c1)} = ${o.gross}$.`, zeigeNachRichtig: [...B2.ergebnis, ...B2.strich] },
    schluss(`Komma unter Komma, beim Abziehen vom Ganzen die Nullen dazuschreiben. $$${o.gross} - ${D(o.c1)} = ${D(o.c2)}$$`),
  ];
  return gespraech(a, {
    titel: o.titel, gegeben: `$${o.zahlen.map(D).join("; \\;")}$ ${o.e}, Ganzes: ${o.gross} ${o.e}`,
    vorwissen: ["Schriftlich addieren und subtrahieren", "Komma unter Komma"],
    merkzettel: [{ begriff: "Rest", text: "Erst alles zusammenzählen, dann vom Ganzen abziehen. Das Ganze mit Nullen schreiben: 20 = 20,00." }],
    selbst: [F(a, o.f1, "summe", o.wort1), F(a, o.f2, "rest", o.wort2)],
    hefteintrag: `$${o.zahlen.map((v) => mitNT(v, st1)).join(" + ")} = ${mitNT(o.c1, st1)}$ ${o.e}\n\n$${mitNT(o.gross, B2.st)} - ${mitNT(o.c1, B2.st)} = ${mitNT(o.c2, B2.st)}$ ${o.e}`,
    rueckblick: {
      titel: "Zusammenzählen, dann abziehen", frage: `Wie viel bleibt von ${o.gross} ${o.e}?`,
      schritte: [
        { kurz: "Addieren", text: `Komma unter Komma: $${D(o.c1)}$ ${o.e}.` },
        { kurz: "Auffüllen", text: `${o.gross} als ${mitN(o.gross, B2.st)} schreiben.` },
        { kurz: "Abziehen", text: `$${D(o.c2)}$ ${o.e}, Probe durch Addieren.` },
      ],
      einsicht: "Eine ganze Zahl hat auch Stellen nach dem Komma, nur sind sie alle Nullen.",
      mitnehmen: "Beim Abziehen von einer ganzen Zahl schreibe ich zuerst die Nullen hin.",
    },
    geogebra: zg.fertig(vereinige(B1.sicht, B2.sicht)), schritte,
  });
}

/* ================= 4 · Multiplizieren ================= */
/* Stellenwerttafel für mal / geteilt durch 10, 100, 1000 */
function zehnerGespraech(a, mal) {
  const { x, f, k, r } = a.sok;
  const zg = Zeichnung();
  const ganzSt = Math.max(String(Math.floor(x)).length, String(Math.floor(r)).length);
  const T = stellenZ(zg, [{ x, name: "vorher", beschr: "vorher" }, { x: r, name: "nachher", an: false, farbe: "hellgold", beschr: "nachher" }], { ganz: ganzSt });
  const richtungW = mal ? "rechts" : "links";
  const op = mal ? "\\cdot" : ":";
  const weit = `${stellen(k)} nach ${richtungW}`;
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wir rechnen $${D(x)} ${op} ${f}$. In der [[Stellenwerttafel|tafelGitter]] steht die Zahl [[vorher|${T.namen[0].alle.join(",")}]].` },
    { id: "was", typ: "wahl", text: `Was geschieht beim ${mal ? "Malnehmen mit" : "Teilen durch"} ${f}?`,
      optionen: mal ? [
        { text: `Jede Ziffer rückt ${stellen(k)} nach links, das Komma wandert also nach rechts`, richtig: true },
        { text: "Hinten wird eine Null angehängt", hinweis: "Bei 0,5 · 10 gäbe das 0,50 = 0,5. Die Zahl bliebe gleich, sie soll aber zehnmal so groß werden." },
        { text: "Das Komma wandert nach links", hinweis: `Malnehmen mit ${f} macht die Zahl größer, also rücken die Ziffern zu größeren Stellen.` },
      ] : [
        { text: `Jede Ziffer rückt ${stellen(k)} nach rechts, das Komma wandert also nach links`, richtig: true },
        { text: "Hinten wird eine Null weggestrichen", hinweis: "Das klappt nur bei Zahlen, die auf Null enden. Bei Dezimalzahlen wandert das Komma." },
        { text: "Das Komma wandert nach rechts", hinweis: `Teilen durch ${f} macht die Zahl kleiner, also rücken die Ziffern zu kleineren Stellen.` },
      ],
      tipps: [mal ? "Zehnmal so viel: Aus Zehnteln werden Einer." : "Ein Zehntel davon: Aus Einern werden Zehntel."], richtig: `${lob()} Das Komma bleibt in der Tafel fest, die Ziffern rücken.` },
    { id: "stellen", typ: "zahl", text: `Um wie viele Stellen wandert das Komma bei ${f}?`,
      loesung: k, toleranz: GANZ, falsch: `Zähle die Nullen von ${f}.`,
      tipps: [`${f} hat ${k} Null${k > 1 ? "en" : ""}.`], richtig: `${lob()} Das Komma wandert ${weit}.` },
    { id: "ergebnis", typ: "zahl", text: `Wie lautet das Ergebnis? Fehlen Stellen, füllst du mit Nullen auf.`,
      loesung: r, toleranz: EX, falsch: `Das Komma wandert ${weit}.`, fehler: fehlerVon(a, "r", r),
      tipps: [`Schreibe $${D(x)}$ ab und setze das Komma ${stellen(k)} weiter ${richtungW}.`], richtig: `${lob()} $${D(x)} ${op} ${f} = ${D(r)}$. Sieh dir die Ziffern [[nachher|${T.namen[1].alle.join(",")}]] an.`, zeigeNachRichtig: T.namen[1].alle },
    schluss(`${mal ? "Mal" : "Geteilt durch"} 10, 100, 1000: Das Komma wandert 1, 2, 3 Stellen nach ${richtungW}. $$${D(x)} ${op} ${f} = ${D(r)}$$`),
  ];
  return gespraech(a, {
    titel: mal ? "Mal 10, 100, 1000" : "Durch 10, 100, 1000", gegeben: `$${D(x)} ${op} ${f}$`,
    vorwissen: ["Stellenwerttafel", "Mal und geteilt durch 10 bei natürlichen Zahlen"],
    merkzettel: [{ begriff: "Kommaverschiebung", text: `${mal ? "Mal" : "Durch"} 10, 100, 1000: Komma 1, 2, 3 Stellen nach ${richtungW}.` }],
    selbst: [F(a, "r", "ergebnis", "Ergebnis")],
    hefteintrag: `$${D(x)} ${op} ${f} = ${D(r)}$\n\nDas Komma wandert ${weit}.`,
    rueckblick: {
      titel: "Die Ziffern rücken", frage: `Was ergibt $${D(x)} ${op} ${f}$?`,
      schritte: [
        { kurz: "Richtung", text: mal ? "Malnehmen macht größer: Ziffern nach links, Komma nach rechts." : "Teilen macht kleiner: Ziffern nach rechts, Komma nach links." },
        { kurz: "Weite", text: `${f} hat ${k} Null${k > 1 ? "en" : ""}: ${stellen(k)}.` },
        { kurz: "Ergebnis", text: `$${D(r)}$` },
      ],
      einsicht: mal ? "Mit 10 malnehmen heißt: Jede Ziffer wird zehnmal so viel wert." : "Durch 10 teilen heißt: Jede Ziffer ist nur noch ein Zehntel so viel wert.",
      mitnehmen: "Ich zähle die Nullen und schiebe das Komma genauso weit. Fehlende Stellen fülle ich mit Nullen.",
    },
    geogebra: zg.fertig(T.sicht), schritte,
  });
}

function faktorGespraech(a) {
  const { a: fa, b: fb, r, A, B, sa, sb, s, ueberA, ueberB, kontext, ein, e, pe } = a.sok;
  /* Überschlag: jede Zahl auf ihre erste Ziffer gerundet (0,3 bleibt 0,3; 4,8 wird 5) */
  const ueW = Math.round(ueberA * ueberB * 1e6) / 1e6, uA = D(ueberA), uB = D(ueberB), uP = D(ueW);
  const zg = Zeichnung();
  const ZA = zahlZ(zg, "faktorEins", fa, 0, 3, "creme");
  zg.text("malZeichen", "\\cdot", ZA.ende + 0.1, 3, "matt", true);
  const ZB = zahlZ(zg, "faktorZwei", fb, ZA.ende + 0.6, 3, "creme");
  const box = (nm, Z) => (Z.nachVon !== null ? zg.liste(nm, [zg.eck(Z.nachVon - 0.08, 2.38, Z.nachBis - 0.02, 3.12)], { farbe: "gold", dicke: 2, fuellung: 0.3 }, false) : null);
  const bA = box("nachkommaEins", ZA), bB = box("nachkommaZwei", ZB);
  zg.text("ueberText", `\\text{Überschlag: } ${uA} \\cdot ${uB} = ${uP}`, 0, 2, "wasser", false, true);
  zg.text("ohneKommaText", `\\text{ohne Komma: } ${A} \\cdot ${B} = ${A * B}`, 0, 1.2, "creme", false, true);
  zg.text("stellenText", `\\text{Stellen: } ${sa} + ${sb} = ${s}`, 0, 0.4, "creme", false, true);
  zg.text("ergebnisText", `${D(fa)} \\cdot ${D(fb)} = ${D(r)}`, 0, -0.6, "hellgold", false);
  const markA = bA ? `[[${K(fa)}|${bA}]]` : K(fa), markB = bB ? `[[${K(fb)}|${bB}]]` : K(fb);
  const sach = kontext !== "rein";
  const intro = sach ? `Sei gegrüßt, {name}. ${ein} kostet ${mitN(fb, 2)} €, du kaufst ${K(fa)} ${e}. Der Preis ist $${D(fa)} \\cdot ${D(fb)}$.` : `Sei gegrüßt, {name}. Wir rechnen $${D(fa)} \\cdot ${D(fb)}$.`;
  const schritte = [
    { id: "anfang", typ: "rede", text: `${intro}\n\nBeim Malnehmen steht nicht Komma unter Komma. Wir rechnen ohne Komma und setzen es am Ende.` },
    { id: "ueberschlag", typ: "zahl", text: `Erst ein Überschlag: Runde jede Zahl grob auf ihre erste Ziffer. Was ergibt $${uA} \\cdot ${uB}$?`,
      loesung: ueW, toleranz: ueW < 1 ? 0.0011 : GANZ, falsch: `Rechne $${uA} \\cdot ${uB}$.`,
      tipps: [`$${D(fa)} \\approx ${uA}$ und $${D(fb)} \\approx ${uB}$.`], richtig: `${lob()} Das Ergebnis muss ungefähr $${uP}$ sein.`, zeigeNachRichtig: ["ueberText"] },
    { id: "ohneKomma", typ: "zahl", text: `Nun ohne Komma: Was ergibt $${A} \\cdot ${B}$?`,
      loesung: A * B, toleranz: GANZ, falsch: "Multipliziere schriftlich.",
      tipps: [`Rechne schriftlich $${A} \\cdot ${B}$.`], richtig: `${lob()} $${A} \\cdot ${B} = ${A * B}$.`, zeigeNachRichtig: ["ohneKommaText"] },
    { id: "stellen", typ: "zahl", text: `Wie viele Stellen nach dem Komma haben ${markA} und ${markB} zusammen?`,
      loesung: s, toleranz: GANZ, falsch: "Zähle die Stellen nach dem Komma in beiden Faktoren und addiere.",
      fehler: fehlerAus(sa === sb ? [{ wert: sa, text: "Das sind nur die Stellen eines Faktors. Zähle die Stellen beider Faktoren zusammen." }]
        : [{ wert: sa, text: `Das sind nur die Stellen von ${K(fa)}. Zähle auch die von ${K(fb)} dazu.` }, { wert: sb, text: `Das sind nur die Stellen von ${K(fb)}. Zähle auch die von ${K(fa)} dazu.` }], s, GANZ),
      tipps: [`${K(fa)}: ${sa === 0 ? "keine Stelle" : stellen(sa)}, ${K(fb)}: ${sb === 0 ? "keine Stelle" : stellen(sb)}.`], richtig: `${lob()} $${sa} + ${sb} = ${s}$.`, zeigeNachRichtig: ["stellenText", ...[bA, bB].filter(Boolean)] },
    { id: "komma", typ: "zahl", text: `Setze in ${A * B} das Komma so, dass ${stellen(s)} dahinter stehen. Wie heißt das Ergebnis?${sach ? " (in €)" : ""}`,
      loesung: r, toleranz: EX, falsch: `Zähle von rechts ${stellen(s)} ab. Fehlen Ziffern, schreibe Nullen davor.`, fehler: fehlerVon(a, "r", r),
      tipps: [`Von rechts ${stellen(s)} abzählen.`, `Überschlag: etwa $${uP}$.`],
      richtig: `${lob()} $${D(fa)} \\cdot ${D(fb)} = ${D(r)}$${sach ? `, also ${mitN(r, 2)} €` : ""}. Das passt zum Überschlag $${uP}$.`, zeigeNachRichtig: ["ergebnisText"] },
    schluss(`Ohne Komma rechnen, Stellen beider Faktoren zählen, Komma setzen, mit dem Überschlag prüfen. $$${D(fa)} \\cdot ${D(fb)} = ${D(r)}$$`),
  ];
  return gespraech(a, {
    titel: "Dezimalzahlen multiplizieren", gegeben: sach ? `${K(fa)} ${e} zu ${mitN(fb, 2)} € pro ${pe}` : `$${D(fa)} \\cdot ${D(fb)}$`,
    vorwissen: ["Schriftlich multiplizieren", "Grob runden für den Überschlag"],
    merkzettel: [{ begriff: "Stellen zählen", text: "Das Ergebnis hat so viele Stellen nach dem Komma wie beide Faktoren zusammen." }],
    selbst: [F(a, "r", "komma", sach ? "Preis in €" : "Ergebnis")],
    hefteintrag: `$${D(fa)} \\cdot ${D(fb)}$\n\nohne Komma: $${A} \\cdot ${B} = ${A * B}$\n\nStellen: $${sa} + ${sb} = ${s}$, also $${D(r)}$\n\nÜberschlag: $${uA} \\cdot ${uB} = ${uP}$`,
    rueckblick: {
      titel: "Stellen zählen statt Komma unter Komma", frage: `Was ergibt $${D(fa)} \\cdot ${D(fb)}$?`,
      schritte: [
        { kurz: "Überschlag", text: `Etwa $${uA} \\cdot ${uB} = ${uP}$.` },
        { kurz: "Ohne Komma", text: `$${A} \\cdot ${B} = ${A * B}$` },
        { kurz: "Stellen", text: `${sa} + ${sb} = ${s}, also ${stellen(s)} nach dem Komma.` },
        { kurz: "Ergebnis", text: `$${D(r)}$, passt zum Überschlag.` },
      ],
      einsicht: "Zehntel mal Zehntel ergibt Hundertstel. Darum addieren sich die Stellen nach dem Komma.",
      mitnehmen: "Ich rechne ohne Komma, zähle die Stellen beider Faktoren und prüfe mit dem Überschlag.",
    },
    geogebra: zg.fertig([-0.6, Math.max(ZB.ende + 0.6, 7.2), -1.4, 4.2]), schritte,
  });
}
BAU["d-mal"] = (a) => (a.sok.art === "zehner" ? zehnerGespraech(a, true) : faktorGespraech(a));

/* ================= 5 · Dividieren ================= */
function teilenNat(a) {
  const { a: dd, b: dv, q, geld } = a.sok;
  const fm = (v) => (geld ? mitNT(v, 2) : D(v));
  const ganzA = Math.floor(dd), ganzQ = Math.floor(ganzA / dv), rest = ganzA - ganzQ * dv;
  const zg = Zeichnung();
  zg.text("aufgabeText", `${fm(dd)} : ${dv}`, 0, 3, "creme", true);
  zg.text("ganzText", `\\text{Ganze: } ${ganzA} : ${dv} = ${ganzQ} \\;\\text{Rest } ${rest}`, 0, 2, "wasser", false, true);
  zg.text("kommaText", `\\text{Komma überschritten: im Ergebnis Komma setzen}`, 0, 1.2, "matt", false, true);
  zg.text("ergebnisText", `${fm(dd)} : ${dv} = ${fm(q)}`, 0, 0.2, "hellgold", false);
  zg.text("probeText", `\\text{Probe: } ${fm(q)} \\cdot ${dv} = ${fm(dd)}`, 0, -0.7, "gruen", false, true);
  const nullenNoetig = nks(q) > nks(dd);
  const Q = Number(K(q).replace(",", ""));
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wir rechnen [[$${fm(dd)} : ${dv}$|aufgabeText]]. Du teilst wie bei natürlichen Zahlen, Stelle für Stelle von links.` },
    { id: "ganze", typ: "zahl", text: `Zuerst die Ganzen: Wie oft passt ${dv} ganz in ${ganzA}?`,
      loesung: ganzQ, toleranz: GANZ, falsch: `Wie oft passt ${dv} in ${ganzA}, ohne darüber zu kommen?`,
      tipps: [`$${ganzQ} \\cdot ${dv} = ${ganzQ * dv}$, Rest ${rest}.`], richtig: `${lob()} ${ganzQ} Ganze, Rest ${rest}.`, zeigeNachRichtig: ["ganzText"] },
    { id: "komma", typ: "wahl", text: `Jetzt kommst du beim Teilen über das Komma. Was tust du?`,
      optionen: [
        { text: "Im Ergebnis das Komma setzen und mit den Zehnteln weiterrechnen", richtig: true },
        { text: "Den Rest einfach weglassen", hinweis: `Der Rest ${rest} sind ${rest * 10} Zehntel. Die werden weiter geteilt.` },
        { text: "Ohne Komma weiterrechnen und es am Ende irgendwo setzen", hinweis: "Dann weißt du nicht mehr, wohin es gehört. Setze es genau dann, wenn du über das Komma kommst." },
      ],
      tipps: [nullenNoetig ? `Geht es nicht auf, hängst du Nullen an: ${mitN(dd, nks(q))}.` : "Das Komma im Ergebnis steht genau unter dem Komma der Aufgabe."], richtig: `${lob()}${nullenNoetig ? ` Und weil es nicht aufgeht, hängst du Nullen an: ${mitN(dd, nks(q))}.` : ""}`, zeigeNachRichtig: ["kommaText"] },
    { id: "ergebnis", typ: "zahl", text: `Wie heißt das Ergebnis?${geld ? " (in €)" : ""}`,
      loesung: q, toleranz: EX, falsch: `Teile weiter: Aus dem Rest ${rest} werden ${rest * 10} Zehntel.`, fehler: fehlerVon(a, "q", q),
      tipps: [`Vor dem Komma steht ${ganzQ}.`, `Probe: Ergebnis · ${dv} = ${K(dd)}.`], richtig: `${lob()} $${fm(dd)} : ${dv} = ${fm(q)}$.`, zeigeNachRichtig: ["ergebnisText"] },
    { id: "probe", typ: "zahl", text: `Probe: Was ergibt $${fm(q)} \\cdot ${dv}$?`,
      loesung: dd, toleranz: EX, falsch: `Rechne ohne Komma und zähle die Stellen: ${K(q)} hat ${stellen(nks(q))} nach dem Komma.`,
      tipps: [`$${Q} \\cdot ${dv} = ${r6(Q * dv)}$, dann ${stellen(nks(q))} abzählen.`], richtig: `${lob()} Es kommt wieder ${K(dd)} heraus. Die Rechnung stimmt.`, zeigeNachRichtig: ["probeText"] },
    schluss(`Wie gewohnt teilen und im Ergebnis das Komma setzen, sobald du über das Komma kommst. $$${fm(dd)} : ${dv} = ${fm(q)}$$`),
  ];
  return gespraech(a, {
    titel: "Durch eine natürliche Zahl teilen", gegeben: `$${fm(dd)} : ${dv}$`,
    vorwissen: ["Schriftlich dividieren", "Stellen nach dem Komma"],
    merkzettel: [{ begriff: "Komma setzen", text: "Im Ergebnis kommt das Komma, sobald du beim Teilen über das Komma gehst. Nullen anhängen, bis es aufgeht." }],
    selbst: [F(a, "q", "ergebnis", "Ergebnis")],
    hefteintrag: `$${fm(dd)} : ${dv} = ${fm(q)}$\n\nProbe: $${fm(q)} \\cdot ${dv} = ${fm(dd)}$`,
    rueckblick: {
      titel: "Teilen über das Komma hinweg", frage: `Was ergibt $${fm(dd)} : ${dv}$?`,
      schritte: [
        { kurz: "Ganze", text: `$${ganzA} : ${dv} = ${ganzQ}$, Rest ${rest}.` },
        { kurz: "Komma", text: "Über das Komma hinweg: im Ergebnis das Komma setzen." },
        { kurz: "Weiter", text: `Die Zehntel und Hundertstel weiter teilen: $${fm(q)}$.` },
        { kurz: "Probe", text: `$${fm(q)} \\cdot ${dv} = ${fm(dd)}$` },
      ],
      einsicht: "Ein Rest ist nicht verloren: Er wird in Zehntel umgetauscht und weiter geteilt.",
      mitnehmen: "Ich setze das Komma im Ergebnis, sobald ich über das Komma komme, und mache die Probe mit Malnehmen.",
    },
    geogebra: zg.fertig([-0.6, 8, -1.4, 4]), schritte,
  });
}

function teilenDez(a) {
  const { a: dd, b: dv, q, k, A2, B2 } = a.sok;
  const zg = Zeichnung();
  const ZA = zahlZ(zg, "dividend", dd, 0, 3, "creme");
  zg.text("teilZeichen", ":", ZA.ende + 0.15, 3, "matt", true);
  const ZB = zahlZ(zg, "divisor", dv, ZA.ende + 0.6, 3, "creme");
  zg.liste("divisorBox", [zg.eck(ZA.ende + 0.5, 2.38, ZB.ende + 0.05, 3.12)], { farbe: "wasser", dicke: 2, fuellung: 0.25 }, false);
  zg.text("verschobenText", `${D(A2)} : ${D(B2)}`, 0, 1.8, "hellgold", false);
  zg.text("pfeilText", `\\text{beide Kommas ${stellen(k)} nach rechts}`, 0, 1.0, "matt", false, true);
  zg.text("ergebnisText", `${D(dd)} : ${D(dv)} = ${D(q)}`, 0, 0, "hellgold", false);
  zg.text("probeText", `\\text{Probe: } ${D(q)} \\cdot ${D(dv)} = ${D(dd)}`, 0, -0.9, "gruen", false, true);
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wir rechnen $${D(dd)} : ${D(dv)}$. Durch eine Dezimalzahl teilt es sich schlecht. Darum machen wir den [[Teiler|divisorBox]] zu einer natürlichen Zahl.` },
    { id: "stellen", typ: "zahl", text: `Um wie viele Stellen musst du das Komma bei ${K(dv)} nach rechts schieben, damit eine natürliche Zahl entsteht?`,
      loesung: k, toleranz: GANZ, falsch: `Zähle die Stellen nach dem Komma von ${K(dv)}.`,
      tipps: [`${K(dv)} hat ${stellen(k)} nach dem Komma.`], richtig: `${lob()} Aus ${K(dv)} wird ${K(B2)}.`, zeigeNachRichtig: ["divisorBox"] },
    { id: "beide", typ: "wahl", text: `Und was machst du mit ${K(dd)}?`,
      optionen: [
        { text: `Das Komma ebenfalls um ${stellen(k)} nach rechts schieben`, richtig: true },
        { text: "Gar nichts, nur der Teiler ändert sich", hinweis: `Dann änderst du die Aufgabe: Das Ergebnis wäre ${hoch(k)}-mal zu klein.` },
        { text: "Das Komma nach links schieben", hinweis: "Beide Zahlen müssen auf dieselbe Weise verändert werden, sonst ändert sich das Ergebnis." },
      ],
      tipps: ["Werden beide Zahlen gleich vergrößert, bleibt das Ergebnis gleich: 6 : 2 = 60 : 20."], richtig: `${lob()} Werden beide Zahlen mit ${hoch(k)} malgenommen, bleibt das Ergebnis gleich.`, zeigeNachRichtig: ["pfeilText"] },
    { id: "neuDividend", typ: "zahl", text: `Wie heißt die neue Zahl vor dem Geteiltzeichen?`,
      loesung: A2, toleranz: EX, falsch: `Schiebe bei ${K(dd)} das Komma ${stellen(k)} nach rechts. Fehlen Stellen, hänge Nullen an.`,
      fehler: fehlerAus([{ wert: dd, text: "Das ist die alte Zahl. Auch hier muss das Komma wandern." }, { wert: r6(dd * hoch(k + 1)), text: `Eine Stelle zu weit. Genau ${stellen(k)}.` }], A2, EX),
      tipps: [`$${D(dd)} \\cdot ${hoch(k)}$`], richtig: `${lob()} Die Aufgabe heißt jetzt $${D(A2)} : ${D(B2)}$.`, zeigeNachRichtig: ["verschobenText"] },
    { id: "ergebnis", typ: "zahl", text: `Rechne nun $${D(A2)} : ${D(B2)}$.`,
      loesung: q, toleranz: EX, falsch: "Teile schriftlich wie durch eine natürliche Zahl.", fehler: fehlerVon(a, "q", q),
      tipps: [`Probe: Ergebnis · ${K(B2)} = ${K(A2)}.`], richtig: `${lob()} $${D(dd)} : ${D(dv)} = ${D(q)}$.`, zeigeNachRichtig: ["ergebnisText"] },
    { id: "groesse", typ: "wahl", text: dv < 1 ? `Vergleiche: Das Ergebnis ${K(q)} ist größer als ${K(dd)}. Woran liegt das?` : `Vergleiche: Das Ergebnis ${K(q)} ist kleiner als ${K(dd)}. Woran liegt das?`,
      optionen: dv < 1
        ? [{ text: `${K(dv)} ist kleiner als 1, also passt es mehr als ${K(dd)}-mal hinein`, richtig: true }, { text: "Beim Teilen wird das Ergebnis immer größer", hinweis: "Nein: 6 : 2 = 3 ist kleiner als 6. Größer wird es nur, wenn der Teiler kleiner als 1 ist." }]
        : [{ text: `${K(dv)} ist größer als 1, also wird das Ergebnis kleiner`, richtig: true }, { text: "Beim Teilen durch eine Dezimalzahl wird das Ergebnis immer größer", hinweis: "Nur wenn der Teiler kleiner als 1 ist. Hier ist er größer als 1." }],
      tipps: [`Wie oft passt ${K(dv)} in 1?`], richtig: `${lob()} Probe: $${D(q)} \\cdot ${D(dv)} = ${D(dd)}$.`, zeigeNachRichtig: ["probeText"] },
    schluss(`Bei beiden Zahlen das Komma gleich weit nach rechts schieben, bis der Teiler ganz ist. $$${D(dd)} : ${D(dv)} = ${D(A2)} : ${D(B2)} = ${D(q)}$$`),
  ];
  return gespraech(a, {
    titel: "Durch eine Dezimalzahl teilen", gegeben: `$${D(dd)} : ${D(dv)}$`,
    vorwissen: ["Durch eine natürliche Zahl teilen", "Mal 10, 100, 1000"],
    merkzettel: [{ begriff: "Kommas verschieben", text: "Bei beiden Zahlen gleich weit nach rechts, bis der Teiler eine natürliche Zahl ist. Das Ergebnis bleibt gleich." }],
    selbst: [F(a, "q", "ergebnis", "Ergebnis")],
    hefteintrag: `$${D(dd)} : ${D(dv)} = ${D(A2)} : ${D(B2)} = ${D(q)}$\n\nProbe: $${D(q)} \\cdot ${D(dv)} = ${D(dd)}$`,
    rueckblick: {
      titel: "Den Teiler ganz machen", frage: `Was ergibt $${D(dd)} : ${D(dv)}$?`,
      schritte: [
        { kurz: "Teiler ganz", text: `${K(dv)} hat ${stellen(k)} nach dem Komma: Komma ${stellen(k)} nach rechts.` },
        { kurz: "Beide", text: `Auch ${K(dd)} wird zu ${K(A2)}.` },
        { kurz: "Teilen", text: `$${D(A2)} : ${D(B2)} = ${D(q)}$` },
      ],
      einsicht: "Werden beide Zahlen mit derselben Zahl malgenommen, bleibt das Ergebnis der Geteiltaufgabe gleich.",
      mitnehmen: "Ich schiebe beide Kommas gleich weit und mache die Probe mit Malnehmen.",
    },
    geogebra: zg.fertig([-0.6, Math.max(ZB.ende + 0.6, 7.5), -1.6, 4.2]), schritte,
  });
}
BAU["d-geteilt"] = (a) => (a.sok.art === "zehner" ? zehnerGespraech(a, false) : a.sok.art === "dez" ? teilenDez(a) : teilenNat(a));

/* ================= 6 · gemischt ================= */
BAU["d-mix"] = (a) => BAU[a.herkunft](a);
})(typeof window !== "undefined" ? window : globalThis);
