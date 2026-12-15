/* =====================================================================
   SOKRATISCHER TRAINER · Rationale Zahlen (Klasse 7)
   Baukästen je Station (r-…); Helfer aus sokrates-trainer.js.
   Die Stationen liefern in ihrer Aufgabe  sok  mit den gewürfelten Größen
   (trainer-bau/stationen_r.js). Zeichnungen: Zahlengerade mit Pfeilen,
   Vorzeichentafel mit Rechenzeilen, Rechenbaum.
   Alle Zeichnungen sind etwa 14 Einheiten breit: Dann passt die feste
   Schriftgröße zu den geschätzten Textbreiten (ZB, ZH).
   ===================================================================== */
(function (g) {
"use strict";
const S = g.TrainerSokrates;
if (!S) return;
const { BAU, frage, feld, fehlerAus, gespraech, Zeichnung, dz, tx, lob } = S;

const TOL = 0.01;                                              // Ergebnisse sind ganz oder halb
const T = (x) => dz(x, 2);                                     // TeX: -3{,}5
const TK = (x) => (x < -1e-9 ? `(${T(x)})` : T(x));            // negative Zahl in Klammern
const B = (x) => T(Math.abs(x));                               // Betrag
const OP = (op) => (op === "+" ? "+" : "-");                   // Rechenzeichen der Station → TeX
const fe = (liste, loesung) => fehlerAus(liste, loesung, TOL);
const ff = (a, id, loesung) => fe((feld(a, id) || {}).fallen, loesung);
const fz = (a, id, ab, kurz) => frage(feld(a, id), ab, { kurz, tol: TOL });
const anfang = (text) => ({ id: "anfang", typ: "rede", text: "Sei gegrüßt, {name}. " + text });
const schluss = (text) => ({ id: "schluss", typ: "rede", text: `So halten wir fest, {name}: ${text} Schreibe dir den Hefteintrag ab.` });
const zweiWahl = (st, richtigA, a, b) => ({ ...st, optionen: [richtigA ? { text: a.text, richtig: true } : a, richtigA ? b : { text: b.text, richtig: true }] });
const MERK = {
  links: { begriff: "Anordnung", text: "Auf der Zahlengeraden ist links kleiner und rechts größer." },
  betrag: { begriff: "Betrag", text: "$|x|$ ist der Abstand von $x$ zur Null. Gegenzahlen wie $-4$ und $4$ haben denselben Betrag." },
  abstand: { begriff: "Abstand", text: "Abstand zweier Zahlen: größere Zahl minus kleinere Zahl. Er ist nie negativ." },
  plus: { begriff: "Plus und Minus", text: "Plus eine positive Zahl: nach rechts. Minus eine positive Zahl: nach links." },
  zeichen: { begriff: "Zwei Zeichen", text: "$+(-a) = -a$ und $-(-a) = +a$: gleiche Zeichen ergeben Plus, verschiedene Minus." },
  vorzeichen: { begriff: "Vorzeichenregel", text: "Bei Mal und Geteilt: gleiche Vorzeichen ergeben Plus, verschiedene Minus." },
  reihe: { begriff: "Reihenfolge", text: "Klammern, dann Potenzen, dann Punkt vor Strich, dann von links nach rechts." },
};

/* ---------- Zeichnungen ---------- */
const k3 = (x) => String(Math.round(x * 1000) / 1000);
const rd = (x) => Math.round(x * 1e6) / 1e6;
const ZB = 0.24, ZH = 0.58;                                    // Zeichenbreite und Zeilenhöhe in Einheiten (\large)
function texBreite(t) {
  const s = String(t).replace(/\\text\{([^}]*)\}/g, (_, c) => c.replace(/\s/g, "x"))
    .replace(/\\(cdot|Rightarrow|dots)/g, "xx").replace(/\{,\}/g, ",").replace(/\\[a-zA-Z]+/g, "").replace(/[{}\\^_\s]/g, "");
  return s.length * ZB + (s.match(/[+\-=:<>]/g) || []).length * 0.12 + 0.1;
}
/* Oben rechts liegen die Zoom-Knöpfe: Die Sicht reicht so weit nach oben, dass das obere Siebtel frei bleibt */
const sichtMit = (x0, x1, unten, obenText) => [rd(x0), rd(x1), rd(unten), rd((obenText + 0.15 - 0.14 * unten) / 0.86)];

const NICE = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];
const istNice = (s) => NICE.some((n) => Math.abs(n - s) < 1e-9);
/* Zahlengerade über 12 Einheiten.
   o = { werte (für die Spanne), ganz, von, bis, beschr, fein, punkte:[{n,x,t?,farbe,an}], pfeile:[{n,von,bis,t,farbe,an,stufe,teile?}], spiegel }
   Namen: gerade, striche, strichGross, nullStrich, zm0… (Zahlen darunter), <n> (Punkt oder Pfeil), <n>T (Beschriftung), spiegel */
function geradeZ(z, o) {
  let von = o.von, bis = o.bis, beschr = o.beschr;
  if (von === undefined) {
    const w = [...o.werte, 0], lo = Math.min(...w), hi = Math.max(...w), sp = hi - lo || 1;
    const lo2 = lo - 0.06 * sp, hi2 = hi + 0.06 * sp;
    const setze = () => { von = rd(Math.floor(lo2 / beschr - 1e-9) * beschr); bis = rd(Math.ceil(hi2 / beschr + 1e-9) * beschr); };
    beschr = NICE.find((s) => (hi2 - lo2) / s <= 8 && (!o.ganz || s >= 1));
    setze();
    while ((12 * beschr) / (bis - von) < Math.max(texBreite(T(von)), texBreite(T(bis))) * 0.8 + 0.35) { beschr = NICE[NICE.indexOf(beschr) + 1]; setze(); }
  }
  const L = bis - von, X = (v) => (12 * (v - von)) / L;
  const fein = o.fein || [beschr / 10, beschr / 5, beschr / 2, beschr].find((s) => s === beschr || (L / s <= 70 && istNice(s) && (!o.ganz || Math.abs(s - Math.round(s)) < 1e-9)));
  z.obj("gerade", "Vector((-0.5,0),(12.7,0))", { farbe: "matt", dicke: 3 }, true);
  const klein = [], gross = [];
  let j = 0;
  for (let i = Math.ceil(von / fein - 1e-9); i * fein <= bis + 1e-9; i++) {
    const v = rd(i * fein), xx = X(v), istGross = Math.abs(v / beschr - Math.round(v / beschr)) < 1e-6;
    (istGross ? gross : klein).push(z.seg(xx, istGross ? -0.22 : -0.1, xx, istGross ? 0.22 : 0.1));
    if (istGross) { const t = T(v); z.text(`zm${j++}`, t, xx - (texBreite(t) * 0.8) / 2, -0.36, Math.abs(v) < 1e-9 ? "creme" : "matt", true, true); }
  }
  if (klein.length) z.liste("striche", klein, { farbe: "matt", dicke: 1 }, true);
  z.liste("strichGross", gross, { farbe: "matt", dicke: 2 }, true);
  if (von < 0 && bis > 0) z.strecke("nullStrich", X(0), -0.32, X(0), 0.32, { farbe: "creme", dicke: 6 }, true);
  /* Beschriftungen über den Punkten: stapeln, wenn sie sich berühren würden */
  let oben = 0.3;
  const belegt = [];
  const ebene = (x0, x1, liste) => { let s = 0; while (liste.some((l) => l[2] === s && x0 < l[1] + 0.15 && l[0] < x1 + 0.15)) s++; liste.push([x0, x1, s]); return s; };
  let maxSt = -1;
  for (const p of o.punkte || []) {
    const t = p.t ?? T(p.x), w = texBreite(t), xx = X(p.x), st = ebene(xx - w / 2, xx + w / 2, belegt), y = 0.85 + 0.62 * st;
    z.obj(p.n, `Point({${k3(xx)},0})`, { farbe: p.farbe || "gold", punkt: 6 }, !!p.an);
    z.text(p.n + "T", t, xx - w / 2, y, p.farbe || "gold", !!p.an);
    maxSt = Math.max(maxSt, st); oben = Math.max(oben, y);
  }
  const y0 = maxSt < 0 ? 0.55 : 0.85 + 0.62 * maxSt + 0.4;
  const pfLab = [];
  for (const p of o.pfeile || []) {
    const ya = y0 + 1.2 * (p.stufe || 0), x1 = X(p.von), x2 = X(p.bis), stil = { farbe: p.farbe || "leucht", dicke: 5 };
    if (p.teile) {
      const d = (x2 - x1) / p.teile, teile = [];
      for (let i = 0; i < p.teile; i++) teile.push(`Vector((${k3(x1 + i * d)},${k3(ya)}),(${k3(x1 + (i + 1) * d)},${k3(ya)}))`);
      z.liste(p.n, teile, stil, !!p.an);
    } else z.obj(p.n, `Vector((${k3(x1)},${k3(ya)}),(${k3(x2)},${k3(ya)}))`, stil, !!p.an);
    if (p.t) {
      const w = texBreite(p.t), m = (x1 + x2) / 2, st = ebene(m - w / 2, m + w / 2, pfLab.filter((l) => l[3] === ya).map((l) => l.slice(0, 3)));
      pfLab.push([m - w / 2, m + w / 2, st, ya]);
      const y = ya + 0.15 + ZH + 0.62 * st;
      z.text(p.n + "T", p.t, m - w / 2, y, p.farbe || "leucht", !!p.an);
      oben = Math.max(oben, y);
    } else oben = Math.max(oben, ya + 0.2);
  }
  if (o.spiegel) z.strecke("spiegel", X(0), -0.3, X(0), oben, { farbe: "wasser", dicke: 2, strich: "gestrichelt" }, false);
  return sichtMit(-1.1, 13.1, -1.15, oben);
}

/* Rechenzeilen ab (x0, y0 = Oberkante der ersten Zeile). zeilen [{n, tex, farbe, an}] */
function zeilenZ(z, x0, y0, zeilen) {
  let rechts = x0;
  zeilen.forEach((zl, i) => { z.text(zl.n, zl.tex, x0, y0 - i * 0.95, zl.farbe || "creme", !!zl.an); rechts = Math.max(rechts, x0 + texBreite(zl.tex)); });
  return { unten: y0 - (zeilen.length - 1) * 0.95 - ZH, rechts };
}

/* Vorzeichentafel, linke obere Ecke (x0, y0). Namen: tafelGitter, tk0…tk4 (Köpfe), te0…te3 (Einträge),
   feldPP feldPM feldMP feldMM (Feld hervorheben; erste Stelle: Zeile = erste Zahl, zweite: Spalte = zweite Zahl) */
const HALB = { "+": 0.17, "-": 0.17, "\\cdot": 0.08, ":": 0.08 };
function tafelZ(z, x0, y0, op) {
  const w = 1.3, h = 1.0, X = (c) => x0 + c * w, Y = (r) => y0 - r * h;
  const lin = [];
  for (let r = 0; r <= 3; r++) lin.push(z.seg(X(0), Y(r), X(3), Y(r)));
  for (let c = 0; c <= 3; c++) lin.push(z.seg(X(c), Y(0), X(c), Y(3)));
  z.liste("tafelGitter", lin, { farbe: "matt", dicke: 2 }, true);
  const mitte = (name, tex, c, r, farbe) => z.text(name, tex, X(c) + w / 2 - (HALB[tex] ?? 0.2), Y(r) - h / 2 + ZH / 2, farbe, true);
  mitte("tk0", op, 0, 0, "hellgold");
  mitte("tk1", "+", 1, 0, "hellgold"); mitte("tk2", "-", 2, 0, "hellgold");
  mitte("tk3", "+", 0, 1, "hellgold"); mitte("tk4", "-", 0, 2, "hellgold");
  [["P", "P", "+"], ["P", "M", "-"], ["M", "P", "-"], ["M", "M", "+"]].forEach(([zr, sp, v], i) => {
    const r = zr === "P" ? 1 : 2, c = sp === "P" ? 1 : 2;
    z.liste(`feld${zr}${sp}`, [z.eck(X(c) + 0.07, Y(r + 1) + 0.07, X(c + 1) - 0.07, Y(r) - 0.07)], { farbe: "gold", dicke: 3, fuellung: 0.35 }, false);
    mitte(`te${i}`, v, c, r, v === "+" ? "gruen" : "kupfer");
  });
  return { rechts: X(3), unten: Y(3) };
}

