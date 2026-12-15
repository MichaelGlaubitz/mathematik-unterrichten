/* =====================================================================
   SOKRATISCHER TRAINER · „Umfang und Flächeninhalt“ (Klasse 5)
   Baukästen je Station (f-…); Helfer aus sokrates-trainer.js.
   Die Stationen (trainer-bau/stationen_f.js) legen ihre Größen in  sok  ab.
   ===================================================================== */
(function (g) {
"use strict";
const S = g.TrainerSokrates;
if (!S) return;
const { BAU, frage, feld, fehlerAus, gespraech, Zeichnung, lob, GANZ } = S;

/* ---------- Zahlen und Einheiten ---------- */
const zg = (n) => (Math.abs(n) >= 10000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ") : String(n));   // im Text
const zt = (n) => (Math.abs(n) >= 10000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\\,") : String(n));      // in TeX
const et = (e) => (e.endsWith("²") ? `\\text{ ${e.slice(0, -1)}}^2` : `\\text{ ${e}}`);                           // Einheit in TeX
const q2 = (e) => (e === "a" || e === "ha" ? e : e + "²");
const m = (n, e) => `${zt(n)}${et(e)}`;                                                                           // Maß in TeX
const F = (wert, hinweis) => ({ wert, text: hinweis });                                                           // Fehlwert für fehlerAus
const fe = (liste, loesung) => fehlerAus(liste.filter((x) => x.wert >= 0), loesung, GANZ);
const frg = (a, id, ab, kurz) => frage(feld(a, id), ab, { tol: GANZ, kurz });

/* ---------- Zeichnungen (GeoGebra) ---------- */
const k3 = (x) => String(Math.round(x * 1000) / 1000);
const breite = (tex) => String(tex).replace(/\\text\{([^}]*)\}/g, "$1").replace(/\\[a-z]+/g, "x").replace(/[{}^_ ]|\\,/g, "").length * 0.21 + 0.1;
/* Beschriftung an einem Punkt: wo = unten | oben | rechts | links | mitte */
function marke(z, name, tex, x, y, wo, farbe = "creme", an = true) {
  const w = breite(tex);
  const [px, py] = wo === "unten" ? [x - w / 2, y - 0.62] : wo === "oben" ? [x - w / 2, y + 0.18] : wo === "rechts" ? [x + 0.2, y - 0.16] : wo === "links" ? [x - w - 0.45, y - 0.16] : [x - w / 2, y - 0.16];
  z.text(name, tex, px, py, farbe, an);
  return w;
}
/* Einheitentreppe als Reihe, nur der Ausschnitt um die beiden Einheiten.
   Namen: kastenJ, einheitJ, pfeilRunterJ/faktorRunterJ (unten, zur kleineren), pfeilRaufJ/faktorRaufJ (oben) */
function treppeZ(z, liste, iG, iK) {
  const von = Math.max(0, Math.min(iG, iK) - 1), bis = Math.min(liste.length - 1, Math.max(iG, iK) + 1);
  const teil = liste.slice(von, bis + 1), X = (j) => j * 2.4;
  const aktiv = (j) => j + von >= Math.min(iG, iK) && j + von <= Math.max(iG, iK);
  teil.forEach((u, j) => {
    z.liste(`kasten${j}`, [z.eck(X(j), 0, X(j) + 1.6, 1)], { farbe: aktiv(j) ? "gold" : "matt", dicke: 2, fuellung: aktiv(j) ? 0.35 : 0.1 }, true);
    marke(z, `einheit${j}`, et(u.e).replace(/^\\text\{ /, "\\text{"), X(j) + 0.8, 0.5, "mitte", aktiv(j) ? "hellgold" : "creme");
  });
  for (let j = 0; j < teil.length - 1; j++) {
    const f = Math.round(teil[j].w / teil[j + 1].w), an = aktiv(j) && aktiv(j + 1);
    z.obj(`pfeilRunter${j}`, `Vector((${k3(X(j) + 1.35)},-0.35),(${k3(X(j) + 2.65)},-0.35))`, { farbe: an ? "leucht" : "matt", dicke: an ? 4 : 2 }, true);
    marke(z, `faktorRunter${j}`, `\\cdot ${zt(f)}`, X(j) + 2, -0.45, "unten", an ? "leucht" : "matt", !an);
    z.obj(`pfeilRauf${j}`, `Vector((${k3(X(j) + 2.65)},1.35),(${k3(X(j) + 1.35)},1.35))`, { farbe: an ? "wasser" : "matt", dicke: an ? 4 : 2 }, true);
    marke(z, `faktorRauf${j}`, `:\\, ${zt(f)}`, X(j) + 2, 1.45, "oben", an ? "wasser" : "matt", !an);
  }
  const aktivePfeile = [];
  for (let j = 0; j < teil.length - 1; j++) if (aktiv(j) && aktiv(j + 1)) aktivePfeile.push(j);
  return { sicht: [-0.5, X(teil.length - 1) + 2.1, -1.55, 2.4], von, kasten: (i) => `kasten${i - von}`, aktivePfeile };
}
/* Rechteck a · b maßstabsgerecht. o = {unten, rechts, oben, links, mitte (TeX)}.
   Namen: innen, flaeche, reihe, kaestchen (nur bis 15 · 15), seiteUnten/Rechts/Oben/Links, randLinie, massUnten … */
function rechteckZ(z, a, b, o = {}) {
  const s = Math.min(7 / a, 4.4 / b), A = a * s, B = b * s;
  z.liste("innen", [z.eck(0, 0, A, B)], { farbe: "matt", dicke: 1, fuellung: 0.08 }, true);
  z.liste("flaeche", [z.eck(0, 0, A, B)], { farbe: "gold", dicke: 1, fuellung: 0.4 }, false);
  z.liste("reihe", [z.eck(0, 0, A, Math.max(s, 0.2))], { farbe: "wasser", dicke: 2, fuellung: 0.55 }, false);
  let gitter = false;
  if (a <= 15 && b <= 15 && Number.isInteger(a) && Number.isInteger(b)) {
    const lin = [];
    for (let i = 1; i < a; i++) lin.push(z.seg(i * s, 0, i * s, B));
    for (let j = 1; j < b; j++) lin.push(z.seg(0, j * s, A, j * s));
    if (lin.length) { z.liste("kaestchen", lin, { farbe: "matt", dicke: 1 }, false); gitter = true; }
  }
  z.liste("randLinie", [z.seg(0, 0, A, 0), z.seg(A, 0, A, B), z.seg(A, B, 0, B), z.seg(0, B, 0, 0)], { farbe: "leucht", dicke: 7 }, false);
  z.strecke("seiteUnten", 0, 0, A, 0, { farbe: "creme", dicke: 4 }, true);
  z.strecke("seiteRechts", A, 0, A, B, { farbe: "creme", dicke: 4 }, true);
  z.strecke("seiteOben", A, B, 0, B, { farbe: "creme", dicke: 4 }, true);
  z.strecke("seiteLinks", 0, B, 0, 0, { farbe: "creme", dicke: 4 }, true);
  let wl = 0, wr = 0, oben = 0.8;
  if (o.unten) marke(z, "massUnten", o.unten, A / 2, 0, "unten", "hellgold");
  if (o.rechts) wr = marke(z, "massRechts", o.rechts, A, B / 2, "rechts", "hellgold");
  if (o.oben) { marke(z, "massOben", o.oben, A / 2, B, "oben", "matt"); oben = 0.9; }
  if (o.links) wl = marke(z, "massLinks", o.links, 0, B / 2, "links", "matt");
  if (o.mitte) marke(z, "massMitte", o.mitte, A / 2, B / 2, "mitte", "creme");
  return { sicht: [-0.85 - wl, A + 0.6 + wr, -1.1, B + oben], gitter };
}
/* Ecken der zusammengesetzten Figuren (wie in stationen_f.js) */
function eckenVon(f) {
  if (f.form === "L") return [[0, 0], [f.W, 0], [f.W, f.r], [f.t, f.r], [f.t, f.H], [0, f.H]];
  if (f.form === "U") return [[0, 0], [f.W, 0], [f.W, f.H], [f.W - f.q, f.H], [f.W - f.q, f.H - f.d], [f.p, f.H - f.d], [f.p, f.H], [0, f.H]];
  return [[f.c, 0], [f.c + f.s, 0], [f.c + f.s, f.h2], [f.W, f.h2], [f.W, f.h2 + f.h1], [0, f.h2 + f.h1], [0, f.h2], [f.c, f.h2]];
}
const MASSE = { L: (f) => [[0, f.W], [1, f.r], [4, f.t], [5, f.H]], U: (f) => [[0, f.W], [3, f.d], [4, f.n, true], [7, f.H]], T: (f) => [[0, f.s], [1, f.h2], [3, f.h1], [4, f.W]] };
/* Namen: innen, umriss, randLinie, massK (Kanten), Teilflächen je Form */
function figurZ(z, f) {
  const pts = eckenVon(f), W = Math.max(...pts.map((p) => p[0])), H = Math.max(...pts.map((p) => p[1]));
  const s = Math.min(8 / W, 5 / H), P = (p) => [p[0] * s, p[1] * s];
  const segs = pts.map((p, i) => { const q = pts[(i + 1) % pts.length]; return z.seg(...P(p), ...P(q)); });
  z.obj("innen", `Polygon(${pts.map((p) => `(${k3(p[0] * s)},${k3(p[1] * s)})`).join(",")})`, { farbe: "matt", dicke: 1, fuellung: 0.1 }, true);
  const eck = (name, x0, y0, x1, y1, farbe, fuell) => z.liste(name, [z.eck(x0 * s, y0 * s, x1 * s, y1 * s)], { farbe, dicke: 3, fuellung: fuell }, false);
  if (f.form === "L") {
    eck("teilLinks", 0, 0, f.t, f.H, "gold", 0.4); eck("teilRechts", f.t, 0, f.W, f.r, "wasser", 0.45);
    z.liste("stufen", [z.seg(f.W * s, f.r * s, f.t * s, f.r * s), z.seg(f.t * s, f.r * s, f.t * s, f.H * s)], { farbe: "kupfer", dicke: 7 }, false);
  } else if (f.form === "U") {
    eck("ganz", 0, 0, f.W, f.H, "gold", 0.25); eck("luecke", f.p, f.H - f.d, f.W - f.q, f.H, "rot", 0.45);
    z.liste("lueckeSeiten", [z.seg((f.W - f.q) * s, f.H * s, (f.W - f.q) * s, (f.H - f.d) * s), z.seg(f.p * s, (f.H - f.d) * s, f.p * s, f.H * s)], { farbe: "kupfer", dicke: 7 }, false);
  } else {
    eck("balken", 0, f.h2, f.W, f.h2 + f.h1, "gold", 0.4); eck("steg", f.c, 0, f.c + f.s, f.h2, "wasser", 0.45);
  }
  z.liste("umriss", segs, { farbe: "creme", dicke: 4 }, true);
  z.liste("randLinie", segs, { farbe: "leucht", dicke: 7 }, false);
  let lx = 0, rx = 0;
  for (const [i, wert, innen] of MASSE[f.form](f)) {
    const A = pts[i], B = pts[(i + 1) % pts.length], sg = innen ? -1 : 1;
    const dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy), nx = sg * dy / len, ny = -sg * dx / len;
    const mx = (A[0] + B[0]) / 2 * s, my = (A[1] + B[1]) / 2 * s;
    const wo = nx > 0.5 ? "rechts" : nx < -0.5 ? "links" : ny > 0.5 ? "oben" : "unten";
    const w = marke(z, `mass${i}`, m(wert, f.e), mx, my, wo, "hellgold");
    if (wo === "rechts") rx = Math.max(rx, w); if (wo === "links") lx = Math.max(lx, w);
  }
  return { sicht: [-0.85 - lx, W * s + 0.6 + rx, -1.1, H * s + 0.9], s };
}

/* ================= 1 und 2 · Umrechnen ================= */
const LAENGE = [{ e: "km", w: 1e6 }, { e: "m", w: 1000 }, { e: "dm", w: 100 }, { e: "cm", w: 10 }, { e: "mm", w: 1 }];
const FLAECHE = [{ e: "km²", w: 1e12 }, { e: "ha", w: 1e10 }, { e: "a", w: 1e8 }, { e: "m²", w: 1e6 }, { e: "dm²", w: 1e4 }, { e: "cm²", w: 100 }, { e: "mm²", w: 1 }];

function umrechnen(a, flaeche) {
  const { art, g: gr, k, f, n, r, v } = a.sok;
  const liste = flaeche ? FLAECHE : LAENGE, iG = liste.findIndex((u) => u.e === gr), iK = liste.findIndex((u) => u.e === k);
  const stufen = iK - iG, zwei = flaeche && stufen === 2, mitte = liste[iG + 1].e;
  const z = Zeichnung(), T = treppeZ(z, liste, iG, iK);
  const kaesten = []; for (let i = iG; i <= iK; i++) kaesten.push(T.kasten(i));
  const runter = T.aktivePfeile.map((j) => `pfeilRunter${j}`).join(","), rauf = T.aktivePfeile.map((j) => `pfeilRauf${j}`).join(",");
  const faktorZeige = (art === "runter" || art === "gemischt" ? T.aktivePfeile.map((j) => `faktorRunter${j}`) : T.aktivePfeile.map((j) => `faktorRauf${j}`));
  const zurKleinen = art === "runter" || art === "gemischt";
  const gegeben = art === "gemischt" ? `$${m(n, gr)}\\;${m(r, k)}$` : art === "runter" ? `$${m(n, gr)}$` : `$${m(v, k)}$`;
  const was = flaeche ? "Fläche" : "Länge";
  const anderes = (x) => (flaeche ? (x === 10 || x === 1000 ? "Das ist eine Umrechnungszahl für Längen. Bei Flächen hat jede Stufe 100." : `Von ${gr} zu ${k} sind es zwei Stufen: 100 · 100.`)
    : `Zähle die [[Stufen|${runter}]] zwischen ${gr} und ${k}. ${f === 1000 && gr === "km" ? "Von km zu m ist es die einzige Stufe mit 1000." : "Jede Stufe zwischen mm und m hat 10."}`);
  const faktorFehler = (flaeche ? [10, 1000] : [10, 100, 1000]).filter((x) => x !== f).map((x) => F(x, anderes(x)));
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Wir rechnen ${gegeben} in ${art === "rauf" ? gr : art === "zerlegen" ? `${gr} und ${k}` : k} um.\n\nAuf der [[Einheitentreppe|${kaesten.join(",")}]] steht ${gr} links von ${k}. Links stehen die großen Einheiten.` },
    { id: "richtung", typ: "wahl", text: zurKleinen ? `Wir gehen von ${gr} zur kleineren Einheit ${k}. Was geschieht mit der Zahl?` : `Wir gehen von ${k} zur größeren Einheit ${gr}. Was geschieht mit der Zahl?`,
      optionen: zurKleinen ? [
        { text: `Sie wird größer, denn ${k} passt öfter hinein`, richtig: true },
        { text: `Sie wird kleiner, denn ${k} ist kleiner`, hinweis: `Eine kleine Einheit passt öfter hinein. In 1 ${gr} passen ${zg(f)} ${k}: ${zg(f)} ist mehr als 1.` },
        { text: "Sie bleibt gleich, nur die Einheit ändert sich", hinweis: "3 m und 3 cm sind ganz verschieden lang. Mit der Einheit ändert sich die Zahl." },
      ] : [
        { text: `Sie wird kleiner, denn in 1 ${gr} stecken viele ${k}`, richtig: true },
        { text: `Sie wird größer, denn ${gr} ist größer`, hinweis: `Eine große Einheit passt seltener hinein. ${zg(3 * f)} ${k} sind nur 3 ${gr}.` },
        { text: "Sie bleibt gleich, nur die Einheit ändert sich", hinweis: "300 cm und 300 m sind ganz verschieden lang. Mit der Einheit ändert sich die Zahl." },
      ],
      tipps: ["Denk an 1 m und 100 cm: dieselbe Länge, verschiedene Zahlen."],
      richtig: zurKleinen ? `${lob()} Darum nehmen wir mal, [[nach unten|${runter}]] auf der Treppe.` : `${lob()} Darum teilen wir, [[nach oben|${rauf}]] auf der Treppe.` },
  ];
  if (zwei) {
    schritte.push({ id: "faktor", typ: "zahl", text: `Erst eine Stufe: Wie viele ${mitte} sind 1 ${gr}?`, loesung: 100, toleranz: GANZ,
      falsch: "Bei Flächen ist jede Stufe 100.", fehler: fe([F(10, "Das ist die Umrechnungszahl für Längen. Ein Quadrat ist zehnmal so lang und zehnmal so breit: 10 · 10.")], 100),
      tipps: ["Bei Flächen ist jede Stufe gleich groß.", "10 · 10"], richtig: `${lob()} 1 ${gr} = 100 ${mitte}.` });
    schritte.push({ id: "faktor2", typ: "zahl", text: `Und wie viele ${k} sind dann 1 ${gr}? Das sind zwei Stufen.`, loesung: f, toleranz: GANZ, tausender: true,
      falsch: "Bei jeder Stufe wird noch einmal mit 100 malgenommen.", fehler: fe([F(200, "Nicht addieren: Jede Stufe nimmt mal 100. 100 · 100."), F(1000, "Hänge zweimal zwei Nullen an: 100 · 100.")], f),
      tipps: [`1 ${mitte} = 100 ${k}.`, "100 · 100"], richtig: `${lob()} 1 ${gr} = ${zg(f)} ${k}.`, zeigeNachRichtig: faktorZeige });
  } else {
    schritte.push({ id: "faktor", typ: "zahl", text: `Wie viele ${k} sind 1 ${gr}? Das ist die Umrechnungszahl.`, loesung: f, toleranz: GANZ, tausender: true,
      falsch: flaeche ? "Bei Flächen ist jede Stufe 100." : "Sieh auf die Pfeile zwischen den beiden Einheiten.",
      fehler: fe(faktorFehler, f), tipps: [flaeche ? "Ein Quadrat ist zehnmal so lang und zehnmal so breit." : `Wie viele Stufen liegen zwischen ${gr} und ${k}?`, flaeche ? "10 · 10" : stufen === 2 ? "10 · 10" : stufen === 3 ? "10 · 10 · 10" : gr === "km" ? "Von km zu m: 1000" : "10"],
      richtig: `${lob()} 1 ${gr} = ${zg(f)} ${k}.`, zeigeNachRichtig: faktorZeige });
  }
  const andereFaktoren = (flaeche ? [10, 1000] : [10, 100, 1000]).filter((x) => x !== f);
  if (art === "runter" || art === "gemischt") {
    schritte.push({ id: "mal", typ: "zahl", text: `Wie viele ${k} sind dann ${n} ${gr}?`, loesung: n * f, toleranz: GANZ, tausender: true,
      falsch: `Jedes der ${n} ${gr} sind ${zg(f)} ${k}.`, fehler: fe([F(n, "Die Zahl muss größer werden."), ...andereFaktoren.map((x) => F(n * x, `Die Umrechnungszahl ist ${zg(f)}.`))], n * f),
      tipps: [`${n} · ${zg(f)}`], richtig: `${lob()} ${n} ${gr} = ${zg(n * f)} ${k}.` });
  }
  if (art === "gemischt") {
    schritte.push({ id: "dazu", typ: "zahl", text: `Dazu kommen noch ${r} ${k}. Wie viele ${k} sind es zusammen?`, loesung: v, toleranz: GANZ, tausender: true,
      falsch: `Addiere: ${zg(n * f)} + ${r}.`, fehler: fe([F(Number(`${n}${r}`), `Nicht einfach ${n} und ${r} nebeneinanderschreiben: ${n} ${gr} sind ${zg(n * f)} ${k}, und ${r} ${k} kommen dazu.`), F(n * f, `Die ${r} ${k} fehlen noch.`), F(n + r, `${n} ist eine Zahl von ${gr}, nicht von ${k}.`)], v),
      tipps: [`${zg(n * f)} + ${r}`], richtig: `${lob()} ${n} ${gr} ${r} ${k} = ${zg(v)} ${k}.` });
  }
  if (art === "rauf") {
    schritte.push({ id: "teilen", typ: "zahl", text: `Wie oft passen ${zg(f)} ${k} in ${zg(v)} ${k}? So viele ${gr} sind es.`, loesung: n, toleranz: GANZ,
      falsch: `Teile: ${zg(v)} : ${zg(f)}.`, fehler: fe([F(v * f, "Malgenommen? Zur größeren Einheit wird die Zahl kleiner. Teile."), ...andereFaktoren.filter((x) => v % x === 0).map((x) => F(v / x, `Die Umrechnungszahl ist ${zg(f)}.`))], n),
      tipps: [`${zg(v)} : ${zg(f)}`, `Streiche bei ${zg(v)} so viele Nullen, wie ${zg(f)} hat.`], richtig: `${lob()} ${zg(v)} ${k} = ${n} ${gr}.` });
  }
  if (art === "zerlegen") {
    schritte.push({ id: "ganze", typ: "zahl", text: `Wie viele ganze ${gr} stecken in ${zg(v)} ${k}? Jedes ${gr} sind ${zg(f)} ${k}.`, loesung: n, toleranz: GANZ,
      falsch: `Wie oft passt ${zg(f)} ganz in ${zg(v)}?`, fehler: fe([F(Math.floor(v / 10), "Die Umrechnungszahl ist " + zg(f) + "."), F(Math.floor(v / 100), "Die Umrechnungszahl ist " + zg(f) + ".")], n),
      tipps: [`${n} · ${zg(f)} = ${zg(n * f)}, ${n + 1} · ${zg(f)} = ${zg((n + 1) * f)}.`], richtig: `${lob()} ${n} ganze ${gr}, das sind ${zg(n * f)} ${k}.` });
    schritte.push({ id: "rest", typ: "zahl", text: `Wie viele ${k} bleiben übrig?`, loesung: r, toleranz: GANZ,
      falsch: `Rechne ${zg(v)} − ${zg(n * f)}.`, fehler: fe([F(v - n, `Zieh ${zg(n * f)} ab, nicht nur ${n}.`)], r),
      tipps: [`${zg(v)} − ${zg(n * f)}`], richtig: `${lob()} ${zg(v)} ${k} = ${n} ${gr} ${r} ${k}.` });
  }
  const ergebnis = art === "rauf" ? `${n} ${gr}` : art === "zerlegen" ? `${n} ${gr} ${r} ${k}` : `${zg(v)} ${k}`;
  schritte.push({ id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Zur kleineren Einheit nehmen wir mal, zur größeren teilen wir. ${flaeche ? "Bei Flächen ist jede Stufe 100." : "Zwischen mm, cm, dm und m ist jede Stufe 10, von m zu km 1000."} Hier: ${ergebnis}. Schreibe dir den Hefteintrag ab.` });

  const heft = [`$1${et(gr)} = ${zt(f)}${et(k)}$`];
  if (art === "runter") heft.push(`$${m(n, gr)} = ${n} \\cdot ${zt(f)}${et(k)} = ${m(v, k)}$`);
  if (art === "gemischt") heft.push(`$${m(n, gr)}\\;${m(r, k)} = ${m(n * f, k)} + ${m(r, k)} = ${m(v, k)}$`);
  if (art === "rauf") heft.push(`$${m(v, k)} = ${zt(v)} : ${zt(f)}${et(gr)} = ${m(n, gr)}$`);
  if (art === "zerlegen") heft.push(`$${m(v, k)} = ${m(n * f, k)} + ${m(r, k)} = ${m(n, gr)}\\;${m(r, k)}$`);
  const selbst = art === "zerlegen" ? [frg(a, "g", "faktor", `ganze ${gr}`), frg(a, "k", "ganze", `übrige ${k}`)] : [frg(a, "x", "richtung", `${was} in ${art === "rauf" ? gr : k}`)];
  return gespraech(a, {
    titel: flaeche ? "Flächeneinheiten umrechnen" : "Längen umrechnen",
    gegeben,
    vorwissen: flaeche ? ["Flächeneinheiten: mm², cm², dm², m², a, ha, km²", "Mal 100: zwei Nullen anhängen"] : ["Längeneinheiten: mm, cm, dm, m, km", "Mal 10, 100, 1000: Nullen anhängen"],
    merkzettel: [{ begriff: "Umrechnungszahl", text: flaeche ? "Bei Flächen 100 von Stufe zu Stufe: 1 m² = 100 dm², 1 ha = 100 a." : "Bei Längen 10 von Stufe zu Stufe, von m zu km 1000: 1 m = 100 cm." }],
    selbst, hefteintrag: heft.join("\n\n"),
    rueckblick: {
      titel: "Kleine Einheit, große Zahl",
      frage: `Wie rechnet man ${gr} und ${k} ineinander um?`,
      schritte: [
        { kurz: "Richtung", text: zurKleinen ? `Von ${gr} zu ${k} geht es zur kleineren Einheit. Die Zahl wird größer.` : `Von ${k} zu ${gr} geht es zur größeren Einheit. Die Zahl wird kleiner.` },
        { kurz: "Umrechnungszahl", text: `1 ${gr} = ${zg(f)} ${k}.` },
        { kurz: "Rechnen", text: art === "rauf" ? `${zg(v)} : ${zg(f)} = ${n}.` : art === "zerlegen" ? `${zg(v)} ${k} sind ${n} ganze ${gr} und ${r} ${k} Rest.` : art === "gemischt" ? `${n} · ${zg(f)} + ${r} = ${zg(v)}.` : `${n} · ${zg(f)} = ${zg(v)}.` },
      ],
      einsicht: flaeche ? "Bei Flächen ist die Umrechnungszahl 100, weil Länge und Breite je zehnmal so groß werden." : "Je kleiner die Einheit, desto größer die Zahl. Die Länge selbst bleibt gleich.",
      mitnehmen: "Ich frage zuerst: größere oder kleinere Einheit? Dann nehme ich mal oder teile durch die Umrechnungszahl.",
    },
    geogebra: z.fertig(T.sicht), schritte,
  });
}
BAU["f-laengen"] = (a) => umrechnen(a, false);
BAU["f-einheiten"] = (a) => umrechnen(a, true);

/* ================= 3 · Rechteck und Quadrat ================= */
BAU["f-rechteck"] = (a) => {
  const { form, a: la, b, an, e, frage: was, umr, u, A } = a.sok;
  const quadrat = form === "quadrat", E2 = q2(e);
  const z = Zeichnung(), R = rechteckZ(z, la, b, { unten: umr ? m(an, "m") : m(la, e), rechts: m(b, e) });
  const mitU = was !== "A", mitA = was !== "u";
  const figur = quadrat ? `[[Quadrat|innen]]` : `[[Rechteck|innen]]`;
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Vor dir liegt ein ${figur}. Es ist ${umr ? `${an} m` : `${zg(la)} ${e}`} lang und ${zg(b)} ${e} breit.${quadrat ? " Alle vier Seiten sind gleich lang." : ""}\n\nWir suchen ${mitU && mitA ? "den Umfang und den Flächeninhalt" : mitU ? "den Umfang" : "den Flächeninhalt"}.` },
  ];
  if (umr) schritte.push({ id: "umrechnen", typ: "zahl", text: `Die [[Länge|seiteUnten]] steht in Metern, die [[Breite|seiteRechts]] in Zentimetern. So können wir nicht rechnen. Wie viele cm sind ${an} m?`,
    loesung: la, toleranz: GANZ, falsch: "1 m = 100 cm.", fehler: fe([F(an * 10, "1 m sind 100 cm, nicht 10 cm."), F(an, "Die Zahl muss größer werden: Zentimeter sind kleiner als Meter."), F(an * 1000, "1000 wären Millimeter.")], la),
    tipps: ["1 m = 100 cm", `${an} · 100`], richtig: `${lob()} Jetzt rechnen wir nur noch in cm: ${la} cm und ${b} cm.` });
  if (mitU) {
    schritte.push(
      { id: "umfangWas", typ: "wahl", text: "Was ist der Umfang?", optionen: [
        { text: "Die Länge des ganzen Randes, einmal herum", richtig: true },
        { text: "Die Fläche innen", hinweis: "Die Fläche innen ist der Flächeninhalt. Der Umfang ist eine Länge, man misst ihn in cm oder m." },
        { text: "Die längste Seite", hinweis: "Eine Seite allein ist noch nicht der ganze Weg um die Figur herum." }],
        tipps: ["Stell dir vor, eine Ameise läuft einmal am Rand entlang."], richtig: `${lob()} Das ist der [[Rand|randLinie]].`, zeigeNachRichtig: ["randLinie"] },
      { id: "laengen", typ: "zahl", text: `Die [[untere|seiteUnten]] und die [[obere Seite|seiteOben]] sind gleich lang. Wie lang sind beide zusammen, in ${e}?`,
        loesung: 2 * la, toleranz: GANZ, falsch: `Jede ist ${zg(la)} ${e} lang.`, fehler: fe([F(la, "Das ist eine Seite. Es sind zwei.")], 2 * la), tipps: [`${zg(la)} + ${zg(la)} = 2 · ${zg(la)}`], richtig: `${lob()} 2 · ${zg(la)} = ${zg(2 * la)} ${e}.` },
      { id: "breiten", typ: "zahl", text: `Und die [[linke|seiteLinks]] und die [[rechte Seite|seiteRechts]] zusammen?`,
        loesung: 2 * b, toleranz: GANZ, falsch: `Jede ist ${zg(b)} ${e} lang.`, fehler: fe([F(b, "Das ist eine Seite. Es sind zwei.")], 2 * b), tipps: [`2 · ${zg(b)}`], richtig: `${lob()} 2 · ${zg(b)} = ${zg(2 * b)} ${e}.` },
      { id: "umfang", typ: "zahl", text: `Wie lang ist dann der ganze [[Rand|randLinie]]? Das ist der Umfang.`,
        loesung: u, toleranz: GANZ, tausender: true, falsch: "Addiere die beiden Zwischenergebnisse.",
        fehler: fe([F(la + b, "Das sind nur zwei Seiten. Der Rand hat vier."), F(A, "Das ist der Flächeninhalt. Für den Umfang addierst du die Seiten.")], u),
        tipps: [`${zg(2 * la)} + ${zg(2 * b)}`], richtig: `${lob()} u = ${zg(u)} ${e}.` });
  }
  if (mitA) {
    schritte.push(
      { id: "flaecheWas", typ: "wahl", text: "Was misst der Flächeninhalt?", optionen: [
        { text: `Wie viele Quadrate von 1 ${E2} hineinpassen`, richtig: true },
        { text: "Wie lang der Rand ist", hinweis: "Das ist der Umfang. Der Flächeninhalt misst die Fläche innen." },
        { text: "Wie lang die längste Seite ist", hinweis: "Eine Seite ist eine Länge. Der Flächeninhalt zählt Quadrate." }],
        tipps: [`Denk an Fliesen von 1 ${E2}.`], richtig: R.gitter ? `${lob()} So sieht das aus: [[lauter kleine Quadrate|kaestchen]].` : `${lob()} Wir zählen die Quadrate Reihe für Reihe.`, zeigeNachRichtig: R.gitter ? ["kaestchen"] : [] },
      { id: "reihe", typ: "zahl", text: `Wie viele Quadrate von 1 ${E2} passen in die [[unterste Reihe|reihe]]?`, zeige: ["reihe"],
        loesung: la, toleranz: GANZ, falsch: `Die Reihe ist so lang wie die untere Seite.`, fehler: fe([F(b, "Das ist die Breite. Die Reihe liegt entlang der unteren Seite.")], la), tipps: [`Die untere Seite ist ${zg(la)} ${e} lang.`], richtig: `${lob()} Eine Reihe hat ${zg(la)} Quadrate.` },
      { id: "reihen", typ: "zahl", text: `Wie viele solche Reihen liegen übereinander?`,
        loesung: b, toleranz: GANZ, falsch: "So viele, wie die Seite hoch ist.", fehler: quadrat ? [] : fe([F(la, "Das ist die Länge einer Reihe. Wie viele Reihen passen in die Höhe?")], b), tipps: [`Die rechte Seite ist ${zg(b)} ${e} lang.`], richtig: `${lob()} ${zg(b)} Reihen.` },
      { id: "flaeche", typ: "zahl", text: `Wie viele Quadrate sind es zusammen? Das ist der Flächeninhalt in ${E2}.`,
        loesung: A, toleranz: GANZ, tausender: true, falsch: "Reihen mal Quadrate je Reihe.",
        fehler: fe([F(la + b, "Nicht addieren: Es sind " + zg(b) + " Reihen mit je " + zg(la) + " Quadraten."), F(u, "Das ist der Umfang."), F(2 * la * b, "Jedes Quadrat nur einmal zählen.")], A),
        tipps: [`${zg(la)} · ${zg(b)}`], richtig: `${lob()} A = ${zg(la)} · ${zg(b)} = ${zg(A)} ${E2}.`, zeigeNachRichtig: ["flaeche"] });
  }
  schritte.push({ id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Der Umfang ist der Weg einmal herum, ${quadrat ? "u = 4 · a" : "u = 2 · a + 2 · b"}. Der Flächeninhalt zählt Quadrate, ${quadrat ? "A = a · a" : "A = a · b"}. Erst alles in eine Einheit bringen. Schreibe dir den Hefteintrag ab.` });
  const heft = [];
  if (umr) heft.push(`$${m(an, "m")} = ${m(la, "cm")}$`);
  if (mitU) heft.push(quadrat ? `$u = 4 \\cdot ${m(la, e)} = ${m(u, e)}$` : `$u = 2 \\cdot ${zt(la)} + 2 \\cdot ${zt(b)} = ${zt(2 * la)} + ${zt(2 * b)} = ${m(u, e)}$`);
  if (mitA) heft.push(`$A = ${zt(la)} \\cdot ${zt(b)} = ${m(A, E2)}$`);
  const selbst = [];
  if (mitU) selbst.push(frg(a, "u", umr ? "umrechnen" : "umfangWas", `Umfang in ${e}`));
  if (mitA) selbst.push(frg(a, "A", umr ? "umrechnen" : "flaecheWas", `Flächeninhalt in ${E2}`));
  return gespraech(a, {
    titel: quadrat ? "Umfang und Fläche des Quadrats" : "Umfang und Fläche des Rechtecks",
    gegeben: umr ? `$a = ${m(an, "m")}$, $b = ${m(b, "cm")}$` : `$a = ${m(la, e)}$, $b = ${m(b, e)}$`,
    vorwissen: ["Rechteck: gegenüberliegende Seiten sind gleich lang", "Einheitsquadrat: 1 cm lang und 1 cm breit, also 1 cm²"],
    merkzettel: [{ begriff: "Umfang", text: "Länge des Randes: $u = 2 \\cdot a + 2 \\cdot b$" }, { begriff: "Flächeninhalt", text: "Anzahl der Einheitsquadrate: $A = a \\cdot b$" }],
    selbst, hefteintrag: heft.join("\n\n"),
    rueckblick: {
      titel: "Rand oder Fläche?",
      frage: "Was unterscheidet Umfang und Flächeninhalt?",
      schritte: [
        ...(umr ? [{ kurz: "Eine Einheit", text: `${an} m = ${la} cm. Erst dann wird gerechnet.` }] : []),
        ...(mitU ? [{ kurz: "Umfang", text: `Der Rand hat zwei Längen und zwei Breiten: ${zg(2 * la)} + ${zg(2 * b)} = ${zg(u)} ${e}.` }] : []),
        ...(mitA ? [{ kurz: "Flächeninhalt", text: `${zg(b)} Reihen mit je ${zg(la)} Quadraten: ${zg(la)} · ${zg(b)} = ${zg(A)} ${E2}.` }] : []),
      ],
      einsicht: "Der Umfang ist eine Länge, darum wird addiert. Der Flächeninhalt zählt Quadrate, darum wird malgenommen.",
      mitnehmen: "Ich achte auf die Einheit: cm für den Umfang, cm² für den Flächeninhalt.",
    },
    geogebra: z.fertig(R.sicht), schritte,
  });
};

