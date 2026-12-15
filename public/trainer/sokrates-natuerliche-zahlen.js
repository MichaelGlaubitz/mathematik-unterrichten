/* =====================================================================
   SOKRATISCHER TRAINER · Natürliche Zahlen (Klasse 5)
   Baukästen je Station (n-…); Helfer aus sokrates-trainer.js.
   Jede Aufgabe des Trainers bringt in  sok  ihre gewürfelten Größen mit.
   ===================================================================== */
(function (g) {
"use strict";
const S = g.TrainerSokrates;
if (!S) return;
const { BAU, frage, feld, fehlerAus, gespraech, Zeichnung, tx, lob, GANZ } = S;

const P = (k) => 10 ** k;
const ziffer = (n, k) => Math.floor(n / P(k)) % 10;
const gT = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\\,");          // TeX: 3\,405\,000
const gW = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");       // Text: 3 405 000
const k3 = (x) => String(Math.round(x * 1000) / 1000);
const breiteZahl = (n) => String(n).length * 0.21 + Math.floor((String(n).length - 1) / 3) * 0.08;
const rund = (n, p) => Math.round(n / P(p)) * P(p);
const STELLE = ["Einer", "Zehner", "Hunderter", "Tausender", "Zehntausender", "Hunderttausender", "Millionen", "Zehnmillionen", "Hundertmillionen", "Milliarden"];
const DAT = ["Einern", "Zehnern", "Hundertern", "Tausendern", "Zehntausendern", "Hunderttausendern", "Millionen", "Zehnmillionen", "Hundertmillionen", "Milliarden"];
const KUERZEL = ["E", "Z", "H", "T", "ZT", "HT", "Mio", "ZMio", "HMio", "Mrd"];
const ORT = STELLE;
/* Spaltenköpfe ab 9 Spalten: kurz, damit sie in eine Spalte passen */
const KOPF = ["E", "Z", "H", "T", "ZT", "HT", "M", "ZM", "HM", "Mrd"];
const anzahlStelle = (d, k) => `${d} ${k === 6 ? (d === 1 ? "Million" : "Millionen") : k === 9 ? (d === 1 ? "Milliarde" : "Milliarden") : STELLE[k]}`;
/* Feld des Trainers als Frage für „Ich rechne selbst“ (ganze Zahl) */
const fz = (a, id, ab, kurz) => frage(feld(a, id), ab, { kurz, tol: GANZ });
const fe = (a, id, wert) => fehlerAus((feld(a, id) || {}).fallen, wert, GANZ);
const fl = (liste, wert) => fehlerAus(liste.map((f) => ({ wert: f[0], text: f[1] })), wert, GANZ);
const anfang = (text) => ({ id: "anfang", typ: "rede", text: "Sei gegrüßt, {name}. " + text });
const schluss = (text) => ({ id: "schluss", typ: "rede", text: `So halten wir fest, {name}: ${text} Schreibe dir den Hefteintrag ab.` });

/* ---------- Zeichnungen ---------- */
/* Stellenwerttafel. Namen: tafelGitter, blockGrenzen, kopfK, zifferK, spalteK (Markierung), blockG */
function stellenZ(z, n, o = {}) {
  const len = String(n).length, cols = Math.max(o.spalten || 7, len), X = (k) => cols - 1 - k;
  const lin = [z.seg(0, 0, cols, 0), z.seg(0, 2, cols, 2), z.seg(0, 0, 0, 2), z.seg(cols, 0, cols, 2), z.seg(0, 1.2, cols, 1.2)], dick = [];
  for (let c = 1; c < cols; c++) ((cols - c) % 3 === 0 ? dick : lin).push(z.seg(c, 0, c, 2));
  z.liste("tafelGitter", lin, { farbe: "matt", dicke: 2 }, true);
  if (dick.length) z.liste("blockGrenzen", dick, { farbe: "matt", dicke: 5 }, true);
  for (let k = 0; k < cols; k++) {
    const x = X(k);
    z.liste(`spalte${k}`, [z.eck(x + 0.04, 0.04, x + 0.96, 1.96)], { farbe: "gold", dicke: 3, fuellung: 0.3 }, false);
    const kt = (cols >= 9 ? KOPF : KUERZEL)[k];
    z.text(`kopf${k}`, tx(kt), x + 0.5 - 0.075 * kt.length - 0.04, 1.78, "hellgold", true, true);
    if (k < len) z.text(`ziffer${k}`, String(ziffer(n, k)), x + 0.39, 0.85, "creme", !o.verdeckt);
  }
  const BLOCK = ["Einer", "Tausender", "Millionen", "Mrd."];
  for (let gr = 0; 3 * gr < cols; gr++) {
    const kb = Math.min(3 * gr + 2, cols - 1), xa = X(kb), xe = X(3 * gr) + 1;
    z.text(`block${gr}`, tx(BLOCK[gr]), (xa + xe) / 2 - 0.075 * BLOCK[gr].length, 2.5, "matt", true, true);
  }
  return [-0.4, cols + 0.4, -0.5, 3.0];
}
const kopfNamen = (n, cols) => [...Array(Math.max(cols || 7, String(n).length)).keys()].map((k) => `kopf${k}`).join(",");

/* Zahlenstrahl von „von“ bis „bis“ (10 Teile). Namen: strahl, striche, zahlUnten, zahlOben,
   mitteStrich, zahlMitte, punktZahl, zahlPunkt, wegZiel, grenzeLinks, grenzeRechts, bereich */
function strahlZ(z, von, bis, o = {}) {
  const X = (x) => (10 * (x - von)) / (bis - von);
  z.strecke("strahl", 0, 0, 10, 0, { farbe: "matt", dicke: 3 }, true);
  const st = [];
  for (let i = 0; i <= 10; i++) { const h = i % 5 === 0 ? 0.28 : 0.14; st.push(z.seg(i, -h, i, h)); }
  z.liste("striche", st, { farbe: "matt", dicke: 2 }, true);
  const zahl = (name, w, farbe, an, y) => z.text(name, gT(w), X(w) - breiteZahl(w) / 2, y, farbe, an);
  zahl("zahlUnten", von, "creme", o.grenzenAn !== false, -0.8);
  zahl("zahlOben", bis, "creme", o.grenzenAn !== false, -0.8);
  if (o.mitte) {
    z.strecke("mitteStrich", 5, -0.45, 5, 0.9, { farbe: "leucht", dicke: 3, strich: "gestrichelt" }, false);
    zahl("zahlMitte", (von + bis) / 2, "leucht", false, -1.55);
  }
  if (o.grenzen) {
    const [gl, gr] = o.grenzen;
    z.strecke("grenzeLinks", X(gl), -0.45, X(gl), 0.6, { farbe: "gruen", dicke: 4 }, false);
    z.strecke("grenzeRechts", X(gr), -0.45, X(gr), 0.6, { farbe: "rot", dicke: 4, strich: "gestrichelt" }, false);
    z.strecke("bereich", X(gl), 0, X(gr), 0, { farbe: "gruen", dicke: 8 }, false);
  }
  if (o.ziel !== undefined) z.strecke("wegZiel", X(o.punkt), 0.1, X(o.ziel), 0.1, { farbe: "gruen", dicke: 7 }, false);
  if (o.punkt !== undefined) {
    z.obj("punktZahl", `Point({${k3(X(o.punkt))},0})`, { farbe: "gold", punkt: 6 }, true);
    zahl("zahlPunkt", o.punkt, "hellgold", true, 1.1);
  }
  return [-1.4, 11.4, -2.1, 1.8];
}

/* Rechenweg in Zeilen. Namen: zeile0 (sichtbar), zeile1 … (aufzudecken) */
const texBreite = (t) => String(t).replace(/\\cdot/g, "x").replace(/\\,/g, "").replace(/\\[a-zA-Z]+/g, "").replace(/[{}\\\s]/g, "").length * 0.27;
function zeilenZ(z, zeilen) {
  zeilen.forEach((t, i) => z.text(`zeile${i}`, (i ? "= " : "") + t, 0.2, (zeilen.length - 1 - i) * 1.15, i === 0 ? "hellgold" : i === zeilen.length - 1 ? "gruen" : "creme", i === 0));
  const breit = Math.max(...zeilen.map(texBreite)) + 0.8;
  return [-0.4, Math.max(6, breit + 0.6), -0.6, zeilen.length * 1.15 + 0.1];
}
const zeilenNamen = (von, bis) => [...Array(bis - von + 1).keys()].map((i) => `zeile${von + i}`);

/* Schriftliches Malnehmen a · b. Namen: fakA0…, malZeichen, fakB0, fakB1, karo, ziffT, ziffU,
   zehnerZ0…, einerZ0…, summenStrich, summe0…, ueberText */
function schriftZ(z, a, b, ue) {
  const t = Math.floor(b / 10), u = b % 10, W = 0.55, RX = 6;
  const zelle = (name, c, spalte, y, farbe, an) => { z.text(name, c, RX - spalte * W - 0.11, y, farbe, an); return name; };
  const reihe = (pre, zahl, rechts, y, farbe, an) => String(zahl).split("").reverse().map((c, i) => zelle(`${pre}${i}`, c, rechts + i, y, farbe, an));
  const lin = [];
  for (let c = 0; c <= 7; c++) lin.push(z.seg(RX - c * W + W / 2, 0.75, RX - c * W + W / 2, 4.75));
  z.liste("karo", lin, { farbe: "matt", dicke: 1 }, true);
  z.liste("ziffT", [z.eck(RX - 1.5 * W, 3.85, RX - 0.5 * W, 4.7)], { farbe: "gold", dicke: 2, fuellung: 0.35 }, false);
  z.liste("ziffU", [z.eck(RX - 0.5 * W, 3.85, RX + 0.5 * W, 4.7)], { farbe: "wasser", dicke: 2, fuellung: 0.35 }, false);
  const fakB = reihe("fakB", b, 0, 4.05, "creme", true);
  zelle("malZeichen", "\\cdot", 2, 4.05, "creme", true);
  const fakA = reihe("fakA", a, 3, 4.05, "creme", true);
  const zz = reihe("zehnerZ", a * t, 1, 3.15, "gold", false);
  const ez = reihe("einerZ", a * u, 0, 2.25, "wasser", false);
  z.strecke("summenStrich", RX - 6.5 * W, 1.95, RX + W / 2, 1.95, { farbe: "creme", dicke: 3 }, false);
  const su = reihe("summe", a * b, 0, 1.05, "gruen", false);
  z.text("ueberText", `${tx("Überschlag: ")}${rund(a, 2)} \\cdot ${rund(b, 1)} = ${gT(ue)}`, RX - 7.4 * W, 0.15, "leucht", false, true);
  return { sicht: [RX - 8 * W, RX + 1.4, -0.3, 5.1], fakA, fakB, zz, ez, su };
}

/* ================= 1 · Stellenwerte ================= */
BAU["n-stellen"] = (a) => ({ wert: stellenWert, wort: stellenWort, zerlegt: stellenZerlegt, plus: stellenPlus })[a.sok.v](a);

function stellenWert(a) {
  const { n, k, d } = a.sok, cols = Math.max(7, String(n).length), w = d * P(k);
  const z = Zeichnung(), sicht = stellenZ(z, n, { spalten: cols });
  const nachbarn = [k + 1, k - 1].filter((j) => j >= 0 && j <= 9);
  return gespraech(a, {
    titel: "Der Wert einer Ziffer",
    gegeben: `Zahl $${gT(n)}$, Ziffer ${d}`,
    vorwissen: ["Stellenwerttafel: Einer, Zehner, Hunderter, Tausender, …", "Große Zahlen in Dreierblöcken lesen"],
    merkzettel: [{ begriff: "Stellenwert", text: "Einer 1, Zehner 10, Hunderter 100, Tausender 1 000, …: Jede Spalte weiter links ist zehnmal so viel wert." }],
    selbst: [fz(a, "x", "wert", `Wert der Ziffer ${d}`)],
    hefteintrag: `Zahl: $${gT(n)}$\n\nDie ${d} steht bei den ${DAT[k]}.\n\nWert: $${d} \\cdot ${gT(P(k))} = ${gT(w)}$`,
    rueckblick: {
      titel: "Die Stelle macht den Wert",
      frage: `Wie viel ist die ${d} in ${gW(n)} wert?`,
      schritte: [
        { kurz: "Spalte finden", text: `Von rechts gezählt steht die ${d} bei den ${DAT[k]}.` },
        { kurz: "Stellenwert", text: `Eine 1 in dieser Spalte ist $${gT(P(k))}$ wert.` },
        { kurz: "Malnehmen", text: `$${d} \\cdot ${gT(P(k))} = ${gT(w)}$` },
      ],
      einsicht: "Dieselbe Ziffer ist an jeder Stelle etwas anderes wert. Jede Spalte weiter links ist zehnmal so viel.",
      mitnehmen: "Ich zähle die Stellen von rechts und nehme die Ziffer mal den Stellenwert.",
    },
    geogebra: z.fertig(sicht),
    schritte: [
      anfang(`Hier steht ${gW(n)} in der [[Stellenwerttafel|tafelGitter]]. Jede Ziffer hat ihre eigene Spalte.\n\nWir suchen den Wert der Ziffer ${d}.`),
      { id: "spalte", typ: "wahl", text: `In welcher Spalte steht die ${d}? Lies die [[Köpfe der Spalten|${kopfNamen(n, cols)}]] von rechts.`,
        optionen: [{ text: `Bei den ${DAT[k]}`, richtig: true },
          ...nachbarn.map((j) => ({ text: `Bei den ${DAT[j]}`, hinweis: `Zähle die Spalten von rechts: Einer, Zehner, Hunderter, Tausender, … Die ${d} steht eine Spalte weiter ${j > k ? "rechts" : "links"}.` }))],
        tipps: ["Fang rechts bei den Einern an und geh Spalte für Spalte nach links."],
        richtig: `${lob()} Die ${d} steht bei den ${DAT[k]}.`, zeigeNachRichtig: [`spalte${k}`] },
      { id: "eins", typ: "zahl", text: `Wie viel ist eine 1 in [[dieser Spalte|spalte${k}]] wert?`,
        loesung: P(k), toleranz: GANZ, falsch: "Bei den Einern ist eine 1 genau 1 wert, bei den Zehnern 10, bei den Hundertern 100. Jede Spalte weiter links ist zehnmal so viel.",
        fehler: fl([[P(k + 1), "Das ist eine Spalte zu weit links."], [P(k - 1), "Das ist eine Spalte zu weit rechts."]], P(k)),
        tipps: [`Einer 1, Zehner 10, Hunderter 100, Tausender 1 000, … Zähle bis zu den ${DAT[k]}.`],
        richtig: `${lob()} Eine 1 bei den ${DAT[k]} ist $${gT(P(k))}$ wert.` },
      { id: "wert", typ: "zahl", text: `Und wie viel ist dann die ${d} wert?`,
        loesung: w, toleranz: GANZ, falsch: `Die ${d} ist ${d}-mal so viel wert wie eine 1 in dieser Spalte.`,
        fehler: fe(a, "x", w), tipps: [`$${d} \\cdot ${gT(P(k))}$`],
        richtig: `${lob()} $${d} \\cdot ${gT(P(k))} = ${gT(w)}$.` },
      schluss(`Der Wert einer Ziffer ist Ziffer mal Stellenwert. Hier: $${d} \\cdot ${gT(P(k))} = ${gT(w)}$.`),
    ],
  });
}

function stellenWort(a) {
  const { n, mrd, mio, tsd, rest, wort } = a.sok, len = String(n).length, cols = Math.max(7, len);
  const z = Zeichnung(), sicht = stellenZ(z, n, { spalten: cols, verdeckt: true });
  const NAME = ["Einer", "Tausender", "Millionen", "Milliarden"], werte = [rest, tsd, mio, mrd];
  const oben = werte.reduce((m, w, gr) => (w ? gr : m), 0);
  const ziffernVon = (gr) => [0, 1, 2].map((i) => 3 * gr + i).filter((k) => k < len).map((k) => `ziffer${k}`);
  const pad = (w) => String(w).padStart(3, "0");
  const schritte = [anfang(`Die Zahl heißt „${wort}“.\n\nWir tragen sie Block für Block in die [[Stellenwerttafel|tafelGitter]] ein: Milliarden, Millionen, Tausender, Einer.`)];
  for (let gr = oben; gr >= 0; gr--) {
    const w = werte[gr];
    if (gr === oben) {
      schritte.push({ id: `block${gr}`, typ: "zahl", text: `Fang vorn an. Wie viele ${NAME[gr]} nennt das Zahlwort?`,
        loesung: w, toleranz: GANZ, falsch: `Lies das Zahlwort bis zum Wort „${gr === 3 ? (w === 1 ? "Milliarde" : "Milliarden") : gr === 2 ? (w === 1 ? "Million" : "Millionen") : "tausend"}“.`,
        tipps: [`Die Zahl vor „${gr === 3 ? "Milliarden" : gr === 2 ? "Millionen" : "tausend"}“.`],
        richtig: `${lob()} Vorn stehen ${w} ${NAME[gr]}. Der erste Block braucht keine Nullen davor.`, zeigeNachRichtig: ziffernVon(gr) });
    } else if (w === 0) {
      schritte.push({ id: `block${gr}`, typ: "wahl", text: `Für die ${NAME[gr]} nennt das Zahlwort nichts. Was steht in diesem [[Block|${[0, 1, 2].map((i) => `spalte${3 * gr + i}`).join(",")}]]?`,
        optionen: [{ text: "000", richtig: true },
          { text: "Nichts, der Block fällt weg", hinweis: "Ein leerer Block bekommt drei Nullen. Sonst rutschen alle Ziffern davor an falsche Stellen." },
          { text: "Eine einzige 0", hinweis: "Jeder Block hinter dem ersten hat genau drei Stellen: 000." }],
        tipps: ["Jeder Block hinter dem ersten hat drei Stellen."], richtig: `${lob()} Auch ein leerer Block braucht seine drei Stellen.`, zeigeNachRichtig: ziffernVon(gr) });
    } else {
      const TXT = {
        2: ["Wie viele Millionen nennt das Zahlwort? Das ist die Zahl direkt vor „Millionen“.", "Lies nur das Stück zwischen „Milliarden“ und „Millionen“.", "Was steht direkt vor dem Wort „Millionen“?"],
        1: ["Wie viele Tausender nennt das Zahlwort? Das ist die Zahl direkt vor „tausend“.", "Lies nur das Stück direkt vor „tausend“.", "Was steht zwischen „Millionen“ (falls vorhanden) und „tausend“?"],
        0: ["Was bleibt ganz am Ende für die Einer übrig?", "Lies nur das Stück nach dem letzten „tausend“, „Millionen“ oder „Milliarden“.", "Das Ende des Zahlworts, ganz hinten."],
      }[gr];
      schritte.push({ id: `block${gr}`, typ: "zahl", text: TXT[0],
        loesung: w, toleranz: GANZ, falsch: TXT[1],
        tipps: [TXT[2]],
        richtig: `${lob()} Der Block ${NAME[gr]} heißt ${w}.`, zeigeNachRichtig: w >= 100 ? ziffernVon(gr) : [] });
      if (w < 100) schritte.push({ id: `form${gr}`, typ: "wahl", text: `Der Block hat drei Spalten. Wie schreibst du ${w} hinein?`,
        optionen: [{ text: pad(w), richtig: true },
          { text: String(w), hinweis: "Dann fehlt eine Stelle, und alle Ziffern davor rutschen nach rechts. Der Block braucht drei Ziffern." },
          ...(String(w).padEnd(3, "0") !== pad(w) ? [{ text: String(w).padEnd(3, "0"), hinweis: `So stünde dort ${Number(String(w).padEnd(3, "0"))}. Die ${w} gehört rechts in den Block, vorn kommt die 0.` }] : [])],
        tipps: ["Rechtsbündig eintragen, vorn mit Nullen auffüllen."], richtig: `${lob()} ${pad(w)}: vorn Nullen, die ${w} rechts.`, zeigeNachRichtig: ziffernVon(gr) });
    }
  }
  schritte.push({ id: "gesamt", typ: "zahl", text: "Lies nun die Ziffern in der [[Tafel|tafelGitter]] von links nach rechts. Wie heißt die Zahl?",
    loesung: n, toleranz: GANZ, tausender: true, falsch: "Lies jede Spalte der Tafel ab, auch die Nullen.",
    fehler: fe(a, "x", n), tipps: ["Die Blöcke hintereinander, mit allen Nullen."], richtig: `${lob()} Die Zahl heißt $${gT(n)}$.` });
  schritte.push(schluss("Jeder Block hinter dem ersten hat genau drei Stellen. Leere Stellen füllst du mit Nullen auf."));
  const blockText = werte.map((w, gr) => (gr <= oben ? `${NAME[gr]}: ${gr === oben ? w : pad(w)}` : "")).filter(Boolean).reverse().join(" | ");
  return gespraech(a, {
    titel: "Vom Zahlwort zur Zahl",
    gegeben: `„${wort}“`,
    vorwissen: ["Stellenwerttafel in Dreierblöcken", "Leere Stellen bekommen eine 0"],
    merkzettel: [{ begriff: "Dreierblock", text: "Einer, Tausender, Millionen, Milliarden: Jeder Block hat drei Stellen, nur der vorderste darf kürzer sein." }],
    selbst: [fz(a, "x", "gesamt", "Zahl mit Ziffern")],
    hefteintrag: `„${wort}“\n\n${blockText}\n\n$${gT(n)}$`,
    rueckblick: {
      titel: "Block für Block",
      frage: "Wie wird aus einem langen Zahlwort eine Zahl mit Ziffern?",
      schritte: [
        { kurz: "Zerlegen", text: "Das Zahlwort zerfällt in Blöcke: Milliarden, Millionen, Tausender, Einer." },
        { kurz: "Auffüllen", text: "Jeder Block hinter dem ersten bekommt drei Stellen, vorn mit Nullen. Ein leerer Block heißt 000." },
        { kurz: "Zusammensetzen", text: `Die Blöcke hintereinander ergeben $${gT(n)}$.` },
      ],
      einsicht: "Die Nullen halten die Plätze frei. Ohne sie rutschen die Ziffern an falsche Stellen und die Zahl wird viel kleiner.",
      mitnehmen: "Ich schreibe große Zahlen in Dreierblöcken und fülle leere Stellen mit Nullen auf.",
    },
    geogebra: z.fertig(sicht), schritte,
  });
}

function stellenZerlegt(a) {
  const { n, teile } = a.sok, kmax = teile[0][1], cols = Math.max(7, kmax + 1);
  const z = Zeichnung(), sicht = stellenZ(z, n, { spalten: cols, verdeckt: true });
  const belegt = teile.map(([, k]) => k), zweite = teile[1][1];
  const alleZiffern = [...Array(kmax + 1).keys()].map((k) => `ziffer${k}`);
  const liste = teile.map(([d, k]) => anzahlStelle(d, k)).join(" + ");
  return gespraech(a, {
    titel: "Stellen mit Lücken",
    gegeben: liste,
    vorwissen: ["Stellenwerttafel: Einer, Zehner, Hunderter, …", "Leere Stellen bekommen eine 0"],
    merkzettel: [{ begriff: "Platzhalter", text: "Die 0 hält eine leere Stelle frei, damit die anderen Ziffern an ihrem Platz bleiben." }],
    selbst: [fz(a, "x", "gesamt", "Zahl")],
    hefteintrag: `${liste}\n\n$${teile.map(([d, k]) => `${d} \\cdot ${gT(P(k))}`).join(" + ")} = ${gT(n)}$`,
    rueckblick: {
      titel: "Die Nullen halten die Plätze frei",
      frage: `Welche Zahl ist ${liste}?`,
      schritte: [
        { kurz: "Höchste Stelle", text: `Die höchste Stelle sind die ${STELLE[kmax]}. Die Zahl hat also ${kmax + 1} Stellen.` },
        { kurz: "Eintragen", text: "Jede Ziffer kommt in ihre Spalte." },
        { kurz: "Auffüllen", text: "In alle anderen Spalten kommt eine 0." },
        { kurz: "Ablesen", text: `Von links gelesen: $${gT(n)}$.` },
      ],
      einsicht: "Die Länge der Zahl bestimmt die höchste Stelle, nicht die Anzahl der Ziffern, die nicht 0 sind.",
      mitnehmen: "Ich suche zuerst die höchste Stelle und fülle dann alle leeren Stellen mit Nullen auf.",
    },
    geogebra: z.fertig(sicht),
    schritte: [
      anfang(`Die Zahl besteht aus ${liste}. Wir tragen sie in die [[Stellenwerttafel|tafelGitter]] ein.`),
      { id: "hoch", typ: "wahl", text: "Welche Stelle ist die höchste?",
        optionen: [{ text: `Die ${STELLE[kmax]}`, richtig: true },
          { text: `Die ${STELLE[zweite]}`, hinweis: `Es gibt eine höhere Stelle: die ${STELLE[kmax]}.` },
          { text: `Die ${STELLE[belegt[belegt.length - 1]]}`, hinweis: "Das ist die niedrigste belegte Stelle. Gesucht ist die, die am weitesten links liegt." }]
          .filter((o, i, alle) => alle.findIndex((x) => x.text === o.text) === i),
        tipps: ["Welche Stelle liegt in der Tafel am weitesten links?"],
        richtig: `${lob()} Die ${STELLE[kmax]} stehen ganz vorn.`, zeigeNachRichtig: [`spalte${kmax}`] },
      { id: "stellen", typ: "zahl", text: `Wie viele Stellen hat die Zahl, wenn sie bei den ${DAT[kmax]} beginnt?`,
        loesung: kmax + 1, toleranz: GANZ, falsch: `Zähle die Spalten von den Einern bis zu den ${DAT[kmax]}.`,
        fehler: fl([[teile.length, "Du hast nur die belegten Spalten gezählt. Die leeren Spalten dazwischen zählen mit."], [kmax, "Die Einer zählen auch mit."]], kmax + 1),
        tipps: [`Einer, Zehner, Hunderter, … bis zu den ${DAT[kmax]}.`], richtig: `${lob()} Die Zahl hat ${kmax + 1} Stellen.` },
      { id: "nullen", typ: "wahl", text: "In welche Spalten kommt nichts? Und was schreibst du dort hin?",
        optionen: [{ text: "Eine 0", richtig: true },
          { text: "Nichts, diese Spalte wird übersprungen", hinweis: "Dann rutschen die Ziffern an falsche Stellen. Die leere Spalte bekommt eine 0." },
          { text: "Eine 1", hinweis: "Dort liegt ja nichts. Für nichts schreibst du 0." }],
        tipps: ["Wie schreibt man „nichts“ als Ziffer?"], richtig: `${lob()} Die 0 hält den Platz frei.`, zeigeNachRichtig: alleZiffern },
      { id: "gesamt", typ: "zahl", text: "Lies die Zahl von links ab. Wie heißt sie?",
        loesung: n, toleranz: GANZ, tausender: true, falsch: "Lies jede Spalte ab, auch die Nullen.",
        fehler: fe(a, "x", n), tipps: ["Lies alle Ziffern der Tafel von links nach rechts."], richtig: `${lob()} Die Zahl heißt $${gT(n)}$.` },
      schluss("Erst die höchste Stelle suchen, dann jede Ziffer in ihre Spalte, alle leeren Spalten bekommen eine 0."),
    ],
  });
}

function stellenPlus(a) {
  const { n, p, plus, ueber, e } = a.sok, len = String(n).length, cols = Math.max(7, len);
  const z = Zeichnung(), sicht = stellenZ(z, n, { spalten: cols });
  const alt = ziffer(n, p), wort = plus ? "größer" : "kleiner";
  const schritte = [
    anfang(`${gW(n)} soll um ${gW(P(p))} ${wort} werden. Sieh dir die Zahl in der [[Stellenwerttafel|tafelGitter]] an.`),
    { id: "stelle", typ: "wahl", text: `$${gT(P(p))}$ ist eine 1 in einer bestimmten Spalte. In welcher?`,
      optionen: [{ text: `Bei den ${DAT[p]}`, richtig: true },
        { text: `Bei den ${DAT[p + 1]}`, hinweis: `Zähle die Nullen von $${gT(P(p))}$: Es sind ${p}. Die 1 steht also an der ${p + 1}. Stelle von rechts.` },
        { text: `Bei den ${DAT[p - 1]}`, hinweis: `Zähle die Nullen von $${gT(P(p))}$: Es sind ${p}. Die 1 steht also an der ${p + 1}. Stelle von rechts.` }],
      tipps: [`Wie viele Nullen hat $${gT(P(p))}$?`], richtig: `${lob()} Nur bei den ${DAT[p]} ändert sich zuerst etwas.`, zeigeNachRichtig: [`spalte${p}`] },
  ];
  if (ueber) schritte.push(plus
    ? { id: "uebertrag", typ: "wahl", text: `Bei den ${DAT[p]} steht eine 9. Und 9 + 1 = 10. Was passiert?`,
        optionen: [{ text: "Dort steht dann 0, und die Spalte links bekommt 1 dazu", richtig: true },
          { text: "Dort steht dann 10", hinweis: "In eine Spalte passt nur eine Ziffer. Die 10 heißt: 0 hier, und 1 wandert nach links." },
          { text: "Dort steht dann 0, sonst ändert sich nichts", hinweis: "Dann wäre die Zahl kleiner geworden statt größer. Die 10 wandert als 1 in die Spalte links." }],
        tipps: ["Zehn in einer Spalte sind eine 1 in der Spalte links davon."], richtig: `${lob()} Das ist der Übertrag.`, zeigeNachRichtig: [`spalte${p + 1}`] }
    : { id: "uebertrag", typ: "wahl", text: `Bei den ${DAT[p]} steht eine 0. Davon kannst du nicht 1 wegnehmen. Was tust du?`,
        optionen: [{ text: "Ich borge 1 von der Spalte links: Hier steht dann 9, links 1 weniger", richtig: true },
          { text: "Das geht nicht, die Aufgabe ist unlösbar", hinweis: "Es geht: Du borgst dir eine 1 von der Spalte links. Das sind hier 10, und 10 − 1 = 9." },
          { text: "Ich schreibe 1 statt 0", hinweis: "0 − 1 ergibt nicht 1. Borg dir eine 1 aus der Spalte links: 10 − 1 = 9." }],
        tipps: ["Eine 1 in der Spalte links sind zehn in dieser Spalte."], richtig: `${lob()} So borgt man beim Abziehen.`, zeigeNachRichtig: [`spalte${p + 1}`] });
  else schritte.push({ id: "ziffer", typ: "zahl", text: `Bei den ${DAT[p]} steht eine ${alt}. Welche Ziffer steht dort danach?`,
    loesung: plus ? alt + 1 : alt - 1, toleranz: GANZ, falsch: plus ? "Sie wird um 1 größer." : "Sie wird um 1 kleiner.",
    tipps: [plus ? `${alt} + 1` : `${alt} − 1`], richtig: `${lob()} Alle anderen Ziffern bleiben gleich.` });
  schritte.push({ id: "ergebnis", typ: "zahl", text: "Wie heißt die neue Zahl?",
    loesung: e, toleranz: GANZ, tausender: true, falsch: `Ändere nur die Spalte der ${STELLE[p]}${ueber ? " und die Spalte links daneben" : ""}. Alle anderen Ziffern schreibst du ab.`,
    fehler: fe(a, "x", e), tipps: [`$${gT(n)} ${plus ? "+" : "-"} ${gT(P(p))}$`], richtig: `${lob()} $${gT(n)} ${plus ? "+" : "-"} ${gT(P(p))} = ${gT(e)}$.` });
  schritte.push(schluss(`Um $${gT(P(p))}$ ${wort} heißt: Bei den ${DAT[p]} ändert sich die Ziffer um 1.${ueber ? (plus ? " Aus 9 wird 0, und links kommt 1 dazu." : " Aus 0 wird 9, und links wird es 1 weniger.") : ""}`));
  return gespraech(a, {
    titel: plus ? "Um eine Stufe größer" : "Um eine Stufe kleiner",
    gegeben: `$${gT(n)} ${plus ? "+" : "-"} ${gT(P(p))}$`,
    vorwissen: ["Stellenwerttafel", ueber ? (plus ? "Übertrag beim Addieren" : "Borgen beim Subtrahieren") : "Stellenwert einer Ziffer"],
    merkzettel: [{ begriff: "Übertrag", text: "Zehn in einer Spalte sind eine 1 in der Spalte links davon." }],
    selbst: [fz(a, "x", "ergebnis", "neue Zahl")],
    hefteintrag: `$${gT(n)} ${plus ? "+" : "-"} ${gT(P(p))} = ${gT(e)}$\n\nGeändert: die ${STELLE[p]}${ueber ? ` (${plus ? "Übertrag" : "geborgt"} von den ${DAT[p + 1]})` : ""}`,
    rueckblick: {
      titel: "Eine Spalte, eine Ziffer",
      frage: `Was ändert sich, wenn ${gW(n)} um ${gW(P(p))} ${wort} wird?`,
      schritte: [
        { kurz: "Spalte", text: `$${gT(P(p))}$ ist eine 1 bei den ${DAT[p]}.` },
        { kurz: "Ändern", text: ueber ? (plus ? "Dort steht eine 9. Sie wird 0, und die Spalte links wächst um 1." : "Dort steht eine 0. Man borgt links: hier 9, links 1 weniger.") : `Die ${alt} wird zur ${plus ? alt + 1 : alt - 1}.` },
        { kurz: "Abschreiben", text: `Alles andere bleibt: $${gT(e)}$.` },
      ],
      einsicht: "Plus oder minus eine Zehnerpotenz ändert genau eine Stelle, außer es entsteht ein Übertrag.",
      mitnehmen: "Ich suche die Spalte, ändere die Ziffer und achte auf die 9 beim Plus und die 0 beim Minus.",
    },
    geogebra: z.fertig(sicht), schritte,
  });
}

/* ================= 2 · Runden ================= */
BAU["n-runden"] = (a) => (a.sok.v === "rueck" ? rundenRueck(a) : rundenVor(a));

function rundenVor(a) {
  const { n, p, r, unten, oben, zr, zp } = a.sok, auf = r > n;
  const z = Zeichnung(), sicht = strahlZ(z, unten, oben, { punkt: n, mitte: true, ziel: r, grenzenAn: false });
  const paar = (u, o, hinweis) => ({ text: `${gW(u)} und ${gW(o)}`, hinweis });
  const falsch = [];
  if (p + 1 <= 5) { const u2 = Math.floor(n / P(p + 1)) * P(p + 1); falsch.push(paar(u2, u2 + P(p + 1), `Das sind die nächsten ${ORT[p + 1]}zahlen. Gesucht sind ${ORT[p]}zahlen.`)); }
  if (p >= 2) { const u0 = Math.floor(n / P(p - 1)) * P(p - 1); falsch.push(paar(u0, u0 + P(p - 1), `Das sind ${ORT[p - 1]}zahlen. Gesucht sind ${ORT[p]}zahlen, also mit ${p} Nullen am Ende.`)); }
  if (falsch.length < 2) falsch.push(paar(unten + P(p), oben + P(p), `${gW(n)} ist kleiner als ${gW(unten + P(p))}.`));
  return gespraech(a, {
    titel: "Runden",
    gegeben: `$${gT(n)}$, auf ${ORT[p]} runden`,
    vorwissen: ["Stellenwerte: Einer, Zehner, Hunderter, …", "Zahlenstrahl"],
    merkzettel: [{ begriff: "Runden", text: "Ziffer rechts neben der Rundungsstelle: 0 bis 4 abrunden, 5 bis 9 aufrunden. Rechts davon wird alles 0." }],
    selbst: [fz(a, "x", "ergebnis", `gerundet auf ${ORT[p]}`)],
    hefteintrag: `$${gT(n)}$ liegt zwischen $${gT(unten)}$ und $${gT(oben)}$.\n\nRechts neben der Rundungsstelle: ${zr}, also ${auf ? "aufrunden" : "abrunden"}.\n\n$${gT(n)} \\approx ${gT(r)}$`,
    rueckblick: {
      titel: "Wer ist näher?",
      frage: `Was ergibt ${gW(n)} auf ${ORT[p]} gerundet?`,
      schritte: [
        { kurz: "Einrahmen", text: `${gW(n)} liegt zwischen ${gW(unten)} und ${gW(oben)}.` },
        { kurz: "Entscheiden", text: `Die Ziffer rechts neben der Rundungsstelle ist ${zr}: ${zr >= 5 ? "5 oder mehr, aufrunden" : "weniger als 5, abrunden"}.` },
        { kurz: "Aufschreiben", text: `$${gT(n)} \\approx ${gT(r)}$` },
      ],
      einsicht: "Gerundet wird zur näheren Zahl. Die Ziffer rechts neben der Rundungsstelle verrät, auf welcher Seite der Mitte die Zahl liegt.",
      mitnehmen: "Ich schaue nur auf die Ziffer rechts neben der Rundungsstelle: 0 bis 4 ab, 5 bis 9 auf.",
    },
    geogebra: z.fertig(sicht),
    schritte: [
      anfang(`Wir runden ${gW(n)} auf ${ORT[p]}. Auf dem [[Zahlenstrahl|strahl]] siehst du, wo [[die Zahl|punktZahl]] liegt.`),
      { id: "nachbarn", typ: "wahl", text: `Zwischen welchen beiden ${ORT[p]}zahlen liegt ${gW(n)}?`,
        optionen: [{ text: `${gW(unten)} und ${gW(oben)}`, richtig: true }, ...falsch],
        tipps: [`${ORT[p]}zahlen enden auf ${p} Nullen.`],
        richtig: `${lob()} Die Zahl liegt zwischen [[${gW(unten)}|zahlUnten]] und [[${gW(oben)}|zahlOben]].`, zeigeNachRichtig: ["zahlUnten", "zahlOben"] },
      { id: "ziffer", typ: "zahl", text: `Die ${ORT[p]} sind die Rundungsstelle. Welche Ziffer steht in ${gW(n)} eine Stelle weiter rechts, also bei den ${DAT[p - 1]}?`,
        loesung: zr, toleranz: GANZ, falsch: `Suche in ${gW(n)} die Ziffer bei den ${DAT[p - 1]}.`,
        fehler: fl([[zp, "Das ist die Ziffer an der Rundungsstelle selbst. Schau eine Stelle weiter rechts."]], zr),
        tipps: [`Zähle von rechts: ${p} Stellen.`], richtig: `${lob()} Die ${zr} entscheidet.` },
      { id: "richtung", typ: "wahl", text: `Rechts neben der Rundungsstelle steht eine ${zr}. Rundest du auf oder ab?`,
        optionen: [
          { text: `Aufrunden auf ${gW(oben)}`, richtig: auf, hinweis: auf ? undefined : `Bei ${zr} rundest du ab: ${gW(n)} liegt vor der [[Mitte|mitteStrich]], näher an ${gW(unten)}.` },
          { text: `Abrunden auf ${gW(unten)}`, richtig: !auf, hinweis: auf ? `Bei ${zr} rundest du auf: ${gW(n)} liegt hinter der [[Mitte|mitteStrich]], näher an ${gW(oben)}.` : undefined }],
        tipps: ["0, 1, 2, 3, 4: abrunden. 5, 6, 7, 8, 9: aufrunden."],
        richtig: `${lob()} Die [[Mitte|mitteStrich]] liegt bei ${gW((unten + oben) / 2)}. ${gW(n)} liegt ${auf ? "dahinter" : "davor"}.`, zeigeNachRichtig: ["mitteStrich", "zahlMitte", "wegZiel"] },
      { id: "ergebnis", typ: "zahl", text: `Also: ${gW(n)} ≈ ?`,
        loesung: r, toleranz: GANZ, tausender: true, falsch: `Die Zahl wird ${auf ? "aufgerundet" : "abgerundet"}.`,
        fehler: fe(a, "x", r), tipps: [`Rechts von der Rundungsstelle wird alles 0.`], richtig: `${lob()} $${gT(n)} \\approx ${gT(r)}$.` },
      schluss(`Die Ziffer rechts neben der Rundungsstelle entscheidet: 0 bis 4 abrunden, 5 bis 9 aufrunden. Rechts davon wird alles 0, und man schreibt $\\approx$.`),
    ],
  });
}

function rundenRueck(a) {
  const { T, p, h, werte, r } = a.sok;
  const z = Zeichnung(), sicht = strahlZ(z, T - P(p), T + P(p), { punkt: T, grenzen: [T - h, T + h] });
  return gespraech(a, {
    titel: "Rückwärts runden",
    gegeben: `auf ${ORT[p]} gerundet: $${gT(T)}$`,
    vorwissen: ["Runden: 0 bis 4 ab, 5 bis 9 auf", "Zahlenstrahl"],
    merkzettel: [{ begriff: "Grenze", text: "Genau die Mitte zwischen zwei Rundungszahlen wird schon aufgerundet." }],
    selbst: [{ text: "Kleinste Zahl, die so gerundet wird:", kurz: "kleinste Zahl", loesung: T - h, toleranz: GANZ, ab: "klein" },
      { text: "Größte Zahl, die so gerundet wird:", kurz: "größte Zahl", loesung: T + h - 1, toleranz: GANZ, ab: "gross" }],
    hefteintrag: `Auf $${gT(T)}$ (${ORT[p]}) werden gerundet:\n\nalle Zahlen von $${gT(T - h)}$ bis $${gT(T + h - 1)}$\n\nPasst: $${gT(werte[r])}$`,
    rueckblick: {
      titel: "Die Grenzen liegen in der Mitte",
      frage: `Welche Zahlen ergeben auf ${ORT[p]} gerundet ${gW(T)}?`,
      schritte: [
        { kurz: "Nachbarn", text: `Links und rechts von ${gW(T)} liegen ${gW(T - P(p))} und ${gW(T + P(p))}.` },
        { kurz: "Untere Grenze", text: `Ab der Mitte ${gW(T - h)} wird auf ${gW(T)} aufgerundet.` },
        { kurz: "Obere Grenze", text: `${gW(T + h)} würde schon auf ${gW(T + P(p))} aufgerundet. Die größte passende Zahl ist ${gW(T + h - 1)}.` },
      ],
      einsicht: "Zu einer gerundeten Zahl gehört ein ganzer Bereich: von der Mitte davor bis knapp vor die Mitte danach.",
      mitnehmen: "Ich suche die Mitten zu den Nachbarn. Die untere Mitte gehört dazu, die obere nicht.",
    },
    geogebra: z.fertig(sicht),
    schritte: [
      anfang(`Gesucht ist eine Zahl, die auf ${ORT[p]} gerundet ${gW(T)} ergibt. Auf dem [[Zahlenstrahl|strahl]] liegt [[${gW(T)}|punktZahl]] in der Mitte, daneben ${gW(T - P(p))} und ${gW(T + P(p))}.`),
      { id: "klein", typ: "zahl", text: `Welche ist die kleinste Zahl, die auf ${gW(T)} gerundet wird?`,
        loesung: T - h, toleranz: GANZ, tausender: true, falsch: `Die Grenze liegt genau in der Mitte zwischen ${gW(T - P(p))} und ${gW(T)}.`,
        fehler: fl([[T - h - 1, `Diese Zahl liegt knapp vor der Mitte und wird abgerundet, auf ${gW(T - P(p))}.`], [T - P(p), `Das ist die ${ORT[p]}zahl davor. Gesucht ist die Mitte zwischen ihr und ${gW(T)}.`]], T - h),
        tipps: [`Die Mitte zwischen ${gW(T - P(p))} und ${gW(T)}.`, "Genau die Mitte wird schon aufgerundet."],
        richtig: `${lob()} Ab [[${gW(T - h)}|grenzeLinks]] wird auf ${gW(T)} aufgerundet.`, zeigeNachRichtig: ["grenzeLinks"] },
      { id: "gross", typ: "zahl", text: `Und welche ist die größte Zahl, die auf ${gW(T)} gerundet wird?`,
        loesung: T + h - 1, toleranz: GANZ, tausender: true, falsch: `Die Mitte zwischen ${gW(T)} und ${gW(T + P(p))} wird schon aufgerundet. Nimm die Zahl direkt davor.`,
        fehler: fl([[T + h, `Genau die Mitte wird schon aufgerundet, auf ${gW(T + P(p))}. Nimm die Zahl direkt davor.`], [T + P(p), `Das ist die nächste ${ORT[p]}zahl. Sie wird natürlich nicht auf ${gW(T)} gerundet.`]], T + h - 1),
        tipps: [`Die Mitte ist ${gW(T + h)}. Sie gehört schon nicht mehr dazu.`],
        richtig: `${lob()} Bei [[${gW(T + h)}|grenzeRechts]] ist Schluss. Dazwischen liegt [[der ganze Bereich|bereich]].`, zeigeNachRichtig: ["grenzeRechts", "bereich"] },
      { id: "wahl", typ: "wahl", text: "Welche der drei Zahlen passt?",
        optionen: werte.map((w, i) => ({ text: gW(w), richtig: i === r, hinweis: i === r ? undefined : `${gW(w)} liegt ${w < T ? "vor der unteren" : "hinter der oberen"} Grenze und wird auf ${gW(rund(w, p))} gerundet.` })),
        tipps: [`Passend ist alles von ${gW(T - h)} bis ${gW(T + h - 1)}.`], richtig: `${lob()} ${gW(werte[r])} liegt im Bereich.` },
      schluss(`Auf $${gT(T)}$ werden alle Zahlen von $${gT(T - h)}$ bis $${gT(T + h - 1)}$ gerundet. Die untere Mitte gehört dazu, die obere nicht.`),
    ],
  });
}

/* ================= 3 · Reihenfolge ================= */
BAU["n-reihenfolge"] = (a) => {
  const { term, zeilen, ops, wert, falsch, falschText, erstFalsch, hinweis } = a.sok;
  const z = Zeichnung(), sicht = zeilenZ(z, zeilen);
  const letzte = `op${ops.length - 1}`;
  const schritte = [
    anfang(`Wir berechnen [[diesen Term|zeile0]]: $${term}$.\n\nVor jedem Schritt fragen wir: Was kommt zuerst?`),
    { id: "erst", typ: "wahl", text: "Was rechnest du zuerst?",
      optionen: [{ text: `$${ops[0].tex}$`, richtig: true },
        { text: `$${erstFalsch}$`, hinweis },
        { text: "Egal, es kommt immer dasselbe heraus", hinweis: `Nein, die Reihenfolge ändert das Ergebnis. ${hinweis}` }],
      tipps: ["Gibt es eine Klammer? Gibt es Mal oder geteilt neben Plus oder Minus?"],
      richtig: `${lob()} ${hinweis}` },
    ...ops.map((o, i) => ({
      id: `op${i}`, typ: "zahl", text: i === 0 ? `Wie viel ist $${o.tex}$?`
        : i === ops.length - 1 ? `Die [[Zeile|zeile${i}]] heißt jetzt $${zeilen[i]}$. Was kommt am Ende heraus?`
        : `Die [[Zeile|zeile${i}]] heißt jetzt $${zeilen[i]}$. Als Nächstes kommt $${o.tex}$. Wie viel ist das?`,
      loesung: o.wert, toleranz: GANZ, falsch: "Rechne diesen einen Schritt noch einmal nach.",
      fehler: i === ops.length - 1 && falsch !== null ? fl([[falsch, falschText]], o.wert) : [],
      tipps: [`$${o.tex}$`], richtig: `${lob()} $${o.tex} = ${o.wert}$.`, zeigeNachRichtig: [`zeile${i + 1}`],
    })),
    schluss(`${hinweis} Hier kommt $${wert}$ heraus.`),
  ];
  return gespraech(a, {
    titel: "Was kommt zuerst?",
    gegeben: `$${term}$`,
    vorwissen: ["Klammern zuerst", "Punkt vor Strich", "Sonst von links nach rechts"],
    merkzettel: [{ begriff: "Reihenfolge", text: "Klammern, dann Mal und geteilt, dann Plus und Minus. Gleichrangiges von links nach rechts." }],
    selbst: [fz(a, "x", letzte, "Ergebnis")],
    hefteintrag: zeilen.map((t, i) => `$${i ? "= " : ""}${t}$`).join("\n\n"),
    rueckblick: {
      titel: "Schritt für Schritt",
      frage: `Wie rechnet man $${term}$?`,
      schritte: ops.map((o, i) => ({ kurz: i === 0 ? "Zuerst" : i === ops.length - 1 ? "Zum Schluss" : "Dann", text: `$${o.tex} = ${o.wert}$` })),
      einsicht: hinweis,
      mitnehmen: "Vor jedem Schritt frage ich: Klammer? Punkt vor Strich? Sonst von links nach rechts. Dann schreibe ich die ganze Zeile neu.",
    },
    geogebra: z.fertig(sicht), schritte,
  });
};

/* ================= 4 · Geschickt rechnen ================= */
BAU["n-vorteil"] = (a) => ({ paar: vorteilPaar, mal: vorteilMal, fast: vorteilFast, aus: vorteilAus })[a.sok.v](a);

function vorteilGespraech(a, o) {
  const z = Zeichnung(), sicht = zeilenZ(z, o.zeilen);
  return gespraech(a, {
    titel: o.titel, gegeben: `$${o.zeilen[0]}$`,
    vorwissen: o.vorwissen, merkzettel: o.merkzettel,
    selbst: [fz(a, "x", "ergebnis", "Ergebnis")],
    hefteintrag: o.zeilen.map((t, i) => `$${i ? "= " : ""}${t}$`).join("\n\n") + (o.notiz ? `\n\n${o.notiz}` : ""),
    rueckblick: o.rueckblick, geogebra: z.fertig(sicht), schritte: o.schritte,
  });
}

function vorteilPaar(a) {
  const { a: x, b, c, k } = a.sok, s = x + b + c;
  return vorteilGespraech(a, {
    titel: "Paare bilden",
    zeilen: [`${x} + ${b} + ${c}`, `(${x} + ${c}) + ${b}`, `${k} + ${b}`, `${s}`],
    vorwissen: ["Beim Plus darf man tauschen", "Glatte Zahlen: 100, 200, …"],
    merkzettel: [{ begriff: "Tauschen", text: "Beim Plus darfst du die Zahlen tauschen und beliebig zusammenfassen." }],
    notiz: "Tauschen und Paare bilden, die eine glatte Zahl ergeben.",
    rueckblick: {
      titel: "Erst das passende Paar",
      frage: `Wie rechnet man ${x} + ${b} + ${c} geschickt?`,
      schritte: [
        { kurz: "Paar suchen", text: `${x} und ${c} ergeben zusammen ${k}: Die Einer ${x % 10} und ${c % 10} ergeben 10.` },
        { kurz: "Tauschen", text: `$(${x} + ${c}) + ${b}$` },
        { kurz: "Rechnen", text: `$${k} + ${b} = ${s}$` },
      ],
      einsicht: "Beim Plus ist die Reihenfolge egal. Darum darf ich mir die bequemste aussuchen.",
      mitnehmen: "Ich suche zuerst Zahlen, deren Einer zusammen 10 ergeben.",
    },
    schritte: [
      anfang(`Wir rechnen [[diese Summe|zeile0]] geschickt. Beim Plus darfst du die Zahlen tauschen.`),
      { id: "paar", typ: "wahl", text: "Welche zwei Zahlen ergeben zusammen eine glatte Zahl?",
        optionen: [{ text: `$${x} + ${c}$`, richtig: true },
          { text: `$${x} + ${b}$`, hinweis: `$${x} + ${b} = ${x + b}$. Das ist nicht glatt.` },
          { text: `$${b} + ${c}$`, hinweis: `$${b} + ${c} = ${b + c}$. Das ist nicht glatt.` }],
        tipps: ["Schau auf die Einer: Sie müssen zusammen 10 ergeben."], richtig: `${lob()} Also tauschen wir.`, zeigeNachRichtig: ["zeile1"] },
      { id: "summe", typ: "zahl", text: `Wie viel ist $${x} + ${c}$?`, loesung: k, toleranz: GANZ, falsch: "Rechne die beiden Zahlen zusammen.",
        tipps: [`Einer: $${x % 10} + ${c % 10} = 10$.`], richtig: `${lob()} Eine glatte ${k}.`, zeigeNachRichtig: ["zeile2"] },
      { id: "ergebnis", typ: "zahl", text: `Und $${k} + ${b}$?`, loesung: s, toleranz: GANZ, falsch: "Zur glatten Zahl kommt die übrige Zahl dazu.",
        fehler: fe(a, "x", s), tipps: [`$${k} + ${b}$`], richtig: `${lob()} $${x} + ${b} + ${c} = ${s}$.`, zeigeNachRichtig: ["zeile3"] },
      schluss("Beim Plus darfst du tauschen. Bilde zuerst Paare, die eine glatte Zahl ergeben."),
    ],
  });
}

function vorteilMal(a) {
  const { p, q, k, vorn } = a.sok, s = p * q * k;
  const term = vorn ? `${p} \\cdot ${k} \\cdot ${q}` : `${q} \\cdot ${k} \\cdot ${p}`;
  return vorteilGespraech(a, {
    titel: "Geschickt malnehmen",
    zeilen: [term, `(${p} \\cdot ${q}) \\cdot ${k}`, `${gT(p * q)} \\cdot ${k}`, gT(s)],
    vorwissen: ["Beim Mal darf man tauschen", `$${p} \\cdot ${q} = ${gT(p * q)}$`],
    merkzettel: [{ begriff: "Tauschen", text: "Beim Mal darfst du die Zahlen tauschen und beliebig zusammenfassen." }],
    rueckblick: {
      titel: "Erst das runde Paar",
      frage: `Wie rechnet man ${vorn ? `${p} · ${k} · ${q}` : `${q} · ${k} · ${p}`} geschickt?`,
      schritte: [
        { kurz: "Paar suchen", text: `$${p} \\cdot ${q} = ${gT(p * q)}$ ist eine glatte Zahl.` },
        { kurz: "Tauschen", text: `$(${p} \\cdot ${q}) \\cdot ${k}$` },
        { kurz: "Rechnen", text: `$${gT(p * q)} \\cdot ${k} = ${gT(s)}$` },
      ],
      einsicht: "Beim Mal ist die Reihenfolge egal. Mit einer glatten Zahl wird der Rest ganz leicht.",
      mitnehmen: `Ich merke mir die runden Paare: 25 · 4, 50 · 2, 20 · 5, 125 · 8.`,
    },
    schritte: [
      anfang(`Wir rechnen [[dieses Produkt|zeile0]] geschickt. Beim Mal darfst du die Zahlen tauschen.`),
      { id: "paar", typ: "wahl", text: "Welche zwei Zahlen ergeben malgenommen eine glatte Zahl?",
        optionen: [{ text: `$${p} \\cdot ${q}$`, richtig: true },
          { text: `$${p} \\cdot ${k}$`, hinweis: `$${p} \\cdot ${k} = ${gT(p * k)}$. Das ist mühsam und nicht glatt.` },
          { text: `$${k} \\cdot ${q}$`, hinweis: `$${k} \\cdot ${q} = ${gT(k * q)}$. Damit wird es nicht leichter.` }],
        tipps: ["Denk an 25 · 4 = 100."], richtig: `${lob()} Also tauschen wir.`, zeigeNachRichtig: ["zeile1"] },
      { id: "produkt", typ: "zahl", text: `Wie viel ist $${p} \\cdot ${q}$?`, loesung: p * q, toleranz: GANZ, tausender: true, falsch: "Rechne die beiden Zahlen mal.",
        tipps: [`$${p} \\cdot ${q}$`], richtig: `${lob()} Eine glatte Zahl.`, zeigeNachRichtig: ["zeile2"] },
      { id: "ergebnis", typ: "zahl", text: `Und $${gT(p * q)} \\cdot ${k}$?`, loesung: s, toleranz: GANZ, tausender: true, falsch: `Hänge an ${k} die Nullen an.`,
        fehler: fe(a, "x", s), tipps: [`$${k} \\cdot ${gT(p * q)}$: ${k} mit ${String(p * q).length - 1} Nullen.`], richtig: `${lob()} Das ist $${gT(s)}$.`, zeigeNachRichtig: ["zeile3"] },
      schluss("Beim Mal darfst du tauschen. Fasse zuerst die Zahlen zusammen, die eine glatte Zahl ergeben."),
    ],
  });
}

function vorteilFast(a) {
  const { m, basis, j, minus, k } = a.sok, sg = minus ? "-" : "+", sgW = minus ? "−" : "+", s = k * m;
  return vorteilGespraech(a, {
    titel: "Fast eine glatte Zahl",
    zeilen: [`${k} \\cdot ${gT(m)}`, `${k} \\cdot ${gT(basis)} ${sg} ${k} \\cdot ${j}`, `${gT(k * basis)} ${sg} ${k * j}`, gT(s)],
    vorwissen: [`$${gT(m)} = ${gT(basis)} ${sg} ${j}$`, "Malnehmen mit 100 oder 1 000"],
    merkzettel: [{ begriff: "Verteilen", text: `$${k} \\cdot (${gT(basis)} ${sg} ${j}) = ${k} \\cdot ${gT(basis)} ${sg} ${k} \\cdot ${j}$: Die ${k} gilt für beide Zahlen.` }],
    rueckblick: {
      titel: "Der kleine Umweg",
      frage: `Wie rechnet man ${k} · ${gW(m)} im Kopf?`,
      schritte: [
        { kurz: "Zerlegen", text: `$${gT(m)} = ${gT(basis)} ${sg} ${j}$` },
        { kurz: "Verteilen", text: `$${k} \\cdot ${gT(basis)} ${sg} ${k} \\cdot ${j}$` },
        { kurz: "Rechnen", text: `$${gT(k * basis)} ${sg} ${k * j} = ${gT(s)}$` },
      ],
      einsicht: `Die ${k} gilt für beide Teile. Darum wird auch die ${j} ${k}-mal ${minus ? "abgezogen" : "dazugezählt"}.`,
      mitnehmen: "Liegt eine Zahl nah an einer glatten Zahl, rechne ich mit der glatten Zahl und korrigiere danach.",
    },
    schritte: [
      anfang(`Wir rechnen [[diese Aufgabe|zeile0]] im Kopf. ${gW(m)} liegt ganz nah bei ${gW(basis)}. Das nutzen wir.`),
      { id: "zerlegen", typ: "wahl", text: `Wie schreibst du ${gW(m)} mit ${gW(basis)}?`,
        optionen: [{ text: `$${gT(basis)} ${sg} ${j}$`, richtig: true },
          { text: `$${gT(basis)} ${minus ? "+" : "-"} ${j}$`, hinweis: `Das ergibt ${gW(minus ? basis + j : basis - j)}. ${gW(m)} ist ${minus ? "kleiner" : "größer"} als ${gW(basis)}.` }],
        tipps: [`Ist ${gW(m)} größer oder kleiner als ${gW(basis)}?`], richtig: `${lob()} $${gT(m)} = ${gT(basis)} ${sg} ${j}$.` },
      { id: "verteilen", typ: "wahl", text: `Nun heißt die Aufgabe $${k} \\cdot (${gT(basis)} ${sg} ${j})$. Was bedeutet das?`,
        optionen: [{ text: `$${k} \\cdot ${gT(basis)} ${sg} ${k} \\cdot ${j}$`, richtig: true },
          { text: `$${k} \\cdot ${gT(basis)} ${sg} ${j}$`, hinweis: `Die ${k} gilt für beide Zahlen in der Klammer. Auch die ${j} wird ${k}-mal genommen.` }],
        tipps: [`${k}-mal ${gW(m)} heißt: ${k}-mal ${gW(basis)} und ${k}-mal ${j} ${minus ? "weniger" : "mehr"}.`], richtig: `${lob()} So steht es in der [[Zeile|zeile1]].`, zeigeNachRichtig: ["zeile1"] },
      { id: "basis", typ: "zahl", text: `Wie viel ist $${k} \\cdot ${gT(basis)}$?`, loesung: k * basis, toleranz: GANZ, tausender: true, falsch: "Rechne erst ohne Nullen, dann hänge sie an.",
        tipps: [`$${k} \\cdot ${gT(basis)}$`], richtig: `${lob()}` },
      { id: "klein", typ: "zahl", text: `Und $${k} \\cdot ${j}$?`, loesung: k * j, toleranz: GANZ, falsch: "Das kleine Einmaleins hilft.",
        tipps: [`$${k} \\cdot ${j}$`], richtig: `${lob()} Das ${minus ? "ziehen wir ab" : "zählen wir dazu"}.`, zeigeNachRichtig: ["zeile2"] },
      { id: "ergebnis", typ: "zahl", text: `Und $${gT(k * basis)} ${sg} ${k * j}$?`, loesung: s, toleranz: GANZ, tausender: true, falsch: `Rechne ${gW(k * basis)} ${sgW} ${k * j}.`,
        fehler: fe(a, "x", s), tipps: [`$${gT(k * basis)} ${sg} ${k * j}$`], richtig: `${lob()} $${k} \\cdot ${gT(m)} = ${gT(s)}$.`, zeigeNachRichtig: ["zeile3"] },
      schluss(`Liegt eine Zahl nah an einer glatten Zahl, rechnest du mit der glatten Zahl. Die ${k} gilt dabei für beide Teile.`),
    ],
  });
}

function vorteilAus(a) {
  const { a: f, b, c, s, minus } = a.sok, sg = minus ? "-" : "+", w = f * s;
  return vorteilGespraech(a, {
    titel: "Ausklammern",
    zeilen: [`${f} \\cdot ${b} ${sg} ${f} \\cdot ${c}`, `${f} \\cdot (${b} ${sg} ${c})`, `${f} \\cdot ${s}`, gT(w)],
    vorwissen: ["Verteilen: $a \\cdot (b + c) = a \\cdot b + a \\cdot c$"],
    merkzettel: [{ begriff: "Ausklammern", text: "Steht in beiden Produkten derselbe Faktor, darfst du ihn vor die Klammer ziehen." }],
    rueckblick: {
      titel: "Der gemeinsame Faktor",
      frage: `Wie rechnet man ${f} · ${b} ${minus ? "−" : "+"} ${f} · ${c} geschickt?`,
      schritte: [
        { kurz: "Gemeinsam", text: `In beiden Produkten steht die ${f}.` },
        { kurz: "Ausklammern", text: `$${f} \\cdot (${b} ${sg} ${c}) = ${f} \\cdot ${s}$` },
        { kurz: "Rechnen", text: `$${f} \\cdot ${s} = ${gT(w)}$` },
      ],
      einsicht: `${f}-mal ${b} ${minus ? "weniger" : "und"} ${f}-mal ${c} ist dasselbe wie ${f}-mal ${s}.`,
      mitnehmen: "Ich suche den Faktor, der in beiden Produkten vorkommt, und ziehe ihn vor die Klammer.",
    },
    schritte: [
      anfang(`Wir rechnen [[diese Aufgabe|zeile0]] geschickt. Sieh dir die beiden Produkte genau an.`),
      { id: "faktor", typ: "wahl", text: "Welcher Faktor steht in beiden Produkten?",
        optionen: [{ text: `$${f}$`, richtig: true },
          { text: `$${b}$`, hinweis: `Die ${b} steht nur im ersten Produkt.` },
          { text: `$${c}$`, hinweis: `Die ${c} steht nur im zweiten Produkt.` }],
        tipps: ["Welche Zahl kommt zweimal vor?"], richtig: `${lob()} Die ${f} ziehen wir vor die Klammer.`, zeigeNachRichtig: ["zeile1"] },
      { id: "klammer", typ: "zahl", text: `Wie viel ist $${b} ${sg} ${c}$?`, loesung: s, toleranz: GANZ, falsch: "Rechne nur die Klammer.",
        tipps: [`$${b} ${sg} ${c}$`], richtig: `${lob()} Eine glatte ${s}.`, zeigeNachRichtig: ["zeile2"] },
      { id: "ergebnis", typ: "zahl", text: `Und $${f} \\cdot ${s}$?`, loesung: w, toleranz: GANZ, tausender: true, falsch: "Rechne erst ohne die Null, dann hänge sie an.",
        fehler: fe(a, "x", w), tipps: [`$${f} \\cdot ${s}$`], richtig: `${lob()} Das ist $${gT(w)}$.`, zeigeNachRichtig: ["zeile3"] },
      schluss("Steht in beiden Produkten derselbe Faktor, ziehst du ihn vor die Klammer und rechnest die Klammer zuerst."),
    ],
  });
}

/* ================= 5 · Schriftlich multiplizieren ================= */
BAU["n-schriftlich"] = (a) => {
  const { a: x, b, t, u, ue, erg, mitUe } = a.sok;
  const z = Zeichnung(), s = schriftZ(z, x, b, ue);
  const ra = rund(x, 2), rb = rund(b, 1);
  const selbst = [];
  if (mitUe) selbst.push(fz(a, "ue", "ueber", "Überschlag"));
  selbst.push(fz(a, "t1", "zehner", `$${x} \\cdot ${t}$`), fz(a, "t2", "einer", `$${x} \\cdot ${u}$`), fz(a, "erg", "summe", "Ergebnis"));
  const e0 = x % 10;
  return gespraech(a, {
    titel: "Schriftlich malnehmen",
    gegeben: `$${x} \\cdot ${b}$`,
    vorwissen: ["Kleines Einmaleins", "Schriftlich addieren"],
    merkzettel: [{ begriff: "Zehnerzeile", text: "Die Zeile mit der Zehnerziffer rückt eine Stelle nach links, denn sie zählt Zehner." }],
    selbst,
    hefteintrag: `$${x} \\cdot ${b}$\n\nÜberschlag: $${ra} \\cdot ${rb} = ${gT(ue)}$\n\n$${x} \\cdot ${t} = ${gT(x * t)}$ (eine Stelle nach links)\n\n$${x} \\cdot ${u} = ${gT(x * u)}$\n\n$${gT(x * t * 10)} + ${gT(x * u)} = ${gT(erg)}$`,
    rueckblick: {
      titel: "Zwei Zeilen und eine Summe",
      frage: `Wie rechnet man ${x} · ${b} schriftlich?`,
      schritte: [
        { kurz: "Schätzen", text: `$${ra} \\cdot ${rb} = ${gT(ue)}$` },
        { kurz: "Zehner", text: `$${x} \\cdot ${t} = ${gT(x * t)}$, eine Stelle nach links gerückt.` },
        { kurz: "Einer", text: `$${x} \\cdot ${u} = ${gT(x * u)}$` },
        { kurz: "Addieren", text: `$${gT(x * t * 10)} + ${gT(x * u)} = ${gT(erg)}$, passt zum Überschlag.` },
      ],
      einsicht: `Die ${t} in ${b} bedeutet ${t * 10}. Darum rückt ihre Zeile eine Stelle nach links: Das ersetzt die Null.`,
      mitnehmen: "Ich schätze zuerst, rechne dann Zeile für Zeile, merke mir die Überträge und vergleiche am Ende mit dem Überschlag.",
    },
    geogebra: z.fertig(s.sicht),
    schritte: [
      anfang(`Wir rechnen [[die Aufgabe|${[...s.fakA, "malZeichen", ...s.fakB].join(",")}]] $${x} \\cdot ${b}$ schriftlich. Zuerst schätzen wir, wie groß das Ergebnis wird.`),
      { id: "ueber", typ: "zahl", text: `Runde ${x} auf Hunderter und ${b} auf Zehner. Was ergibt der Überschlag?`,
        loesung: ue, toleranz: GANZ, tausender: true, falsch: `$${ra} \\cdot ${rb}$`,
        fehler: mitUe ? fe(a, "ue", ue) : fl([[erg, "Das ist schon das genaue Ergebnis. Beim Überschlag rundest du zuerst."]], ue),
        tipps: [`${x} ≈ ${ra} und ${b} ≈ ${rb}.`, `$${ra} \\cdot ${rb}$`], richtig: `${lob()} Das Ergebnis wird ungefähr $${gT(ue)}$.`, zeigeNachRichtig: ["ueberText"] },
      { id: "zehner", typ: "zahl", text: `Nun die [[Zehnerziffer|ziffT]] ${t}. Wie viel ist $${x} \\cdot ${t}$?`,
        loesung: x * t, toleranz: GANZ, tausender: true, falsch: "Von rechts nach links, Ziffer für Ziffer, und die Überträge dazuzählen.",
        fehler: fe(a, "t1", x * t),
        tipps: [`Von rechts: $${e0} \\cdot ${t} = ${e0 * t}$. Schreib die Einer hin und merke dir die Zehner.`], richtig: `${lob()} $${x} \\cdot ${t} = ${gT(x * t)}$.` },
      { id: "lage", typ: "wahl", text: "Wo endet diese Zeile?",
        optionen: [{ text: `Unter der Zehnerziffer ${t}, eine Stelle weiter links`, richtig: true },
          { text: `Unter der Einerziffer ${u}, ganz rechts`, hinweis: `Die ${t} in ${b} steht für ${t * 10}. Darum zählt diese Zeile Zehner und rückt eine Stelle nach links.` },
          { text: "Ganz links, unter dem ersten Faktor", hinweis: "So weit nicht: Sie rückt nur eine Stelle nach links, bis unter die Zehnerziffer." }],
        tipps: [`Was bedeutet die ${t} in ${b}?`], richtig: `${lob()} So steht die [[Zehnerzeile|${s.zz.join(",")}]] richtig.`, zeigeNachRichtig: s.zz },
      { id: "einer", typ: "zahl", text: `Jetzt die [[Einerziffer|ziffU]] ${u}. Wie viel ist $${x} \\cdot ${u}$?`,
        loesung: x * u, toleranz: GANZ, tausender: true, falsch: "Von rechts nach links, Ziffer für Ziffer, und die Überträge dazuzählen.",
        fehler: fe(a, "t2", x * u),
        tipps: [`Von rechts: $${e0} \\cdot ${u} = ${e0 * u}$. Schreib die Einer hin und merke dir die Zehner.`], richtig: `${lob()} Diese [[Zeile|${s.ez.join(",")}]] steht rechtsbündig.`, zeigeNachRichtig: [...s.ez, "summenStrich"] },
      { id: "summe", typ: "zahl", text: "Addiere die beiden Zeilen. Was ergibt sich?",
        loesung: erg, toleranz: GANZ, tausender: true, falsch: "Addiere spaltenweise von rechts, so wie die Zeilen untereinander stehen.",
        fehler: fe(a, "erg", erg), tipps: [`$${gT(x * t * 10)} + ${gT(x * u)}$`], richtig: `${lob()} $${x} \\cdot ${b} = ${gT(erg)}$.`, zeigeNachRichtig: s.su },
      { id: "probe", typ: "wahl", text: `Passt $${gT(erg)}$ zum Überschlag $${gT(ue)}$?`,
        optionen: [{ text: "Ja, beide sind ungefähr gleich groß", richtig: true },
          { text: "Nein, sie müssten genau gleich sein", hinweis: "Der Überschlag ist nur ungefähr. Er zeigt, ob die Größe stimmt, und das tut sie hier." }],
        tipps: ["Ein Überschlag rundet. Er stimmt nie ganz genau."], richtig: `${lob()} Wäre die Zehnerzeile nicht gerückt, käme etwa $${gT(x * t + x * u)}$ heraus. Das hätte der Überschlag verraten.` },
      schluss("Erst schätzen, dann mit jeder Ziffer einzeln malnehmen. Die Zehnerzeile rückt eine Stelle nach links. Am Ende addieren und mit dem Überschlag vergleichen."),
    ],
  });
};

/* Gemischte Station nimmt den Baukasten ihrer Herkunft */
BAU["n-mix"] = (a) => BAU[a.herkunft](a);
})(typeof window !== "undefined" ? window : globalThis);