/* Rechenbaum: oben die Zahlen, darunter Kreise mit dem Rechenzeichen, rechts neben dem Kreis das Ergebnis.
   blaetter [{n, x, tex}], knoten [{n, x, stufe, op, kinder, wert}]
   Namen: <Blatt> (Text) · <n>K (Kreis) · <n>O (Zeichen) · <n>L (Kanten) · <n> (Ergebnis, verborgen) */
const RK = 0.42;
const yKreis = (st) => -1.45 - 2.0 * (st - 1);
function rechenbaumZ(z, blaetter, knoten) {
  const pos = {};
  let unten = 0, rechts = 0;
  for (const b of blaetter) {
    const w = texBreite(b.tex);
    z.text(b.n, b.tex, b.x - w / 2, ZH / 2, "creme", true);
    pos[b.n] = { x: b.x, y: -ZH / 2 - 0.1 };
    rechts = Math.max(rechts, b.x + w / 2);
  }
  for (const k of knoten) {
    const y = yKreis(k.stufe);
    z.liste(k.n + "L", k.kinder.map((c) => z.seg(pos[c].x, pos[c].y, k.x, y + RK)), { farbe: "matt", dicke: 3 }, true);
    z.obj(k.n + "K", `Circle((${k3(k.x)},${k3(y)}),${RK})`, { farbe: "hellgold", dicke: 3 }, true);
    z.text(k.n + "O", k.op, k.x - (HALB[k.op] ?? 0.2), y + ZH / 2 - 0.02, "hellgold", true);
    z.text(k.n, k.wert, k.x + RK + 0.15, y + ZH / 2, "gruen", false);
    pos[k.n] = { x: k.x, y: y - RK };
    unten = Math.min(unten, y - RK);
    rechts = Math.max(rechts, k.x + RK + 0.15 + texBreite(k.wert));
  }
  return sichtMit(0, 14.2, unten - 0.4, ZH / 2);
}

/* Unterwegs auf der Zahlengeraden: von x aus um b nach rechts (+) oder links (-) */
const DATIV = { Schritte: "Schritten", Stockwerke: "Stockwerken" };
function weg(x, op, b, wort = "Schritte") {
  const e = op === "+" ? x + b : x - b;
  if (x * e < 0) return { ueber: true, tipp: `Bis zur Null sind es $${B(x)}$ ${wort}. Von den $${T(b)}$ ${DATIV[wort] || wort} bleiben danach noch $${T(b - Math.abs(x))}$.` };
  if (Math.abs(x) < 1e-9) return { tipp: `Du startest bei der Null und gehst $${T(b)}$ ${wort} nach ${op === "+" ? "rechts" : "links"}.` };
  if ((x < 0) === (op === "-")) return { tipp: `Du gehst weiter von der Null weg: $${B(x)} + ${T(b)} = ${B(e)}$. Das Vorzeichen von $${T(x)}$ bleibt.` };
  if (Math.abs(e) < 1e-9) return { tipp: `Du gehst genau $${T(b)}$ ${wort} zurück bis zur Null.` };
  return { tipp: `Du gehst auf die Null zu, erreichst sie aber nicht: $${B(x)} - ${T(b)} = ${B(e)}$. Das Vorzeichen von $${T(x)}$ bleibt.` };
}

/* ================= 1 · Zahlengerade, Betrag, Abstand ================= */
BAU["r-gerade"] = (a) => ({ vergleich: vergleichen, abstand, schritt, betrag })[a.sok.art](a);

function vergleichen(a) {
  const { typ, a: x, b: y } = a.sok, gr = Math.max(x, y), kl = Math.min(x, y), lupe = typ === "komma2";
  const g0 = Math.floor(-gr), d = Math.round((-x - g0) * 10);
  const zwei = (v) => (lupe ? Math.abs(v).toFixed(2).replace(".", "{,}") : B(v));
  const z = Zeichnung();
  const sicht = geradeZ(z, {
    // Lupe: nur jeder zweite Zehntel beschriftet, sonst laufen die Zahlen auf schmalen Schirmen ineinander
    ...(lupe ? { von: -(g0 + 1), bis: -g0, beschr: 0.2, fein: 0.01 } : { werte: [x, y], ganz: typ === "ganz" }),
    punkte: [{ n: "PK", x: kl, farbe: "gold", an: true }, { n: "PG", x: gr, farbe: "wasser", an: true }],
    pfeile: [{ n: "vglPfeil", von: kl, bis: gr, t: tx("größer"), farbe: "gruen", an: false }],
  });
  const schritte = [anfang(lupe
    ? `Welche Zahl ist größer, $${T(x)}$ oder $${T(y)}$? Die [[Zahlengerade|gerade]] zeigt nur das Stück von $${T(-(g0 + 1))}$ bis $${T(-g0)}$, wie unter einer Lupe. Die Null liegt weiter rechts.\n\nAuf der Zahlengeraden gilt: Je weiter rechts, desto größer.`
    : `Welche Zahl ist größer, $${T(x)}$ oder $${T(y)}$? Beide sind negativ, sie liegen links von der [[Null|nullStrich]].\n\nAuf der Zahlengeraden gilt: Je weiter rechts, desto größer.`)];
  if (lupe) schritte.push({ id: "stellen", typ: "wahl", text: `Gib beiden Zahlen gleich viele Nachkommastellen. Wie heißt $${T(x)}$ mit zwei Nachkommastellen?`,
    optionen: [{ text: `$${T(x)}0$`, richtig: true }, { text: `$-${g0}{,}0${d}$`, hinweis: `Die ${d} steht an der Zehntelstelle und muss dort bleiben. Die 0 kommt hinten dazu.` }],
    tipps: ["Eine 0 am Ende ändert den Wert nicht."],
    richtig: `${lob()} $${T(x)} = ${T(x)}0$. Jetzt vergleichst du $${T(x)}0$ mit $${T(y)}$.` });
  schritte.push(
    { id: "abstand", typ: "wahl", text: "Welche der beiden Zahlen ist weiter von der Null entfernt?",
      optionen: [{ text: `$${T(kl)}$`, richtig: true },
        { text: `$${T(gr)}$`, hinweis: `$${T(gr)}$ ist $${zwei(gr)}$ von der Null entfernt, $${T(kl)}$ aber $${zwei(kl)}$.` }],
      tipps: [`Vergleiche die Beträge $${zwei(kl)}$ und $${zwei(gr)}$.`],
      richtig: `${lob()} $|${T(kl)}| = ${zwei(kl)}$ ist mehr als $|${T(gr)}| = ${zwei(gr)}$. Darum liegt $${T(kl)}$ [[weiter links|PK]].` },
    { id: "groesser", typ: "wahl", text: "Welche Zahl ist also größer?",
      optionen: [{ text: `$${T(gr)}$`, richtig: true },
        { text: `$${T(kl)}$`, hinweis: `$${T(kl)}$ hat zwar den größeren Betrag, liegt aber weiter links. Links ist kleiner.` }],
      tipps: ["Größer ist die Zahl, die weiter rechts liegt."],
      richtig: `${lob()} $${T(kl)} < ${T(gr)}$. Der [[Pfeil|vglPfeil]] zeigt nach rechts, zur größeren Zahl.`, zeigeNachRichtig: ["vglPfeil", "vglPfeilT"] },
    schluss(`Bei zwei negativen Zahlen ist die mit dem kleineren Betrag die größere. Hier: $${T(kl)} < ${T(gr)}$.`));
  return gespraech(a, {
    titel: "Negative Zahlen vergleichen", gegeben: `$${T(x)}$ und $${T(y)}$`,
    vorwissen: ["Zahlengerade mit negativen Zahlen", "Betrag als Abstand zur Null"], merkzettel: [MERK.links, MERK.betrag],
    selbst: [],
    hefteintrag: `$${T(kl)} < ${T(gr)}$\n\n$|${T(kl)}| = ${zwei(kl)}$ ist größer als $|${T(gr)}| = ${zwei(gr)}$: $${T(kl)}$ liegt weiter links.`,
    rueckblick: {
      titel: "Links ist kleiner", frage: `Welche Zahl ist größer: $${T(x)}$ oder $${T(y)}$?`,
      schritte: [
        ...(lupe ? [{ kurz: "Gleich lang machen", text: `$${T(x)} = ${T(x)}0$: Beide Zahlen bekommen zwei Nachkommastellen.` }] : []),
        { kurz: "Lage", text: "Beide Zahlen sind negativ und liegen links von der Null." },
        { kurz: "Abstand", text: `$${T(kl)}$ ist weiter von der Null entfernt als $${T(gr)}$.` },
        { kurz: "Vergleich", text: `Weiter links heißt kleiner: $${T(kl)} < ${T(gr)}$.` },
      ],
      einsicht: "Bei negativen Zahlen gehört der größere Betrag zur kleineren Zahl: $-8 < -3$, obwohl $8 > 3$.",
      mitnehmen: "Ich stelle mir die Zahlengerade vor und frage: Welche Zahl liegt weiter rechts?",
    },
    geogebra: z.fertig(sicht), schritte,
  });
}

