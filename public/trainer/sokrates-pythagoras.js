/* =====================================================================
   SOKRATISCHER TRAINER · „Pythagoras und Wurzeln“ (Klasse 9)
   Baukästen je Station (p-…); Helfer aus sokrates-trainer.js.
   Die Stationen (trainer-bau/stationen_p.js) legen ihre Größen in  sok  ab.
   Zeichnungen: Quadrat mit Flächeninhalt, Zahlenstrahl, rechtwinkliges
   Dreieck mit Quadraten über den Seiten, Leiter an der Wand, Rechteck mit
   Diagonale, Giebel, Quader und Punkte im Koordinatensystem.
   ===================================================================== */
(function (g) {
"use strict";
const S = g.TrainerSokrates;
if (!S) return;
const { BAU, frage, feld, fehlerAus, gespraech, Zeichnung, lob, GANZ, dz } = S;

/* ---------- Zahlen ---------- */
const TB = 2e-6;
const rd = (x) => Math.round(x * 1e6) / 1e6;
const stellen = (x) => { const s = String(rd(x)); return s.includes(".") ? s.split(".")[1].length : 0; };
const tq = (x) => (stellen(x) === 0 ? GANZ : 0.6 * 10 ** -stellen(x));      // Toleranz für eine exakte Zahl
const d = (x) => dz(x, 6);                                                    // TeX: 4{,}5
const d1 = (x) => (Math.round(x * 10) / 10).toFixed(1).replace(".", "{,}");     // gerundet: 12{,}0
const d2 = (x) => (Math.round(x * 100) / 100).toFixed(2).replace(".", "{,}");
const kl = (v) => (v < 0 ? `(${v})` : String(v));
const tw = (f) => (f.tol <= 0.001 ? GANZ : f.tol);                            // Toleranz eines Längenfelds
const rundText = (tol) => (tol === GANZ ? "" : tol >= 0.05 ? " Runde auf eine Stelle nach dem Komma." : " Runde auf zwei Stellen nach dem Komma.");
const wertTex = (x, tol) => (tol === GANZ ? d(x) : tol >= 0.05 ? d1(x) : d2(x));
const F = (wert, text) => ({ wert, text });
const nurEinmal = (liste) => liste.filter((f, i) => liste.findIndex((x) => Math.abs(x.wert - f.wert) < 1e-9) === i);
const fe = (liste, loesung, tol) => fehlerAus(nurEinmal(liste).map((f) => ({ ...f, wert: rd(f.wert) })), loesung, tol);
const ohneDoppelte = (opt) => opt.filter((o, i) => opt.findIndex((x) => x.text === o.text) === i);
const et = (e) => (e ? `\\text{ ${e}}` : "");
const MERK = {
  wurzel: { begriff: "Quadratwurzel", text: "$\\sqrt{a}$ ist die Zahl ≥ 0, die mit sich selbst malgenommen a ergibt." },
  pyth: { begriff: "Satz des Pythagoras", text: "Im rechtwinkligen Dreieck gilt $a^2 + b^2 = c^2$. Die Hypotenuse c liegt dem rechten Winkel gegenüber." },
  kat: { begriff: "Kathete", text: "$a^2 = c^2 - b^2$: Hypotenuse zum Quadrat minus bekannte Kathete zum Quadrat." },
  umkehr: { begriff: "Umkehrung", text: "Gilt $a^2 + b^2 = c^2$ für die drei Seiten, ist das Dreieck rechtwinklig. Der rechte Winkel liegt der längsten Seite gegenüber." },
};

/* ---------- Zeichnen (GeoGebra) ---------- */
const k3 = (x) => String(Math.round(x * 1000) / 1000);
const P2 = (p) => `(${k3(p[0])},${k3(p[1])})`;
/* Zeichen × 0,21: Leerzeichen in \text{ cm} zählen mit, „=“, „≈“, „+“, „−“ bekommen den Abstand, den KaTeX um sie setzt */
const breite = (tex) => String(tex).replace(/\\text\{([^}]*)\}/g, (_, t) => t.replace(/ /g, "w")).replace(/=|\\approx/g, "xww").replace(/ [+-] /g, "xw").replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, (_, a, b) => (a.length > b.length ? a : b))
  .replace(/\\(sqrt|overline|approx|cdot|circ)/g, "x").replace(/\\[a-z]+/g, "").replace(/[{}^_ ]|\\,/g, "").length * 0.24 + 0.15;
/* Text mit Mittelpunkt (cx, cy); GeoGebra hängt Texte an der linken oberen Ecke auf */
function mitte(z, name, tex, cx, cy, farbe = "creme", an = true) {
  const w = breite(tex);
  z.text(name, tex, cx - w / 2, cy + 0.25, farbe, an);
  return [cx - w / 2, cy - 0.27, cx + w / 2, cy + 0.27];
}
/* Beschriftung neben der Strecke P–Q, auf der Seite, auf der G nicht liegt */
function neben(z, name, tex, P, Q, G, farbe, an = true, extra = 0.2) {
  const w = breite(tex), mx = (P[0] + Q[0]) / 2, my = (P[1] + Q[1]) / 2, l = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
  let nx = -(Q[1] - P[1]) / l, ny = (Q[0] - P[0]) / l;
  if ((G[0] - mx) * nx + (G[1] - my) * ny > 0) { nx = -nx; ny = -ny; }
  const ab = extra + (Math.abs(nx) * w) / 2 + Math.abs(ny) * 0.27;
  return mitte(z, name, tex, mx + nx * ab, my + ny * ab, farbe, an);
}
const rahmen = (boxen, rand = 0.45) => [Math.min(...boxen.map((b) => b[0])) - rand, Math.max(...boxen.map((b) => b[2])) + rand,
  Math.min(...boxen.map((b) => b[1])) - rand, Math.max(...boxen.map((b) => b[3])) + rand];
const poly = (pts) => `Polygon(${pts.map(P2).join(",")})`;
const seg = (p, q) => `Segment(${P2(p)},${P2(q)})`;
/* rechter Winkel an der Ecke E zwischen den Richtungen zu P und Q */
function winkelZ(z, name, E, P, Q, r = 0.42, an = true) {
  const u = (X) => { const l = Math.hypot(X[0] - E[0], X[1] - E[1]); return [(X[0] - E[0]) / l, (X[1] - E[1]) / l]; };
  const a = u(P), b = u(Q);
  z.obj(name, poly([E, [E[0] + a[0] * r, E[1] + a[1] * r], [E[0] + (a[0] + b[0]) * r, E[1] + (a[1] + b[1]) * r], [E[0] + b[0] * r, E[1] + b[1] * r]]), { farbe: "creme", dicke: 2, fuellung: 0.25 }, an);
}

/* Anzeigegröße eines rechtwinkligen Dreiecks: Katheten mindestens 2 Einheiten, Verhältnis höchstens 1 : 2 */
function masse(vert, waag) {
  const k = Math.min(2, Math.max(0.5, vert / waag));
  const s = Math.max(2 / Math.min(1, k), 9 / Math.max(1 + 2 * k, k + 2));
  return { W: s, H: k * s };
}
/* Rechtwinkliges Dreieck mit rechtem Winkel bei (0,0): waagerechte Kathete W, senkrechte H.
   o = { W, H, ecken: [gegenüber V, gegenüber W, rechter Winkel] | null, lV, lW, lC, wertV, wertW, wertC, qV, qW, qC, quadrateAn, qtAn }
   Namen: flaeche, seiteV, seiteW, seiteC, winkel, quadV/W/C, qtV/W/C, labV/W/C, labV/W/CWert, ecke0..2 */
function pythZ(z, o) {
  const { W, H } = o, C = [0, 0], N1 = [0, H], N0 = [W, 0], c = Math.hypot(W, H), nx = H / c, ny = W / c, G = [W / 3, H / 3];
  const qa = !!o.quadrateAn, qt = new Set(o.qtAn || []);
  z.obj("quadW", poly([C, N0, [W, -W], [0, -W]]), { farbe: "wasser", dicke: 2, fuellung: 0.22 }, qa);
  z.obj("quadV", poly([C, N1, [-H, H], [-H, 0]]), { farbe: "kupfer", dicke: 2, fuellung: 0.22 }, qa);
  z.obj("quadC", poly([N0, N1, [H, H + W], [W + H, W]]), { farbe: "gold", dicke: 2, fuellung: 0.22 }, qa);
  z.obj("flaeche", poly([C, N0, N1]), { farbe: "matt", dicke: 1, fuellung: 0.12 }, true);
  z.strecke("seiteW", 0, 0, W, 0, { farbe: "wasser", dicke: 6 }, true);
  z.strecke("seiteV", 0, 0, 0, H, { farbe: "kupfer", dicke: 6 }, true);
  z.strecke("seiteC", W, 0, 0, H, { farbe: "gold", dicke: 6 }, true);
  winkelZ(z, "winkel", C, N0, N1);
  const klein = [[-0.3, -0.3, W + 0.3, H + 0.3]], gross = [[-H, -W, W + H, W + H]];
  const b = (box) => { klein.push(box); gross.push(box); };
  /* waagerechte Seite: darunter; im Quadrat tiefer der Flächeninhalt */
  const lW = (name, tex, an) => b(mitte(z, name, tex, W / 2, -0.47, "wasser", an));
  if (o.lW) lW("labW", o.lW, true);
  if (o.wertW) lW("labWWert", o.wertW, false);
  if (o.qW) gross.push(mitte(z, "qtW", o.qW, W / 2, -W - 0.5, "creme", qt.has("qtW")));   // außen unter dem Quadrat: trifft nie die Seitenbeschriftung
  /* senkrechte Seite: links oben; der Flächeninhalt im Quadrat weiter unten */
  const lV = (name, tex, an) => b(mitte(z, name, tex, -0.3 - breite(tex) / 2, 0.76 * H, "kupfer", an));
  if (o.lV) lV("labV", o.lV, true);
  if (o.wertV) lV("labVWert", o.wertV, false);
  if (o.qV) gross.push(mitte(z, "qtV", o.qV, -H - 0.3 - breite(o.qV) / 2, H / 2, "creme", qt.has("qtV")));   // außen links neben dem Quadrat
  /* Hypotenuse: außen neben der Mitte, der Flächeninhalt in der Mitte ihres Quadrats */
  if (o.lC) b(neben(z, "labC", o.lC, N0, N1, G, "gold"));
  if (o.wertC) b(neben(z, "labCWert", o.wertC, N0, N1, G, "gold", false));
  if (o.qC) gross.push(neben(z, "qtC", o.qC, [H, H + W], [W + H, W], G, "creme", qt.has("qtC")));   // außen an der fernen Kante
  if (o.ecken) {
    b(mitte(z, "ecke0", o.ecken[0], W + 0.42, -0.4, "matt"));
    b(mitte(z, "ecke1", o.ecken[1], -0.38, H + 0.42, "matt"));
    b(mitte(z, "ecke2", o.ecken[2], -0.38, -0.42, "matt"));
  }
  return { klein: rahmen(klein), gross: rahmen(gross) };
}

/* Quadrat mit Flächeninhalt; Namen: quadrat, innen, seiteU, seiteL (verborgen) */
function quadratZ(z, innen, unten, links) {
  const s = 4, boxen = [[0, 0, s, s]];
  z.obj("quadrat", poly([[0, 0], [s, 0], [s, s], [0, s]]), { farbe: "gold", dicke: 3, fuellung: 0.3 }, true);
  boxen.push(mitte(z, "innen", innen, s / 2, s / 2, "creme"));
  if (unten) boxen.push(mitte(z, "seiteU", unten, s / 2, -0.5, "hellgold"));
  if (links) boxen.push(mitte(z, "seiteL", links, -0.25 - breite(links) / 2, s / 2, "hellgold", false));
  return rahmen(boxen, 0.6);
}

/* Zahlenstrahl n−1 … n+2 mit den Quadratzahlen darunter; Namen: strahl, striche, zahlen, quadrate, marke, markeText, nText */
function strahlZ(z, n, N) {
  const X = (v) => (v - (n - 1)) * 3, boxen = [];
  z.strecke("strahl", -0.8, 0, 9.8, 0, { farbe: "matt", dicke: 3 }, true);
  const striche = [];
  for (let v = n - 1; v <= n + 2; v++) {
    striche.push(seg([X(v), -0.22], [X(v), 0.22]));
    boxen.push(mitte(z, `zahl${v - n + 1}`, String(v), X(v), 0.62, "creme"));
    boxen.push(mitte(z, `quad${v - n + 1}`, `${v}^2 = ${v * v}`, X(v), -0.68, "matt"));
  }
  z.liste("striche", striche, { farbe: "matt", dicke: 3 }, true);
  const xN = X(n) + (3 * (N - n * n)) / ((n + 1) ** 2 - n * n);
  boxen.push(mitte(z, "nText", `${N}`, xN, -1.45, "hellgold", false));
  const xm = X(Math.sqrt(N));
  z.strecke("marke", xm, -0.35, xm, 0.35, { farbe: "leucht", dicke: 6 }, false);
  boxen.push(mitte(z, "markeText", `\\sqrt{${N}}`, xm, 1.4, "leucht", false));
  return rahmen(boxen, 0.5);
}

/* Dreieck aus drei Seiten, längste (zz) unten, links die Seite y, rechts die Seite x.
   t = [Text rechts, Text links, Text unten]; ecken = [an U (links unten), an V (rechts unten), oben] | null
   Namen: dreieck, tRechts, tLinks, tUnten, rechter (verborgen), bogen, bogenText (verborgen), eckeU/V/P */
function seitenZ(z, x, y, zz, t, ecken) {
  const sc = 7 / zz, px0 = (y * y - x * x + zz * zz) / (2 * zz), py0 = Math.sqrt(Math.max(0, y * y - px0 * px0));
  const U = [0, 0], V = [7, 0], P = [px0 * sc, py0 * sc], G = [(7 + P[0]) / 3, P[1] / 3];
  z.obj("dreieck", poly([U, V, P]), { farbe: "gold", dicke: 4, fuellung: 0.15 }, true);
  const boxen = [[-0.2, -0.2, 7.2, P[1] + 0.2]];
  boxen.push(neben(z, "tRechts", t[0], V, P, G, "wasser"));
  boxen.push(neben(z, "tLinks", t[1], U, P, G, "kupfer"));
  boxen.push(neben(z, "tUnten", t[2], U, V, G, "gold"));
  winkelZ(z, "rechter", P, U, V, 0.45, false);
  const u = (X) => { const l = Math.hypot(X[0] - P[0], X[1] - P[1]); return [P[0] + ((X[0] - P[0]) / l) * 0.9, P[1] + ((X[1] - P[1]) / l) * 0.9]; };
  const grad = Math.round((Math.acos((x * x + y * y - zz * zz) / (2 * x * y)) * 180) / Math.PI);
  if (!ecken) {                                     // mit Eckennamen ist das Dreieck rechtwinklig: kein Bogen
    z.obj("bogen", `CircularSector(${P2(P)},${P2(u(U))},${P2(u(V))})`, { farbe: "leucht", dicke: 2, fuellung: 0.35 }, false);
    boxen.push(mitte(z, "bogenText", `\\approx ${grad}^{\\circ}`, P[0], P[1] + 0.6, "leucht", false));
  }
  if (ecken) {
    boxen.push(mitte(z, "eckeU", ecken[0], -0.38, -0.4, "matt"));
    boxen.push(mitte(z, "eckeV", ecken[1], 7.38, -0.4, "matt"));
    boxen.push(mitte(z, "eckeP", ecken[2], P[0], P[1] + (ecken ? 0.5 : 0), "matt"));
  }
  return { sicht: rahmen(boxen, 0.5), grad };
}

/* Leiter an der Wand; t = {L, x, h} und Werte {Lw, xw, hw} (verborgen).
   Namen: wand, boden, leiter, winkel, dreieck (verborgen), tL, tX, tH (+ …Wert) */