/* ================= 4 · Die fehlende Seite ================= */
BAU["f-rueck"] = (a) => {
  const { art, a: la, b, A, u, e } = a.sok, E2 = q2(e), quadrat = art === "qA" || art === "qu";
  const z = Zeichnung();
  const R = art === "A" ? rechteckZ(z, la, b, { unten: m(la, e), rechts: "?", mitte: `A = ${m(A, E2)}` })
    : art === "u" ? rechteckZ(z, la, b, { unten: m(la, e), oben: m(la, e), rechts: "?", links: "?" })
      : rechteckZ(z, la, la, { unten: "?", rechts: "?", mitte: art === "qA" ? `A = ${m(A, E2)}` : `u = ${m(u, e)}` });
  const fallen = feld(a, "x").fallen;
  let schritte, heft, gegeben, rb;
  if (art === "A") {
    gegeben = `$A = ${m(A, E2)}$, $a = ${m(la, e)}$`;
    schritte = [
      { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Von diesem [[Rechteck|innen]] kennen wir den Flächeninhalt, ${zg(A)} ${E2}, und die [[Länge|seiteUnten]], ${zg(la)} ${e}. Die [[Breite|seiteRechts]] fehlt.` },
      { id: "formel", typ: "wahl", text: "Wie hängen Flächeninhalt und Seiten zusammen?", optionen: [
        { text: "A = Länge · Breite", richtig: true },
        { text: "A = Länge + Breite", hinweis: "Der Flächeninhalt zählt Quadrate: Reihen mal Quadrate je Reihe." },
        { text: "A = 2 · Länge + 2 · Breite", hinweis: "Das ist der Umfang, die Länge des Randes." }],
        tipps: ["Denk an die Reihen aus Einheitsquadraten."], richtig: `${lob()} Also ${zg(la)} · ? = ${zg(A)}.` },
      { id: "umkehren", typ: "wahl", text: `Es gilt ${zg(la)} · ? = ${zg(A)}. Wie findest du die fehlende Zahl?`, optionen: [
        { text: `${zg(A)} : ${zg(la)}`, richtig: true },
        { text: `${zg(A)} − ${zg(la)}`, hinweis: "Malnehmen macht man mit Teilen rückgängig, nicht mit Abziehen." },
        { text: `${zg(A)} · ${zg(la)}`, hinweis: "Dann wird die Zahl noch größer. Gesucht ist eine Zahl, die mit " + zg(la) + " malgenommen " + zg(A) + " ergibt." }],
        tipps: ["Welche Rechnung macht das Malnehmen rückgängig?"], richtig: `${lob()} Teilen macht das Malnehmen rückgängig.` },
      { id: "breite", typ: "zahl", text: `Wie breit ist das Rechteck, in ${e}?`, loesung: b, toleranz: GANZ, falsch: `Rechne ${zg(A)} : ${zg(la)}.`, fehler: fehlerAus(fallen, b, GANZ),
        tipps: [`${zg(A)} : ${zg(la)}`], richtig: `${lob()} b = ${zg(b)} ${e}.` },
      { id: "probe", typ: "zahl", text: `Mach die Probe: Was ergibt ${zg(la)} · ${zg(b)}?`, loesung: A, toleranz: GANZ, tausender: true, falsch: "Nimm die beiden Seiten mal.",
        tipps: [`${zg(la)} · ${zg(b)}`], richtig: `${lob()} Das ist genau der Flächeninhalt. Die Breite stimmt.`, zeigeNachRichtig: ["flaeche"] },
    ];
    heft = `$${zt(la)} \\cdot b = ${zt(A)}$\n\n$b = ${zt(A)} : ${zt(la)} = ${m(b, e)}$\n\nProbe: $${zt(la)} \\cdot ${zt(b)} = ${zt(A)}$`;
    rb = [{ kurz: "Formel", text: `A = Länge · Breite, also ${zg(la)} · ? = ${zg(A)}.` }, { kurz: "Umkehren", text: `Teilen macht das Malnehmen rückgängig: ${zg(A)} : ${zg(la)} = ${zg(b)}.` }, { kurz: "Probe", text: `${zg(la)} · ${zg(b)} = ${zg(A)}.` }];
  } else if (art === "u") {
    gegeben = `$u = ${m(u, e)}$, $a = ${m(la, e)}$`;
    schritte = [
      { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Der ganze [[Rand|randLinie]] dieses Rechtecks ist ${zg(u)} ${e} lang. Die [[Länge|seiteUnten]] ist ${zg(la)} ${e}. Wie breit ist es?`, zeige: ["randLinie"] },
      { id: "stuecke", typ: "wahl", text: "Aus welchen Stücken besteht der Rand?", optionen: [
        { text: "Aus zwei Längen und zwei Breiten", richtig: true },
        { text: "Aus einer Länge und einer Breite", hinweis: "Lauf einmal herum: unten, rechts, oben, links. Das sind vier Seiten." },
        { text: "Aus vier gleich langen Seiten", hinweis: "Vier gleiche Seiten hat nur das Quadrat." }],
        tipps: ["Zähle die Seiten beim Herumlaufen."], richtig: `${lob()} Unten und oben je eine Länge, links und rechts je eine Breite.` },
      { id: "laengen", typ: "zahl", text: `Wie lang sind die [[beiden Längen|seiteUnten,seiteOben]] zusammen?`, loesung: 2 * la, toleranz: GANZ, falsch: `2 · ${zg(la)}`,
        fehler: fe([F(la, "Das ist eine Länge. Es sind zwei.")], 2 * la), tipps: [`${zg(la)} + ${zg(la)}`], richtig: `${lob()} ${zg(2 * la)} ${e}.` },
      { id: "rest", typ: "zahl", text: `Wie viel bleibt dann für die [[beiden Breiten|seiteLinks,seiteRechts]]?`, loesung: u - 2 * la, toleranz: GANZ, falsch: `${zg(u)} − ${zg(2 * la)}`,
        fehler: fe([F(u - la, "Zieh beide Längen ab, nicht nur eine.")], u - 2 * la), tipps: [`${zg(u)} − ${zg(2 * la)}`], richtig: `${lob()} Beide Breiten zusammen sind ${zg(u - 2 * la)} ${e}.` },
      { id: "breite", typ: "zahl", text: `Wie lang ist eine Breite?`, loesung: b, toleranz: GANZ, falsch: "Die beiden Breiten sind gleich lang.",
        fehler: fe([F(u - 2 * la, "Das sind beide Breiten zusammen. Eine ist die Hälfte."), F(u / 2, "u : 2 ist eine Länge und eine Breite.")], b), tipps: [`${zg(u - 2 * la)} : 2`], richtig: `${lob()} b = ${zg(b)} ${e}.` },
      { id: "probe", typ: "zahl", text: `Probe: Was ergibt 2 · ${zg(la)} + 2 · ${zg(b)}?`, loesung: u, toleranz: GANZ, tausender: true, falsch: "Rechne erst die Malaufgaben, dann addiere.",
        tipps: [`${zg(2 * la)} + ${zg(2 * b)}`], richtig: `${lob()} Genau der Umfang. Die Breite stimmt.` },
    ];
    heft = `$2 \\cdot ${zt(la)} = ${zt(2 * la)}$\n\n$${zt(u)} - ${zt(2 * la)} = ${zt(u - 2 * la)}$\n\n$b = ${zt(u - 2 * la)} : 2 = ${m(b, e)}$`;
    rb = [{ kurz: "Rand", text: "Der Umfang besteht aus zwei Längen und zwei Breiten." }, { kurz: "Abziehen", text: `${zg(u)} − 2 · ${zg(la)} = ${zg(u - 2 * la)} bleiben für beide Breiten.` }, { kurz: "Halbieren", text: `${zg(u - 2 * la)} : 2 = ${zg(b)}.` }];
  } else if (art === "qA") {
    gegeben = `$A = ${m(A, E2)}$`;
    schritte = [
      { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Dieses [[Quadrat|innen]] hat den Flächeninhalt ${zg(A)} ${E2}. Wie lang ist eine Seite?` },
      { id: "formel", typ: "wahl", text: "Wie rechnet man den Flächeninhalt eines Quadrats?", optionen: [
        { text: "A = a · a", richtig: true },
        { text: "A = 4 · a", hinweis: "4 · a ist der Umfang, der Weg um die vier Seiten." },
        { text: "A = a + a", hinweis: "Der Flächeninhalt zählt Quadrate: a Reihen mit je a Quadraten." }],
        tipps: ["Ein Quadrat ist ein Rechteck mit gleich langen Seiten."], richtig: `${lob()} Wir suchen also eine Zahl, die mit sich selbst malgenommen ${zg(A)} ergibt.` },
      { id: "seite", typ: "zahl", text: `Welche Zahl mal sich selbst ergibt ${zg(A)}?`, loesung: la, toleranz: GANZ, falsch: "Probiere ein paar Malaufgaben mit zwei gleichen Zahlen.", fehler: fehlerAus(fallen, la, GANZ),
        tipps: [`Probiere: ${la - 1} · ${la - 1} = ${(la - 1) * (la - 1)}.`, `${la + 1} · ${la + 1} = ${(la + 1) * (la + 1)} ist schon zu viel.`], richtig: `${lob()} ${la} · ${la} = ${zg(A)}, also a = ${la} ${e}.`, zeigeNachRichtig: R.gitter ? ["kaestchen"] : [] },
    ];
    heft = `$a \\cdot a = ${zt(A)}$\n\n$${la} \\cdot ${la} = ${zt(A)}$, also $a = ${m(la, e)}$`;
    rb = [{ kurz: "Formel", text: "Beim Quadrat ist A = a · a." }, { kurz: "Suchen", text: `Gesucht ist die Zahl mit a · a = ${zg(A)}: ${la} · ${la} = ${zg(A)}.` }];
  } else {
    gegeben = `$u = ${m(u, e)}$`;
    schritte = [
      { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Der [[Rand|randLinie]] dieses Quadrats ist ${zg(u)} ${e} lang. Wie lang ist eine Seite?`, zeige: ["randLinie"] },
      { id: "stuecke", typ: "wahl", text: "Aus welchen Stücken besteht der Rand eines Quadrats?", optionen: [
        { text: "Aus vier gleich langen Seiten", richtig: true },
        { text: "Aus zwei gleich langen Seiten", hinweis: "Lauf einmal herum: unten, rechts, oben, links. Das sind vier." },
        { text: "Aus zwei Längen und zwei verschiedenen Breiten", hinweis: "Beim Quadrat sind Länge und Breite gleich." }],
        tipps: ["Zähle die Seiten."], richtig: `${lob()} Also 4 · a = ${zg(u)}.` },
      { id: "seite", typ: "zahl", text: `Wie lang ist eine Seite?`, loesung: la, toleranz: GANZ, falsch: `Teile ${zg(u)} in vier gleiche Teile.`, fehler: fehlerAus(fallen, la, GANZ),
        tipps: [`${zg(u)} : 4`], richtig: `${lob()} a = ${la} ${e}. Probe: 4 · ${la} = ${zg(u)}.` },
    ];
    heft = `$4 \\cdot a = ${m(u, e)}$\n\n$a = ${zt(u)} : 4 = ${m(la, e)}$`;
    rb = [{ kurz: "Rand", text: "Der Rand eines Quadrats sind vier gleich lange Seiten." }, { kurz: "Teilen", text: `${zg(u)} : 4 = ${la}.` }];
  }
  schritte.push({ id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Eine fehlende Seite findest du, indem du die Rechnung rückwärts gehst. ${art === "u" ? "Erst beide bekannten Seiten abziehen, dann halbieren." : art === "A" ? "Malnehmen wird zu Teilen." : art === "qA" ? "Suche die Zahl, die mit sich selbst malgenommen A ergibt." : "Der Umfang geteilt durch 4 ist eine Seite."} Schreibe dir den Hefteintrag ab.` });
  return gespraech(a, {
    titel: quadrat ? "Die Seite des Quadrats" : "Die fehlende Seite",
    gegeben,
    vorwissen: ["Rechteck: u = 2 · a + 2 · b, A = a · b", "Quadrat: u = 4 · a, A = a · a"],
    merkzettel: [{ begriff: "Rückwärts", text: "Teilen macht Malnehmen rückgängig, Abziehen macht Addieren rückgängig." }],
    selbst: [frg(a, "x", schritte[1].id, quadrat ? `Seitenlänge in ${e}` : `fehlende Seite in ${e}`)],
    hefteintrag: heft,
    rueckblick: {
      titel: "Die Rechnung rückwärts",
      frage: "Wie findet man eine Seite, wenn Fläche oder Umfang bekannt sind?",
      schritte: rb,
      einsicht: "Man schreibt die Formel hin, setzt ein, was man weiß, und rechnet rückwärts zur fehlenden Zahl.",
      mitnehmen: "Ich mache am Ende die Probe: Mit meiner Seite muss wieder der gegebene Wert herauskommen.",
    },
    geogebra: z.fertig(R.sicht), schritte,
  });
};

/* ================= 5 · Zusammengesetzte Figuren ================= */
BAU["f-zusammen"] = (a) => {
  const f = a.sok, e = f.e, E2 = q2(e), z = Zeichnung(), Fz = figurZ(z, f);
  const nurGegeben = MASSE[f.form](f).reduce((s, x) => s + x[1], 0);
  let schritte, heft, rb, gegeben, ersteId = "wie";
  if (f.form === "L") {
    const t1 = f.t * f.H, t2 = (f.W - f.t) * f.r;
    gegeben = `$${m(f.W, e)}$, $${m(f.H, e)}$, $${m(f.t, e)}$, $${m(f.r, e)}$`;
    schritte = [
      { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Diese [[Figur|innen]] hat die Form eines L. Für Rechtecke kennen wir die Formel, für ein L nicht. Also teilen wir die Figur.` },
      { id: "wie", typ: "wahl", text: "Wie zerlegen wir das L am besten?", optionen: [
        { text: "Senkrecht schneiden: ein hohes Rechteck links, ein flaches rechts", richtig: true },
        { text: "Schräg von Ecke zu Ecke schneiden", hinweis: "Dann entstehen Stücke mit schrägen Kanten. Für die kennen wir keine Formel." },
        { text: "Gar nicht: Breite mal Höhe der ganzen Figur", hinweis: "Dann zählst du das fehlende Stück oben rechts mit." }],
        tipps: ["Wir wollen zwei Rechtecke."], richtig: `${lob()} So entstehen zwei Rechtecke: [[links|teilLinks]] und [[rechts|teilRechts]].`, zeigeNachRichtig: ["teilLinks", "teilRechts"] },
      { id: "links", typ: "zahl", text: `Das [[linke Rechteck|teilLinks]] ist ${f.t} ${e} breit und ${f.H} ${e} hoch. Wie groß ist seine Fläche?`, loesung: t1, toleranz: GANZ,
        falsch: "Breite mal Höhe.", fehler: fe([F(f.t + f.H, "Für die Fläche wird malgenommen, nicht addiert.")], t1), tipps: [`${f.t} · ${f.H}`], richtig: `${lob()} ${t1} ${E2}.` },
      { id: "breiteRechts", typ: "zahl", text: `Das [[rechte Rechteck|teilRechts]] ist ${f.r} ${e} hoch. Wie breit ist es? Unten ist die ganze Figur ${f.W} ${e} breit.`, loesung: f.W - f.t, toleranz: GANZ,
        falsch: `Vom ganzen Boden gehören ${f.t} ${e} zum linken Teil.`, fehler: fe([F(f.W, "Das ist die ganze Figur. Ein Stück davon gehört zum linken Rechteck."), F(f.t, "Das ist das linke Rechteck.")], f.W - f.t),
        tipps: [`${f.W} − ${f.t}`], richtig: `${lob()} ${f.W} − ${f.t} = ${f.W - f.t} ${e}.` },
      { id: "rechts", typ: "zahl", text: `Wie groß ist die Fläche des [[rechten Rechtecks|teilRechts]]?`, loesung: t2, toleranz: GANZ,
        falsch: `${f.W - f.t} mal ${f.r}.`, fehler: fe([F(f.W * f.r, `So zählst du ein Stück doppelt. Das rechte Rechteck ist nur ${f.W - f.t} ${e} breit.`)], t2), tipps: [`${f.W - f.t} · ${f.r}`], richtig: `${lob()} ${t2} ${E2}.` },
      { id: "ganz", typ: "zahl", text: `Wie groß ist die ganze [[Figur|innen]]?`, loesung: f.A, toleranz: GANZ, falsch: "Addiere beide Teile.",
        fehler: fe([F(f.W * f.H, "Das ist das ganze große Rechteck, mit dem fehlenden Stück oben rechts.")], f.A), tipps: [`${t1} + ${t2}`], richtig: `${lob()} A = ${f.A} ${E2}.` },
    ];
    heft = `links: $${f.t} \\cdot ${f.H} = ${m(t1, E2)}$\n\nrechts: $(${f.W} - ${f.t}) \\cdot ${f.r} = ${f.W - f.t} \\cdot ${f.r} = ${m(t2, E2)}$\n\n$A = ${t1} + ${t2} = ${m(f.A, E2)}$`;
    rb = [{ kurz: "Zerlegen", text: "Ein senkrechter Schnitt teilt das L in zwei Rechtecke." }, { kurz: "Fehlende Kante", text: `Das rechte Rechteck ist ${f.W} − ${f.t} = ${f.W - f.t} ${e} breit.` }, { kurz: "Addieren", text: `${t1} + ${t2} = ${f.A} ${E2}.` }];
    if (f.mitU) {
      schritte.push(
        { id: "stufeWaag", typ: "zahl", text: `Nun der Umfang. Zwei Kanten der [[Stufe|stufen]] sind nicht beschriftet. Wie lang ist die waagerechte?`, zeige: ["stufen"], loesung: f.W - f.t, toleranz: GANZ,
          falsch: `Unten ${f.W} ${e}, oben ${f.t} ${e}. Die Stufe ist der Unterschied.`, fehler: fe([F(f.W, "Das ist die ganze untere Kante.")], f.W - f.t), tipps: [`${f.W} − ${f.t}`], richtig: `${lob()} ${f.W - f.t} ${e}.` },
        { id: "stufeSenk", typ: "zahl", text: "Und die senkrechte Kante der Stufe?", loesung: f.H - f.r, toleranz: GANZ,
          falsch: `Links ${f.H} ${e}, rechts ${f.r} ${e}. Die Stufe ist der Unterschied.`, fehler: fe([F(f.H, "Das ist die ganze linke Kante.")], f.H - f.r), tipps: [`${f.H} − ${f.r}`], richtig: `${lob()} ${f.H - f.r} ${e}.` },
        { id: "umfang", typ: "zahl", text: `Wie lang ist der ganze [[Rand|randLinie]]? Addiere alle sechs Kanten.`, loesung: f.u, toleranz: GANZ, falsch: "Lauf einmal herum und addiere jede Kante.",
          fehler: fe([F(nurGegeben, "Das sind nur die vier beschrifteten Kanten. Die Stufe fehlt.")], f.u),
          tipps: [`${f.W} + ${f.r} + ${f.W - f.t} + ${f.H - f.r} + ${f.t} + ${f.H}`], richtig: `${lob()} u = ${f.u} ${e}. Übrigens genau 2 · ${f.W} + 2 · ${f.H}: Die Stufe ist so lang wie die fehlende Ecke.`, zeigeNachRichtig: ["randLinie"] });
      heft += `\n\n$u = ${f.W} + ${f.r} + ${f.W - f.t} + ${f.H - f.r} + ${f.t} + ${f.H} = ${m(f.u, e)}$`;
      rb.push({ kurz: "Umfang", text: `Mit den beiden Stufenkanten ${f.W - f.t} und ${f.H - f.r}: u = ${f.u} ${e}.` });
    }
  } else if (f.form === "U") {
    const gz = f.W * f.H, lz = f.n * f.d;
    gegeben = `$${m(f.W, e)}$, $${m(f.H, e)}$, Lücke $${m(f.n, e)}$ breit, $${m(f.d, e)}$ tief`;
    schritte = [
      { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Diese [[Figur|innen]] hat die Form eines U. Oben fehlt ein Stück, die [[Lücke|luecke]].`, zeige: ["luecke"] },
      { id: "wie", typ: "wahl", text: "Hier hilft das Ergänzen. Was heißt das?", optionen: [
        { text: "Das große Rechteck ausrechnen und die Lücke abziehen", richtig: true },
        { text: "Die Lücke zum großen Rechteck dazuzählen", hinweis: "Die Lücke gehört nicht zur Figur. Sie muss weg." },
        { text: "Nur die Lücke ausrechnen", hinweis: "Die Lücke ist das, was fehlt. Gesucht ist die Figur." }],
        tipps: ["Stell dir vor, die Lücke wäre zugeschüttet."], richtig: `${lob()} Das [[große Rechteck|ganz]] minus die [[Lücke|luecke]].`, zeigeNachRichtig: ["ganz"] },
      { id: "gross", typ: "zahl", text: `Das [[große Rechteck|ganz]] ist ${f.W} ${e} breit und ${f.H} ${e} hoch. Wie groß ist seine Fläche?`, loesung: gz, toleranz: GANZ,
        falsch: "Breite mal Höhe.", fehler: fe([F(f.W + f.H, "Für die Fläche wird malgenommen.")], gz), tipps: [`${f.W} · ${f.H}`], richtig: `${lob()} ${gz} ${E2}.` },
      { id: "luecke", typ: "zahl", text: `Die [[Lücke|luecke]] ist ${f.n} ${e} breit und ${f.d} ${e} tief. Wie groß ist ihre Fläche?`, loesung: lz, toleranz: GANZ,
        falsch: "Auch die Lücke ist ein Rechteck.", fehler: fe([F(f.n + f.d, "Für die Fläche wird malgenommen.")], lz), tipps: [`${f.n} · ${f.d}`], richtig: `${lob()} ${lz} ${E2}.` },
      { id: "ganz", typ: "zahl", text: `Wie groß ist die [[Figur|innen]]?`, loesung: f.A, toleranz: GANZ, falsch: "Zieh die Lücke ab.",
        fehler: fe([F(gz + lz, "Die Lücke wird abgezogen, nicht dazugezählt."), F(gz, "Die Lücke muss noch weg.")], f.A), tipps: [`${gz} − ${lz}`], richtig: `${lob()} A = ${f.A} ${E2}.` },
    ];
    heft = `großes Rechteck: $${f.W} \\cdot ${f.H} = ${m(gz, E2)}$\n\nLücke: $${f.n} \\cdot ${f.d} = ${m(lz, E2)}$\n\n$A = ${gz} - ${lz} = ${m(f.A, E2)}$`;
    rb = [{ kurz: "Ergänzen", text: `Mit der Lücke wäre es ein Rechteck: ${f.W} · ${f.H} = ${gz} ${E2}.` }, { kurz: "Abziehen", text: `Die Lücke ${f.n} · ${f.d} = ${lz} ${E2} gehört nicht dazu.` }, { kurz: "Ergebnis", text: `${gz} − ${lz} = ${f.A} ${E2}.` }];
    if (f.mitU) {
      schritte.push(
        { id: "umRechteck", typ: "zahl", text: `Nun der Umfang. Um das [[große Rechteck|ganz]] herum wären es 2 · ${f.W} + 2 · ${f.H}. Wie viel ist das?`, loesung: 2 * f.W + 2 * f.H, toleranz: GANZ,
          falsch: "Erst die Malaufgaben, dann addieren.", fehler: fe([F(f.W + f.H, "Das sind nur zwei Seiten.")], 2 * f.W + 2 * f.H), tipps: [`${2 * f.W} + ${2 * f.H}`], richtig: `${lob()} ${2 * f.W + 2 * f.H} ${e}.` },
        { id: "umfang", typ: "zahl", text: `Bei der Lücke läuft der Rand [[hinein und wieder heraus|lueckeSeiten]], je ${f.d} ${e}. Wie lang ist der ganze [[Rand|randLinie]]?`, zeige: ["lueckeSeiten"], loesung: f.u, toleranz: GANZ,
          falsch: "Die beiden Seiten der Lücke kommen dazu.", fehler: fe([F(2 * f.W + 2 * f.H + f.d, "Es sind zwei Seiten der Lücke, links und rechts."), F(nurGegeben, "Das sind nur die beschrifteten Kanten.")], f.u),
          tipps: [`${2 * f.W + 2 * f.H} + 2 · ${f.d}`], richtig: `${lob()} u = ${f.u} ${e}.`, zeigeNachRichtig: ["randLinie"] });
      heft += `\n\n$u = 2 \\cdot ${f.W} + 2 \\cdot ${f.H} + 2 \\cdot ${f.d} = ${m(f.u, e)}$`;
      rb.push({ kurz: "Umfang", text: `Rund ums Rechteck ${2 * f.W + 2 * f.H} ${e}, dazu zweimal ${f.d} ${e} an der Lücke: ${f.u} ${e}.` });
    }
  } else {
    const ba = f.W * f.h1, st = f.s * f.h2;
    gegeben = `Balken $${m(f.W, e)}$ · $${m(f.h1, e)}$, Steg $${m(f.s, e)}$ · $${m(f.h2, e)}$`;
    schritte = [
      { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Diese [[Figur|innen]] hat die Form eines T. Für Rechtecke kennen wir die Formel. Also teilen wir das T.` },
      { id: "wie", typ: "wahl", text: "Wie zerlegen wir das T?", optionen: [
        { text: "In den Balken oben und den Steg darunter", richtig: true },
        { text: `In ein Rechteck ${f.W} ${e} breit und ${f.h1 + f.h2} ${e} hoch`, hinweis: "Dann zählst du links und rechts unter dem Balken Fläche mit, die nicht zum T gehört." },
        { text: "Gar nicht, wir zählen nur den Balken", hinweis: "Der Steg gehört auch zum T." }],
        tipps: ["Wir wollen Rechtecke, die genau das T bedecken."], richtig: `${lob()} Der [[Balken|balken]] und der [[Steg|steg]].`, zeigeNachRichtig: ["balken", "steg"] },
      { id: "balkenA", typ: "zahl", text: `Der [[Balken|balken]] ist ${f.W} ${e} breit und ${f.h1} ${e} hoch. Wie groß ist seine Fläche?`, loesung: ba, toleranz: GANZ,
        falsch: "Breite mal Höhe.", fehler: fe([F(f.W + f.h1, "Für die Fläche wird malgenommen.")], ba), tipps: [`${f.W} · ${f.h1}`], richtig: `${lob()} ${ba} ${E2}.` },
      { id: "stegA", typ: "zahl", text: `Der [[Steg|steg]] ist ${f.s} ${e} breit und ${f.h2} ${e} hoch. Wie groß ist seine Fläche?`, loesung: st, toleranz: GANZ,
        falsch: "Breite mal Höhe.", fehler: fe([F(f.s + f.h2, "Für die Fläche wird malgenommen."), F(f.W * f.h2, `Der Steg ist nur ${f.s} ${e} breit.`)], st), tipps: [`${f.s} · ${f.h2}`], richtig: `${lob()} ${st} ${E2}.` },
      { id: "ganz", typ: "zahl", text: `Wie groß ist das ganze T?`, loesung: f.A, toleranz: GANZ, falsch: "Addiere Balken und Steg.",
        fehler: fe([F(f.W * (f.h1 + f.h2), "Das ist das Rechteck um das T herum. Unter dem Balken links und rechts ist nichts.")], f.A), tipps: [`${ba} + ${st}`], richtig: `${lob()} A = ${f.A} ${E2}.` },
    ];
    heft = `Balken: $${f.W} \\cdot ${f.h1} = ${m(ba, E2)}$\n\nSteg: $${f.s} \\cdot ${f.h2} = ${m(st, E2)}$\n\n$A = ${ba} + ${st} = ${m(f.A, E2)}$`;
    rb = [{ kurz: "Zerlegen", text: "Das T besteht aus einem Balken und einem Steg." }, { kurz: "Rechnen", text: `Balken ${ba} ${E2}, Steg ${st} ${E2}.` }, { kurz: "Addieren", text: `${ba} + ${st} = ${f.A} ${E2}.` }];
    if (f.mitU) {
      const li = f.c, re = f.W - f.c - f.s;
      schritte.push(
        { id: "unterBalken", typ: "zahl", text: `Nun der Umfang. Unter dem Balken liegen links und rechts vom Steg zwei Kanten, ${li} ${e} und ${re} ${e}. Wie lang sind beide zusammen?`, loesung: li + re, toleranz: GANZ,
          falsch: `${li} + ${re}`, fehler: fe([F(f.W, `Der Steg (${f.s} ${e}) liegt dazwischen und gehört nicht dazu.`)], li + re), tipps: [`${f.W} − ${f.s} = ${li + re}`], richtig: `${lob()} ${li + re} ${e}, genau ${f.W} − ${f.s}.` },
        { id: "umfang", typ: "zahl", text: `Wie lang ist der ganze [[Rand|randLinie]]? Zähle alle acht Kanten.`, loesung: f.u, toleranz: GANZ, falsch: "Lauf einmal herum und addiere jede Kante.",
          fehler: fe([F(nurGegeben, "Das sind nur die beschrifteten Kanten. Links am Balken, links am Steg und unter dem Balken fehlt noch etwas.")], f.u),
          tipps: [`oben ${f.W}, unten am Steg ${f.s}, unter dem Balken ${li + re}, Balkenseiten 2 · ${f.h1}, Stegseiten 2 · ${f.h2}`], richtig: `${lob()} u = ${f.u} ${e}.`, zeigeNachRichtig: ["randLinie"] });
      heft += `\n\n$u = ${f.W} + ${f.s} + ${li + re} + 2 \\cdot ${f.h1} + 2 \\cdot ${f.h2} = ${m(f.u, e)}$`;
      rb.push({ kurz: "Umfang", text: `Alle acht Kanten zusammen: ${f.u} ${e}.` });
    }
  }
  const umId = schritte.find((s) => ["stufeWaag", "umRechteck", "unterBalken"].includes(s.id));
  schritte.push({ id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Eine zusammengesetzte Figur ${f.form === "U" ? "ergänzen wir zum Rechteck und ziehen die Lücke ab" : "zerlegen wir in Rechtecke und addieren"}. Fehlende Kanten berechnen wir aus den gegebenen. Schreibe dir den Hefteintrag ab.` });
  const selbst = [frg(a, "A", ersteId, `Flächeninhalt in ${E2}`)];
  if (f.mitU && umId) selbst.push(frg(a, "u", umId.id, `Umfang in ${e}`));
  return gespraech(a, {
    titel: "Zusammengesetzte Figuren",
    gegeben,
    vorwissen: ["Flächeninhalt eines Rechtecks: A = a · b", "Umfang: Länge des ganzen Randes"],
    merkzettel: [{ begriff: "Zerlegen", text: "In Rechtecke teilen und die Flächen addieren." }, { begriff: "Ergänzen", text: "Zum großen Rechteck ergänzen und das Fehlende abziehen." }],
    selbst, hefteintrag: heft,
    rueckblick: {
      titel: f.form === "U" ? "Was fehlt, wird abgezogen" : "Aus Rechtecken zusammengesetzt",
      frage: "Wie berechnet man die Fläche einer Figur, für die es keine Formel gibt?",
      schritte: rb,
      einsicht: "Jede Figur aus Rechtecken lässt sich zerlegen oder ergänzen. Dann reichen die Formeln für das Rechteck.",
      mitnehmen: "Ich zeichne die Rechtecke ein, bevor ich rechne, und achte darauf, kein Stück doppelt zu zählen.",
    },
    geogebra: z.fertig(Fz.sicht), schritte,
  });
};

/* Gemischte Aufgaben nehmen den Baukasten ihrer Herkunft */
BAU["f-mix"] = (a) => BAU[a.herkunft](a);
})(typeof window !== "undefined" ? window : globalThis);