const EINH = { temp: " Grad", hoehe: " m", konto: " €", rein: "" };
function abstand(a) {
  const { n, a: x, b: y, beideNeg } = a.sok, d = y - x, e = EINH[n];
  const z = Zeichnung();
  const pfeile = beideNeg
    ? [{ n: "pfA", von: 0, bis: x, t: B(x), farbe: "gold", stufe: 1 }, { n: "pfB", von: 0, bis: y, t: B(y), farbe: "wasser", stufe: 0 }, { n: "pfD", von: x, bis: y, t: T(d), farbe: "gruen", stufe: 2 }]
    : [{ n: "pfA", von: x, bis: 0, t: B(x), farbe: "gold", stufe: 0 }, { n: "pfB", von: 0, bis: y, t: T(y), farbe: "wasser", stufe: 0 }, { n: "pfD", von: x, bis: y, t: T(d), farbe: "gruen", stufe: 1 }];
  const sicht = geradeZ(z, { werte: [x, y], ganz: true, punkte: [{ n: "PA", x, farbe: "gold", an: true }, { n: "PB", x: y, farbe: "wasser", an: true }], pfeile });
  const SATZ = {
    temp: `Nachts waren es $${T(x)}$ Grad, mittags $${T(y)}$ Grad. Der Unterschied ist der Abstand der beiden Zahlen.`,
    hoehe: `Der Taucher ist bei $${T(x)}$ m, die Möwe bei $${T(y)}$ m. Ihr senkrechter Abstand ist der Abstand der beiden Zahlen.`,
    konto: `Das Konto steigt von $${T(x)}$ € auf $${T(y)}$ €. Die Einzahlung ist der Abstand der beiden Zahlen.`,
    rein: `Gesucht ist der Abstand von $${T(x)}$ bis $${T(y)}$.`,
  };
  const FRAGE = { temp: "Um wie viel Grad ist es also wärmer geworden?", hoehe: "Wie weit sind Taucher und Möwe also voneinander entfernt?", konto: "Wie viel Euro wurden also eingezahlt?", rein: "Wie groß ist also der Abstand?" };
  const nieNeg = (wert) => [{ wert, text: "Ein Abstand ist nie negativ. Gemeint ist die Anzahl der Schritte." }];
  const schritte = beideNeg ? [
    anfang(`${SATZ.rein}\n\nBeide [[Zahlen|PA,PB]] liegen links von der [[Null|nullStrich]]. Wir messen zuerst, wie weit jede von der Null entfernt ist.`),
    { id: "betragA", typ: "zahl", text: `Wie weit ist $${T(x)}$ von der Null entfernt?`,
      loesung: -x, toleranz: TOL, falsch: "Zähle die Schritte von der Zahl bis zur Null.", fehler: fe(nieNeg(x), -x),
      tipps: [`Der Abstand zur Null ist der Betrag $|${T(x)}|$.`], richtig: `${lob()} $|${T(x)}| = ${B(x)}$.`, zeigeNachRichtig: ["pfA", "pfAT"] },
    { id: "betragB", typ: "zahl", text: `Und wie weit ist $${T(y)}$ von der Null entfernt?`,
      loesung: -y, toleranz: TOL, falsch: "Zähle die Schritte von der Zahl bis zur Null.", fehler: fe(nieNeg(y), -y),
      tipps: [`$|${T(y)}|$`], richtig: `${lob()} $|${T(y)}| = ${B(y)}$.`, zeigeNachRichtig: ["pfB", "pfBT"] },
    { id: "differenz", typ: "zahl", text: `Beide liegen auf derselben Seite der Null. Wie groß ist der Abstand von $${T(x)}$ bis $${T(y)}$?`,
      loesung: d, toleranz: TOL, falsch: "Vergleiche die beiden Pfeile: Um wie viel ist der lange länger als der kurze?",
      fehler: fe([...(feld(a, "x").fallen || []), { wert: -x - y, text: "Die Null liegt nicht dazwischen. Dann wird der kleinere Abstand vom größeren abgezogen, nicht addiert." }], d),
      tipps: [`$${B(x)} - ${B(y)}$`],
      richtig: `${lob()} $${B(x)} - ${B(y)} = ${T(d)}$. Ebenso: $${T(y)} - ${TK(x)} = ${T(y)} + ${B(x)} = ${T(d)}$.`, zeigeNachRichtig: ["pfD", "pfDT"] },
    schluss("Liegen beide Zahlen auf derselben Seite der Null, wird der kleinere Abstand vom größeren abgezogen. Immer gilt: größere Zahl minus kleinere Zahl."),
  ] : [
    anfang(`${SATZ[n]}\n\nAuf der Zahlengeraden liegt die [[Null|nullStrich]] zwischen den beiden [[Zahlen|PA,PB]]. Wir gehen den Weg in zwei Stücken.`),
    { id: "bisNull", typ: "zahl", text: `Wie weit ist es von $${T(x)}$ bis zur Null?`,
      loesung: -x, toleranz: TOL, falsch: "Zähle die Schritte von der Zahl bis zur Null.", fehler: fe(nieNeg(x), -x),
      tipps: [`Der Abstand zur Null ist der Betrag $|${T(x)}|$.`], richtig: `${lob()} $|${T(x)}| = ${B(x)}$.`, zeigeNachRichtig: ["pfA", "pfAT"] },
    { id: "abNull", typ: "zahl", text: `Und wie weit ist es von der Null bis $${T(y)}$?`,
      loesung: y, toleranz: TOL, falsch: "Zähle die Schritte von der Null bis zur Zahl.", fehler: fe(nieNeg(-y), y),
      tipps: [`$|${T(y)}|$`], richtig: `${lob()} Noch einmal $${T(y)}$ Schritte.`, zeigeNachRichtig: ["pfB", "pfBT"] },
    { id: "summe", typ: "zahl", text: FRAGE[n],
      loesung: d, toleranz: TOL, falsch: "Die Null liegt zwischen den Zahlen. Setze die beiden Stücke zusammen.",
      fehler: ff(a, "x", d), tipps: [`$${B(x)} + ${T(y)}$`],
      richtig: `${lob()} $${B(x)} + ${T(y)} = ${T(d)}$. Kürzer: $${T(y)} - ${TK(x)} = ${T(y)} + ${B(x)} = ${T(d)}$.`, zeigeNachRichtig: ["pfD", "pfDT"] },
    schluss(`Liegt die Null zwischen zwei Zahlen, werden die Abstände zur Null addiert. Immer gilt: größere Zahl minus kleinere Zahl, $${T(y)} - ${TK(x)} = ${T(d)}$.`),
  ];
  return gespraech(a, {
    titel: "Abstand auf der Zahlengeraden", gegeben: `$${T(x)}$ und $${T(y)}$`,
    vorwissen: ["Betrag als Abstand zur Null", "Zahlengerade mit negativen Zahlen"], merkzettel: [MERK.betrag, MERK.abstand],
    selbst: [fz(a, "x", beideNeg ? "differenz" : "summe")],
    hefteintrag: beideNeg
      ? `Abstand von $${T(x)}$ bis $${T(y)}$, beide links der Null:\n\n$${B(x)} - ${B(y)} = ${T(d)}$\n\noder: $${T(y)} - ${TK(x)} = ${T(y)} + ${B(x)} = ${T(d)}$`
      : `Abstand von $${T(x)}$ bis $${T(y)}$, die Null liegt dazwischen:\n\n$${B(x)} + ${T(y)} = ${T(d)}$${e}\n\noder: $${T(y)} - ${TK(x)} = ${T(y)} + ${B(x)} = ${T(d)}$`,
    rueckblick: {
      titel: beideNeg ? "Auf derselben Seite der Null" : "Über die Null hinweg",
      frage: `Wie weit liegen $${T(x)}$ und $${T(y)}$ auseinander?`,
      schritte: beideNeg ? [
        { kurz: "Lage", text: "Beide Zahlen liegen links von der Null." },
        { kurz: "Beträge", text: `$${T(x)}$ ist $${B(x)}$ von der Null entfernt, $${T(y)}$ nur $${B(y)}$.` },
        { kurz: "Abziehen", text: `Der Abstand ist der Unterschied: $${B(x)} - ${B(y)} = ${T(d)}$.` },
      ] : [
        { kurz: "Lage", text: "Die Null liegt zwischen den beiden Zahlen." },
        { kurz: "Erstes Stück", text: `Von $${T(x)}$ bis zur Null: $${B(x)}$.` },
        { kurz: "Zweites Stück", text: `Von der Null bis $${T(y)}$: $${T(y)}$.` },
        { kurz: "Zusammen", text: `$${B(x)} + ${T(y)} = ${T(d)}$${e}` },
      ],
      einsicht: `Der Abstand ist immer größere Zahl minus kleinere Zahl: $$${T(y)} - ${TK(x)} = ${T(d)}$$`,
      mitnehmen: "Ich schaue zuerst, ob die Null zwischen den Zahlen liegt. Dann addiere oder subtrahiere ich die Abstände zur Null.",
    },
    geogebra: z.fertig(sicht), schritte,
  });
}

function schritt(a) {
  const { a: x, w, links } = a.sok, e = links ? x - w : x + w, op = links ? "-" : "+", ri = links ? "links" : "rechts";
  const z = Zeichnung();
  const sicht = geradeZ(z, { werte: [x, e], ganz: true,
    punkte: [{ n: "PA", x, farbe: "gold", an: true }, { n: "PE", x: e, farbe: "gruen", an: false }],
    pfeile: [{ n: "pf", von: x, bis: e, t: `${op}${w}`, farbe: links ? "kupfer" : "wasser", an: false }] });
  const unterwegs = weg(x, op, w);
  const opts = [{ text: `$${T(x)} - ${w}$`, hinweis: "Nach rechts werden die Zahlen größer. Größer wird es mit Plus." },
    { text: `$${T(x)} + ${w}$`, hinweis: "Nach links werden die Zahlen kleiner. Kleiner wird es mit Minus." }];
  const schritte = [
    anfang(`Wir starten am [[Punkt|PA]] bei $${T(x)}$ und gehen $${w}$ Schritte nach ${ri}.`),
    zweiWahl({ id: "richtung", typ: "wahl", text: `Welche Rechnung passt zu „$${w}$ nach ${ri}“?`,
      tipps: ["Rechts liegen die größeren Zahlen, links die kleineren."],
      richtig: `${lob()} Nach ${links ? "links heißt minus" : "rechts heißt plus"}: $${T(x)} ${op} ${w}$. Das zeigt der [[Pfeil|pf]].`, zeigeNachRichtig: ["pf", "pfT"] },
    links, opts[0], opts[1]),
    { id: "ziel", typ: "zahl", text: "Wo landest du?",
      loesung: e, toleranz: TOL, falsch: `Geh vom Startpunkt $${w}$ Schritte nach ${ri}.`,
      fehler: ff(a, "x", e), tipps: [unterwegs.tipp],
      richtig: `${lob()} $${T(x)} ${op} ${w} = ${T(e)}$.`, zeigeNachRichtig: ["PE", "PET"] },
    schluss(`${links ? "Nach links gehen heißt minus rechnen" : "Nach rechts gehen heißt plus rechnen"}, auch über die Null hinweg. Hier: $${T(x)} ${op} ${w} = ${T(e)}$.`),
  ];
  return gespraech(a, {
    titel: "Schritte auf der Zahlengeraden", gegeben: `Start $${T(x)}$, $${w}$ Schritte nach ${ri}`,
    vorwissen: ["Zahlengerade mit negativen Zahlen"], merkzettel: [MERK.plus],
    selbst: [fz(a, "x", "ziel", "Zahl")],
    hefteintrag: `$${w}$ ${links ? "links" : "rechts"} von $${T(x)}$:\n\n$${T(x)} ${op} ${w} = ${T(e)}$`,
    rueckblick: {
      titel: links ? "Links heißt minus" : "Rechts heißt plus", frage: `Welche Zahl liegt $${w}$ ${ri} von $${T(x)}$?`,
      schritte: [
        { kurz: "Richtung", text: `Nach ${ri} werden die Zahlen ${links ? "kleiner" : "größer"}: $${T(x)} ${op} ${w}$.` },
        ...(unterwegs.ueber ? [{ kurz: "Über die Null", text: `Bis zur Null $${B(x)}$ Schritte, danach noch $${T(w - Math.abs(x))}$.` }] : []),
        { kurz: "Ziel", text: `Du landest bei $${T(e)}$.` },
      ],
      einsicht: "Auf der Zahlengeraden ist Plus ein Schritt nach rechts und Minus ein Schritt nach links, auch links von der Null.",
      mitnehmen: "Ich übersetze die Richtung in ein Rechenzeichen und zähle über die Null hinweg.",
    },
    geogebra: z.fertig(sicht), schritte,
  });
}