function leiterZ(z, x, h, t) {
  const Hd = 6, Xd = Math.min(5, Math.max(1.9, (6 * x) / h));
  z.obj("dreieck", poly([[-Xd, 0], [0, 0], [0, Hd]]), { farbe: "leucht", dicke: 1, fuellung: 0.25 }, false);
  z.obj("wand", poly([[0, 0], [0.45, 0], [0.45, Hd + 0.9], [0, Hd + 0.9]]), { farbe: "matt", dicke: 2, fuellung: 0.35 }, true);
  z.strecke("boden", -Xd - 1.2, 0, 1.4, 0, { farbe: "matt", dicke: 4 }, true);
  z.strecke("hoehe", 0, 0, 0, Hd, { farbe: "kupfer", dicke: 5 }, true);
  z.strecke("abstand", -Xd, 0, 0, 0, { farbe: "wasser", dicke: 5 }, true);
  z.strecke("leiter", -Xd, 0, 0, Hd, { farbe: "gold", dicke: 7 }, true);
  winkelZ(z, "winkel", [0, 0], [-1, 0], [0, 1]);
  const boxen = [[-Xd - 1.2, -0.2, 1.4, Hd + 0.9]], G = [-Xd / 3, Hd / 3];
  const lx = (n, tex, an) => boxen.push(mitte(z, n, tex, -Xd / 2, -0.5, "wasser", an));
  const lh = (n, tex, an) => boxen.push(mitte(z, n, tex, 0.65 + breite(tex) / 2, Hd / 2, "kupfer", an));
  const lL = (n, tex, an) => boxen.push(neben(z, n, tex, [-Xd, 0], [0, Hd], G, "gold", an));
  lx("tX", t.x, true); lh("tH", t.h, true); lL("tL", t.L, true);
  if (t.xw) lx("tXWert", t.xw, false);
  if (t.hw) lh("tHWert", t.hw, false);
  if (t.Lw) lL("tLWert", t.Lw, false);
  return rahmen(boxen, 0.5);
}

/* Rechteck mit Diagonale; t = {l, b, d, dw?, oben?}; o = {tv, umweg}.
   Namen: rechteck, diag, dreieck (verborgen), winkel, tL, tB, tD (+ tDWert), oben, rahmenTv, umweg */
function rechteckZ(z, l, b, t, o = {}) {
  const Ld = 7, Bd = Math.min(4.6, Math.max(2.2, (7 * b) / l)), boxen = [[-0.2, -0.2, Ld + 0.2, Bd + 0.2]];
  if (o.tv) {
    z.obj("rahmenTv", poly([[-0.35, -0.35], [Ld + 0.35, -0.35], [Ld + 0.35, Bd + 0.35], [-0.35, Bd + 0.35]]), { farbe: "matt", dicke: 3, fuellung: 0 }, true);
    z.liste("fuss", [seg([Ld / 2, -0.35], [Ld / 2, -0.85]), seg([Ld / 2 - 0.8, -0.85], [Ld / 2 + 0.8, -0.85])], { farbe: "matt", dicke: 3 }, true);
  }
  z.obj("dreieck", poly([[0, 0], [Ld, 0], [Ld, Bd]]), { farbe: "leucht", dicke: 1, fuellung: 0.25 }, false);
  z.obj("rechteck", poly([[0, 0], [Ld, 0], [Ld, Bd], [0, Bd]]), { farbe: "matt", dicke: 3, fuellung: 0.08 }, true);
  z.strecke("unten", 0, 0, Ld, 0, { farbe: "wasser", dicke: 5 }, true);
  z.strecke("rechts", Ld, 0, Ld, Bd, { farbe: "kupfer", dicke: 5 }, true);
  if (o.umweg) z.liste("umweg", [seg([0, 0.12], [Ld - 0.12, 0.12]), seg([Ld - 0.12, 0.12], [Ld - 0.12, Bd])], { farbe: "hellgold", dicke: 4, strich: "gestrichelt" }, false);
  z.strecke("diag", 0, 0, Ld, Bd, { farbe: "gold", dicke: 6 }, true);
  winkelZ(z, "winkel", [Ld, 0], [0, 0], [Ld, Bd]);
  const unten = o.tv ? -1.35 : -0.5, rx = o.tv ? 0.55 : 0.25;
  boxen.push(mitte(z, "tL", t.l, Ld / 2, unten, "wasser"));
  boxen.push(mitte(z, "tB", t.b, Ld + rx + breite(t.b) / 2, Bd / 2, "kupfer"));
  boxen.push(neben(z, "tD", t.d, [0, 0], [Ld, Bd], [Ld, 0], "gold"));
  if (t.dw) boxen.push(neben(z, "tDWert", t.dw, [0, 0], [Ld, Bd], [Ld, 0], "gold", false));
  if (t.oben) boxen.push(mitte(z, "oben", t.oben, Ld / 2, Bd + (o.tv ? 0.85 : 0.6), "matt"));
  return rahmen(boxen, 0.5);
}

/* Gleichschenkliges Dreieck mit Höhe; t = {s, g, h, hw?, halb (verborgen)}.
   Namen: giebel, halb (verborgen), hoehe, winkel, tS, tS2, tG, tH (+ tHWert), tHalb */
function giebelZ(z, s, gg, t) {
  const h = Math.sqrt(Math.max(0.01, s * s - (gg * gg) / 4)), G = 7, Hd = Math.min(5, Math.max(1.8, (7 * h) / gg));
  const L = [-G / 2, 0], R = [G / 2, 0], T = [0, Hd], M = [0, 0];
  z.obj("halb", poly([L, M, T]), { farbe: "leucht", dicke: 1, fuellung: 0.3 }, false);
  z.obj("giebel", poly([L, R, T]), { farbe: "matt", dicke: 4, fuellung: 0.1 }, true);
  z.strecke("schenkel", L[0], L[1], T[0], T[1], { farbe: "gold", dicke: 6 }, true);
  z.strecke("hoehe", 0, 0, 0, Hd, { farbe: "kupfer", dicke: 5 }, true);
  z.strecke("halbe", L[0], 0, 0, 0, { farbe: "wasser", dicke: 5 }, true);
  winkelZ(z, "winkel", M, L, T, 0.38);
  const boxen = [[L[0], -0.2, R[0], Hd + 0.2]];
  boxen.push(neben(z, "tS", t.s, L, T, [0, Hd / 3], "gold"));
  if (t.sw) boxen.push(neben(z, "tSWert", t.sw, L, T, [0, Hd / 3], "gold", false));
  boxen.push(neben(z, "tS2", t.s, R, T, [0, Hd / 3], "matt"));
  boxen.push(mitte(z, "tG", t.g, 0, -1.15, "matt"));
  boxen.push(mitte(z, "tHalb", t.halb, -G / 4, -0.48, "wasser", false));
  boxen.push(mitte(z, "tH", t.h, 0.22 + breite(t.h) / 2, Hd * 0.28, "kupfer"));
  if (t.hw) boxen.push(mitte(z, "tHWert", t.hw, 0.22 + breite(t.hw) / 2, Hd * 0.28, "kupfer", false));
  return rahmen(boxen, 0.5);
}

/* Quader schräg; t = {l, b, h, e, d}. Namen: kanten, verdeckt, kanteH, diagE, diagD, boden, raum (verborgen), tL, tB, tH, tE, tD */
function quaderZ(z, l, b, h, t) {
  const Ld = 6, Bd = Math.min(4, Math.max(2, (6 * b) / l)), Hd = Math.min(4.5, Math.max(2, (6 * h) / l)), v = [Bd * 0.6, Bd * 0.45];
  const A = [0, 0], B = [Ld, 0], C = [Ld + v[0], v[1]], D = [v[0], v[1]], o = (P) => [P[0], P[1] + Hd];
  z.obj("boden", poly([A, B, C]), { farbe: "wasser", dicke: 1, fuellung: 0.3 }, false);
  z.obj("raum", poly([A, C, o(C)]), { farbe: "leucht", dicke: 1, fuellung: 0.3 }, false);
  z.liste("kanten", [seg(A, B), seg(B, C), seg(A, o(A)), seg(B, o(B)), seg(o(A), o(B)), seg(o(B), o(C)), seg(o(C), o(D)), seg(o(D), o(A))], { farbe: "matt", dicke: 3 }, true);
  z.liste("verdeckt", [seg(A, D), seg(D, C), seg(D, o(D))], { farbe: "matt", dicke: 2, strich: "gestrichelt" }, true);
  z.strecke("kanteH", C[0], C[1], C[0], C[1] + Hd, { farbe: "kupfer", dicke: 5 }, true);
  z.strecke("diagE", A[0], A[1], C[0], C[1], { farbe: "wasser", dicke: 5 }, true);
  z.strecke("diagD", A[0], A[1], C[0], C[1] + Hd, { farbe: "gold", dicke: 6 }, true);
  const boxen = [[-0.2, -0.2, C[0] + 0.2, C[1] + Hd + 0.2]];
  boxen.push(mitte(z, "tL", t.l, Ld / 2, -0.5, "matt"));
  boxen.push(neben(z, "tB", t.b, B, C, A, "matt"));
  boxen.push(mitte(z, "tH", t.h, C[0] + 0.25 + breite(t.h) / 2, C[1] + Hd / 2, "kupfer"));
  boxen.push(mitte(z, "tE", t.e, (A[0] + B[0] + C[0]) / 3 + 0.3, (A[1] + B[1] + C[1]) / 3 - 0.05, "wasser"));
  /* „d“ an die erste Stelle der Raumdiagonale, an der der Text keine Kante berührt */
  const kanten = [[A, B], [B, C], [A, o(A)], [B, o(B)], [o(A), o(B)], [o(B), o(C)], [o(C), o(D)], [o(D), o(A)], [A, D], [D, C], [D, o(D)], [C, o(C)], [A, C]];
  const frei = (bx) => kanten.every(([p, q]) => { for (let s = 0; s <= 1; s += 0.02) { const x = p[0] + (q[0] - p[0]) * s, y = p[1] + (q[1] - p[1]) * s; if (x > bx[0] && x < bx[2] && y > bx[1] && y < bx[3]) return false; } return true; });
  const w = breite(t.d), C2 = o(C), lang = Math.hypot(C2[0], C2[1]), nx = -C2[1] / lang, ny = C2[0] / lang;
  let pos = [0.5 * C2[0] + nx * 0.45, 0.5 * C2[1] + ny * 0.45];
  suche: for (const f of [0.5, 0.6, 0.4, 0.7, 0.3]) for (const sg of [1, -1]) {
    const ab = 0.2 + (Math.abs(nx) * w) / 2 + Math.abs(ny) * 0.27, c = [f * C2[0] + sg * nx * ab, f * C2[1] + sg * ny * ab];
    if (frei([c[0] - w / 2 - 0.05, c[1] - 0.3, c[0] + w / 2 + 0.05, c[1] + 0.3])) { pos = c; break suche; }
  }
  boxen.push(mitte(z, "tD", t.d, pos[0], pos[1], "gold"));
  return rahmen(boxen, 0.5);
}

/* Punkte A, B im Koordinatensystem mit Steigungsdreieck.
   Namen: gitter, A, B, waag, senk, ab, winkel, tDx, tDy (verborgen), tAB (+ tABWert) */
function koordZ(z, A, B, t) {
  const x0 = Math.min(A[0], B[0], 0) - 1, x1 = Math.max(A[0], B[0], 0) + 1, y0 = Math.min(A[1], B[1], 0) - 1, y1 = Math.max(A[1], B[1], 0) + 1;
  const lin = [];
  for (let x = x0; x <= x1; x++) if (x !== 0) lin.push(seg([x, y0], [x, y1]));
  for (let y = y0; y <= y1; y++) if (y !== 0) lin.push(seg([x0, y], [x1, y]));
  z.liste("gitter", lin, { farbe: "matt", dicke: 1 }, true);
  const E = [B[0], A[1]], sy = B[1] > A[1] ? 1 : -1;
  z.strecke("waag", A[0], A[1], E[0], E[1], { farbe: "wasser", dicke: 5 }, true);
  z.strecke("senk", E[0], E[1], B[0], B[1], { farbe: "kupfer", dicke: 5 }, true);
  z.strecke("ab", A[0], A[1], B[0], B[1], { farbe: "gold", dicke: 6 }, true);
  winkelZ(z, "winkel", E, A, B, 0.35);
  z.obj("A", P2(A), { farbe: "creme", punkt: 5, name: "A" }, true);
  z.obj("B", P2(B), { farbe: "creme", punkt: 5, name: "B" }, true);
  const G = [(A[0] + E[0] + B[0]) / 3, (A[1] + E[1] + B[1]) / 3];
  /* Die Beschriftungen gehören mit in den Bildrahmen, nicht nur das Gitter */
  const boxen = [[x0, y0, x1, y1]];
  boxen.push(mitte(z, "tDx", t.dx, (A[0] + E[0]) / 2, A[1] - sy * 0.5, "wasser", false));
  boxen.push(mitte(z, "tDy", t.dy, E[0] + 0.3 + breite(t.dy) / 2, (A[1] + B[1]) / 2, "kupfer", false));
  boxen.push(neben(z, "tAB", t.ab, A, B, G, "gold"));
  if (t.abw) boxen.push(neben(z, "tABWert", t.abw, A, B, G, "gold", false));
  return rahmen(boxen, 0.3);
}

/* ---------- Gesprächsbausteine ---------- */
/* Quadrieren einer Seite */
function qStep(id, n, w, zeig) {
  const Q = rd(w * w), t = tq(Q);
  return { id, typ: "zahl", text: `Quadriere: $${n}^2 = ${d(w)}^2 = ?$`, loesung: Q, toleranz: t, falsch: `Nimm $${d(w)}$ mit sich selbst mal.`,
    fehler: fe([F(2 * w, "Quadrieren heißt mit sich selbst malnehmen, nicht verdoppeln."), F(w, "Das ist die Seite selbst. Nimm sie mit sich selbst mal.")], Q, t),
    tipps: [`$${d(w)} \\cdot ${d(w)}$`], richtig: `${lob()} $${n}^2 = ${d(Q)}$.`, zeigeNachRichtig: zeig || [] };
}
/* Kern einer Pythagoras-Rechnung: Gleichung wählen, quadrieren, addieren oder subtrahieren, Wurzel.
   o = { p (Präfix der ids), art: "hyp"|"kat", u: [Name, Wert], v: [Name, Wert], g: Name, e: Einheit, tol, fallen,
         uQuad (u² schon bekannt), ohneFormel, zeig: {formel, q1, q2, qg, wert} }  — bei "kat" ist u die Hypotenuse */