function betrag(a) {
  const { x } = a.sok, bx = Math.abs(x);
  const z = Zeichnung();
  const sicht = geradeZ(z, { werte: [x, -x], ganz: Number.isInteger(x), spiegel: true,
    punkte: [{ n: "PX", x, farbe: "gold", an: true }, { n: "PG", x: -x, farbe: "wasser", an: false }],
    pfeile: [{ n: "pfX", von: 0, bis: x, t: B(x), farbe: "gruen", an: false }, { n: "pfG", von: 0, bis: -x, t: B(x), farbe: "gruen", an: false }] });
  const schritte = [
    anfang(`Die Zahl $${T(x)}$ liegt [[hier|PX]]. Die [[Null|nullStrich]] teilt die Zahlengerade in eine negative und eine positive Hälfte.`),
    { id: "gegen", typ: "zahl", text: "Die Gegenzahl liegt genauso weit von der Null weg, aber auf der anderen Seite. Welche Zahl ist das?",
      loesung: -x, toleranz: TOL, falsch: "Spiegle die Zahl an der Null.",
      fehler: ff(a, "g", -x), tipps: ["Spiegle die Zahl an der Null: Das Vorzeichen dreht sich um, die Ziffern bleiben."],
      richtig: `${lob()} Die Gegenzahl von $${T(x)}$ ist $${T(-x)}$. Sie liegt [[spiegelbildlich|spiegel]] zur Null.`, zeigeNachRichtig: ["PG", "PGT", "spiegel"] },
    { id: "betrag", typ: "zahl", text: `Und wie groß ist der Betrag $|${T(x)}|$, also der Abstand zur Null?`,
      loesung: bx, toleranz: TOL, falsch: "Zähle die Schritte von der Zahl bis zur Null.",
      fehler: ff(a, "b", bx), tipps: ["Ein Abstand ist nie negativ."],
      richtig: `${lob()} $|${T(x)}| = ${B(x)}$, und ebenso $|${T(-x)}| = ${B(x)}$. Die beiden [[Pfeile|pfX,pfG]] sind gleich lang.`, zeigeNachRichtig: ["pfX", "pfXT", "pfG", "pfGT"] },
    schluss(`Gegenzahlen liegen spiegelbildlich zur Null. Beide haben denselben Betrag: $|${T(x)}| = |${T(-x)}| = ${B(x)}$.`),
  ];
  return gespraech(a, {
    titel: "Gegenzahl und Betrag", gegeben: `die Zahl $${T(x)}$`,
    vorwissen: ["Zahlengerade mit negativen Zahlen"], merkzettel: [MERK.betrag],
    selbst: [fz(a, "g", "gegen", "Gegenzahl"), fz(a, "b", "betrag", "Betrag")],
    hefteintrag: `Gegenzahl von $${T(x)}$: $${T(-x)}$\n\nBetrag: $|${T(x)}| = ${B(x)}$`,
    rueckblick: {
      titel: "Gespiegelt an der Null", frage: `Was ist die Gegenzahl von $${T(x)}$, was ihr Betrag?`,
      schritte: [
        { kurz: "Spiegeln", text: `Die Gegenzahl liegt auf der anderen Seite der Null: $${T(-x)}$.` },
        { kurz: "Messen", text: `Der Betrag ist der Abstand zur Null: $|${T(x)}| = ${B(x)}$.` },
      ],
      einsicht: "Die Gegenzahl dreht das Vorzeichen um. Der Betrag lässt das Vorzeichen weg und ist nie negativ.",
      mitnehmen: "Bei der Gegenzahl ändere ich das Vorzeichen, beim Betrag streiche ich es.",
    },
    geogebra: z.fertig(sicht), schritte,
  });
}

/* ================= 2 · Addieren und Subtrahieren ================= */
BAU["r-plus"] = (a) => {
  const { n, a: x, op: opS, b } = a.sok, op = OP(opS), e = op === "+" ? x + b : x - b, nach = op === "+" ? "rechts" : "links";
  const W = { rein: "Schritte", temp: "Grad", konto: "€", aufzug: "Stockwerke" }[n], WD = DATIV[W] || W;
  const unterwegs = weg(x, op, b, W);
  const z = Zeichnung();
  const sicht = geradeZ(z, { werte: [x, e], ganz: true,
    punkte: [{ n: "PA", x, farbe: "gold", an: true }, { n: "PE", x: e, farbe: "gruen", an: false }],
    pfeile: [{ n: "pf", von: x, bis: e, t: `${op}${T(b)}`, farbe: op === "+" ? "wasser" : "kupfer", an: false }] });
  const START = {
    rein: `Wir rechnen $${T(x)} ${op} ${T(b)}$.`,
    temp: `Am Morgen sind es $${T(x)}$ Grad. Die Temperatur ${op === "+" ? "steigt" : "fällt"} um $${T(b)}$ Grad. Das ist die Rechnung $${T(x)} ${op} ${T(b)}$.`,
    konto: `Das Konto steht bei $${T(x)}$ €. Es werden $${T(b)}$ € ${op === "+" ? "eingezahlt" : "abgehoben"}. Das ist die Rechnung $${T(x)} ${op} ${T(b)}$.`,
    aufzug: `Der Aufzug steht im Stockwerk $${T(x)}$ und fährt $${T(b)}$ Stockwerke ${op === "+" ? "nach oben" : "nach unten"}. Das ist die Rechnung $${T(x)} ${op} ${T(b)}$.`,
  };
  const ZIEL = { rein: "Wo landest du?", temp: "Wie warm ist es am Abend?", konto: "Wie steht das Konto jetzt?", aufzug: "In welchem Stockwerk hält der Aufzug?" };
  const opts = [{ text: `$${T(b)}$ ${W} nach rechts`, hinweis: "Minus heißt: Die Zahl wird kleiner. Kleiner liegt links." },
    { text: `$${T(b)}$ ${W} nach links`, hinweis: "Plus heißt: Die Zahl wird größer. Größer liegt rechts." }];
  const schritte = [
    anfang(`${START[n]}\n\nWir starten am [[Punkt|PA]] bei $${T(x)}$.`),
    zweiWahl({ id: "richtung", typ: "wahl", text: "In welche Richtung geht es auf der Zahlengeraden?",
      tipps: ["Plus macht eine Zahl größer, Minus macht sie kleiner."],
      richtig: `${lob()} ${op === "+" ? "Plus heißt nach rechts" : "Minus heißt nach links"}, das zeigt der [[Pfeil|pf]].`, zeigeNachRichtig: ["pf", "pfT"] },
    op === "+", opts[0], opts[1]),
  ];
  if (unterwegs.ueber) schritte.push(
    { id: "bisNull", typ: "zahl", text: `Unterwegs kommst du an der [[Null|nullStrich]] vorbei. Wie viele ${W} sind es von $${T(x)}$ bis zur Null?`,
      loesung: Math.abs(x), toleranz: TOL, falsch: "Der Abstand zur Null ist der Betrag.",
      fehler: fe([{ wert: x, text: "Gefragt ist ein Abstand. Er ist nie negativ." }], Math.abs(x)),
      tipps: [`$|${T(x)}|$`], richtig: `${lob()} Von den $${T(b)}$ ${WD} bleiben danach noch $${T(b - Math.abs(x))}$ übrig.` });
  schritte.push(
    { id: "ziel", typ: "zahl", text: ZIEL[n],
      loesung: e, toleranz: TOL, falsch: `Geh vom Start $${T(b)}$ ${W} nach ${nach}.`,
      fehler: ff(a, "x", e), tipps: [unterwegs.tipp],
      richtig: `${lob()} $${T(x)} ${op} ${T(b)} = ${T(e)}$.`, zeigeNachRichtig: ["PE", "PET"] },
    schluss(`Plus heißt nach rechts, Minus heißt nach links. Liegt die Null auf dem Weg, rechnest du erst bis zur Null und dann weiter. Hier: $${T(x)} ${op} ${T(b)} = ${T(e)}$.`));
  return gespraech(a, {
    titel: "Plus und Minus auf der Zahlengeraden", gegeben: `$${T(x)} ${op} ${T(b)}$`,
    vorwissen: ["Zahlengerade mit negativen Zahlen", "Betrag als Abstand zur Null"], merkzettel: [MERK.plus],
    selbst: [fz(a, "x", "ziel")],
    hefteintrag: `$${T(x)} ${op} ${T(b)} = ${T(e)}$\n\nStart bei $${T(x)}$, $${T(b)}$ ${W} nach ${nach}.${unterwegs.ueber ? `\n\nBis zur Null $${B(x)}$, danach noch $${T(b - Math.abs(x))}$.` : ""}`,
    rueckblick: {
      titel: op === "+" ? "Plus geht nach rechts" : "Minus geht nach links", frage: `Was ergibt $${T(x)} ${op} ${T(b)}$?`,
      schritte: [
        { kurz: "Start", text: `Wir starten bei $${T(x)}$.` },
        { kurz: "Richtung", text: `${op === "+" ? "Plus" : "Minus"}: $${T(b)}$ ${W} nach ${nach}.` },
        ...(unterwegs.ueber ? [{ kurz: "Über die Null", text: `Erst $${B(x)}$ ${W} bis zur Null, dann noch $${T(b - Math.abs(x))}$.` }] : []),
        { kurz: "Ziel", text: `$${T(x)} ${op} ${T(b)} = ${T(e)}$` },
      ],
      einsicht: "Die Zahlengerade zeigt das Vorzeichen des Ergebnisses: rechts der Null positiv, links negativ.",
      mitnehmen: "Ich übersetze Plus in einen Schritt nach rechts und Minus in einen Schritt nach links und zähle über die Null hinweg.",
    },
    geogebra: z.fertig(sicht), schritte,
  });
};

/* ================= 3 · Zwei Zeichen hintereinander ================= */
BAU["r-zeichen"] = (a) => (a.sok.art === "kontext" ? zeichenKontext(a) : zeichenZwei(a));

function zeichenKontext(a) {
  const { n, a: x, b } = a.sok, e = x + b, aus = `${T(x)} - (${T(-b)})`, temp = n === "temp", einh = temp ? " Grad" : " m";
  const z = Zeichnung();
  const sicht = geradeZ(z, { werte: [-b, x], ganz: true,
    punkte: [{ n: "PN", x: -b, farbe: "wasser", an: true }, { n: "PM", x, farbe: "gold", an: true }],
    pfeile: [{ n: "pf", von: -b, bis: x, t: T(e), farbe: "gruen", an: false }] });
  const schritte = [
    anfang(temp
      ? `Mittags waren es $${T(x)}$ Grad, nachts $${T(-b)}$ Grad. Der Unterschied ist $${aus}$.`
      : `Der Gipfel liegt bei $${T(x)}$ m, das Ufer des Salzsees bei $${T(-b)}$ m. Der Höhenunterschied ist $${aus}$.`),
    { id: "zeichen", typ: "wahl", text: `In $${aus}$ stehen zwei Minuszeichen hintereinander. Was wird daraus?`,
      optionen: [
        { text: `$${T(x)} + ${T(b)}$`, richtig: true },
        { text: `$${T(x)} - ${T(b)}$`, hinweis: "Abgezogen wird eine negative Zahl. Schulden wegnehmen macht reicher: Aus zwei Minuszeichen wird Plus." },
        { text: `$-${T(x)} - ${T(b)}$`, hinweis: `Die $${T(x)}$ vorn behält ihr Vorzeichen. Nur die beiden Zeichen vor der $${T(b)}$ werden zusammengefasst.` },
      ],
      tipps: ["Zwei gleiche Zeichen werden zu Plus."],
      richtig: `${lob()} $${aus} = ${T(x)} + ${T(b)}$.` },
    { id: "unterschied", typ: "zahl", text: `Wie groß ist der ${temp ? "Temperaturunterschied" : "Höhenunterschied"}?`,
      loesung: e, toleranz: TOL, falsch: `Rechne $${T(x)} + ${T(b)}$.`,
      fehler: ff(a, "x", e),
      tipps: [`Auf der Zahlengeraden: Von $${T(-b)}$ bis zur [[Null|nullStrich]] sind es $${T(b)}$, von der Null bis $${T(x)}$ noch $${T(x)}$.`],
      richtig: `${lob()} $${T(x)} + ${T(b)} = ${T(e)}$${einh}. Das ist der [[Abstand|pf]] der beiden Zahlen.`, zeigeNachRichtig: ["pf", "pfT"] },
    schluss(`Eine negative Zahl abziehen heißt ihre Gegenzahl addieren: $${aus} = ${T(x)} + ${T(b)} = ${T(e)}$.`),
  ];
  return gespraech(a, {
    titel: "Minus minus", gegeben: `$${T(x)}$${einh} und $${T(-b)}$${einh}`,
    vorwissen: ["Plus und Minus auf der Zahlengeraden"], merkzettel: [MERK.zeichen, MERK.abstand],
    selbst: [fz(a, "x", "unterschied")],
    hefteintrag: `$${aus} = ${T(x)} + ${T(b)} = ${T(e)}$${einh}\n\nZwei gleiche Zeichen werden zu Plus.`,
    rueckblick: {
      titel: "Schulden wegnehmen", frage: `Was ergibt $${aus}$?`,
      schritte: [
        { kurz: "Zeichen zusammenfassen", text: `$- (${T(-b)})$ wird zu $+ ${T(b)}$.` },
        { kurz: "Rechnen", text: `$${T(x)} + ${T(b)} = ${T(e)}$` },
        { kurz: "Prüfen", text: `Der Unterschied ist der Abstand von $${T(-b)}$ bis $${T(x)}$. Die Null liegt dazwischen, also $${T(b)} + ${T(x)}$.` },
      ],
      einsicht: "$-(-a) = +a$: Eine negative Zahl abziehen ist dasselbe wie ihre Gegenzahl addieren.",
      mitnehmen: "Bei zwei Zeichen hintereinander fasse ich zuerst zusammen: gleiche Zeichen ergeben Plus.",
    },
    geogebra: z.fertig(sicht), schritte,
  });
}