function kern(o) {
  const p = o.p || "", [un, uw] = o.u, [vn, vw] = o.v, hyp = o.art === "hyp", zg = o.zeig || {};
  const U = o.uQuad != null ? o.uQuad : rd(uw * uw), V = rd(vw * vw);
  const G2 = hyp ? rd(U + V) : rd(U - V), gw = Math.sqrt(G2), tG = tq(G2), gl = o.tol === GANZ ? "=" : "\\approx", wt = wertTex(gw, o.tol);
  const s = [];
  if (!o.ohneFormel) s.push({ id: p + "formel", typ: "wahl",
    text: hyp ? `Gesucht ist die Hypotenuse $${o.g}$. Welche Gleichung hilft?` : `Gesucht ist die Kathete $${o.g}$, die Hypotenuse ist $${un}$. Welche Gleichung hilft?`,
    optionen: hyp ? [
      { text: `$${o.g}^2 = ${un}^2 + ${vn}^2$`, richtig: true },
      { text: `$${o.g} = ${un} + ${vn}$`, hinweis: "Die Seiten selbst zu addieren geht nicht. Der Satz spricht von den Quadraten über den Seiten." },
      { text: `$${o.g}^2 = ${un}^2 - ${vn}^2$`, hinweis: `$${o.g}$ ist die längste Seite. Ihr Quadrat ist die Summe der beiden anderen.` },
    ] : [
      { text: `$${o.g}^2 = ${un}^2 - ${vn}^2$`, richtig: true },
      { text: `$${o.g}^2 = ${un}^2 + ${vn}^2$`, hinweis: `Dann wäre $${o.g}$ länger als die Hypotenuse $${un}$. Eine Kathete ist aber kürzer.` },
      { text: `$${o.g} = ${un} - ${vn}$`, hinweis: "Die Seiten selbst zu subtrahieren geht nicht. Gerechnet wird mit den Quadraten." },
    ],
    tipps: [hyp ? `$${o.g}$ liegt dem rechten Winkel gegenüber. Ihr Quadrat ist so groß wie die beiden anderen zusammen.` : `Es gilt $${un}^2 = ${o.g}^2 + ${vn}^2$. Stelle nach $${o.g}^2$ um.`],
    richtig: hyp ? `Genau: $${o.g}^2 = ${un}^2 + ${vn}^2$.` : `Genau: $${o.g}^2 = ${un}^2 - ${vn}^2$.`, zeigeNachRichtig: zg.formel || [] });
  if (o.uQuad == null) s.push(qStep(p + "q1", un, uw, zg.q1));
  s.push(qStep(p + "q2", vn, vw, zg.q2));
  s.push({ id: p + "rechnen", typ: "zahl", text: hyp ? `Addiere: $${o.g}^2 = ${d(U)} + ${d(V)} = ?$` : `Subtrahiere: $${o.g}^2 = ${d(U)} - ${d(V)} = ?$`,
    loesung: G2, toleranz: tG, falsch: hyp ? "Zähle die beiden Quadrate zusammen." : "Ziehe das kleinere Quadrat vom größeren ab.",
    fehler: fe(hyp ? [F(Math.abs(U - V), "Gesucht ist die längste Seite. Die Quadrate werden addiert, nicht subtrahiert.")]
      : [F(U + V, "Bei einer Kathete wird subtrahiert, nicht addiert."), F(V - U, "Andersherum: Das Quadrat der Hypotenuse steht vorn.")], G2, tG),
    tipps: [hyp ? `$${d(U)} + ${d(V)}$` : `$${d(U)} - ${d(V)}$`], richtig: `${lob()} $${o.g}^2 = ${d(G2)}$.`, zeigeNachRichtig: zg.qg || [] });
  s.push({ id: p + "wurzel", typ: "zahl", text: `Ziehe die Wurzel: Wie lang ist $${o.g}$?${rundText(o.tol)}`, loesung: gw, toleranz: o.tol,
    falsch: o.tol === GANZ ? `Welche Zahl ergibt mit sich selbst malgenommen ${d(G2).replace("{,}", ",")}?` : `Tippe $\\sqrt{${d(G2)}}$ in den Taschenrechner.`,
    fehler: fe([...(o.fallen || []), F(G2, `Das ist $${o.g}^2$. Ziehe noch die Wurzel.`)], gw, o.tol),
    tipps: [`$${o.g} = \\sqrt{${d(G2)}}$`], richtig: `${lob()} $${o.g} = \\sqrt{${d(G2)}} ${gl} ${wt}${et(o.e)}$.`, zeigeNachRichtig: zg.wert || [] });
  return { schritte: s, U, V, G2, gw, wt, gl };
}
/* Rückblick zu einer Pythagoras-Rechnung */
function rbPyth(k, o) {
  const hyp = o.art === "hyp", [un] = o.u, [vn] = o.v;
  return {
    titel: hyp ? "Quadrate addieren" : "Quadrate subtrahieren",
    frage: o.frage,
    schritte: [
      { kurz: "Dreieck finden", text: o.dreieck },
      { kurz: "Hypotenuse", text: `Die Hypotenuse ist $${hyp ? o.g : un}$, sie liegt dem rechten Winkel gegenüber.` },
      { kurz: "Gleichung", text: hyp ? `$${o.g}^2 = ${un}^2 + ${vn}^2 = ${d(k.U)} + ${d(k.V)} = ${d(k.G2)}$` : `$${o.g}^2 = ${un}^2 - ${vn}^2 = ${d(k.U)} - ${d(k.V)} = ${d(k.G2)}$` },
      { kurz: "Wurzel", text: `$${o.g} = \\sqrt{${d(k.G2)}} ${k.gl} ${k.wt}${et(o.e)}$` },
    ],
    einsicht: hyp ? "Die Hypotenuse ist gesucht: Die Quadrate der Katheten werden addiert. $$c = \\sqrt{a^2 + b^2}$$" : "Eine Kathete ist gesucht: Vom Quadrat der Hypotenuse wird das Quadrat der anderen Kathete abgezogen. $$a = \\sqrt{c^2 - b^2}$$",
    mitnehmen: hyp ? "Ich suche zuerst den rechten Winkel und die Seite gegenüber. Die Seiten selbst addiere ich nie." : "Ich prüfe am Schluss: Die Kathete muss kürzer sein als die Hypotenuse.",
  };
}
const hefte = (k, o, vorne = "") => `${vorne}$${o.g}^2 = ${o.art === "hyp" ? `${o.u[0]}^2 + ${o.v[0]}^2` : `${o.u[0]}^2 - ${o.v[0]}^2`} = ${d(k.U)} ${o.art === "hyp" ? "+" : "-"} ${d(k.V)} = ${d(k.G2)}$\n\n$${o.g} = \\sqrt{${d(k.G2)}} ${k.gl} ${k.wt}${et(o.e)}$`;
/* Wahl: Welche Seite ist die Hypotenuse? opt = [richtig, falsch1, falsch2] als {text, hinweis} */
function hypWahl(id, text, richtig, falsche, zeig, nachher) {
  return { id, typ: "wahl", text, optionen: ohneDoppelte([{ text: richtig, richtig: true }, ...falsche]),
    tipps: ["Die Hypotenuse liegt dem rechten Winkel gegenüber. Sie ist die längste Seite."], richtig: nachher, zeigeNachRichtig: zeig || [] };
}
const sichtAb = (schritte, id, sicht) => { const s = schritte.find((x) => x.id === id); if (s) s.sicht = sicht; };

/* ================= 1 · Quadratwurzeln ================= */
BAU["p-wurzel"] = (a) => ({ exakt: wExakt, negativ: wNegativ, zwischen: wZwischen, dezimal: wDezimal, bruch: wBruch, summe: wSumme, teilweise: wTeilweise })[a.sok.v](a);

function wExakt(a) {
  const { N, n } = a.sok, f = feld(a, "w"), z = Zeichnung();
  const sicht = quadratZ(z, `A = ${N}`, "s = ?", `s = ${n}`);
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Gesucht ist $\\sqrt{${N}}$.\n\nDenk an ein [[Quadrat|quadrat]] mit dem Flächeninhalt ${N}. Wie lang ist seine Seite?` },
    { id: "bedeutung", typ: "wahl", text: `Was bedeutet $\\sqrt{${N}}$?`,
      optionen: [
        { text: `Die Zahl, die mit sich selbst malgenommen ${N} ergibt`, richtig: true },
        { text: `Die Hälfte von ${N}`, hinweis: `Die Hälfte wäre ${d(N / 2).replace("{,}", ",")}. Aber ${d(N / 2).replace("{,}", ",")} mal ${d(N / 2).replace("{,}", ",")} ist viel mehr als ${N}.` },
        { text: `${N} mal ${N}`, hinweis: `Das wäre das Quadrat von ${N}. Die Wurzel geht rückwärts.` },
      ],
      tipps: ["Beim Quadrat ist Flächeninhalt = Seite mal Seite."], richtig: `Genau. Seite mal Seite ergibt den [[Flächeninhalt|innen]] ${N}.` },
    { id: "seite", typ: "zahl", text: `Welche Zahl ergibt mit sich selbst malgenommen ${N}?`, loesung: n, toleranz: GANZ,
      falsch: "Probiere Zahlen aus und nimm sie mit sich selbst mal.", fehler: fe(f.fallen, n, GANZ),
      tipps: [n > 3 ? `$${n - 1}^2 = ${(n - 1) ** 2}$ ist zu klein.` : "Probiere kleine Zahlen.", `$${n + 1}^2 = ${(n + 1) ** 2}$ ist zu groß.`],
      richtig: `${lob()} $${n} \\cdot ${n} = ${N}$. Also ist $\\sqrt{${N}} = ${n}$.`, zeigeNachRichtig: ["seiteL"] },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Die Wurzel fragt rückwärts nach der Seite des Quadrats. $$\\sqrt{${N}} = ${n}, \\text{ denn } ${n}^2 = ${N}$$ Die Quadratzahlen bis $20^2 = 400$ lohnt es sich auswendig zu kennen.` },
  ];
  return gespraech(a, {
    titel: "Eine Wurzel ziehen", gegeben: `$\\sqrt{${N}}$`, vorwissen: ["Quadratzahlen", "Flächeninhalt des Quadrats: Seite mal Seite"], merkzettel: [MERK.wurzel],
    selbst: [frage(f, "seite", { tol: GANZ, kurz: `$\\sqrt{${N}}$` })],
    hefteintrag: `$\\sqrt{${N}} = ${n}$, denn $${n}^2 = ${n} \\cdot ${n} = ${N}$\n\nEin Quadrat mit dem Flächeninhalt ${N} hat die Seitenlänge ${n}.`,
    rueckblick: {
      titel: "Rückwärts denken", frage: `Wie findet man $\\sqrt{${N}}$ ohne Taschenrechner?`,
      schritte: [
        { kurz: "Bedeutung", text: `$\\sqrt{${N}}$ ist die Zahl, deren Quadrat ${N} ist.` },
        { kurz: "Probieren", text: `$${n - 1}^2 = ${(n - 1) ** 2}$ ist zu klein, $${n + 1}^2 = ${(n + 1) ** 2}$ zu groß.` },
        { kurz: "Ergebnis", text: `$${n}^2 = ${N}$, also $\\sqrt{${N}} = ${n}$.` },
      ],
      einsicht: "Wurzelziehen kehrt das Quadrieren um: $$\\sqrt{n^2} = n \\quad (n \\geq 0)$$",
      mitnehmen: "Ich kenne die Quadratzahlen und mache immer die Probe: Ergebnis mal Ergebnis.",
    },
    geogebra: z.fertig(sicht), schritte,
  });
}

function wNegativ(a) {
  const { m } = a.sok, f = feld(a, "w"), z = Zeichnung();
  const sicht = quadratZ(z, `A = ${m * m}`, "s = ?", `s = ${m}`);
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Gesucht ist $\\sqrt{(-${m})^2}$. Wir rechnen von innen nach außen: zuerst die Klammer, dann die Wurzel.` },
    { id: "klammer", typ: "zahl", text: `Was ist $(-${m})^2$?`, loesung: m * m, toleranz: GANZ, falsch: `$(-${m}) \\cdot (-${m})$: Minus mal Minus ergibt Plus.`,
      fehler: fe([F(-m * m, "Minus mal Minus ergibt Plus. Das Quadrat ist nie negativ."), F(-2 * m, "Quadrieren heißt mit sich selbst malnehmen, nicht verdoppeln."), F(2 * m, "Quadrieren heißt mit sich selbst malnehmen, nicht verdoppeln.")], m * m, GANZ),
      tipps: [`$(-${m}) \\cdot (-${m})$`], richtig: `${lob()} $(-${m})^2 = ${m * m}$. Unter der Wurzel steht also eine positive Zahl, wie beim [[Quadrat|quadrat]].` },
    { id: "vorzeichen", typ: "wahl", text: `Kann $\\sqrt{${m * m}}$ negativ sein?`,
      optionen: [
        { text: "Nein, eine Wurzel ist nie negativ", richtig: true },
        { text: `Ja, das Ergebnis ist $-${m}$, weil innen $-${m}$ stand`, hinweis: "Die Wurzel sieht nur die Zahl unter ihr, und das ist eine positive Zahl. Ihr Ergebnis ist die Seitenlänge eines Quadrats, und die ist nie negativ." },
      ],
      tipps: ["$\\sqrt{a}$ ist die Zahl ≥ 0, deren Quadrat a ist."], richtig: "Genau. Sie ist eine Seitenlänge und damit nie negativ." },
    { id: "wurzel", typ: "zahl", text: `Was ist also $\\sqrt{${m * m}}$?`, loesung: m, toleranz: GANZ, falsch: `Welche positive Zahl ergibt mit sich selbst malgenommen ${m * m}?`,
      fehler: fe([...f.fallen, F(-m, "Eine Wurzel ist nie negativ.")], m, GANZ), tipps: [`$${m} \\cdot ${m} = ${m * m}$`],
      richtig: `${lob()} $\\sqrt{(-${m})^2} = \\sqrt{${m * m}} = ${m}$.`, zeigeNachRichtig: ["seiteL"] },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Erst die Klammer, dann die Wurzel. $$\\sqrt{(-${m})^2} = \\sqrt{${m * m}} = ${m}$$ Das Minuszeichen geht beim Quadrieren verloren und kommt nicht wieder.` },
  ];
  return gespraech(a, {
    titel: "Wurzel aus einem Quadrat", gegeben: `$\\sqrt{(-${m})^2}$`, vorwissen: ["Minus mal Minus ergibt Plus", "Quadratwurzel"], merkzettel: [MERK.wurzel],
    selbst: [frage(f, "wurzel", { tol: GANZ, kurz: `$\\sqrt{(-${m})^2}$` })],
    hefteintrag: `$(-${m})^2 = ${m * m}$\n\n$\\sqrt{(-${m})^2} = \\sqrt{${m * m}} = ${m}$\n\nEine Wurzel ist nie negativ.`,
    rueckblick: {
      titel: "Von innen nach außen", frage: `Warum ist $\\sqrt{(-${m})^2}$ nicht $-${m}$?`,
      schritte: [
        { kurz: "Klammer", text: `$(-${m})^2 = ${m * m}$, denn Minus mal Minus ergibt Plus.` },
        { kurz: "Wurzel", text: `$\\sqrt{${m * m}} = ${m}$: die Zahl ≥ 0 mit dem Quadrat ${m * m}.` },
      ],
      einsicht: "Für jede Zahl a gilt: $$\\sqrt{a^2} = |a|$$ Die Wurzel liefert den Betrag.",
      mitnehmen: "Ich rechne zuerst unter der Wurzel. Was herauskommt, ist nie negativ.",
    },
    geogebra: z.fertig(sicht), schritte,
  });
}

function wZwischen(a) {
  const { N, n } = a.sok, z = Zeichnung(), sicht = strahlZ(z, n, N), w = Math.sqrt(N), fw = feld(a, "w");
  const naeher = N - n * n < (n + 1) ** 2 - N ? n : n + 1;
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. ${N} ist keine Quadratzahl, $\\sqrt{${N}}$ also keine ganze Zahl. Wo liegt sie? Unter dem [[Zahlenstrahl|strahl]] stehen die [[Quadratzahlen|quad1,quad2]].` },
    { id: "unter", typ: "zahl", text: `Welche Quadratzahl liegt direkt unter ${N}?`, loesung: n * n, toleranz: GANZ, falsch: `Suche die größte Quadratzahl, die noch kleiner als ${N} ist.`,
      fehler: fe([F((n + 1) ** 2, `${(n + 1) ** 2} ist größer als ${N}. Gesucht ist die Quadratzahl darunter.`), F((n - 1) ** 2, `Es gibt eine größere Quadratzahl, die noch unter ${N} liegt.`), F(n, `${n} ist die Wurzel davon. Gefragt ist hier die Quadratzahl.`)], n * n, GANZ),
      tipps: [`Probiere $${n}^2$ und $${n + 1}^2$.`], richtig: `${lob()} $${n}^2 = ${n * n}$ liegt unter ${N}.` },
    { id: "ueber", typ: "zahl", text: `Und welche Quadratzahl liegt direkt über ${N}?`, loesung: (n + 1) ** 2, toleranz: GANZ, falsch: `Die nächste Quadratzahl nach ${n * n}.`,
      fehler: fe([F(n * n, "Das ist die Quadratzahl darunter."), F(n + 1, `${n + 1} ist die Wurzel davon. Gefragt ist die Quadratzahl.`)], (n + 1) ** 2, GANZ),
      tipps: [`$${n + 1}^2 = ?$`], richtig: `${lob()} $${n * n} < ${N} < ${(n + 1) ** 2}$.`, zeigeNachRichtig: ["nText"] },
    { id: "grenzen", typ: "wahl", text: `Zwischen welchen ganzen Zahlen liegt also $\\sqrt{${N}}$?`,
      optionen: [
        { text: `${n} und ${n + 1}`, richtig: true },
        { text: `${n * n} und ${(n + 1) ** 2}`, hinweis: `Zwischen diesen Quadratzahlen liegt ${N} selbst. Die Wurzel liegt zwischen ihren Wurzeln.` },
        { text: `${n - 1} und ${n}`, hinweis: `$${n}^2 = ${n * n}$ ist schon kleiner als ${N}. Die Wurzel ist also größer als ${n}.` },
      ],
      tipps: [`$\\sqrt{${n * n}} = ${n}$ und $\\sqrt{${(n + 1) ** 2}} = ${n + 1}$`], richtig: `Genau: $${n} < \\sqrt{${N}} < ${n + 1}$. Sieh dir die [[Marke|marke,markeText]] an.`,
      zeigeNachRichtig: ["marke", "markeText"] },
    { id: "naeher", typ: "wahl", text: `Liegt $\\sqrt{${N}}$ näher an ${n} oder an ${n + 1}?`,
      optionen: [
        { text: `näher an ${naeher}`, richtig: true },
        { text: `näher an ${naeher === n ? n + 1 : n}`, hinweis: `${N} ist von ${n * n} um ${N - n * n} entfernt, von ${(n + 1) ** 2} um ${(n + 1) ** 2 - N}.` },
      ],
      tipps: [`Wie weit ist ${N} von ${n * n} entfernt, wie weit von ${(n + 1) ** 2}?`], richtig: "Recht so. So kannst du ein Ergebnis aus dem Taschenrechner überprüfen." },
    { id: "rechner", typ: "zahl", text: `Tippe $\\sqrt{${N}}$ in den Taschenrechner. Runde auf eine Stelle nach dem Komma.`, loesung: w, toleranz: 0.051,
      falsch: "Achte auf die Taste für die Wurzel und runde auf eine Stelle.", fehler: fe(fw.fallen, w, 0.051),
      tipps: [`Das Ergebnis liegt zwischen ${n} und ${n + 1}.`], richtig: `${lob()} $\\sqrt{${N}} \\approx ${d1(w)}$.` },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Die Quadratzahlen geben die Grenzen. $$${n * n} < ${N} < ${(n + 1) ** 2} \\;\\Rightarrow\\; ${n} < \\sqrt{${N}} < ${n + 1}$$ Mit dem Taschenrechner: $\\sqrt{${N}} \\approx ${d1(w)}$.` },
  ];
  return gespraech(a, {
    titel: "Wo liegt die Wurzel?", gegeben: `$\\sqrt{${N}}$`, vorwissen: ["Quadratzahlen"], merkzettel: [MERK.wurzel],
    selbst: [frage(feld(a, "u"), "grenzen", { tol: GANZ, kurz: "kleinere ganze Zahl" }), frage(feld(a, "o"), "grenzen", { tol: GANZ, kurz: "größere ganze Zahl" }), frage(fw, "rechner", { tol: 0.051, kurz: `$\\sqrt{${N}}$ (eine Nachkommastelle)` })],
    hefteintrag: `$${n * n} < ${N} < ${(n + 1) ** 2}$\n\n$${n} < \\sqrt{${N}} < ${n + 1}$\n\n$\\sqrt{${N}} \\approx ${d1(w)}$`,
    rueckblick: {
      titel: "Einschachteln", frage: `Zwischen welchen ganzen Zahlen liegt $\\sqrt{${N}}$?`,
      schritte: [
        { kurz: "Quadratzahlen", text: `${N} liegt zwischen $${n}^2 = ${n * n}$ und $${n + 1}^2 = ${(n + 1) ** 2}$.` },
        { kurz: "Wurzeln", text: `Also liegt $\\sqrt{${N}}$ zwischen ${n} und ${n + 1}.` },
        { kurz: "Genauer", text: `Der Taschenrechner liefert $\\sqrt{${N}} \\approx ${d1(w)}$.` },
      ],
      einsicht: "Je größer die Zahl, desto größer ihre Wurzel. Darum übertragen sich die Grenzen.",
      mitnehmen: "Ich schätze die Wurzel mit den Quadratzahlen und prüfe so das Ergebnis des Taschenrechners.",
    },
    geogebra: z.fertig(sicht), schritte,
  });
}

function wDezimal(a) {
  const { X, x, k, st } = a.sok, f = feld(a, "w"), z = Zeichnung(), Xt = d(X), xt = d(x);
  const sicht = quadratZ(z, `A = ${Xt}`, "s = ?", `s = ${xt}`);
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Gesucht ist $\\sqrt{${Xt}}$. Das Komma stört zunächst. Wir lassen es weg und setzen es danach richtig.` },
    { id: "ohne", typ: "zahl", text: `Ohne Komma: Was ist $\\sqrt{${k * k}}$?`, loesung: k, toleranz: GANZ, falsch: `Welche Zahl ergibt mit sich selbst malgenommen ${k * k}?`,
      fehler: fe([F((k * k) / 2, "Das ist die Hälfte. Wurzelziehen heißt nicht halbieren.")], k, GANZ), tipps: [`$${k}^2 = ?$`], richtig: `${lob()} $\\sqrt{${k * k}} = ${k}$.` },
    { id: "stellen", typ: "zahl", text: `Wie viele Stellen hat $${Xt}$ nach dem Komma?`, loesung: 2 * st, toleranz: GANZ, falsch: "Zähle alle Ziffern hinter dem Komma, auch die Nullen.",
      fehler: fe([F(st, "Zähle noch einmal alle Ziffern hinter dem Komma, auch die Nullen.")], 2 * st, GANZ), tipps: ["Auch Nullen direkt hinter dem Komma zählen mit."], richtig: `${lob()} ${2 * st} Stellen nach dem Komma.` },
    { id: "wurzel", typ: "zahl", text: `Beim Quadrieren verdoppeln sich die Nachkommastellen. Die Wurzel hat also halb so viele, nämlich ${st}. Wie heißt $\\sqrt{${Xt}}$?`,
      loesung: x, toleranz: 0.00001, falsch: `Schreibe ${k} mit ${st} ${st === 1 ? "Stelle" : "Stellen"} nach dem Komma.`, fehler: fe(f.fallen, x, 0.00001),
      tipps: [`Schreibe ${k} so, dass es ${st === 1 ? "eine Stelle" : "zwei Stellen"} nach dem Komma hat.`],
      richtig: `${lob()} $\\sqrt{${Xt}} = ${xt}$.`, zeigeNachRichtig: ["seiteL"] },
    { id: "probe", typ: "zahl", text: `Mach die Probe: $${xt} \\cdot ${xt} = ?$`, loesung: X, toleranz: 0.0000001, falsch: `Rechne ${k} · ${k} und setze das Komma: ${2 * st} Stellen.`,
      fehler: fe([F(x * x * 100, "Zu wenige Nachkommastellen. Beim Malnehmen zählen die Stellen beider Faktoren."), F(x * x / 100, "Zu viele Nachkommastellen.")], X, 0.0000001),
      tipps: [`$${k} \\cdot ${k} = ${k * k}$, dann ${2 * st} Stellen nach dem Komma.`], richtig: `${lob()} Die Probe stimmt.` },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Erst ohne Komma rechnen, dann die Stellen halbieren. $$\\sqrt{${Xt}} = ${xt}, \\text{ denn } ${xt}^2 = ${Xt}$$` },
  ];
  return gespraech(a, {
    titel: "Wurzel aus einer Dezimalzahl", gegeben: `$\\sqrt{${Xt}}$`, vorwissen: ["Quadratzahlen", "Dezimalzahlen malnehmen"], merkzettel: [MERK.wurzel],
    selbst: [frage(f, "wurzel", { tol: 0.00001, kurz: `$\\sqrt{${Xt}}$` })],
    hefteintrag: `$\\sqrt{${k * k}} = ${k}$\n\n$${Xt}$ hat ${2 * st} Nachkommastellen, die Wurzel also ${st}.\n\n$\\sqrt{${Xt}} = ${xt}$, denn $${xt} \\cdot ${xt} = ${Xt}$`,
    rueckblick: {
      titel: "Stellen halbieren", frage: `Wie zieht man die Wurzel aus $${Xt}$?`,
      schritte: [
        { kurz: "Ohne Komma", text: `$\\sqrt{${k * k}} = ${k}$` },
        { kurz: "Stellen zählen", text: `${2 * st} Nachkommastellen unter der Wurzel, also ${st} im Ergebnis.` },
        { kurz: "Probe", text: `$${xt} \\cdot ${xt} = ${Xt}$` },
      ],
      einsicht: "Beim Quadrieren verdoppelt sich die Zahl der Nachkommastellen. Beim Wurzelziehen halbiert sie sich.",
      mitnehmen: "Ich mache bei Dezimalzahlen immer die Probe mit dem Malnehmen.",
    },
    geogebra: z.fertig(sicht), schritte,
  });
}

function wBruch(a) {
  const { p, q } = a.sok, f = feld(a, "w"), z = Zeichnung();
  const sicht = quadratZ(z, `A = \\frac{${p * p}}{${q * q}}`, "s = ?", `s = \\frac{${p}}{${q}}`);
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Gesucht ist $\\sqrt{\\frac{${p * p}}{${q * q}}}$. Bei einem Bruch ziehst du die Wurzel aus Zähler und Nenner einzeln.` },
    { id: "zaehler", typ: "zahl", text: `Was ist $\\sqrt{${p * p}}$?`, loesung: p, toleranz: GANZ, falsch: `Welche Zahl ergibt mit sich selbst malgenommen ${p * p}?`,
      fehler: fe([F((p * p) / 2, "Das ist die Hälfte. Wurzelziehen heißt nicht halbieren.")], p, GANZ), tipps: [`$${p}^2 = ${p * p}$?`], richtig: `${lob()} $\\sqrt{${p * p}} = ${p}$.` },
    { id: "nenner", typ: "zahl", text: `Und $\\sqrt{${q * q}}$?`, loesung: q, toleranz: GANZ, falsch: `Welche Zahl ergibt mit sich selbst malgenommen ${q * q}?`,
      fehler: fe([F((q * q) / 2, "Das ist die Hälfte. Wurzelziehen heißt nicht halbieren.")], q, GANZ), tipps: [`$${q}^2 = ${q * q}$?`], richtig: `${lob()} $\\sqrt{${q * q}} = ${q}$.` },
    { id: "bruch", typ: "zahl", text: "Wie heißt die Wurzel aus dem ganzen Bruch? Schreibe sie als Bruch, etwa 3/4.", loesung: p / q, toleranz: TB,
      falsch: "Oben die Wurzel aus dem Zähler, unten die Wurzel aus dem Nenner.", fehler: fe(f.fallen, p / q, TB), tipps: [`$\\frac{${p}}{${q}}$`],
      richtig: `${lob()} $\\sqrt{\\frac{${p * p}}{${q * q}}} = \\frac{${p}}{${q}}$.`, zeigeNachRichtig: ["seiteL"] },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: $$\\sqrt{\\frac{${p * p}}{${q * q}}} = \\frac{\\sqrt{${p * p}}}{\\sqrt{${q * q}}} = \\frac{${p}}{${q}}$$ Probe: $\\frac{${p}}{${q}} \\cdot \\frac{${p}}{${q}} = \\frac{${p * p}}{${q * q}}$.` },
  ];
  return gespraech(a, {
    titel: "Wurzel aus einem Bruch", gegeben: `$\\sqrt{\\frac{${p * p}}{${q * q}}}$`, vorwissen: ["Quadratzahlen", "Brüche malnehmen"], merkzettel: [MERK.wurzel],
    selbst: [frage(f, "bruch", { tol: TB, kurz: "Ergebnis (als Bruch)" })],
    hefteintrag: `$\\sqrt{\\frac{${p * p}}{${q * q}}} = \\frac{\\sqrt{${p * p}}}{\\sqrt{${q * q}}} = \\frac{${p}}{${q}}$`,
    rueckblick: {
      titel: "Oben und unten", frage: "Wie zieht man die Wurzel aus einem Bruch?",
      schritte: [
        { kurz: "Zähler", text: `$\\sqrt{${p * p}} = ${p}$` },
        { kurz: "Nenner", text: `$\\sqrt{${q * q}} = ${q}$` },
        { kurz: "Zusammen", text: `$\\frac{${p}}{${q}}$, denn $\\frac{${p}}{${q}} \\cdot \\frac{${p}}{${q}} = \\frac{${p * p}}{${q * q}}$` },
      ],
      einsicht: "Brüche werden malgenommen, indem man Zähler mit Zähler und Nenner mit Nenner malnimmt. Darum gilt: $$\\sqrt{\\frac{a}{b}} = \\frac{\\sqrt{a}}{\\sqrt{b}}$$",
      mitnehmen: "Ich ziehe die Wurzel aus Zähler und Nenner einzeln.",
    },
    geogebra: z.fertig(sicht), schritte,
  });
}