function zeichenZwei(a) {
  const { form, a: x, b } = a.sok, gleich = form === "--", op = gleich ? "+" : "-", e = gleich ? x + b : x - b;
  const aus = { "+-": `${T(x)} + (${T(-b)})`, "--": `${T(x)} - (${T(-b)})`, "-+": `${T(x)} - (+${T(b)})` }[form];
  const ohne = `${T(x)} ${op} ${T(b)}`, alt = `${T(x)} ${gleich ? "-" : "+"} ${T(b)}`;
  const paar = { "+-": "ein Plus vor einer negativen Zahl", "--": "ein Minus vor einer negativen Zahl", "-+": "ein Minus vor einer positiven Zahl" }[form];
  const unterwegs = weg(x, op, b);
  const z = Zeichnung();
  const sicht = geradeZ(z, { werte: [x, e], ganz: Number.isInteger(x) && Number.isInteger(b),
    punkte: [{ n: "PA", x, farbe: "gold", an: true }, { n: "PE", x: e, farbe: "gruen", an: false }],
    pfeile: [{ n: "pf", von: x, bis: e, t: `${op}${T(b)}`, farbe: gleich ? "wasser" : "kupfer", an: false }] });
  const hinweisGleich = { "+-": "Das Rechenzeichen ist Plus, das Vorzeichen der Zahl Minus. Das sind zwei verschiedene Zeichen.",
    "-+": "Das Rechenzeichen ist Minus, das Vorzeichen der Zahl Plus. Das sind zwei verschiedene Zeichen." }[form];
  const schritte = [
    anfang(`Rechne $${aus}$. Hier steht ${paar}: zwei Zeichen hintereinander. Wir machen daraus zuerst eines.`),
    zweiWahl({ id: "gleich", typ: "wahl", text: "Sind die beiden Zeichen gleich oder verschieden?",
      tipps: ["Vergleiche das Rechenzeichen mit dem Vorzeichen in der Klammer."],
      richtig: `${lob()} ${gleich ? "Zwei gleiche Zeichen werden zu Plus." : "Zwei verschiedene Zeichen werden zu Minus."}` },
    gleich, { text: "gleich", hinweis: hinweisGleich }, { text: "verschieden", hinweis: "Beide Zeichen sind Minus. Sie sind gleich." }),
    { id: "ohne", typ: "wahl", text: "Wie heißt die Rechnung mit nur einem Zeichen?",
      optionen: [{ text: `$${ohne}$`, richtig: true },
        { text: `$${alt}$`, hinweis: gleich ? "Minus und Minus sind gleiche Zeichen. Sie werden zu Plus." : "Plus und Minus sind verschiedene Zeichen. Sie werden zu Minus." }],
      tipps: [gleich ? "Gleiche Zeichen ergeben Plus." : "Verschiedene Zeichen ergeben Minus."],
      richtig: `${lob()} $${aus} = ${ohne}$. Auf der Zahlengeraden geht es also nach ${gleich ? "rechts" : "links"}, siehe den [[Pfeil|pf]].`, zeigeNachRichtig: ["pf", "pfT"] },
    { id: "ziel", typ: "zahl", text: `Rechne $${ohne}$. Wo landest du?`,
      loesung: e, toleranz: TOL, falsch: `Starte am [[Punkt|PA]] und geh $${T(b)}$ Schritte nach ${gleich ? "rechts" : "links"}.`,
      fehler: ff(a, "x", e), tipps: [unterwegs.tipp],
      richtig: `${lob()} $${aus} = ${ohne} = ${T(e)}$.`, zeigeNachRichtig: ["PE", "PET"] },
    schluss("Erst die beiden Zeichen zu einem machen: gleiche Zeichen ergeben Plus, verschiedene Minus. Dann an der Zahlengeraden rechnen."),
  ];
  return gespraech(a, {
    titel: "Zwei Zeichen hintereinander", gegeben: `$${aus}$`,
    vorwissen: ["Plus und Minus auf der Zahlengeraden"], merkzettel: [MERK.zeichen],
    selbst: [fz(a, "x", "ziel")],
    hefteintrag: `$${aus} = ${ohne} = ${T(e)}$\n\n${gleich ? "Gleiche Zeichen ergeben Plus." : "Verschiedene Zeichen ergeben Minus."}`,
    rueckblick: {
      titel: gleich ? "Minus minus gibt plus" : "Verschiedene Zeichen geben minus", frage: `Was ergibt $${aus}$?`,
      schritte: [
        { kurz: "Zeichen vergleichen", text: `Hier steht ${paar}. Die Zeichen sind ${gleich ? "gleich" : "verschieden"}.` },
        { kurz: "Zusammenfassen", text: `$${aus} = ${ohne}$` },
        { kurz: "Rechnen", text: `Von $${T(x)}$ aus $${T(b)}$ Schritte nach ${gleich ? "rechts" : "links"}: $${T(e)}$.` },
      ],
      einsicht: "$+(-a) = -a$, $-(+a) = -a$ und $-(-a) = +a$. Diese Regel gilt nur für zwei Zeichen direkt hintereinander.",
      mitnehmen: "Ich fasse die beiden Zeichen zuerst zu einem zusammen und rechne dann wie gewohnt.",
    },
    geogebra: z.fertig(sicht), schritte,
  });
}

/* ================= 4 · Multiplizieren und Dividieren ================= */
BAU["r-mal"] = (a) => ({ mal: malGeteilt, geteilt: malGeteilt, komma: malGeteilt, drei: malDrei, konto: malKonto })[a.sok.art](a);

const vz = (v) => (v > 0 ? "positiv" : "negativ");
function malGeteilt(a) {
  const s = a.sok, geteilt = s.art === "geteilt", x = s.a, y = s.b, e = geteilt ? s.q : x * y, OPZ = geteilt ? ":" : "\\cdot";
  const pos = e > 0, gleich = (x > 0) === (y > 0), aus = `${TK(x)} ${OPZ} ${TK(y)}`;
  const zelle = `feld${x > 0 ? "P" : "M"}${y > 0 ? "P" : "M"}`;
  const regel = gleich ? "Gleiche Vorzeichen ergeben Plus." : "Verschiedene Vorzeichen ergeben Minus.";
  const ax = Math.abs(x), ay = Math.abs(y), ae = Math.abs(e);
  const z = Zeichnung();
  const tf = tafelZ(z, 0.2, 3.2, OPZ);
  const zl = zeilenZ(z, 5.0, 3.2, [
    { n: "zeile0", tex: aus, farbe: "hellgold", an: true },
    { n: "zeile1", tex: `${tx("Vorzeichen: ")}${pos ? "+" : "-"}` },
    { n: "zeile2", tex: `${B(x)} ${OPZ} ${B(y)} = ${B(e)}` },
    { n: "zeile3", tex: `${aus} = ${T(e)}`, farbe: "gruen" }]);
  const hinweisPlus = gleich ? "" : "Die Vorzeichen sind verschieden. Verschiedene Vorzeichen ergeben Minus.";
  const hinweisMinus = !gleich ? "" : x < 0 ? `Beide Zahlen sind negativ. Gleiche Vorzeichen ergeben Plus: Minus ${geteilt ? "geteilt durch" : "mal"} Minus ist Plus.` : "Beide Zahlen sind positiv, das Ergebnis also auch.";
  const schritte = [
    anfang(`Rechne $${aus}$. Beim ${geteilt ? "Teilen" : "Malnehmen"} bestimmst du zuerst das Vorzeichen und rechnest dann ohne Vorzeichen. Die [[Vorzeichentafel|tafelGitter]] hilft dabei.`),
    zweiWahl({ id: "zeichen", typ: "wahl", text: `$${T(x)}$ ist ${vz(x)}, $${T(y)}$ ist ${vz(y)}. Welches Vorzeichen hat das Ergebnis?`,
      tipps: ["Die Zeile gehört zur ersten Zahl, die Spalte zur zweiten. Lies das Vorzeichen in der Vorzeichentafel ab."],
      richtig: `${lob()} ${regel} Das zeigt das [[Feld in der Tafel|${zelle}]].`, zeigeNachRichtig: [zelle, "zeile1"] },
    pos, { text: "Plus: das Ergebnis ist positiv", hinweis: hinweisPlus }, { text: "Minus: das Ergebnis ist negativ", hinweis: hinweisMinus }),
    { id: "betrag", typ: "zahl", text: `Nun ohne Vorzeichen: Was ist $${B(x)} ${OPZ} ${B(y)}$?`,
      loesung: ae, toleranz: TOL, falsch: geteilt ? `Wie oft passt $${B(y)}$ in $${B(x)}$?` : "Rechne mit den Beträgen.",
      fehler: fe(geteilt ? [{ wert: ax * ay, text: "Hier wird geteilt, nicht malgenommen." }, { wert: ax - ay, text: "Hier wird geteilt, nicht subtrahiert." }]
        : [{ wert: ax + ay, text: "Hier wird malgenommen, nicht addiert." }], ae),
      tipps: s.art === "komma" ? [`Rechne erst $${2 * ax} \\cdot ${B(y)}$ und halbiere dann.`] : geteilt ? [`Welche Zahl mal $${B(y)}$ ergibt $${B(x)}$?`] : [`Das Einmaleins: $${B(x)} \\cdot ${B(y)}$`],
      richtig: `${lob()} $${B(x)} ${OPZ} ${B(y)} = ${B(e)}$.`, zeigeNachRichtig: ["zeile2"] },
    { id: "ergebnis", typ: "zahl", text: `Setze das Vorzeichen davor. Was ist $${aus}$?`,
      loesung: e, toleranz: TOL, falsch: "Nimm den Betrag und setze das Vorzeichen davor.",
      fehler: ff(a, "x", e), tipps: [`Vorzeichen ${pos ? "Plus" : "Minus"}, Betrag $${B(e)}$.`],
      richtig: `${lob()} $${aus} = ${T(e)}$.`, zeigeNachRichtig: ["zeile3"] },
    schluss(`Erst das Vorzeichen, dann der Betrag. ${regel} Hier: $${aus} = ${T(e)}$.`),
  ];
  return gespraech(a, {
    titel: geteilt ? "Teilen mit Vorzeichen" : "Malnehmen mit Vorzeichen", gegeben: `$${aus}$`,
    vorwissen: ["Einmaleins", "Betrag einer Zahl"], merkzettel: [MERK.vorzeichen],
    selbst: [fz(a, "x", "ergebnis")],
    hefteintrag: `$${aus} = ${T(e)}$\n\n${regel}\n\nBetrag: $${B(x)} ${OPZ} ${B(y)} = ${B(e)}$`,
    rueckblick: {
      titel: "Erst das Vorzeichen", frage: `Was ergibt $${aus}$?`,
      schritte: [
        { kurz: "Vorzeichen", text: `$${T(x)}$ ist ${vz(x)}, $${T(y)}$ ist ${vz(y)}. ${regel}` },
        { kurz: "Betrag", text: `$${B(x)} ${OPZ} ${B(y)} = ${B(e)}$` },
        { kurz: "Zusammensetzen", text: `$${aus} = ${T(e)}$` },
      ],
      einsicht: "Bei Mal und Geteilt entscheidet die Vorzeichenregel, nicht die Zahlengerade: gleiche Vorzeichen Plus, verschiedene Minus.",
      mitnehmen: "Ich bestimme zuerst das Vorzeichen, rechne dann mit den Beträgen und setze das Vorzeichen davor.",
    },
    geogebra: z.fertig(sichtMit(-0.3, 13.9, Math.min(tf.unten, zl.unten) - 0.35, 3.2)), schritte,
  });
}

function malDrei(a) {
  const { a: x, b: y, c } = a.sok, e = x * y * c, m = [x, y, c].filter((v) => v < 0).length, gerade = m % 2 === 0;
  const aus = `${TK(x)} \\cdot ${TK(y)} \\cdot ${TK(c)}`, ae = Math.abs(e);
  const z = Zeichnung();
  const zl = zeilenZ(z, 1.5, 3.2, [
    { n: "zeile0", tex: aus, farbe: "hellgold", an: true },
    { n: "zeile1", tex: `${tx(`${m} Minuszeichen, ${gerade ? "gerade" : "ungerade"}: `)}${gerade ? "+" : "-"}` },
    { n: "zeile2", tex: `${B(x)} \\cdot ${B(y)} \\cdot ${B(c)} = ${B(e)}` },
    { n: "zeile3", tex: `${aus} = ${T(e)}`, farbe: "gruen" }]);
  const schritte = [
    anfang(`Rechne $${aus}$. Bei drei Faktoren zählst du die Minuszeichen. Je zwei davon heben sich auf.`),
    { id: "zaehlen", typ: "zahl", text: "Wie viele der drei Faktoren sind negativ?",
      loesung: m, toleranz: TOL, falsch: "Zähle die Faktoren mit Minuszeichen.",
      fehler: fe([{ wert: 3 - m, text: "Das sind die positiven Faktoren. Gezählt werden die negativen." }], m),
      tipps: ["Schau jeden der drei Faktoren einzeln an."], richtig: `${lob()} ${m === 1 ? "Ein negativer Faktor" : `${m} negative Faktoren`}, eine ${gerade ? "gerade" : "ungerade"} Anzahl.` },
    zweiWahl({ id: "zeichen", typ: "wahl", text: "Welches Vorzeichen hat das Produkt?",
      tipps: ["Je zwei Minuszeichen ergeben zusammen Plus. Bleibt eines übrig?"],
      richtig: `${lob()} ${gerade ? "Die Minuszeichen heben sich paarweise auf: positiv." : "Ein Minuszeichen bleibt übrig: negativ."}`, zeigeNachRichtig: ["zeile1"] },
    gerade, { text: "Plus: das Produkt ist positiv", hinweis: "Je zwei Minuszeichen heben sich auf. Bei einer ungeraden Anzahl bleibt eines übrig." },
    { text: "Minus: das Produkt ist negativ", hinweis: m === 0 ? "Kein Faktor ist negativ." : "Bei einer geraden Anzahl heben sich alle Minuszeichen paarweise auf." }),
    { id: "betrag", typ: "zahl", text: `Nun ohne Vorzeichen: Was ist $${B(x)} \\cdot ${B(y)} \\cdot ${B(c)}$?`,
      loesung: ae, toleranz: TOL, falsch: "Nimm die ersten beiden mal und das Ergebnis mit dem dritten.",
      fehler: fe([{ wert: Math.abs(x) + Math.abs(y) + Math.abs(c), text: "Hier wird malgenommen, nicht addiert." }], ae),
      tipps: [`$${B(x)} \\cdot ${B(y)} = ${B(x * y)}$, dann mal $${B(c)}$.`], richtig: `${lob()} $${B(x)} \\cdot ${B(y)} \\cdot ${B(c)} = ${B(e)}$.`, zeigeNachRichtig: ["zeile2"] },
    { id: "ergebnis", typ: "zahl", text: `Setze das Vorzeichen davor. Was ist $${aus}$?`,
      loesung: e, toleranz: TOL, falsch: "Nimm den Betrag und setze das Vorzeichen davor.",
      fehler: ff(a, "x", e), tipps: [`Vorzeichen ${gerade ? "Plus" : "Minus"}, Betrag $${B(e)}$.`],
      richtig: `${lob()} $${aus} = ${T(e)}$.`, zeigeNachRichtig: ["zeile3"] },
    schluss(`Bei mehreren Faktoren zählst du die Minuszeichen: gerade Anzahl Plus, ungerade Anzahl Minus. Hier: $${aus} = ${T(e)}$.`),
  ];
  return gespraech(a, {
    titel: "Drei Faktoren", gegeben: `$${aus}$`,
    vorwissen: ["Vorzeichenregel für zwei Faktoren", "Einmaleins"], merkzettel: [MERK.vorzeichen],
    selbst: [fz(a, "x", "ergebnis")],
    hefteintrag: `$${aus} = ${T(e)}$\n\n${m} Minuszeichen, ${gerade ? "gerade Anzahl: positiv" : "ungerade Anzahl: negativ"}`,
    rueckblick: {
      titel: "Minuszeichen zählen", frage: `Was ergibt $${aus}$?`,
      schritte: [
        { kurz: "Zählen", text: `${m} der drei Faktoren sind negativ.` },
        { kurz: "Vorzeichen", text: gerade ? "Gerade Anzahl: Die Minuszeichen heben sich paarweise auf, das Produkt ist positiv." : "Ungerade Anzahl: Ein Minuszeichen bleibt übrig, das Produkt ist negativ." },
        { kurz: "Betrag", text: `$${B(x)} \\cdot ${B(y)} \\cdot ${B(c)} = ${B(e)}$` },
      ],
      einsicht: "Je zwei Minuszeichen ergeben zusammen Plus. Darum zählt nur, ob ihre Anzahl gerade oder ungerade ist.",
      mitnehmen: "Ich zähle die negativen Faktoren, bestimme so das Vorzeichen und rechne dann mit den Beträgen.",
    },
    geogebra: z.fertig(sichtMit(-0.3, 13.9, zl.unten - 0.35, 3.2)), schritte,
  });
}

function malKonto(a) {
  const { m, r } = a.sok, e = -m * r;
  const z = Zeichnung();
  const sicht = geradeZ(z, { werte: [e, 0], ganz: true,
    punkte: [{ n: "PS", x: 0, t: tx("Start"), farbe: "gold", an: true }, { n: "PE", x: e, farbe: "gruen", an: false }],
    pfeile: [{ n: "spruenge", von: 0, bis: e, teile: m, t: `${m} \\cdot (${T(-r)})`, farbe: "kupfer", an: false }] });
  const schritte = [
    anfang(`Jeden Monat ändert sich der Kontostand um $${T(-r)}$ €, und das $${m}$-mal. Als Rechnung: $${m} \\cdot (${T(-r)})$. Wir starten am [[Startpunkt|PS]].`),
    { id: "richtung", typ: "wahl", text: "Wird der Kontostand dabei größer oder kleiner?",
      optionen: [{ text: "Kleiner: Jeden Monat geht Geld weg", richtig: true },
        { text: "Größer: Es wird ja malgenommen", hinweis: `Malnehmen heißt hier: Dieselbe Abbuchung kommt $${m}$-mal. Jede macht den Kontostand kleiner.` }],
      tipps: ["Abzahlen heißt: Geld geht vom Konto weg."],
      richtig: `${lob()} Auf der Zahlengeraden sind das $${m}$ [[Sprünge nach links|spruenge]], jeder $${r}$ lang.`, zeigeNachRichtig: ["spruenge", "spruengeT"] },
    { id: "betrag", typ: "zahl", text: "Wie viel Euro gehen insgesamt weg?",
      loesung: m * r, toleranz: TOL, falsch: `$${m}$ Monate zu je $${r}$ €.`,
      fehler: fe([{ wert: m + r, text: "Hier wird malgenommen, nicht addiert." }], m * r),
      tipps: [`$${m} \\cdot ${r}$`], richtig: `${lob()} $${m} \\cdot ${r} = ${m * r}$.` },
    { id: "ergebnis", typ: "zahl", text: "Gib die Änderung des Kontostands mit Vorzeichen an.",
      loesung: e, toleranz: TOL, falsch: "Der Kontostand sinkt. Die Änderung ist negativ.",
      fehler: ff(a, "x", e), tipps: [`Positiv mal negativ ergibt negativ: $${m} \\cdot (${T(-r)})$.`],
      richtig: `${lob()} $${m} \\cdot (${T(-r)}) = ${T(e)}$. Der Kontostand sinkt um $${m * r}$ €.`, zeigeNachRichtig: ["PE", "PET"] },
    schluss(`Malnehmen heißt wiederholtes Addieren: $${m} \\cdot (${T(-r)}) = (${T(-r)}) + (${T(-r)}) + \\dots = ${T(e)}$. Positiv mal negativ ergibt negativ.`),
  ];
  return gespraech(a, {
    titel: "Wiederholt abbuchen", gegeben: `$${m}$ Monate je $${T(-r)}$ €`,
    vorwissen: ["Malnehmen als wiederholtes Addieren", "Zahlengerade mit negativen Zahlen"], merkzettel: [MERK.vorzeichen],
    selbst: [fz(a, "x", "ergebnis")],
    hefteintrag: `$${m} \\cdot (${T(-r)}) = ${T(e)}$\n\nDer Kontostand sinkt um $${m * r}$ €.`,
    rueckblick: {
      titel: "Malnehmen heißt wiederholen", frage: `Um wie viel ändert sich der Kontostand bei $${m}$ Raten zu $${r}$ €?`,
      schritte: [
        { kurz: "Rechnung", text: `Jede Rate ist eine Änderung um $${T(-r)}$: $${m} \\cdot (${T(-r)})$.` },
        { kurz: "Richtung", text: "Jede Rate geht nach links: Der Kontostand wird kleiner." },
        { kurz: "Betrag", text: `$${m} \\cdot ${r} = ${m * r}$` },
        { kurz: "Ergebnis", text: `$${m} \\cdot (${T(-r)}) = ${T(e)}$` },
      ],
      einsicht: "Positiv mal negativ ist negativ: Dieselbe negative Änderung, mehrmals hintereinander.",
      mitnehmen: "Ich stelle mir das Malnehmen als gleich große Sprünge auf der Zahlengeraden vor.",
    },
    geogebra: z.fertig(sicht), schritte,
  });
}

/* ================= 5 · Punkt vor Strich und Potenzen ================= */
BAU["r-reihenfolge"] = (a) => ({ punkt: reihePunkt, klammer: reiheKlammer, geteilt: reiheGeteilt, quadrat: reiheQuadrat, potenz: reihePotenz })[a.sok.art](a);

const minusMinus = (x, q) => (q < 0
  ? `Minus eine negative Zahl wird Plus: $${T(x)} - ${TK(q)} = ${T(x)} + ${B(q)}$.`
  : `Von $${T(x)}$ aus $${T(q)}$ Schritte nach links.`);
const plusMinus = (x, op, p) => (op === "-" ? minusMinus(x, p) : `Plus eine negative Zahl wird Minus: $${T(x)} + ${TK(p)} = ${T(x)} - ${B(p)}$.`);