function wSumme(a) {
  const { x, y, erg, minus } = a.sok, f = feld(a, "w"), z = Zeichnung(), op = minus ? "-" : "+", innen = minus ? x * x - y * y : x * x + y * y;
  const m = minus ? masse(erg, y) : masse(x, y);
  const s = minus
    ? pythZ(z, { ...m, lV: "?", lW: `${y}`, lC: `${x}`, qV: `${erg * erg}`, qW: `${y * y}`, qC: `${x * x}`, quadrateAn: true, qtAn: ["qtW", "qtC"], wertV: `${erg}` })
    : pythZ(z, { ...m, lV: `${x}`, lW: `${y}`, lC: "?", qV: `${x * x}`, qW: `${y * y}`, qC: `${x * x + y * y}`, quadrateAn: true, qtAn: ["qtV", "qtW"], wertC: `${erg}` });
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Gesucht ist $\\sqrt{${x * x} ${op} ${y * y}}$. Unter der Wurzel steht eine ${minus ? "Differenz" : "Summe"}.\n\nDazu passt ein Bild: [[Quadrate|quadV,quadW,quadC]] über den Seiten eines rechtwinkligen Dreiecks.` },
    { id: "falle", typ: "wahl", text: `Darf man rechnen: $\\sqrt{${x * x} ${op} ${y * y}} = \\sqrt{${x * x}} ${op} \\sqrt{${y * y}} = ${x} ${op} ${y}$?`,
      optionen: [
        { text: "Nein. Zuerst wird unter der Wurzel gerechnet", richtig: true },
        { text: `Ja, man darf die Wurzel auf beide Zahlen verteilen`, hinweis: `Probe: $${minus ? x - y : x + y}^2 = ${(minus ? x - y : x + y) ** 2}$. Unter der Wurzel steht aber ${innen}.` },
      ],
      tipps: [`Rechne $(${x} ${op} ${y})^2$ und vergleiche mit $${x * x} ${op} ${y * y}$.`], richtig: "Genau. Bei Summen und Differenzen darf man die Wurzel nicht aufteilen, nur bei Produkten." },
    { id: "innen", typ: "zahl", text: `Was steht unter der Wurzel? $${x * x} ${op} ${y * y} = ?$`, loesung: innen, toleranz: GANZ, falsch: minus ? "Subtrahiere." : "Addiere.",
      fehler: fe([F(minus ? x * x + y * y : x * x - y * y, minus ? "Hier wird subtrahiert." : "Hier wird addiert.")], innen, GANZ), tipps: [`$${x * x} ${op} ${y * y}$`],
      richtig: `${lob()} Unter der Wurzel steht ${innen}.`, zeigeNachRichtig: [minus ? "qtV" : "qtC"] },
    { id: "wurzel", typ: "zahl", text: `Was ist $\\sqrt{${innen}}$?`, loesung: erg, toleranz: GANZ, falsch: `Welche Zahl ergibt mit sich selbst malgenommen ${innen}?`,
      fehler: fe(f.fallen, erg, GANZ), tipps: [`$${erg - 1}^2 = ${(erg - 1) ** 2}$, $${erg + 1}^2 = ${(erg + 1) ** 2}$`],
      richtig: `${lob()} $\\sqrt{${innen}} = ${erg}$, nicht $${minus ? x - y : x + y}$.` },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: $$\\sqrt{${x * x} ${op} ${y * y}} = \\sqrt{${innen}} = ${erg} \\neq ${x} ${op} ${y}$$ Erst unter der Wurzel rechnen, dann die Wurzel ziehen. Genau so rechnest du gleich beim Satz des Pythagoras.`, zeige: [minus ? "labVWert" : "labCWert"], verberge: [minus ? "labV" : "labC"] },
  ];
  return gespraech(a, {
    titel: `Wurzel aus einer ${minus ? "Differenz" : "Summe"}`, gegeben: `$\\sqrt{${x * x} ${op} ${y * y}}$`, vorwissen: ["Quadratzahlen", "Punkt vor Strich"], merkzettel: [MERK.wurzel],
    selbst: [frage(f, "wurzel", { tol: GANZ, kurz: `$\\sqrt{${x * x} ${op} ${y * y}}$` })],
    hefteintrag: `$\\sqrt{${x * x} ${op} ${y * y}} = \\sqrt{${innen}} = ${erg}$\n\nAber: $\\sqrt{${x * x}} ${op} \\sqrt{${y * y}} = ${x} ${op} ${y} = ${minus ? x - y : x + y}$. Das ist etwas anderes.`,
    rueckblick: {
      titel: "Erst innen rechnen", frage: `Warum ist $\\sqrt{${x * x} ${op} ${y * y}}$ nicht $${x} ${op} ${y}$?`,
      schritte: [
        { kurz: "Innen", text: `$${x * x} ${op} ${y * y} = ${innen}$` },
        { kurz: "Wurzel", text: `$\\sqrt{${innen}} = ${erg}$` },
        { kurz: "Vergleich", text: `$${x} ${op} ${y} = ${minus ? x - y : x + y}$ wäre falsch.` },
      ],
      einsicht: "Die Wurzel lässt sich auf Produkte verteilen, nicht auf Summen: $$\\sqrt{a \\cdot b} = \\sqrt{a} \\cdot \\sqrt{b}, \\text{ aber } \\sqrt{a + b} \\neq \\sqrt{a} + \\sqrt{b}$$",
      mitnehmen: "Unter der Wurzel rechne ich zuerst aus, was dort steht.",
    },
    geogebra: z.fertig(s.gross), schritte,
  });
}

function wTeilweise(a) {
  const { N, a: fa, b } = a.sok, z = Zeichnung();
  /* großes Quadrat aus fa · fa Kästchen, jedes mit dem Flächeninhalt b */
  const s = 5, c = s / fa, lin = [];
  for (let i = 1; i < fa; i++) { lin.push(seg([i * c, 0], [i * c, s])); lin.push(seg([0, i * c], [s, i * c])); }
  z.obj("quadrat", poly([[0, 0], [s, 0], [s, s], [0, s]]), { farbe: "gold", dicke: 3, fuellung: 0.25 }, true);
  z.liste("kaestchen", lin, { farbe: "matt", dicke: 1 }, false);
  z.obj("eins", poly([[0, 0], [c, 0], [c, c], [0, c]]), { farbe: "wasser", dicke: 2, fuellung: 0.5 }, false);
  const boxen = [[0, 0, s, s]];
  boxen.push(mitte(z, "flaeche", `A = ${N}`, s / 2, s + 0.55, "creme"));
  boxen.push(mitte(z, "einsText", `\\text{je } ${b}`, s + 0.3 + breite(`\\text{je } ${b}`) / 2, c / 2, "wasser", false));
  boxen.push(mitte(z, "seite", `${fa} \\cdot \\sqrt{${b}}`, s / 2, -0.5, "hellgold", false));
  const sicht = rahmen(boxen, 0.6);
  const quad = [];
  for (let t = 2; t < fa; t++) if (N % (t * t) === 0) quad.push(F(t * t, `${t * t} passt, aber es gibt eine größere Quadratzahl, die ${N} teilt.`));
  const fA = feld(a, "a"), fB = feld(a, "b");
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. ${N} ist keine Quadratzahl. Aber vielleicht steckt eine Quadratzahl als Faktor darin. Dann können wir sie aus der Wurzel herausziehen.` },
    { id: "faktor", typ: "zahl", text: `Welche ist die größte Quadratzahl, die ${N} ohne Rest teilt?`, loesung: fa * fa, toleranz: GANZ, falsch: "Probiere 4, 9, 16, 25, 36, 49 der Reihe nach.",
      fehler: fe([...quad, F(N, `${N} selbst ist keine Quadratzahl.`), F(b, `${b} ist keine Quadratzahl.`)], fa * fa, GANZ), tipps: ["4, 9, 16, 25, 36, 49: Welche teilt ohne Rest?"],
      richtig: `${lob()} $${N} = ${fa * fa} \\cdot ${b}$. Das große [[Quadrat|quadrat]] lässt sich in ${fa * fa} [[gleiche Kästchen|kaestchen]] zerlegen.`, zeigeNachRichtig: ["kaestchen"] },
    { id: "rest", typ: "zahl", text: `Wie groß ist der Rest: $${N} : ${fa * fa} = ?$`, loesung: b, toleranz: GANZ, falsch: `Teile ${N} durch ${fa * fa}.`,
      fehler: fe(fB.fallen, b, GANZ), tipps: [`$${fa * fa} \\cdot ? = ${N}$`], richtig: `${lob()} Jedes [[Kästchen|eins]] hat den Flächeninhalt ${b}.`, zeigeNachRichtig: ["eins", "einsText"] },
    { id: "vor", typ: "zahl", text: `Was ist $\\sqrt{${fa * fa}}$? Diese Zahl kommt vor die Wurzel.`, loesung: fa, toleranz: GANZ, falsch: `Welche Zahl ergibt mit sich selbst malgenommen ${fa * fa}?`,
      fehler: fe(fA.fallen, fa, GANZ), tipps: [`$${fa}^2 = ?$`], richtig: `${lob()} Die Seite besteht aus ${fa} Kästchenseiten, jede ist $\\sqrt{${b}}$ lang.`, zeigeNachRichtig: ["seite"] },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: $$\\sqrt{${N}} = \\sqrt{${fa * fa} \\cdot ${b}} = \\sqrt{${fa * fa}} \\cdot \\sqrt{${b}} = ${fa} \\cdot \\sqrt{${b}}$$ Unter der Wurzel bleibt keine Quadratzahl mehr als Faktor.` },
  ];
  return gespraech(a, {
    titel: "Teilweise die Wurzel ziehen", gegeben: `$\\sqrt{${N}}$`, vorwissen: ["Quadratzahlen", "$\\sqrt{a \\cdot b} = \\sqrt{a} \\cdot \\sqrt{b}$"], merkzettel: [MERK.wurzel],
    selbst: [frage(fA, "vor", { tol: GANZ, kurz: "a (vor der Wurzel)" }), frage(fB, "rest", { tol: GANZ, kurz: "b (unter der Wurzel)" })],
    hefteintrag: `$\\sqrt{${N}} = \\sqrt{${fa * fa} \\cdot ${b}} = \\sqrt{${fa * fa}} \\cdot \\sqrt{${b}} = ${fa} \\cdot \\sqrt{${b}}$`,
    rueckblick: {
      titel: "Quadratzahl herausziehen", frage: `Wie vereinfacht man $\\sqrt{${N}}$?`,
      schritte: [
        { kurz: "Zerlegen", text: `$${N} = ${fa * fa} \\cdot ${b}$ mit der größten Quadratzahl ${fa * fa}.` },
        { kurz: "Aufteilen", text: `$\\sqrt{${N}} = \\sqrt{${fa * fa}} \\cdot \\sqrt{${b}}$` },
        { kurz: "Herausziehen", text: `$\\sqrt{${fa * fa}} = ${fa}$, also $${fa} \\cdot \\sqrt{${b}}$.` },
      ],
      einsicht: "Bei Produkten darf man die Wurzel aufteilen: $$\\sqrt{a \\cdot b} = \\sqrt{a} \\cdot \\sqrt{b}$$",
      mitnehmen: "Ich suche die größte Quadratzahl, die die Zahl teilt.",
    },
    geogebra: z.fertig(sicht), schritte,
  });
}

/* ================= 2 · Hypotenuse ================= */
BAU["p-hypotenuse"] = (a) => {
  const { p, q, namen, exakt } = a.sok, [sp, sq, sh] = namen.map((x) => x.toLowerCase()), f = feld(a, "x"), tol = tw(f), c = Math.hypot(p, q);
  const z = Zeichnung(), cm = "\\text{ cm}";
  const sicht = pythZ(z, { ...masse(p, q), ecken: namen, lV: `${sp} = ${d(p)}${cm}`, lW: `${sq} = ${d(q)}${cm}`, lC: `${sh} = ?`, wertC: `${sh} ${exakt ? "=" : "\\approx"} ${wertTex(c, tol)}${cm}`,
    qV: `${sp}^2 = ${d(p * p)}`, qW: `${sq}^2 = ${d(q * q)}`, qC: `${sh}^2 = ${d(p * p + q * q)}` });
  const o = { art: "hyp", u: [sp, p], v: [sq, q], g: sh, e: "cm", tol, fallen: f.fallen,
    zeig: { formel: ["quadV", "quadW", "quadC"], q1: ["qtV"], q2: ["qtW"], qg: ["qtC"] } };
  const k = kern(o);
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Vor dir liegt ein [[rechtwinkliges Dreieck|flaeche]], der [[rechte Winkel|winkel]] liegt bei ${namen[2]}. Zwei Seiten kennst du, die dritte ist gesucht.` },
    hypWahl("hyp", "Welche Seite ist die Hypotenuse?", `${sh}`,
      [{ text: `${sp}`, hinweis: `${sp} liegt am rechten Winkel bei ${namen[2]}. Sie ist eine Kathete.` }, { text: `${sq}`, hinweis: `${sq} liegt am rechten Winkel bei ${namen[2]}. Sie ist eine Kathete.` }],
      [], `Genau. [[${sh}|seiteC]] liegt ${namen[2]} gegenüber. [[${sp}|seiteV]] und [[${sq}|seiteW]] sind die Katheten.`),
    ...k.schritte,
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Das [[Quadrat über der Hypotenuse|quadC]] ist so groß wie die beiden anderen zusammen. $$${sh} = \\sqrt{${sp}^2 + ${sq}^2} ${k.gl} ${k.wt}\\text{ cm}$$ Probe mit Augenmaß: Die Hypotenuse ist länger als jede Kathete.`, zeige: ["labCWert"], verberge: ["labC"] },
  ];
  sichtAb(schritte, "q1", sicht.gross);
  return gespraech(a, {
    titel: "Die Hypotenuse berechnen", gegeben: `rechter Winkel bei ${namen[2]}, $${sp} = ${d(p)}$ cm, $${sq} = ${d(q)}$ cm`,
    vorwissen: ["Quadrieren", "Quadratwurzel"], merkzettel: [MERK.pyth],
    selbst: [frage(f, "wurzel", { tol, kurz: `$${sh}$ in cm${tol === GANZ ? "" : " (eine Nachkommastelle)"}` })],
    hefteintrag: hefte(k, o, `Rechter Winkel bei ${namen[2]}, Hypotenuse $${sh}$\n\n`),
    rueckblick: rbPyth(k, { ...o, frage: `Wie lang ist die Hypotenuse $${sh}$?`, dreieck: `Der rechte Winkel liegt bei ${namen[2]}.` }),
    geogebra: z.fertig(sicht.klein), schritte,
  });
};

/* ================= 3 · Kathete ================= */
BAU["p-kathete"] = (a) => (a.sok.v === "kat" ? kKathete(a) : kGiebel(a));

function kKathete(a) {
  const { H, k: kk, namen, exakt } = a.sok, [sx, sk, sh] = namen.map((x) => x.toLowerCase()), f = feld(a, "x"), tol = tw(f), x = Math.sqrt(H * H - kk * kk);
  const z = Zeichnung(), cm = "\\text{ cm}";
  const sicht = pythZ(z, { ...masse(x, kk), ecken: namen, lV: `${sx} = ?`, lW: `${sk} = ${kk}${cm}`, lC: `${sh} = ${H}${cm}`, wertV: `${sx} ${exakt ? "=" : "\\approx"} ${wertTex(x, tol)}${cm}`,
    qV: `${sx}^2 = ${H * H - kk * kk}`, qW: `${sk}^2 = ${kk * kk}`, qC: `${sh}^2 = ${H * H}` });
  const o = { art: "kat", u: [sh, H], v: [sk, kk], g: sx, e: "cm", tol, fallen: f.fallen,
    zeig: { formel: ["quadV", "quadW", "quadC"], q1: ["qtC"], q2: ["qtW"], qg: ["qtV"] } };
  const k = kern(o);
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Der [[rechte Winkel|winkel]] liegt bei ${namen[2]}. Diesmal kennst du die längste Seite. Gesucht ist [[${sx}|seiteV]].` },
    hypWahl("hyp", "Welche Seite ist die Hypotenuse?", `${sh}`,
      [{ text: `${sx}`, hinweis: `${sx} liegt am rechten Winkel bei ${namen[2]}. Sie ist eine Kathete.` }, { text: `${sk}`, hinweis: `${sk} liegt am rechten Winkel bei ${namen[2]}. Sie ist eine Kathete.` }],
      [], `Genau. [[${sh}|seiteC]] ist die Hypotenuse. Gesucht ist also eine Kathete.`),
    ...k.schritte,
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Das [[Quadrat über ${sx}|quadV]] ist das große Quadrat ohne das [[Quadrat über ${sk}|quadW]]. $$${sx} = \\sqrt{${sh}^2 - ${sk}^2} ${k.gl} ${k.wt}\\text{ cm}$$ Probe: ${k.wt.replace("{,}", ",")} cm ist kürzer als die Hypotenuse ${H} cm.`, zeige: ["labVWert"], verberge: ["labV"] },
  ];
  sichtAb(schritte, "q1", sicht.gross);
  return gespraech(a, {
    titel: "Eine Kathete berechnen", gegeben: `rechter Winkel bei ${namen[2]}, $${sh} = ${H}$ cm, $${sk} = ${kk}$ cm`,
    vorwissen: ["Satz des Pythagoras", "Quadratwurzel"], merkzettel: [MERK.pyth, MERK.kat],
    selbst: [frage(f, "wurzel", { tol, kurz: `$${sx}$ in cm${tol === GANZ ? "" : " (eine Nachkommastelle)"}` })],
    hefteintrag: hefte(k, o, `Rechter Winkel bei ${namen[2]}, Hypotenuse $${sh}$, gesucht die Kathete $${sx}$\n\n`),
    rueckblick: rbPyth(k, { ...o, frage: `Wie lang ist die Kathete $${sx}$?`, dreieck: `Der rechte Winkel liegt bei ${namen[2]}.` }),
    geogebra: z.fertig(sicht.klein), schritte,
  });
}

function kGiebel(a) {
  const seitig = a.sok.v === "seitig", s = a.sok.s, gg = seitig ? s : a.sok.g, e = seitig ? "cm" : a.sok.e, zelt = !seitig && a.sok.zelt;
  const fh = feld(a, "h"), tol = tw(fh), h = Math.sqrt(s * s - (gg * gg) / 4), z = Zeichnung(), E = `\\text{ ${e}}`;
  const sicht = giebelZ(z, s, gg, { s: `${s}${E}`, g: `${gg}${E}`, h: "h = ?", hw: `h ${tol === GANZ ? "=" : "\\approx"} ${wertTex(h, tol)}${E}`, halb: `${d(gg / 2)}${E}` });
  const o = { p: "", art: "kat", u: ["s", s], v: ["\\left(\\tfrac{g}{2}\\right)", gg / 2], g: "h", e, tol, fallen: fh.fallen, ohneFormel: true, zeig: { wert: [] } };
  const k = kern(o);
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. ${zelt ? "Die Vorderseite des Zeltes ist" : "Vor dir liegt"} ein ${seitig ? "gleichseitiges" : "gleichschenkliges"} [[Dreieck|giebel]]. Gesucht ist die [[Höhe|hoehe]]. Einen rechten Winkel sieht man erst auf den zweiten Blick.` },
    { id: "teil", typ: "wahl", text: "Wo steckt ein rechtwinkliges Dreieck?",
      optionen: [
        { text: "Die Höhe teilt das Dreieck in zwei rechtwinklige Hälften", richtig: true },
        { text: "Das ganze Dreieck ist rechtwinklig", hinweis: "An keiner Ecke ist ein rechter Winkel. Erst die Höhe bildet einen, unten an der Basis." },
        { text: "Es gibt keines, Pythagoras hilft hier nicht", hinweis: "Die Höhe steht senkrecht auf der Basis. Dort entstehen zwei rechte Winkel." },
      ],
      tipps: ["Wo steht die Höhe auf der Basis?"], richtig: "Genau. Wir rechnen in der [[linken Hälfte|halb]].", zeigeNachRichtig: ["halb"] },
    { id: "halbe", typ: "zahl", text: `Die Höhe trifft die Basis genau in der Mitte. Wie lang ist die [[untere Kathete|halbe]] im Teildreieck, in ${e}?`, loesung: gg / 2, toleranz: tq(gg / 2),
      falsch: `Halbiere die Basis ${gg} ${e}.`, fehler: fe([F(gg, "Das ist die ganze Basis. Die Hälfte gehört zum Teildreieck."), F(2 * gg, "Halbieren, nicht verdoppeln.")], gg / 2, tq(gg / 2)),
      tipps: [`$${gg} : 2$`], richtig: `${lob()} Die untere Kathete ist ${d(gg / 2).replace("{,}", ",")} ${e} lang.`, zeigeNachRichtig: ["tHalb"] },
    hypWahl("hyp", "Welche Seite ist im Teildreieck die Hypotenuse?", seitig ? "die Seite s" : "der Schenkel s",
      [{ text: "die Höhe h", hinweis: "Die Höhe liegt am rechten Winkel. Sie ist eine Kathete, und zwar die gesuchte." }, { text: "die halbe Basis", hinweis: "Die halbe Basis liegt am rechten Winkel. Sie ist eine Kathete." }],
      [], `Genau. ${seitig ? "Die [[Seite|schenkel]]" : "Der [[Schenkel|schenkel]]"} liegt dem rechten Winkel gegenüber. Gesucht ist eine Kathete: $h^2 = s^2 - \\left(\\tfrac{g}{2}\\right)^2$.`),
    ...k.schritte,
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Im gleich${seitig ? "seitigen" : "schenkligen"} Dreieck rechnest du mit der halben Basis. $$h = \\sqrt{${s}^2 - ${d(gg / 2)}^2} ${k.gl} ${k.wt}\\text{ ${e}}$$`, zeige: ["tHWert"], verberge: ["tH"] },
  ];
  const fhalb = feld(a, "halb");
  return gespraech(a, {
    titel: zelt ? "Wie hoch ist das Zelt?" : "Die Höhe im Dreieck", gegeben: seitig ? `gleichseitig, Seite ${s} cm` : `Schenkel ${s} ${e}, Basis ${gg} ${e}`,
    vorwissen: ["Satz des Pythagoras", seitig ? "Gleichseitiges Dreieck" : "Gleichschenkliges Dreieck"], merkzettel: [MERK.pyth, MERK.kat],
    selbst: [...(fhalb ? [frage(fhalb, "halbe", { tol: GANZ, kurz: `halbe Basis in ${e}` })] : []), frage(fh, "wurzel", { tol, kurz: `Höhe h in ${e}${tol === GANZ ? "" : " (eine Nachkommastelle)"}` })],
    hefteintrag: `Die Höhe teilt das Dreieck in zwei rechtwinklige Dreiecke. Hypotenuse: ${seitig ? "Seite" : "Schenkel"} s = ${s} ${e}, Kathete: halbe Basis ${d(gg / 2).replace("{,}", ",")} ${e}\n\n` + hefte(k, o),
    rueckblick: rbPyth(k, { ...o, frage: "Wie hoch ist das Dreieck?", dreieck: "Die Höhe teilt das Dreieck in zwei rechtwinklige Hälften. In einer Hälfte ist die halbe Basis eine Kathete." }),
    geogebra: z.fertig(sicht), schritte,
  });
}

/* ================= 4 · Rechtwinklig oder nicht? ================= */
BAU["p-pruefen"] = (a) => (a.sok.v === "beet" ? rBeet(a) : rPruef(a));

function rPruef(a) {
  const ecke = a.sok.v === "ecke", s = a.sok.s, t = [...s].sort((u, v) => u - v), [x, y, zz] = t, sum = x * x + y * y, recht = ecke || a.sok.recht;
  const z = Zeichnung(), fs = feld(a, "s"), fz = feld(a, "z");
  let sicht, iz, i1, i2, namen;
  if (ecke) {
    namen = a.sok.ecken.map((e) => e.toLowerCase()); iz = s.indexOf(zz); i1 = (iz + 1) % 3; i2 = (iz + 2) % 3;
    sicht = seitenZ(z, s[i1], s[i2], zz, [`${namen[i1]} = ${s[i1]}`, `${namen[i2]} = ${s[i2]}`, `${namen[iz]} = ${zz}`], [a.sok.ecken[i1], a.sok.ecken[i2], a.sok.ecken[iz]]).sicht;
  } else sicht = seitenZ(z, x, y, zz, [String(x), String(y), String(zz)]).sicht;
  const grad = Math.round((Math.acos((x * x + y * y - zz * zz) / (2 * x * y)) * 180) / Math.PI);
  const zText = ecke ? `${namen[iz]} = ${zz}` : `${zz}`;
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Vor dir liegt ein [[Dreieck|dreieck]] mit den Seiten ${s.join(" cm, ")} cm. ${ecke ? "Es ist rechtwinklig. Wo liegt der rechte Winkel?" : "Ist es rechtwinklig? Ansehen reicht nicht, wir rechnen."}\n\nDer Satz des Pythagoras gilt auch umgekehrt: Passen die drei Seiten zu $a^2 + b^2 = c^2$, ist das Dreieck rechtwinklig.` },
    { id: "laengste", typ: "wahl", text: "Welche Seite kommt als Hypotenuse in Frage?",
      optionen: ohneDoppelte([
        { text: `die längste Seite, ${zText} cm`, richtig: true },
        ...((ecke ? s[i2] : y) < zz ? [{ text: `${ecke ? `${namen[i2]} = ` : ""}${ecke ? s[i2] : y} cm`, hinweis: "Die Hypotenuse ist immer die längste Seite." }] : []),
        ...((ecke ? s[i1] : x) < zz ? [{ text: `${ecke ? `${namen[i1]} = ` : ""}${ecke ? s[i1] : x} cm`, hinweis: "Die Hypotenuse ist immer die längste Seite." }] : []),
      ]),
      tipps: ["Die Hypotenuse liegt dem rechten Winkel gegenüber. Sie ist die längste Seite."], richtig: `Genau. Nur [[die längste Seite|tUnten]] kann die Hypotenuse sein.` },
    { id: "summe", typ: "zahl", text: `Quadriere die beiden kürzeren Seiten und addiere: $${x}^2 + ${y}^2 = ?$`, loesung: sum, toleranz: GANZ, falsch: `$${x * x} + ${y * y}$`,
      fehler: fe(fs.fallen, sum, GANZ), tipps: [`$${x}^2 = ${x * x}$, $${y}^2 = ${y * y}$`], richtig: `${lob()} $${x}^2 + ${y}^2 = ${sum}$.` },
    { id: "lang", typ: "zahl", text: `Und das Quadrat der längsten Seite: $${zz}^2 = ?$`, loesung: zz * zz, toleranz: GANZ, falsch: `$${zz} \\cdot ${zz}$`,
      fehler: fe(fz.fallen, zz * zz, GANZ), tipps: [`$${zz} \\cdot ${zz}$`], richtig: `${lob()} $${zz}^2 = ${zz * zz}$.` },
  ];
  if (ecke) schritte.push({ id: "ecke", typ: "wahl", text: `$${sum} = ${zz * zz}$: Das Dreieck ist rechtwinklig. An welcher Ecke liegt der rechte Winkel?`,
    optionen: a.sok.ecken.map((E, i) => (i === iz ? { text: E, richtig: true } : { text: E, hinweis: `${E} liegt nicht der längsten Seite gegenüber. Die längste Seite ist ${namen[iz]}.` })),
    tipps: [`Der rechte Winkel liegt der längsten Seite ${namen[iz]} gegenüber.`], richtig: `Genau. Der [[rechte Winkel|rechter]] liegt bei ${a.sok.ecken[iz]}, gegenüber von ${namen[iz]}.`, zeigeNachRichtig: ["rechter"] });
  else schritte.push({ id: "urteil", typ: "wahl", text: `Vergleiche $${sum}$ und $${zz * zz}$. Ist das Dreieck rechtwinklig?`,
    optionen: [
      { text: "ja, rechtwinklig", ...(recht ? { richtig: true } : { hinweis: `$${sum} \\neq ${zz * zz}$. Für einen rechten Winkel müssten beide gleich sein.` }) },
      { text: "nein, nicht rechtwinklig", ...(!recht ? { richtig: true } : { hinweis: `$${sum} = ${zz * zz}$. Beide sind gleich, also ist das Dreieck rechtwinklig.` }) },
    ],
    tipps: ["Rechtwinklig nur, wenn beide Zahlen genau gleich sind."],
    richtig: recht ? "Genau. Der [[rechte Winkel|rechter]] liegt der längsten Seite gegenüber."
      : `Genau. ${sum > zz * zz ? `$${sum} > ${zz * zz}$: Der Winkel gegenüber der längsten Seite ist kleiner als 90°` : `$${sum} < ${zz * zz}$: Der Winkel gegenüber der längsten Seite ist größer als 90°`}, nämlich [[etwa ${grad}°|bogen,bogenText]].`,
    zeigeNachRichtig: recht ? ["rechter"] : ["bogen", "bogenText"] });
  schritte.push({ id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Die beiden kürzeren Seiten quadrieren und addieren, die längste quadrieren, vergleichen. $$${x}^2 + ${y}^2 = ${sum} ${recht ? "=" : "\\neq"} ${zz * zz} = ${zz}^2$$ ${recht ? "Gleich: rechtwinklig." : "Nicht gleich: nicht rechtwinklig."}` });
  return gespraech(a, {
    titel: ecke ? "Wo ist der rechte Winkel?" : "Rechtwinklig oder nicht?", gegeben: `Seiten ${s.join(" cm, ")} cm`,
    vorwissen: ["Satz des Pythagoras", "Quadrieren"], merkzettel: [MERK.umkehr],
    selbst: [frage(fs, "summe", { tol: GANZ, kurz: "kürzere² + kürzere²" }), frage(fz, "lang", { tol: GANZ, kurz: "längste²" })],
    hefteintrag: `Längste Seite: ${zz} cm\n\n$${x}^2 + ${y}^2 = ${x * x} + ${y * y} = ${sum}$\n\n$${zz}^2 = ${zz * zz}$\n\n${recht ? `Gleich: Das Dreieck ist rechtwinklig${ecke ? `, der rechte Winkel liegt bei ${a.sok.ecken[iz]}` : ""}.` : "Nicht gleich: Das Dreieck ist nicht rechtwinklig."}`,
    rueckblick: {
      titel: "Die Probe mit Pythagoras", frage: ecke ? "Wo liegt der rechte Winkel?" : "Ist das Dreieck rechtwinklig?",
      schritte: [
        { kurz: "Längste Seite", text: `Nur die längste Seite, ${zz} cm, kann die Hypotenuse sein.` },
        { kurz: "Quadrate", text: `$${x}^2 + ${y}^2 = ${sum}$ und $${zz}^2 = ${zz * zz}$` },
        { kurz: "Vergleich", text: recht ? `Gleich: rechtwinklig${ecke ? `, der rechte Winkel liegt bei ${a.sok.ecken[iz]}` : ""}.` : "Nicht gleich: nicht rechtwinklig." },
      ],
      einsicht: "Der Satz des Pythagoras gilt in beide Richtungen: Ist das Dreieck rechtwinklig, gilt $a^2 + b^2 = c^2$. Gilt $a^2 + b^2 = c^2$, ist es rechtwinklig.",
      mitnehmen: "Ich nehme immer die längste Seite als c und vergleiche genau.",
    },
    geogebra: z.fertig(sicht), schritte,
  });
}