function reihePunkt(a) {
  const { a: x, op: opS, b, c } = a.sok, op = OP(opS), p = b * c, e = op === "+" ? x + p : x - p;
  const aus = `${T(x)} ${op} ${b} \\cdot ${TK(c)}`;
  const z = Zeichnung();
  const sicht = rechenbaumZ(z, [{ n: "blatt0", x: 3, tex: T(x) }, { n: "blatt1", x: 7, tex: T(b) }, { n: "blatt2", x: 11, tex: TK(c) }],
    [{ n: "w1", x: 9, stufe: 1, op: "\\cdot", kinder: ["blatt1", "blatt2"], wert: T(p) }, { n: "w2", x: 6, stufe: 2, op, kinder: ["blatt0", "w1"], wert: T(e) }]);
  const schritte = [
    anfang(`Rechne $${aus}$. Der [[Rechenbaum|w1L,w2L]] zeigt, in welcher Reihenfolge gerechnet wird: von oben nach unten.`),
    { id: "zuerst", typ: "wahl", text: "Welche Rechnung kommt zuerst?",
      optionen: [{ text: `$${b} \\cdot ${TK(c)}$`, richtig: true },
        { text: `$${T(x)} ${op} ${b}$`, hinweis: `Punkt vor Strich: Das Malnehmen kommt vor dem ${op === "+" ? "Plus" : "Minus"}, auch wenn es weiter rechts steht.` }],
      tipps: ["Punkt vor Strich."],
      richtig: `${lob()} Punkt vor Strich. Darum steht das [[Malnehmen|w1K]] im Baum weiter oben.` },
    { id: "produkt", typ: "zahl", text: `Was ergibt $${b} \\cdot ${TK(c)}$?`,
      loesung: p, toleranz: TOL, falsch: "Erst das Vorzeichen, dann der Betrag.",
      fehler: fe([{ wert: -p, text: "Positiv mal negativ ergibt negativ." }, { wert: b + c, text: "Hier wird malgenommen, nicht addiert." }], p),
      tipps: [`Verschiedene Vorzeichen ergeben Minus. Betrag: $${b} \\cdot ${B(c)}$.`],
      richtig: `${lob()} $${b} \\cdot ${TK(c)} = ${T(p)}$.`, zeigeNachRichtig: ["w1"] },
    { id: "rest", typ: "zahl", text: `Jetzt bleibt $${T(x)} ${op} ${TK(p)}$. Was kommt heraus?`,
      loesung: e, toleranz: TOL, falsch: "Fasse die beiden Zeichen zusammen und rechne an der Zahlengeraden.",
      fehler: ff(a, "x", e), tipps: [plusMinus(x, op, p)],
      richtig: `${lob()} $${T(x)} ${op} ${TK(p)} = ${T(e)}$.`, zeigeNachRichtig: ["w2"] },
    schluss(`Auch mit negativen Zahlen gilt Punkt vor Strich. Danach fasst du die beiden Zeichen zusammen: $${aus} = ${T(x)} ${op} ${TK(p)} = ${T(e)}$.`),
  ];
  return gespraech(a, {
    titel: "Punkt vor Strich", gegeben: `$${aus}$`,
    vorwissen: ["Vorzeichenregel", "Zwei Zeichen hintereinander"], merkzettel: [MERK.reihe, MERK.zeichen],
    selbst: [fz(a, "x", "rest")],
    hefteintrag: `$${aus}$\n\n$= ${T(x)} ${op} ${TK(p)}$\n\n$= ${T(e)}$`,
    rueckblick: {
      titel: "Malnehmen bindet stärker", frage: `Was ergibt $${aus}$?`,
      schritte: [
        { kurz: "Reihenfolge", text: "Punkt vor Strich: Das Produkt kommt zuerst." },
        { kurz: "Produkt", text: `$${b} \\cdot ${TK(c)} = ${T(p)}$` },
        { kurz: "Zusammenfassen", text: `$${T(x)} ${op} ${TK(p)} = ${T(e)}$` },
      ],
      einsicht: "Die Reihenfolge der Rechenarten gilt für negative Zahlen genauso wie für natürliche.",
      mitnehmen: "Ich rechne zuerst das Produkt aus, schreibe es in Klammern und fasse dann die beiden Zeichen zusammen.",
    },
    geogebra: z.fertig(sicht), schritte,
  });
}

function reiheKlammer(a) {
  const { a: x, b, c } = a.sok, s = x + b, e = s * c;
  const aus = `(${T(x)} + ${b}) \\cdot ${TK(c)}`;
  const z = Zeichnung();
  const sicht = rechenbaumZ(z, [{ n: "blatt0", x: 3, tex: T(x) }, { n: "blatt1", x: 6, tex: T(b) }, { n: "blatt2", x: 11, tex: TK(c) }],
    [{ n: "w1", x: 4.5, stufe: 1, op: "+", kinder: ["blatt0", "blatt1"], wert: T(s) }, { n: "w2", x: 7.75, stufe: 2, op: "\\cdot", kinder: ["w1", "blatt2"], wert: T(e) }]);
  const regel = s === 0 ? "Eine 0 mal eine Zahl ergibt 0." : (s > 0) === (c > 0) ? "Gleiche Vorzeichen ergeben Plus." : "Verschiedene Vorzeichen ergeben Minus.";
  const schritte = [
    anfang(`Rechne $${aus}$. Der [[Rechenbaum|w1L,w2L]] zeigt die Reihenfolge: von oben nach unten.`),
    { id: "zuerst", typ: "wahl", text: "Welche Rechnung kommt zuerst?",
      optionen: [{ text: `$${T(x)} + ${b}$ in der Klammer`, richtig: true },
        { text: `$${b} \\cdot ${TK(c)}$`, hinweis: "Punkt vor Strich gilt nur, wenn keine Klammer etwas anderes sagt. Die Klammer kommt zuerst." }],
      tipps: ["Klammern zuerst."], richtig: `${lob()} Klammern zuerst. Darum steht das [[Plus|w1K]] im Baum oben.` },
    { id: "klammer", typ: "zahl", text: `Was ergibt $${T(x)} + ${b}$?`,
      loesung: s, toleranz: TOL, falsch: `Starte bei $${T(x)}$ und geh $${b}$ Schritte nach rechts.`,
      fehler: fe([{ wert: Math.abs(x) + b, text: `$${T(x)}$ ist negativ. Von $${T(x)}$ aus geht es $${b}$ Schritte nach rechts.` }, { wert: -s, text: "Prüfe das Vorzeichen: Wo landest du auf der Zahlengeraden?" }], s),
      tipps: [weg(x, "+", b).tipp], richtig: `${lob()} $${T(x)} + ${b} = ${T(s)}$.`, zeigeNachRichtig: ["w1"] },
    { id: "produkt", typ: "zahl", text: `Jetzt bleibt $${TK(s)} \\cdot ${TK(c)}$. Was kommt heraus?`,
      loesung: e, toleranz: TOL, falsch: "Erst das Vorzeichen, dann der Betrag.",
      fehler: ff(a, "x", e), tipps: [regel],
      richtig: `${lob()} $${TK(s)} \\cdot ${TK(c)} = ${T(e)}$.`, zeigeNachRichtig: ["w2"] },
    schluss(`Klammern kommen vor allem anderen. Hier: $${aus} = ${TK(s)} \\cdot ${TK(c)} = ${T(e)}$.`),
  ];
  return gespraech(a, {
    titel: "Klammern zuerst", gegeben: `$${aus}$`,
    vorwissen: ["Plus und Minus auf der Zahlengeraden", "Vorzeichenregel"], merkzettel: [MERK.reihe, MERK.vorzeichen],
    selbst: [fz(a, "x", "produkt")],
    hefteintrag: `$${aus}$\n\n$= ${TK(s)} \\cdot ${TK(c)}$\n\n$= ${T(e)}$`,
    rueckblick: {
      titel: "Die Klammer hat Vorrang", frage: `Was ergibt $${aus}$?`,
      schritte: [
        { kurz: "Klammer", text: `$${T(x)} + ${b} = ${T(s)}$` },
        { kurz: "Malnehmen", text: `$${TK(s)} \\cdot ${TK(c)} = ${T(e)}$` },
      ],
      einsicht: "Eine Klammer setzt Punkt vor Strich außer Kraft: Was in der Klammer steht, wird zuerst gerechnet.",
      mitnehmen: "Ich rechne die Klammer aus und nehme dann mit der Vorzeichenregel mal.",
    },
    geogebra: z.fertig(sicht), schritte,
  });
}

function reiheGeteilt(a) {
  const { a: x, b, c, q } = a.sok, e = x - q;
  const aus = `${T(x)} - ${TK(b)} : ${TK(c)}`, gleich = (b > 0) === (c > 0);
  const z = Zeichnung();
  const sicht = rechenbaumZ(z, [{ n: "blatt0", x: 3, tex: T(x) }, { n: "blatt1", x: 7, tex: TK(b) }, { n: "blatt2", x: 11, tex: TK(c) }],
    [{ n: "w1", x: 9, stufe: 1, op: ":", kinder: ["blatt1", "blatt2"], wert: T(q) }, { n: "w2", x: 6, stufe: 2, op: "-", kinder: ["blatt0", "w1"], wert: T(e) }]);
  const schritte = [
    anfang(`Rechne $${aus}$. Der [[Rechenbaum|w1L,w2L]] zeigt die Reihenfolge: von oben nach unten.`),
    { id: "zuerst", typ: "wahl", text: "Welche Rechnung kommt zuerst?",
      optionen: [{ text: `$${TK(b)} : ${TK(c)}$`, richtig: true },
        { text: `$${T(x)} - ${TK(b)}$`, hinweis: "Punkt vor Strich: Das Teilen kommt vor dem Minus, auch wenn es weiter rechts steht." }],
      tipps: ["Punkt vor Strich. Geteilt ist auch eine Punktrechnung."], richtig: `${lob()} Darum steht das [[Teilen|w1K]] im Baum oben.` },
    { id: "quotient", typ: "zahl", text: `Was ergibt $${TK(b)} : ${TK(c)}$?`,
      loesung: q, toleranz: TOL, falsch: "Erst das Vorzeichen, dann der Betrag.",
      fehler: fe([{ wert: -q, text: gleich ? "Gleiche Vorzeichen ergeben Plus." : "Verschiedene Vorzeichen ergeben Minus." }], q),
      tipps: [`${gleich ? "Gleiche Vorzeichen: Plus." : "Verschiedene Vorzeichen: Minus."} Betrag: $${B(b)} : ${B(c)}$.`],
      richtig: `${lob()} $${TK(b)} : ${TK(c)} = ${T(q)}$.`, zeigeNachRichtig: ["w1"] },
    { id: "rest", typ: "zahl", text: `Jetzt bleibt $${T(x)} - ${TK(q)}$. Was kommt heraus?`,
      loesung: e, toleranz: TOL, falsch: "Fasse die beiden Zeichen zusammen und rechne an der Zahlengeraden.",
      fehler: ff(a, "x", e), tipps: [minusMinus(x, q)],
      richtig: `${lob()} $${T(x)} - ${TK(q)} = ${T(e)}$.`, zeigeNachRichtig: ["w2"] },
    schluss(`Auch Teilen ist eine Punktrechnung und kommt vor dem Minus. Hier: $${aus} = ${T(x)} - ${TK(q)} = ${T(e)}$.`),
  ];
  return gespraech(a, {
    titel: "Geteilt vor Minus", gegeben: `$${aus}$`,
    vorwissen: ["Vorzeichenregel", "Zwei Zeichen hintereinander"], merkzettel: [MERK.reihe, MERK.vorzeichen],
    selbst: [fz(a, "x", "rest")],
    hefteintrag: `$${aus}$\n\n$= ${T(x)} - ${TK(q)}$\n\n$= ${T(e)}$`,
    rueckblick: {
      titel: "Erst teilen, dann abziehen", frage: `Was ergibt $${aus}$?`,
      schritte: [
        { kurz: "Reihenfolge", text: "Punkt vor Strich: Der Quotient kommt zuerst." },
        { kurz: "Teilen", text: `$${TK(b)} : ${TK(c)} = ${T(q)}$` },
        { kurz: "Abziehen", text: `$${T(x)} - ${TK(q)} = ${T(e)}$` },
      ],
      einsicht: "Mal und Geteilt binden stärker als Plus und Minus, mit und ohne Vorzeichen.",
      mitnehmen: "Ich rechne zuerst den Quotienten aus, schreibe ihn in Klammern und fasse dann die Zeichen zusammen.",
    },
    geogebra: z.fertig(sicht), schritte,
  });
}