function rBeet(a) {
  const { l, b, m, recht, e, ding } = a.sok, f = feld(a, "d"), tol = tw(f), dd = Math.hypot(l, b), z = Zeichnung(), E = `\\text{ ${e}}`;
  const sicht = rechteckZ(z, l, b, { l: `${d(l)}${E}`, b: `${d(b)}${E}`, d: "d = ?", dw: `d \\approx ${d1(dd)}${E}`, oben: `\\text{gemessen: } ${d(m)}${E}` });
  const o = { art: "hyp", u: ["l", l], v: ["b", b], g: "d", e, tol, fallen: f.fallen, zeig: {} };
  const k = kern(o);
  const was = { beet: "Das [[Beet|rechteck]]", tisch: "Die [[Tischplatte|rechteck]]", feld: "Das [[Spielfeld|rechteck]]" }[ding] || "Das [[Rechteck|rechteck]]";
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. ${was} soll rechte Winkel haben. Ob die [[Ecke|winkel]] stimmt, zeigt die [[Diagonale|diag]]: Wir rechnen aus, wie lang sie bei einem rechten Winkel sein müsste.` },
    hypWahl("hyp", "Welche Strecke ist im rechtwinkligen Dreieck die Hypotenuse?", "die Diagonale",
      [{ text: `die Länge ${d(l).replace("{,}", ",")} ${e}`, hinweis: "Die Länge liegt am rechten Winkel. Sie ist eine Kathete." }, { text: `die Breite ${d(b).replace("{,}", ",")} ${e}`, hinweis: "Die Breite liegt am rechten Winkel. Sie ist eine Kathete." }],
      ["dreieck"], "Genau. Die Diagonale teilt das Rechteck in zwei [[rechtwinklige Dreiecke|dreieck]]."),
    ...k.schritte,
    { id: "urteil", typ: "wahl", text: `Bei einem rechten Winkel wäre die Diagonale etwa ${d1(dd).replace("{,}", ",")} ${e} lang. Gemessen wurden ${d(m).replace("{,}", ",")} ${e}. Ist die Ecke rechtwinklig?`,
      optionen: [
        { text: "ja", ...(recht ? { richtig: true } : { hinweis: `${d(m).replace("{,}", ",")} ${e} weicht deutlich von ${d1(dd).replace("{,}", ",")} ${e} ab.` }) },
        { text: "nein", ...(!recht ? { richtig: true } : { hinweis: `${d(m).replace("{,}", ",")} ${e} passt zu ${d1(dd).replace("{,}", ",")} ${e}. Kleine Abweichungen kommen vom Runden.` }) },
      ],
      tipps: ["Vergleiche die berechnete und die gemessene Diagonale."],
      richtig: recht ? "Genau. Die Ecke ist rechtwinklig." : `Genau. ${m > dd ? "Die Diagonale ist zu lang: Der Winkel ist größer als 90°." : "Die Diagonale ist zu kurz: Der Winkel ist kleiner als 90°."}` },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Mit der Diagonale prüft man rechte Winkel. $$d = \\sqrt{${d(l)}^2 + ${d(b)}^2} \\approx ${d1(dd)}${E}$$ Gemessen: ${d(m).replace("{,}", ",")} ${e}. ${recht ? "Das passt." : "Das passt nicht."}`, zeige: ["tDWert"], verberge: ["tD"] },
  ];
  return gespraech(a, {
    titel: "Ist die Ecke rechtwinklig?", gegeben: `${d(l).replace("{,}", ",")} ${e} mal ${d(b).replace("{,}", ",")} ${e}, Diagonale gemessen ${d(m).replace("{,}", ",")} ${e}`,
    vorwissen: ["Satz des Pythagoras", "Rechteck"], merkzettel: [MERK.pyth, MERK.umkehr],
    selbst: [frage(f, "wurzel", { tol, kurz: `Diagonale bei rechtem Winkel in ${e} (eine Nachkommastelle)` })],
    hefteintrag: hefte(k, o, "Die Diagonale ist die Hypotenuse.\n\n") + `\n\nGemessen: ${d(m).replace("{,}", ",")} ${e}. ${recht ? "Die Ecke ist rechtwinklig." : "Die Ecke ist nicht rechtwinklig."}`,
    rueckblick: rbPyth(k, { ...o, frage: "Ist die Ecke rechtwinklig?", dreieck: "Die Diagonale teilt das Rechteck in zwei rechtwinklige Dreiecke." }),
    geogebra: z.fertig(sicht), schritte,
  });
}

/* ================= 5 · Sachaufgaben ================= */
BAU["p-sach"] = (a) => ({ leiter: sLeiter, bildschirm: sBildschirm, dach: sDach, skate: sRampe, rollstuhl: sRampe, abstand: sAbstand, quader: sQuader, acker: sAcker })[a.sok.v](a);

/* gemeinsamer Rahmen: Anfang, Hypotenuse wählen, Kern, Zusatzschritte, Schluss */
function sach(a, o) {
  const k = kern(o.kern);
  const schritte = [
    { id: "anfang", typ: "rede", text: o.anfang },
    hypWahl("hyp", o.hyp.frage || "Welche Strecke ist im rechtwinkligen Dreieck die Hypotenuse?", o.hyp.richtig, o.hyp.falsch, o.hyp.zeig, o.hyp.nachher),
    ...(o.vorher || []), ...k.schritte, ...(o.nachher ? o.nachher(k) : []),
    { id: "schluss", typ: "rede", text: o.schluss(k), zeige: o.schlussZeige || [], verberge: o.schlussVerberge || [] },
  ];
  return gespraech(a, {
    titel: o.titel, gegeben: o.gegeben, vorwissen: ["Satz des Pythagoras", "Quadratwurzel"], merkzettel: [MERK.pyth, ...(o.kern.art === "kat" ? [MERK.kat] : [])],
    selbst: o.selbst, hefteintrag: (o.vorEintrag || "") + hefte(k, o.kern) + (o.nachEintrag ? o.nachEintrag(k) : ""),
    rueckblick: rbPyth(k, { ...o.kern, frage: o.frage, dreieck: o.dreieck }),
    geogebra: o.geogebra, schritte,
  });
}

function sLeiter(a) {
  const { fall, L, x, h } = a.sok, f = feld(a, "x"), tol = tw(f), z = Zeichnung(), m = "\\text{ m}";
  const gesucht = fall === "laenge" ? Math.hypot(x, h) : fall === "hoch" ? Math.sqrt(L * L - x * x) : Math.sqrt(L * L - h * h);
  const wt = `\\approx ${wertTex(gesucht, tol)}${m}`;
  const sicht = leiterZ(z, x, h, {
    L: fall === "laenge" ? "L = ?" : `L = ${d(L)}${m}`, x: fall === "fuss" ? "x = ?" : `x = ${d(x)}${m}`, h: fall === "hoch" ? "h = ?" : `h = ${d(h)}${m}`,
    Lw: fall === "laenge" ? `L ${wt}` : null, xw: fall === "fuss" ? `x ${wt}` : null, hw: fall === "hoch" ? `h ${wt}` : null });
  const kern = fall === "laenge" ? { art: "hyp", u: ["x", x], v: ["h", h], g: "L" } : fall === "hoch" ? { art: "kat", u: ["L", L], v: ["x", x], g: "h" } : { art: "kat", u: ["L", L], v: ["h", h], g: "x" };
  const tn = { laenge: "tL", hoch: "tH", fuss: "tX" }[fall];
  return sach(a, {
    titel: "Die Leiter an der Wand", geogebra: z.fertig(sicht),
    gegeben: fall === "laenge" ? `Höhe ${d(h).replace("{,}", ",")} m, Abstand ${d(x).replace("{,}", ",")} m` : `Leiter ${d(L).replace("{,}", ",")} m, ${fall === "hoch" ? `Abstand ${d(x).replace("{,}", ",")} m` : `Höhe ${d(h).replace("{,}", ",")} m`}`,
    anfang: `Sei gegrüßt, {name}. Eine [[Leiter|leiter]] lehnt an einer [[Wand|wand]]. Wand und [[Boden|boden]] bilden einen [[rechten Winkel|winkel]]. ${fall === "laenge" ? "Wie lang muss die Leiter sein?" : fall === "hoch" ? "Wie hoch reicht sie?" : "Wie weit steht ihr Fuß von der Wand weg?"}`,
    hyp: { richtig: "die Leiter", falsch: [{ text: "die Höhe an der Wand", hinweis: "Die Höhe liegt am rechten Winkel zwischen Wand und Boden. Sie ist eine Kathete." }, { text: "der Abstand am Boden", hinweis: "Der Abstand liegt am rechten Winkel. Er ist eine Kathete." }],
      zeig: ["dreieck"], nachher: `Genau. Die [[Leiter|leiter]] liegt dem rechten Winkel gegenüber. ${fall === "laenge" ? "Gesucht ist also die Hypotenuse." : "Gesucht ist also eine Kathete."}` },
    kern: { ...kern, e: "m", tol, fallen: f.fallen, zeig: {} },
    schluss: (k) => `So halten wir fest, {name}: Leiter, Wand und Boden bilden ein rechtwinkliges Dreieck, die Leiter ist die Hypotenuse. $$${kern.g} = \\sqrt{${kern.u[0]}^2 ${kern.art === "hyp" ? "+" : "-"} ${kern.v[0]}^2} \\approx ${k.wt}\\text{ m}$$`,
    schlussZeige: [tn + "Wert"], schlussVerberge: [tn],
    selbst: [frage(f, "wurzel", { tol, kurz: `${fall === "laenge" ? "Länge der Leiter" : fall === "hoch" ? "Höhe" : "Abstand"} in m (eine Nachkommastelle)` })],
    frage: fall === "laenge" ? "Wie lang muss die Leiter sein?" : fall === "hoch" ? "Wie hoch reicht die Leiter?" : "Wie weit steht der Fuß von der Wand?",
    dreieck: "Leiter, Wand und Boden bilden ein rechtwinkliges Dreieck mit dem rechten Winkel unten an der Wand.",
  });
}

function sBildschirm(a) {
  const { b, h } = a.sok, fd = feld(a, "d"), fz = feld(a, "z"), tol = tw(fd), dd = Math.hypot(b, h), zoll = fz.wert, z = Zeichnung(), cm = "\\text{ cm}";
  const sicht = rechteckZ(z, b, h, { l: `${b}${cm}`, b: `${h}${cm}`, d: "d = ?", dw: `d \\approx ${d1(dd)}${cm}` }, { tv: true });
  return sach(a, {
    titel: "Die Bildschirmdiagonale", geogebra: z.fertig(sicht), gegeben: `Bild ${b} cm breit, ${h} cm hoch`,
    anfang: `Sei gegrüßt, {name}. Bildschirme werden über ihre [[Diagonale|diag]] gemessen, und zwar in Zoll. Wir rechnen sie zuerst in Zentimetern aus.`,
    hyp: { richtig: "die Diagonale", falsch: [{ text: "die Breite", hinweis: "Die Breite liegt am rechten Winkel. Sie ist eine Kathete." }, { text: "die Höhe", hinweis: "Die Höhe liegt am rechten Winkel. Sie ist eine Kathete." }],
      zeig: ["dreieck"], nachher: "Genau. Die Diagonale teilt das Bild in zwei [[rechtwinklige Dreiecke|dreieck]]." },
    kern: { art: "hyp", u: ["b", b], v: ["h", h], g: "d", e: "cm", tol, fallen: fd.fallen, zeig: {} },
    nachher: () => [{ id: "zoll", typ: "zahl", text: `Ein Zoll sind 2,54 cm. Wie viel Zoll hat die Diagonale? Runde auf ganze Zoll.`, loesung: zoll, toleranz: GANZ,
      falsch: `Teile ${d1(dd).replace("{,}", ",")} durch 2,54.`, fehler: fe(fz.fallen, zoll, GANZ), tipps: [`$${d1(dd)} : 2{,}54$`], richtig: `${lob()} Ein ${zoll}-Zoll-Bildschirm.` }],
    schluss: (k) => `So halten wir fest, {name}: $$d = \\sqrt{${b}^2 + ${h}^2} \\approx ${k.wt}\\text{ cm} \\approx ${zoll}\\text{ Zoll}$$ Von Zentimeter nach Zoll wird durch 2,54 geteilt.`,
    schlussZeige: ["tDWert"], schlussVerberge: ["tD"],
    selbst: [frage(fd, "wurzel", { tol, kurz: "Diagonale in cm (eine Nachkommastelle)" }), frage(fz, "zoll", { tol: GANZ, kurz: "Diagonale in Zoll" })],
    nachEintrag: () => `\n\n$${d1(dd)} : 2{,}54 \\approx ${zoll}$ Zoll`,
    frage: "Wie groß ist die Bildschirmdiagonale?", dreieck: "Die Diagonale teilt das Bild in zwei rechtwinklige Dreiecke.",
  });
}

function sDach(a) {
  const { B, H } = a.sok, fs = feld(a, "s"), fh = feld(a, "halb"), tol = tw(fs), sp = Math.hypot(B / 2, H), z = Zeichnung(), m = "\\text{ m}";
  const sicht = giebelZ(z, sp, B, { s: "s = ?", sw: `s \\approx ${d1(sp)}${m}`, g: `${B}${m}`, h: `${d(H)}${m}`, halb: `${d(B / 2)}${m}` });
  return sach(a, {
    titel: "Der Dachsparren", geogebra: z.fertig(sicht), gegeben: `Hausbreite ${B} m, Firsthöhe ${d(H).replace("{,}", ",")} m`,
    anfang: `Sei gegrüßt, {name}. Ein [[Sparren|schenkel]] reicht vom First bis zur Traufkante. Die [[Höhe|hoehe]] des Dachs steht genau in der Mitte senkrecht.`,
    hyp: { richtig: "der Sparren", falsch: [{ text: "die Firsthöhe", hinweis: "Die Höhe liegt am rechten Winkel. Sie ist eine Kathete." }, { text: "die halbe Hausbreite", hinweis: "Die halbe Breite liegt am rechten Winkel. Sie ist eine Kathete." }],
      zeig: ["halb"], nachher: "Genau. Der Sparren liegt dem rechten Winkel in der Mitte gegenüber. Wir rechnen in der [[linken Hälfte|halb]]." },
    vorher: [{ id: "halbe", typ: "zahl", text: "Wie lang ist die waagerechte Kathete unter dem Sparren, in m?", loesung: B / 2, toleranz: tq(B / 2), falsch: `Der Sparren reicht nur bis zur Mitte. Halbiere ${B} m.`,
      fehler: fe(fh.fallen, B / 2, tq(B / 2)), tipps: [`$${B} : 2$`], richtig: `${lob()} ${B / 2} m.`, zeigeNachRichtig: ["tHalb"] }],
    kern: { art: "hyp", u: ["a", B / 2], v: ["h", H], g: "s", e: "m", tol, fallen: fs.fallen, zeig: {} },
    schluss: (k) => `So halten wir fest, {name}: Der Sparren ist die Hypotenuse, die Kathete unten ist die halbe Hausbreite. $$s = \\sqrt{${B / 2}^2 + ${d(H)}^2} \\approx ${k.wt}\\text{ m}$$`,
    schlussZeige: ["tSWert"], schlussVerberge: ["tS"],
    selbst: [frage(fh, "halbe", { tol: GANZ, kurz: "halbe Hausbreite in m" }), frage(fs, "wurzel", { tol, kurz: "Sparren in m (eine Nachkommastelle)" })],
    vorEintrag: `Kathete unten: halbe Breite $a = ${B} : 2 = ${B / 2}$ m\n\n`,
    frage: "Wie lang ist ein Dachsparren?", dreieck: "Die Höhe teilt den Giebel in zwei rechtwinklige Dreiecke. Unten liegt die halbe Hausbreite.",
  });
}

function sRampe(a) {
  const roll = a.sok.v === "rollstuhl", z = Zeichnung(), m = "\\text{ m}";
  if (!roll) {
    const { L, h } = a.sok, f = feld(a, "w"), tol = tw(f), w = Math.sqrt(L * L - h * h);
    const sicht = pythZ(z, { ...masse(h, w), lV: `h = ${d(h)}${m}`, lW: "w = ?", lC: `L = ${d(L)}${m}`, wertW: `w \\approx ${d2(w)}${m}` });
    return sach(a, {
      titel: "Die Skaterrampe", geogebra: z.fertig(sicht.klein), gegeben: `Fahrfläche ${d(L).replace("{,}", ",")} m, Höhe ${d(h).replace("{,}", ",")} m`,
      anfang: `Sei gegrüßt, {name}. Von der Seite gesehen ist die Rampe ein [[rechtwinkliges Dreieck|flaeche]]: Boden, senkrechte Kante und die schräge [[Fahrfläche|seiteC]].`,
      hyp: { richtig: "die schräge Fahrfläche", falsch: [{ text: "die Länge am Boden", hinweis: "Der Boden liegt am rechten Winkel. Er ist eine Kathete." }, { text: "die Höhe", hinweis: "Die Höhe liegt am rechten Winkel. Sie ist eine Kathete." }],
        nachher: "Genau. Gesucht ist die Länge am Boden, also eine Kathete." },
      kern: { art: "kat", u: ["L", L], v: ["h", h], g: "w", e: "m", tol, fallen: f.fallen, zeig: {} },
      schluss: (k) => `So halten wir fest, {name}: $$w = \\sqrt{${d(L)}^2 - ${d(h)}^2} \\approx ${k.wt}\\text{ m}$$ Die Länge am Boden ist kürzer als die Fahrfläche, wie es sein muss.`,
      schlussZeige: ["labWWert"], schlussVerberge: ["labW"],
      selbst: [frage(f, "wurzel", { tol, kurz: "Länge am Boden in m (zwei Nachkommastellen)" })],
      frage: "Wie lang ist die Rampe am Boden?", dreieck: "Boden, Höhe und Fahrfläche bilden ein rechtwinkliges Dreieck.",
    });
  }
  const { hcm, w } = a.sok, f = feld(a, "L"), tol = tw(f), hm = hcm / 100, L = Math.hypot(w, hm);
  const sicht = pythZ(z, { ...masse(hm, w), lV: `h = ${hcm}\\text{ cm}`, lW: `w = ${w}${m}`, lC: "L = ?", wertC: `L \\approx ${d2(L)}${m}` });
  return sach(a, {
    titel: "Die Rollstuhlrampe", geogebra: z.fertig(sicht.klein), gegeben: `Höhe ${hcm} cm, waagerecht ${w} m`,
    anfang: `Sei gegrüßt, {name}. Die Rampe ist ein flaches [[rechtwinkliges Dreieck|flaeche]]. Die Zeichnung ist zu steil, damit man etwas sieht. Achtung: Eine Länge steht in cm, die andere in m.`,
    hyp: { richtig: "die schräge Fläche", falsch: [{ text: "die waagerechte Strecke", hinweis: "Sie liegt am rechten Winkel. Sie ist eine Kathete." }, { text: "die Höhe", hinweis: "Die Höhe liegt am rechten Winkel. Sie ist eine Kathete." }],
      nachher: "Genau. Gesucht ist die Hypotenuse." },
    vorher: [{ id: "einheit", typ: "zahl", text: `Rechne zuerst in Meter um: ${hcm} cm sind wie viel m?`, loesung: hm, toleranz: 0.0001, falsch: "100 cm sind 1 m.",
      fehler: fe([F(hcm / 10, "1 m hat 100 cm, nicht 10 cm."), F(hcm, "Das sind noch Zentimeter.")], hm, 0.0001), tipps: [`$${hcm} : 100$`], richtig: `${lob()} ${hcm} cm = ${d(hm).replace("{,}", ",")} m.` }],
    kern: { art: "hyp", u: ["w", w], v: ["h", hm], g: "L", e: "m", tol, fallen: f.fallen, zeig: {} },
    schluss: (k) => `So halten wir fest, {name}: Erst gleiche Einheiten, dann Pythagoras. $$L = \\sqrt{${w}^2 + ${d(hm)}^2} \\approx ${k.wt}\\text{ m}$$ Die Rampe ist kaum länger als der Weg am Boden, weil sie so flach ist.`,
    schlussZeige: ["labCWert"], schlussVerberge: ["labC"],
    selbst: [frage(f, "wurzel", { tol, kurz: "schräge Fläche in m (zwei Nachkommastellen)" })],
    vorEintrag: `$${hcm}$ cm $= ${d(hm)}$ m\n\n`,
    frage: "Wie lang ist die schräge Fläche der Rampe?", dreieck: "Boden, Höhe und schräge Fläche bilden ein rechtwinkliges Dreieck. Vorher werden die Einheiten angeglichen.",
  });
}

function sAbstand(a) {
  const { A, B } = a.sok, dx = B[0] - A[0], dy = Math.abs(B[1] - A[1]), dd = Math.hypot(dx, dy), fx = feld(a, "dx"), fy = feld(a, "dy"), fd = feld(a, "d"), tol = tw(fd);
  const z = Zeichnung(), P = (Q) => `(${Q[0]} \\mid ${Q[1]})`, ex = tol === GANZ;
  const sicht = koordZ(z, A, B, { dx: `${dx}`, dy: `${dy}`, ab: "?", abw: ex ? `${d(dd)}` : `\\approx ${d1(dd)}` });
  const geo = { ...z.fertig(sicht), achsen: { x: "x", y: "y" } };
  const hoch = Math.max(A[1], B[1]), tief = Math.min(A[1], B[1]);
  return sach(a, {
    titel: "Abstand zweier Punkte", geogebra: geo, gegeben: `$A${P(A)}$, $B${P(B)}$`,
    anfang: `Sei gegrüßt, {name}. Die [[Strecke AB|ab]] liegt schräg. Ergänze sie zu einem Dreieck: erst [[waagerecht|waag]], dann [[senkrecht|senk]]. Dort entsteht ein [[rechter Winkel|winkel]].`,
    hyp: { richtig: "die Strecke AB", falsch: [{ text: "die waagerechte Strecke", hinweis: "Sie liegt am rechten Winkel. Sie ist eine Kathete." }, { text: "die senkrechte Strecke", hinweis: "Sie liegt am rechten Winkel. Sie ist eine Kathete." }],
      nachher: "Genau. Für die beiden Katheten zählen wir die Kästchen." },
    vorher: [
      { id: "waag", typ: "zahl", text: `Wie lang ist die waagerechte Kathete? Rechne x von B minus x von A: $${B[0]} - ${kl(A[0])}$.`, loesung: dx, toleranz: GANZ, falsch: "Zähle die Kästchen von A nach rechts bis unter oder über B.",
        fehler: fe(fx.fallen, dx, GANZ), tipps: [A[0] < 0 ? `$${B[0]} - ${kl(A[0])} = ${B[0]} + ${-A[0]}$` : "Zähle die Kästchen waagerecht von A bis unter oder über B."], richtig: `${lob()} ${dx} ${dx === 1 ? "Einheit" : "Einheiten"}.`, zeigeNachRichtig: ["tDx"] },
      { id: "senk", typ: "zahl", text: `Und die senkrechte Kathete? Größerer y-Wert minus kleinerer: $${hoch} - ${kl(tief)}$.`, loesung: dy, toleranz: GANZ, falsch: "Zähle die Kästchen senkrecht bis B.",
        fehler: fe(fy.fallen, dy, GANZ), tipps: [tief < 0 ? `$${hoch} - ${kl(tief)} = ${hoch} + ${-tief}$` : "Zähle die Kästchen senkrecht."], richtig: `${lob()} ${dy} ${dy === 1 ? "Einheit" : "Einheiten"}.`, zeigeNachRichtig: ["tDy"] },
    ],
    kern: { art: "hyp", u: ["w", dx], v: ["s", dy], g: "\\overline{AB}", e: "", tol, fallen: fd.fallen, zeig: {} },
    schluss: (k) => `So halten wir fest, {name}: Den Abstand zweier Punkte berechnet man über das Steigungsdreieck. $$\\overline{AB} = \\sqrt{${dx}^2 + ${dy}^2} ${k.gl} ${k.wt}$$`,
    schlussZeige: ["tABWert"], schlussVerberge: ["tAB"],
    selbst: [frage(fx, "waag", { tol: GANZ, kurz: "waagerecht" }), frage(fy, "senk", { tol: GANZ, kurz: "senkrecht" }), frage(fd, "wurzel", { tol, kurz: `Abstand AB${ex ? "" : " (eine Nachkommastelle)"}` })],
    vorEintrag: `waagerecht: $w = ${B[0]} - ${kl(A[0])} = ${dx}$\n\nsenkrecht: $s = ${hoch} - ${kl(tief)} = ${dy}$\n\n`,
    frage: "Wie weit liegen A und B auseinander?", dreieck: "Waagerecht und senkrecht ergänzt ergibt sich ein Steigungsdreieck mit rechtem Winkel.",
  });
}

function sQuader(a) {
  const { l, b, h, stab } = a.sok, fe1 = feld(a, "e"), fd = feld(a, "d"), z = Zeichnung(), e2 = l * l + b * b, e = Math.sqrt(e2), dd = Math.hypot(l, b, h), passt = stab < dd;
  const sicht = quaderZ(z, l, b, h, { l: `${l}\\text{ cm}`, b: `${b}\\text{ cm}`, h: `${h}\\text{ cm}`, e: "e", d: "d" });
  const k1 = kern({ p: "e", art: "hyp", u: ["a", l], v: ["b", b], g: "e", e: "cm", tol: 0.051, fallen: fe1.fallen, ohneFormel: true, zeig: {} });
  const k2 = kern({ p: "d", art: "hyp", u: ["e", e], v: ["h", h], g: "d", e: "cm", tol: 0.051, fallen: fd.fallen, uQuad: e2, ohneFormel: true, zeig: {} });
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Der längste Stab, der in einen Quader passt, liegt auf der [[Raumdiagonale|diagD]]. Sie lässt sich nicht direkt messen. Wir brauchen zweimal Pythagoras.` },
    hypWahl("boden", "Erster Schritt: Im Boden steckt ein rechtwinkliges Dreieck. Welche Strecke ist dort die Hypotenuse?", "die Bodendiagonale e",
      [{ text: "die Länge", hinweis: "Die Länge liegt am rechten Winkel des Bodens. Sie ist eine Kathete." }, { text: "die Breite", hinweis: "Die Breite liegt am rechten Winkel des Bodens. Sie ist eine Kathete." }],
      ["boden"], "Genau. Die [[Bodendiagonale|diagE]] ist die Hypotenuse im [[Bodendreieck|boden]]."),
    ...k1.schritte,
    hypWahl("raum", "Zweiter Schritt: Die Bodendiagonale e, die Kante h und die Raumdiagonale d bilden ein zweites rechtwinkliges Dreieck. Welche Strecke ist dort die Hypotenuse?", "die Raumdiagonale d",
      [{ text: "die Bodendiagonale e", hinweis: "e liegt am rechten Winkel unten an der senkrechten Kante. Sie ist hier eine Kathete." }, { text: "die Höhe h", hinweis: "Die senkrechte Kante liegt am rechten Winkel. Sie ist eine Kathete." }],
      ["raum"], `Genau. Das [[zweite Dreieck|raum]] steht senkrecht im Quader. Rechne mit $e^2 = ${e2}$ weiter, nicht mit dem gerundeten e.`),
    ...k2.schritte,
    { id: "urteil", typ: "wahl", text: `Die Raumdiagonale ist etwa ${d1(dd).replace("{,}", ",")} cm lang. Passt ein Stab mit ${stab} cm hinein?`,
      optionen: [
        { text: "ja", ...(passt ? { richtig: true } : { hinweis: `${stab} cm ist länger als ${d1(dd).replace("{,}", ",")} cm.` }) },
        { text: "nein", ...(!passt ? { richtig: true } : { hinweis: `${stab} cm ist kürzer als ${d1(dd).replace("{,}", ",")} cm. Schräg passt er.` }) },
      ],
      tipps: ["Vergleiche die Länge des Stabs mit der Raumdiagonale."], richtig: passt ? "Genau. Schräg passt er hinein, auch wenn er länger ist als jede Kante." : "Genau. Selbst schräg ist der Platz zu knapp." },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Zweimal Pythagoras ergibt eine Formel. $$d = \\sqrt{a^2 + b^2 + h^2} = \\sqrt{${l}^2 + ${b}^2 + ${h}^2} \\approx ${d1(dd)}\\text{ cm}$$` },
  ];
  return gespraech(a, {
    titel: "Die Raumdiagonale", gegeben: `Quader ${l} cm × ${b} cm × ${h} cm, Stab ${stab} cm`,
    vorwissen: ["Satz des Pythagoras", "Quader"], merkzettel: [MERK.pyth, { begriff: "Raumdiagonale", text: "$d = \\sqrt{a^2 + b^2 + h^2}$" }],
    selbst: [frage(fe1, "ewurzel", { tol: 0.051, kurz: "Bodendiagonale e in cm (eine Nachkommastelle)" }), frage(fd, "dwurzel", { tol: 0.051, kurz: "Raumdiagonale d in cm (eine Nachkommastelle)" })],
    hefteintrag: `Boden: $e^2 = ${l}^2 + ${b}^2 = ${e2}$, $e \\approx ${d1(e)}$ cm\n\nRaum: $d^2 = e^2 + h^2 = ${e2} + ${h * h} = ${e2 + h * h}$, $d \\approx ${d1(dd)}$ cm\n\nStab ${stab} cm: ${passt ? "passt" : "passt nicht"}`,
    rueckblick: {
      titel: "Zweimal Pythagoras", frage: "Wie lang ist die Raumdiagonale des Quaders?",
      schritte: [
        { kurz: "Boden", text: `$e^2 = ${l}^2 + ${b}^2 = ${e2}$` },
        { kurz: "Senkrecht", text: `$d^2 = e^2 + h^2 = ${e2} + ${h * h} = ${e2 + h * h}$` },
        { kurz: "Wurzel", text: `$d = \\sqrt{${e2 + h * h}} \\approx ${d1(dd)}$ cm` },
        { kurz: "Vergleich", text: `Der Stab mit ${stab} cm ${passt ? "passt" : "passt nicht"}.` },
      ],
      einsicht: "Im Raum steckt das rechtwinklige Dreieck senkrecht im Körper. $$d = \\sqrt{a^2 + b^2 + h^2}$$",
      mitnehmen: "Ich rechne mit $e^2$ weiter und runde erst am Schluss.",
    },
    geogebra: z.fertig(sicht), schritte,
  });
}

function sAcker(a) {
  const { l, b } = a.sok, fd = feld(a, "d"), fs = feld(a, "s"), tol = tw(fd), dd = Math.hypot(l, b), spar = l + b - dd, z = Zeichnung(), m = "\\text{ m}";
  const sicht = rechteckZ(z, l, b, { l: `${l}${m}`, b: `${b}${m}`, d: "quer = ?", dw: `\\approx ${d1(dd)}${m}` }, { umweg: true });
  return sach(a, {
    titel: "Quer ist kürzer", geogebra: z.fertig(sicht), gegeben: `${l} m lang, ${b} m breit`,
    anfang: `Sei gegrüßt, {name}. Mia kann [[am Rand entlang|unten,rechts]] laufen oder [[quer|diag]]. Wie viel kürzer ist der Weg quer?`,
    hyp: { richtig: "der Weg quer", falsch: [{ text: "die Länge", hinweis: "Die Länge liegt am rechten Winkel. Sie ist eine Kathete." }, { text: "die Breite", hinweis: "Die Breite liegt am rechten Winkel. Sie ist eine Kathete." }],
      zeig: ["dreieck"], nachher: "Genau. Der Weg quer ist die Diagonale und damit die Hypotenuse im [[rechtwinkligen Dreieck|dreieck]]." },
    kern: { art: "hyp", u: ["l", l], v: ["b", b], g: "d", e: "m", tol, fallen: fd.fallen, zeig: {} },
    nachher: () => [{ id: "spar", typ: "zahl", text: `Am Rand läuft Mia $${l} + ${b} = ${l + b}$ m. Wie viele Meter spart sie quer? Runde auf eine Stelle.`, loesung: spar, toleranz: fs.tol,
      falsch: `Ziehe den Weg quer von ${l + b} m ab.`, fehler: fe(fs.fallen, spar, fs.tol), tipps: [`$${l + b} - ${d1(dd)}$`], richtig: `${lob()} Sie spart etwa ${d1(spar).replace("{,}", ",")} m.`, zeigeNachRichtig: ["umweg"] }],
    schluss: (k) => `So halten wir fest, {name}: $$d = \\sqrt{${l}^2 + ${b}^2} \\approx ${k.wt}\\text{ m}$$ Am Rand sind es ${l + b} m, quer spart Mia etwa ${d1(spar).replace("{,}", ",")} m.`,
    schlussZeige: ["tDWert"], schlussVerberge: ["tD"],
    selbst: [frage(fd, "wurzel", { tol, kurz: "Weg quer in m (eine Nachkommastelle)" }), frage(fs, "spar", { tol: fs.tol, kurz: "Ersparnis in m (eine Nachkommastelle)" })],
    nachEintrag: () => `\n\nam Rand: $${l} + ${b} = ${l + b}$ m, gespart: $${l + b} - ${d1(dd)} \\approx ${d1(spar)}$ m`,
    frage: "Wie viel kürzer ist der Weg quer?", dreieck: "Die Diagonale teilt das Rechteck in zwei rechtwinklige Dreiecke.",
  });
}

/* Gemischte Stationen nehmen den Baukasten ihrer Herkunft */
BAU["p-mix"] = (a) => BAU[a.herkunft](a);
})(typeof window !== "undefined" ? window : globalThis);