function reiheQuadrat(a) {
  const { a: n, b, mitK } = a.sok, q = mitK ? n * n : -n * n, e = q + b, opb = b < 0 ? "-" : "+", bb = Math.abs(b);
  const pot = mitK ? `(-${n})^2` : `-${n}^2`, aus = `${pot} ${opb} ${bb}`;
  const z = Zeichnung();
  const zl = zeilenZ(z, 1.2, 3.2, [
    { n: "zeile0", tex: aus, farbe: "hellgold", an: true },
    { n: "vglK", tex: `(-${n})^2 = (-${n}) \\cdot (-${n}) = ${n * n}`, farbe: mitK ? "leucht" : "matt" },
    { n: "vglO", tex: `-${n}^2 = -(${n} \\cdot ${n}) = ${-n * n}`, farbe: mitK ? "matt" : "leucht" },
    { n: "zeile3", tex: `${aus} = ${T(q)} ${opb} ${bb} = ${T(e)}`, farbe: "gruen" }]);
  const schritte = [
    anfang(`Rechne $${aus}$. Potenzen kommen vor Plus und Minus. Aber Vorsicht: Gehört das Minus zur Basis?`),
    zweiWahl({ id: "basis", typ: "wahl", text: `Was wird in $${pot}$ quadriert?`,
      tipps: ["Schau, ob das Minus in einer Klammer steht."],
      richtig: `${lob()} ${mitK ? "Die Klammer schließt das Minus ein." : "Ohne Klammer gilt das Quadrat nur für die Zahl."} Vergleiche die [[beiden Zeilen|vglK,vglO]].`, zeigeNachRichtig: ["vglK", "vglO"] },
    mitK, { text: mitK ? `$-${n}$ mit dem Minus, denn es steht in der Klammer` : `$-${n}$ mit dem Minus`, hinweis: "Ohne Klammer gehört das Minus nicht zur Basis. Das Quadrat bindet stärker." },
    { text: `nur die $${n}$, das Minus steht davor`, hinweis: "Die Klammer schließt das Minus ein. Quadriert wird alles in der Klammer." }),
    { id: "quadrat", typ: "zahl", text: `Was ist also $${pot}$?`,
      loesung: q, toleranz: TOL, falsch: mitK ? `$(-${n}) \\cdot (-${n})$` : `Erst $${n} \\cdot ${n}$, dann das Minus davor.`,
      fehler: fe([{ wert: -q, text: mitK ? "Minus mal Minus ergibt Plus: (−a)² ist positiv." : "Erst quadrieren, dann das Minus davor: Das Ergebnis ist negativ." },
        { wert: mitK ? 2 * n : -2 * n, text: "Quadrieren heißt mit sich selbst malnehmen, nicht verdoppeln." }], q),
      tipps: [mitK ? `$(-${n}) \\cdot (-${n})$` : `$-(${n} \\cdot ${n})$`], richtig: `${lob()} $${pot} = ${T(q)}$.` },
    { id: "summe", typ: "zahl", text: `Nun noch $${T(q)} ${opb} ${bb}$. Was kommt heraus?`,
      loesung: e, toleranz: TOL, falsch: "Rechne an der Zahlengeraden.",
      fehler: ff(a, "x", e), tipps: [weg(q, opb, bb).tipp],
      richtig: `${lob()} $${aus} = ${T(q)} ${opb} ${bb} = ${T(e)}$.`, zeigeNachRichtig: ["zeile3"] },
    schluss(`$(-${n})^2 = ${n * n}$, aber $-${n}^2 = ${-n * n}$. Nur mit Klammer wird das Minus mitquadriert.`),
  ];
  return gespraech(a, {
    titel: mitK ? "Das Minus in der Klammer" : "Das Minus vor der Potenz", gegeben: `$${aus}$`,
    vorwissen: ["Quadratzahlen", "Plus und Minus auf der Zahlengeraden"], merkzettel: [MERK.reihe],
    selbst: [fz(a, "x", "summe")],
    hefteintrag: `$(-${n})^2 = (-${n}) \\cdot (-${n}) = ${n * n}$\n\n$-${n}^2 = -(${n} \\cdot ${n}) = ${-n * n}$\n\n$${aus} = ${T(q)} ${opb} ${bb} = ${T(e)}$`,
    rueckblick: {
      titel: "Wem gehört das Minus?", frage: `Was ergibt $${aus}$?`,
      schritte: [
        { kurz: "Basis", text: mitK ? `In der Klammer steht $-${n}$: Das Minus wird mitquadriert.` : `Ohne Klammer wird nur die $${n}$ quadriert, das Minus steht davor.` },
        { kurz: "Potenz", text: `$${pot} = ${T(q)}$` },
        { kurz: "Rest", text: `$${T(q)} ${opb} ${bb} = ${T(e)}$` },
      ],
      einsicht: "$(-a)^2$ ist positiv, $-a^2$ ist negativ. Die Klammer entscheidet.",
      mitnehmen: "Vor dem Quadrieren prüfe ich, ob das Minus in der Klammer steht.",
    },
    geogebra: z.fertig(sichtMit(-0.3, 13.9, zl.unten - 0.35, 3.2)), schritte,
  });
}

function reihePotenz(a) {
  const { a: n, n: h, k } = a.sok, p = (-n) ** h, e = k * p, gerade = h % 2 === 0;
  const pot = `(-${n})^{${h}}`, aus = `${k === 1 ? "" : TK(k) + " \\cdot "}${pot}`;
  const z = Zeichnung();
  const zeilen = [
    { n: "zeile0", tex: aus, farbe: "hellgold", an: true },
    { n: "zeile1", tex: `${pot} = ${Array(h).fill(`(-${n})`).join(" \\cdot ")}` },
    { n: "zeile2", tex: `${pot} = ${T(p)}` }];
  if (k !== 1) zeilen.push({ n: "zeile3", tex: `${TK(k)} \\cdot ${TK(p)} = ${T(e)}`, farbe: "gruen" });
  else zeilen[2].farbe = "gruen";
  const zl = zeilenZ(z, 1.0, 3.2, zeilen);
  const opt = gerade
    ? [{ text: "gerade, also positiv", richtig: true }, { text: "ungerade, also negativ", hinweis: `Zähle die Faktoren: Es sind $${h}$.` },
      { text: "gerade, also negativ", hinweis: "Je zwei Minuszeichen heben sich auf. Bei einer geraden Anzahl bleibt keines übrig." }]
    : [{ text: "ungerade, also negativ", richtig: true }, { text: "gerade, also positiv", hinweis: `Zähle die Faktoren: Es sind $${h}$.` },
      { text: "ungerade, also positiv", hinweis: "Je zwei Minuszeichen heben sich auf, eines bleibt übrig." }];
  const schritte = [
    anfang(`Rechne $${aus}$. Die Potenz kommt zuerst. $${pot}$ heißt: $${h}$ Faktoren $(-${n})$ werden malgenommen.`),
    { id: "anzahl", typ: "wahl", text: `Ist die Anzahl der Minuszeichen in $${pot}$ gerade oder ungerade, und was folgt daraus?`, optionen: opt,
      tipps: [`Schreib die ${h} Faktoren hin und zähle die Minuszeichen.`],
      richtig: `${lob()} $${h}$ Minuszeichen: ${gerade ? "Sie heben sich paarweise auf." : "Eines bleibt übrig."} Hier stehen die [[Faktoren|zeile1]].`, zeigeNachRichtig: ["zeile1"] },
    { id: "potenz", typ: "zahl", text: `Was ist $${pot}$?`,
      loesung: p, toleranz: TOL, falsch: `Rechne $${n}^{${h}}$ und setze das Vorzeichen davor.`,
      fehler: k === 1 ? ff(a, "x", p) : fe([{ wert: -p, text: `${h} ist ${gerade ? "gerade" : "ungerade"}: Das Ergebnis ist ${gerade ? "positiv" : "negativ"}.` },
        { wert: -n * h, text: "Potenzieren heißt wiederholt malnehmen, nicht mal die Hochzahl." }], p),
      tipps: [`Betrag: $${n}^{${h}} = ${Math.abs(p)}$. Vorzeichen: ${gerade ? "Plus" : "Minus"}.`],
      richtig: `${lob()} $${pot} = ${T(p)}$.`, zeigeNachRichtig: ["zeile2"] },
  ];
  if (k !== 1) schritte.push(
    { id: "faktor", typ: "zahl", text: `Nun noch mal $${TK(k)}$: Was ist $${TK(k)} \\cdot ${TK(p)}$?`,
      loesung: e, toleranz: TOL, falsch: "Erst das Vorzeichen, dann der Betrag.",
      fehler: fe([{ wert: -e, text: (k > 0) === (p > 0) ? "Gleiche Vorzeichen ergeben Plus." : "Verschiedene Vorzeichen ergeben Minus." },
        { wert: k + p, text: "Hier wird malgenommen, nicht addiert." }], e),
      tipps: [(k > 0) === (p > 0) ? "Gleiche Vorzeichen ergeben Plus." : "Verschiedene Vorzeichen ergeben Minus."],
      richtig: `${lob()} $${TK(k)} \\cdot ${TK(p)} = ${T(e)}$.`, zeigeNachRichtig: ["zeile3"] });
  schritte.push(schluss(`Eine negative Basis mit Klammer ergibt bei gerader Hochzahl ein positives, bei ungerader ein negatives Ergebnis. Hier: $${aus} = ${T(e)}$.`));
  return gespraech(a, {
    titel: "Potenzen mit negativer Basis", gegeben: `$${aus}$`,
    vorwissen: ["Potenz als wiederholtes Malnehmen", "Vorzeichenregel"], merkzettel: [MERK.reihe, MERK.vorzeichen],
    selbst: [fz(a, "x", k === 1 ? "potenz" : "faktor")],
    hefteintrag: `$${pot} = ${Array(h).fill(`(-${n})`).join(" \\cdot ")} = ${T(p)}$${k === 1 ? "" : `\n\n$${TK(k)} \\cdot ${TK(p)} = ${T(e)}$`}\n\n$${h}$ Minuszeichen: ${gerade ? "gerade, positiv" : "ungerade, negativ"}`,
    rueckblick: {
      titel: "Gerade oder ungerade", frage: `Was ergibt $${aus}$?`,
      schritte: [
        { kurz: "Faktoren", text: `$${pot}$ sind $${h}$ Faktoren $(-${n})$.` },
        { kurz: "Vorzeichen", text: gerade ? "Gerade Anzahl Minuszeichen: positiv." : "Ungerade Anzahl Minuszeichen: negativ." },
        { kurz: "Potenz", text: `$${pot} = ${T(p)}$` },
        ...(k === 1 ? [] : [{ kurz: "Malnehmen", text: `$${TK(k)} \\cdot ${TK(p)} = ${T(e)}$` }]),
      ],
      einsicht: "$(-a)^n$ ist positiv, wenn $n$ gerade ist, und negativ, wenn $n$ ungerade ist.",
      mitnehmen: "Ich prüfe, ob die Hochzahl gerade oder ungerade ist, und rechne dann mit dem Betrag.",
    },
    geogebra: z.fertig(sichtMit(-0.3, 13.9, zl.unten - 0.35, 3.2)), schritte,
  });
}

/* ================= 6 · Gemischte Aufgaben ================= */
BAU["r-mix"] = (a) => BAU[a.herkunft](a);

})(typeof window !== "undefined" ? window : globalThis);
