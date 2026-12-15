/* =====================================================================
   SOKRATISCHER TRAINER · „Trigonometrie“ (Klasse 10)
   Baukästen je Station (t-…); Helfer aus sokrates-trainer.js.
   Die Stationen (trainer-bau/stationen_t.js) legen ihre Größen in  sok  ab.
   Zeichnung: rechtwinkliges Dreieck wie im Trainerbild (gleiche Lage,
   gleiche Eckennamen), der markierte Winkel ungefähr maßstäblich. Vom
   Winkel aus werden Hypotenuse (gold), Gegenkathete (kupfer) und
   Ankathete (wasser) markiert, sobald ihre Rolle geklärt ist. Dazu Leiter
   an der Wand, Drachen, Turm mit Schatten, Rampe und Höhenwinkel.
   Beschriftungen werden gesucht, nicht gesetzt: Sie dürfen keine Linie
   und keine andere Beschriftung berühren.
   ===================================================================== */
(function (g) {
"use strict";
const S = g.TrainerSokrates;
if (!S) return;
const { BAU, frage, feld, fehlerAus, gespraech, Zeichnung, lob, dz } = S;

/* ---------- Zahlen und Winkel ---------- */
const GRAD = Math.PI / 180;
const sinG = (a) => Math.sin(a * GRAD), cosG = (a) => Math.cos(a * GRAD), tanG = (a) => Math.tan(a * GRAD);
const asinG = (x) => Math.asin(x) / GRAD, acosG = (x) => Math.acos(x) / GRAD, atanG = (x) => Math.atan(x) / GRAD;
const FN = { sin: sinG, cos: cosG, tan: tanG }, UMK = { sin: asinG, cos: acosG, tan: atanG };
const RADU = { sin: Math.asin, cos: Math.acos, tan: Math.atan };
const rd = (x) => Math.round(x * 1e6) / 1e6;
const fix = (x, st) => (Math.round(x * 10 ** st) / 10 ** st).toFixed(st).replace(".", "{,}");
const d = (x) => dz(x, 6), d1 = (x) => fix(x, 1), d2 = (x) => fix(x, 2), d4 = (x) => fix(x, 4);
const kl = (tex) => String(tex).replace(/\{,\}/g, ",");                     // TeX-Zahl als Klartext
const F = (wert, text) => ({ wert, text });
/* Fallen: keine doppelten, keine in der Nähe der Lösung */
const fe = (liste, loesung, tol) => fehlerAus(liste.filter((f, i) => f && f.text && Number.isFinite(f.wert) && Math.abs(f.wert - loesung) > 2 * tol + 1e-9
  && liste.findIndex((x) => x && Math.abs(x.wert - f.wert) < 1e-9) === i).map((f) => ({ ...f, wert: rd(f.wert) })), loesung, tol);
const RAD = "Dein Rechner rechnet im Bogenmaß (RAD). Stell ihn auf Grad (DEG) um.";
const TOLW = 0.151;                                                          // Winkel auf ein Zehntelgrad

const WORT = { gk: "Gegenkathete", ak: "Ankathete", h: "Hypotenuse" };
const MARKE = { h: "mH", gk: "mGK", ak: "mAK" };
const FARBE = { h: "gold", gk: "kupfer", ak: "wasser" };
const NAME = { sin: "Sinus", cos: "Kosinus", tan: "Tangens" };
const PAAR = { sin: ["gk", "h"], cos: ["ak", "h"], tan: ["gk", "ak"] };
const PAARW = (fn) => `${WORT[PAAR[fn][0]]} und ${WORT[PAAR[fn][1]]}`;
const fnVon = (r1, r2) => (r1 === "h" || r2 === "h" ? (r1 === "gk" || r2 === "gk" ? "sin" : "cos") : "tan");
const FT = (fn) => `\\${fn}`;
const WT = (w) => (w === 0 ? "\\alpha" : "\\beta"), WN = (w) => (w === 0 ? "α" : "β");
const GRZ = (x) => `${x}^{\\circ}`;
const rollen = (w) => (w === 0 ? { gk: "a", ak: "b", h: "c" } : { gk: "b", ak: "a", h: "c" });
const BRUCH = (r) => `\\frac{\\text{${WORT[PAAR[r][0]]}}}{\\text{${WORT[PAAR[r][1]]}}}`;
const MERK = {
  seiten: { begriff: "Seiten im rechtwinkligen Dreieck", text: "Hypotenuse: gegenüber dem rechten Winkel. Gegenkathete: gegenüber dem betrachteten Winkel. Ankathete: die Kathete am Winkel." },
  verh: { begriff: "sin, cos, tan", text: "$\\sin\\alpha = \\frac{\\text{GK}}{\\text{H}}$, $\\cos\\alpha = \\frac{\\text{AK}}{\\text{H}}$, $\\tan\\alpha = \\frac{\\text{GK}}{\\text{AK}}$" },
  umkehr: { begriff: "Umkehrfunktion", text: "Aus dem Verhältnis wird der Winkel: $\\alpha = \\sin^{-1}(\\dots)$, meist über die Taste SHIFT. Der Rechner muss auf DEG stehen." },
  steigung: { begriff: "Steigung", text: "Steigung in Prozent: Höhe auf 100 m waagerechtem Weg, also $\\tan\\alpha \\cdot 100$." },
};

/* ---------- Zeichnen (GeoGebra) ---------- */
const k3 = (x) => String(Math.round(x * 1000) / 1000);
const P2 = (p) => `(${k3(p[0])},${k3(p[1])})`;
const seg = (p, q) => `Segment(${P2(p)},${P2(q)})`;
const poly = (pts) => `Polygon(${pts.map(P2).join(",")})`;
const einheit = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
const ab = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
/* Breite eines Textes in Einheiten: Zeichen × 0,24; um „=“, „≈“ und „:“ setzt KaTeX Abstand, sin/cos/tan sind drei Zeichen breit */
const breite = (tex) => String(tex).replace(/\\text\{([^}]*)\}/g, (_, t) => t.replace(/ /g, "w")).replace(/\\(sin|cos|tan)/g, "xxxw")
  .replace(/=|\\approx|:/g, "xww").replace(/\\cdot| [+-] /g, "xw").replace(/\\(alpha|beta|circ)/g, "x").replace(/\\mathord\{,\}/g, ",")
  .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, (_, a, b) => (a.length > b.length ? a : b)).replace(/\\[a-zA-Z]+/g, "").replace(/[{}^_ ]|\\,|\\;/g, "").length * 0.24 + 0.15;
const HOCH = 0.27;                                                           // halbe Höhe einer Textzeile
/* Schneidet die Strecke p–q das (um m vergrößerte) Rechteck b? */
function trifft(b, p, q, m) {
  const x0 = b[0] - m, y0 = b[1] - m, x1 = b[2] + m, y1 = b[3] + m, dx = q[0] - p[0], dy = q[1] - p[1];
  const ps = [-dx, dx, -dy, dy], qs = [p[0] - x0, x1 - p[0], p[1] - y0, y1 - p[1]];
  let t0 = 0, t1 = 1;
  for (let i = 0; i < 4; i++) {
    if (Math.abs(ps[i]) < 1e-12) { if (qs[i] < 0) return false; continue; }
    const t = qs[i] / ps[i];
    if (ps[i] < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; }
  }
  return true;
}
const imDreieck = (D, p) => {
  const s = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const d1_ = s(D[0], D[1], p), d2_ = s(D[1], D[2], p), d3_ = s(D[2], D[0], p);
  return !((d1_ < 0 || d2_ < 0 || d3_ < 0) && (d1_ > 0 || d2_ > 0 || d3_ > 0));
};
const ecken4 = (b) => [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]];
const abstandPB = (V, b) => Math.hypot(Math.max(b[0] - V[0], 0, V[0] - b[2]), Math.max(b[1] - V[1], 0, V[1] - b[3]));

/* Bild: führt Buch über Linien und Beschriftungen, damit neue Texte frei bleiben.
   Texte hängt GeoGebra an der linken oberen Ecke auf: Mittelpunkt (cx, cy) ▸ Anker (cx − w/2, cy + 0,25). */
function Bild(z) {
  const B = { boxen: [], linien: [], punkte: [] };
  B.linie = (p, q) => { B.linien.push([p, q]); B.punkte.push(p, q); };
  B.strecke = (name, p, q, stil, an) => { z.obj(name, seg(p, q), stil, an); B.linie(p, q); return name; };
  B.vieleck = (name, pts, stil, an, ohneLinien) => {
    z.obj(name, poly(pts), stil, an);
    pts.forEach((p, i) => (ohneLinien ? B.punkte.push(p) : B.linie(p, pts[(i + 1) % pts.length])));
    return name;
  };
  B.sperre = (b, gruppe) => { B.boxen.push({ b, gruppe }); B.punkte.push([b[0], b[1]], [b[2], b[3]]); };
  B.box = (tex, cx, cy) => { const w = breite(tex); return [cx - w / 2, cy - HOCH, cx + w / 2, cy + HOCH]; };
  B.frei = (b, gruppe, rand = 0.08) => {
    for (const x of B.boxen) if (x.gruppe !== gruppe && b[0] < x.b[2] + rand && x.b[0] < b[2] + rand && b[1] < x.b[3] + rand && x.b[1] < b[3] + rand) return false;
    for (const [p, q] of B.linien) if (trifft(b, p, q, rand)) return false;
    return true;
  };
  B.setze = (name, tex, cx, cy, farbe, an, gruppe) => {
    const b = B.box(tex, cx, cy);
    z.text(name, tex, b[0], cy + 0.25, farbe, an);
    B.boxen.push({ b, gruppe: gruppe || name });
    return b;
  };
  B.suche = (name, tex, kand, farbe, an, gruppe, test) => {
    gruppe = gruppe || name;
    for (const [cx, cy] of kand) { const b = B.box(tex, cx, cy); if (B.frei(b, gruppe) && (!test || test(b))) return B.setze(name, tex, cx, cy, farbe, an, gruppe); }
    B.notfall = (B.notfall || 0) + 1;
    return B.setze(name, tex, kand[0][0], kand[0][1], farbe, an, gruppe);
  };
  /* neben der Strecke P–Q, auf der Seite, auf der G nicht liegt */
  B.seitenText = (name, tex, P, Q, G, farbe, an, gruppe, extra = 0.2) => {
    const w = breite(tex), mx = (P[0] + Q[0]) / 2, my = (P[1] + Q[1]) / 2, l = ab(P, Q);
    let nx = -(Q[1] - P[1]) / l, ny = (Q[0] - P[0]) / l;
    if ((G[0] - mx) * nx + (G[1] - my) * ny > 0) { nx = -nx; ny = -ny; }
    const kand = [];
    for (const e of [0, 0.15, 0.3, 0.5, 0.8, 1.2]) for (const s of [0, 0.12, -0.12, 0.25, -0.25, 0.38, -0.38]) {
      const a = extra + e + (Math.abs(nx) * w) / 2 + Math.abs(ny) * HOCH;
      kand.push([mx + (Q[0] - P[0]) * s + nx * a, my + (Q[1] - P[1]) * s + ny * a]);
    }
    return B.suche(name, tex, kand, farbe, an, gruppe);
  };
  /* Eckenname außen an der Ecke V (weg vom Schwerpunkt G) */
  B.eckText = (name, tex, V, G) => {
    const u0 = Math.atan2(V[1] - G[1], V[0] - G[0]), kand = [];
    for (const r of [0.5, 0.65, 0.85, 1.05, 1.3]) for (const da of [0, 30, -30, 60, -60, 90, -90, 120, -120, 150, -150, 180]) kand.push({ r, da, k: r * (1 + Math.abs(da) / 70) });
    kand.sort((x, y) => x.k - y.k);
    return B.suche(name, tex, kand.map(({ r, da }) => [V[0] + Math.cos(u0 + da * GRAD) * r, V[1] + Math.sin(u0 + da * GRAD) * r]), "matt", true, name);
  };
  /* Winkelbeschriftung: zwischen den Schenkeln hinter dem Bogen, sonst außen an der Ecke */
  B.winkelText = (name, tex, V, P, Q, rB, farbe, an, gruppe) => {
    const u1 = einheit([P[0] - V[0], P[1] - V[1]]), u2 = einheit([Q[0] - V[0], Q[1] - V[1]]), D = [V, P, Q];
    let best = null;
    for (const f of [0.5, 0.42, 0.58, 0.34, 0.66]) {
      const r = einheit([u1[0] * (1 - f) + u2[0] * f, u1[1] * (1 - f) + u2[1] * f]);
      for (let s = rB + 0.2; s < 8 && (!best || s < best.s); s += 0.05) {
        const c = [V[0] + r[0] * s, V[1] + r[1] * s], b = B.box(tex, c[0], c[1]);
        if (abstandPB(V, b) > rB + 0.1 && ecken4(b).every((p) => imDreieck(D, p)) && B.frei(b, gruppe || name)) { best = { s, c }; break; }
      }
    }
    if (best) return B.setze(name, tex, best.c[0], best.c[1], farbe, an, gruppe);
    const r0 = Math.atan2(-(u1[1] + u2[1]), -(u1[0] + u2[0])), kand = [];
    for (const s of [0.6, 0.8, 1.0, 1.25, 1.5, 1.8]) for (const da of [0, 25, -25, 50, -50, 75, -75]) kand.push([V[0] + Math.cos(r0 + da * GRAD) * s, V[1] + Math.sin(r0 + da * GRAD) * s]);
    return B.suche(name, tex, kand, farbe, an, gruppe, (b) => abstandPB(V, b) > 0.2);
  };
  /* unter allem, was schon da ist; zwei Fassungen an derselben Stelle */
  B.unten = (name, tex, wert, cx) => {
    const ys = B.punkte.map((p) => p[1]).concat(B.boxen.map((x) => x.b[1]));
    const xs = B.punkte.map((p) => p[0]);
    const y = Math.min(...ys) - 0.5, mx = cx != null ? cx : (Math.min(...xs) + Math.max(...xs)) / 2;
    const breit = wert && breite(wert) > breite(tex) ? wert : tex;
    let cy = y;
    for (let i = 0; i < 12; i++, cy -= 0.2) if (B.frei(B.box(breit, mx, cy), name)) break;
    B.setze(name, tex, mx, cy, "hellgold", false, name);
    if (wert) B.setze(name + "Wert", wert, mx, cy, "hellgold", false, name);
  };
  /* Ausschnitt: alles mit Rand, oben Platz für die Zoom-Knöpfe */
  B.sicht = (rand = 0.45) => {
    const xs = B.punkte.map((p) => p[0]).concat(B.boxen.flatMap((x) => [x.b[0], x.b[2]]));
    const ys = B.punkte.map((p) => p[1]).concat(B.boxen.flatMap((x) => [x.b[1], x.b[3]]));
    const x0 = Math.min(...xs) - rand, x1 = Math.max(...xs) + rand, y0 = Math.min(...ys) - rand, y1 = Math.max(...ys) + rand;
    return [x0, x1, y0, y1 + 0.16 * (y1 - y0)];
  };
  return B;
}
/* rechter Winkel an der Ecke E zwischen den Richtungen zu P und Q */
function rechterZ(Bd, z, name, E, P, Q, r = 0.42) {
  const a = einheit([P[0] - E[0], P[1] - E[1]]), b = einheit([Q[0] - E[0], Q[1] - E[1]]);
  Bd.vieleck(name, [E, [E[0] + a[0] * r, E[1] + a[1] * r], [E[0] + (a[0] + b[0]) * r, E[1] + (a[1] + b[1]) * r], [E[0] + b[0] * r, E[1] + b[1] * r]], { farbe: "creme", dicke: 2, fuellung: 0.25 }, true);
}
/* Winkelbogen an V zwischen den Richtungen zu P und Q; liefert den Radius */
function bogenZ(Bd, z, name, V, P, Q, an = true) {
  const r = Math.min(1.1, Math.max(0.45, 0.3 * Math.min(ab(V, P), ab(V, Q))));
  let u1 = einheit([P[0] - V[0], P[1] - V[1]]), u2 = einheit([Q[0] - V[0], Q[1] - V[1]]);
  if (u1[0] * u2[1] - u1[1] * u2[0] < 0) [u1, u2] = [u2, u1];               // gegen den Uhrzeigersinn: der kleine Winkel
  z.obj(name, `CircularSector(${P2(V)},${P2([V[0] + u1[0] * r, V[1] + u1[1] * r])},${P2([V[0] + u2[0] * r, V[1] + u2[1] * r])})`, { farbe: "leucht", dicke: 2, fuellung: 0.3 }, an);
  return r;
}

/* Ecken wie im Trainerbild: Ecke 0 (α) waagerecht neben Ecke 2 (rechter Winkel), Ecke 1 (β) darüber;
   fx/fy spiegeln. r = tan α bestimmt die Form, gezeichnet zwischen 14° und 76°. */
function ecken(r, fx, fy, L = 5) {
  const t = Math.min(tanG(76), Math.max(tanG(14), r)), sx = fx ? -1 : 1, sy = fy ? -1 : 1;
  const W = t <= 1 ? L : L / t, H = t <= 1 ? L * t : L;
  return [[sx * W, 0], [0, sy * H], [0, 0]];
}
/* Rechtwinkliges Dreieck.
   o = { r, fx, fy, namen|null, rollenVon: 0|1, seiten: {a|b|c: {tex, wert?, farbe?, wertFarbe?, extra?}},
         winkel: [{ecke, tex, wert?}], gl: {tex, wert?}, deko(Bd, E), seitenName: {a,b,c}, dicke: {a,b,c} }
   Seite a liegt Ecke 0 gegenüber, b Ecke 1, c (Hypotenuse) dem rechten Winkel.
   Namen: flaeche, seiteA/B/C (oder seitenName), rechter, mH/mGK/mAK (verborgen), bogen, bogen2,
          labA/B/C (+Wert), wTxt, w2Txt (+Wert), ecke0..2, gl (+Wert) */
function dreieckZ(z, o) {
  const E = ecken(o.r, o.fx, o.fy, o.L), [A, B, C] = E, Bd = Bild(z), G = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
  const SEITE = { a: [B, C], b: [A, C], c: [A, B] }, SN = { a: "seiteA", b: "seiteB", c: "seiteC", ...(o.seitenName || {}) };
  Bd.vieleck("flaeche", E, { farbe: "matt", dicke: 1, fuellung: 0.12 }, true, true);
  if (o.deko) o.deko(Bd, E);
  for (const s of ["a", "b", "c"]) Bd.strecke(SN[s], SEITE[s][0], SEITE[s][1], { farbe: "creme", dicke: (o.dicke && o.dicke[s]) || 4 }, true);
  const R = rollen(o.rollenVon || 0);
  for (const r of ["h", "gk", "ak"]) z.obj(MARKE[r], seg(...SEITE[R[r]]), { farbe: FARBE[r], dicke: 9 }, false);
  rechterZ(Bd, z, "rechter", C, A, B);
  const boegen = (o.winkel || []).map((wk, i) => bogenZ(Bd, z, i ? "bogen2" : "bogen", E[wk.ecke], C, E[1 - wk.ecke]));
  for (const s of ["a", "b", "c"]) {
    const t = o.seiten && o.seiten[s];
    if (!t) continue;
    const [P, Q] = SEITE[s], nm = "lab" + s.toUpperCase();
    Bd.seitenText(nm, t.tex, P, Q, G, t.farbe || "creme", true, nm, t.extra);
    if (t.wert) Bd.seitenText(nm + "Wert", t.wert, P, Q, G, t.wertFarbe || "hellgold", false, nm, t.extra);
  }
  (o.winkel || []).forEach((wk, i) => {
    const nm = i ? "w2Txt" : "wTxt", V = E[wk.ecke], Q = E[1 - wk.ecke];
    Bd.winkelText(nm, wk.tex, V, C, Q, boegen[i], "leucht", true, nm);
    if (wk.wert) Bd.winkelText(nm + "Wert", wk.wert, V, C, Q, boegen[i], "leucht", false, nm);
  });
  if (o.namen) o.namen.forEach((n, i) => Bd.eckText("ecke" + i, n, E[i], G));
  if (o.gl) Bd.unten("gl", o.gl.tex, o.gl.wert);
  return { sicht: Bd.sicht(), E, Bd };
}

/* ---------- Gesprächsbausteine ---------- */
function rolleHinweis(ist, gew, wo) {
  if (ist === "h") return "Diese Seite liegt dem rechten Winkel gegenüber. Katheten liegen am rechten Winkel.";
  if (gew === "h") return "Diese Seite liegt am rechten Winkel, sie ist eine Kathete. Die Hypotenuse liegt dem rechten Winkel gegenüber.";
  return ist === "gk" ? `Diese Seite berührt ${wo} nicht, sie liegt ihm gegenüber.` : `Diese Seite ist ein Schenkel ${genitiv(wo)}, sie liegt an ihm an.`;
}
/* „den Winkel α bei D“ ▸ „des Winkels α bei D“ */
const genitiv = (wo) => wo.replace(/^den /, "des ").replace(/([wW]inkel) /, "$1s ");
/* Welche Rolle spielt eine Seite für den Winkel? */
function rolleWahl(id, text, ist, wo, zeig, richtig) {
  return { id, typ: "wahl", text,
    optionen: ["gk", "ak", "h"].map((r) => ({ text: WORT[r], ...(r === ist ? { richtig: true } : { hinweis: rolleHinweis(ist, r, wo) }) })),
    tipps: ["Die Hypotenuse liegt dem rechten Winkel gegenüber. Die Gegenkathete liegt dem Winkel gegenüber, die Ankathete liegt an ihm an."],
    richtig, zeigeNachRichtig: zeig || [] };
}
/* Welche Funktion verbindet die beiden Seiten? */
function fnWahl(id, text, fn, zeig, richtig) {
  return { id, typ: "wahl", text,
    optionen: ["sin", "cos", "tan"].map((f) => ({ text: `$${FT(f)}$: ${WORT[PAAR[f][0]]} durch ${WORT[PAAR[f][1]]}`,
      ...(f === fn ? { richtig: true } : { hinweis: `Im ${NAME[f]} stehen ${PAARW(f)}. Welche beiden Seiten kommen in deiner Aufgabe vor?` }) })),
    tipps: ["Merkhilfe GHAHGA: $\\sin = \\frac{G}{H}$, $\\cos = \\frac{A}{H}$, $\\tan = \\frac{G}{A}$."],
    richtig: richtig || `Genau, der ${NAME[fn]}.`, zeigeNachRichtig: zeig || [] };
}
/* Nach der gesuchten Seite umstellen; fnT etwa "\\sin 35^{\\circ}" */
function umstellWahl(xN, gW, fnT, imNenner) {
  const mal = `${xN} = ${gW} \\cdot ${fnT}`, durch = `${xN} = ${gW} : ${fnT}`, kehr = `${xN} = ${fnT} : ${gW}`;
  const weg = imNenner ? `Aus $${fnT} = \\frac{${gW}}{${xN}}$ wird mit $${xN}$ malgenommen $${xN} \\cdot ${fnT} = ${gW}$. Dann teilst du durch $${fnT}$.`
    : `Nimm $${fnT} = \\frac{${xN}}{${gW}}$ auf beiden Seiten mit $${gW}$ mal. Dann steht $${xN}$ allein.`;
  return { id: "umstellen", typ: "wahl", text: `$${xN}$ steht ${imNenner ? "im Nenner" : "im Zähler"}. Wie stellst du nach $${xN}$ um?`,
    optionen: [{ text: `$${mal}$`, ...(imNenner ? { hinweis: weg } : { richtig: true }) }, { text: `$${durch}$`, ...(imNenner ? { richtig: true } : { hinweis: weg }) }, { text: `$${kehr}$`, hinweis: weg }],
    tipps: [imNenner ? `Nimm beide Seiten zuerst mit $${xN}$ mal.` : `Nimm beide Seiten mit $${gW}$ mal.`],
    richtig: `Genau: $${imNenner ? durch : mal}$. ${imNenner ? "Steht die Unbekannte im Nenner, wird geteilt." : "Steht die Unbekannte im Zähler, wird malgenommen."}` };
}
/* Vom Verhältnis zum Winkel */
function umkehrWahl(fn, wN, bruch) {
  return { id: "umkehr", typ: "wahl", text: `Es gilt $${FT(fn)}\\,${wN} = ${bruch}$. Wie kommst du an den Winkel?`,
    optionen: [
      { text: `$${wN} = ${FT(fn)}^{-1}\\left(${bruch}\\right)$`, richtig: true },
      { text: `$${wN} = ${FT(fn)}\\left(${bruch}\\right)$`, hinweis: `$${FT(fn)}$ macht aus einem Winkel ein Verhältnis. Hier geht es rückwärts, vom Verhältnis zum Winkel.` },
      { text: `$${wN} = ${bruch} : ${FT(fn)}$`, hinweis: `$${FT(fn)}$ ist keine Zahl, durch die man teilen könnte. Rückwärts geht es mit der Umkehrfunktion.` },
    ],
    tipps: ["Auf dem Rechner liegt die Umkehrfunktion meist über SHIFT."],
    richtig: `Genau. Die Umkehrfunktion $${FT(fn)}^{-1}$ macht aus dem Verhältnis den Winkel.` };
}
const sname = (namen, R, r) => namen[{ a: 0, b: 1, c: 2 }[R[r]]].toLowerCase();
const labVon = (R, r) => "lab" + R[r].toUpperCase();

/* ================= 1 · Seiten benennen ================= */
BAU["t-seiten"] = (a) => (a.sok.v === "bruch" ? seBruch(a) : seSeite(a));

function seGrund(a, gl) {
  const { w, namen, fx, fy, k } = a.sok, R = rollen(w), sn = { a: namen[0].toLowerCase(), b: namen[1].toLowerCase(), c: namen[2].toLowerCase() };
  const z = Zeichnung();
  const bild = dreieckZ(z, { r: k, fx, fy, namen, rollenVon: w, seiten: { a: { tex: sn.a }, b: { tex: sn.b }, c: { tex: sn.c } }, winkel: [{ ecke: w, tex: WT(w) }], gl });
  const kath = [sn[R.gk], sn[R.ak]].sort();
  return { w, namen, R, sn, z, bild, wn: WN(w), wt: WT(w), ecke: namen[w], C: namen[2], anderer: WN(1 - w), kath };
}
const seHyp = (g) => ({ id: "hyp", typ: "wahl", text: `Welche Seite liegt dem rechten Winkel bei ${g.C} gegenüber?`,
  optionen: ["a", "b", "c"].map((s) => (s === "c" ? { text: `$${g.sn.c}$`, richtig: true } : { text: `$${g.sn[s]}$`, hinweis: `$${g.sn[s]}$ geht von ${g.C} aus. Sie liegt am rechten Winkel und ist eine Kathete.` })),
  tipps: ["Gegenüber heißt: Die Seite berührt die Ecke nicht."], richtig: `Genau. [[${g.sn.c}|mH]] ist die Hypotenuse, die längste Seite.`, zeigeNachRichtig: ["mH"] });
const seGk = (g, beide) => ({ id: "gk", typ: "wahl", text: `Die beiden anderen Seiten, $${g.kath[0]}$ und $${g.kath[1]}$, sind die Katheten. Welche von ihnen berührt die Ecke ${g.ecke} nicht?`,
  optionen: g.kath.map((s) => (s === g.sn[g.R.gk] ? { text: `$${s}$`, richtig: true } : { text: `$${s}$`, hinweis: `$${s}$ geht von ${g.ecke} aus, sie berührt die Ecke.` })),
  tipps: [`Fahre mit dem Finger von ${g.ecke} aus an den Seiten entlang.`],
  richtig: `Genau. [[${g.sn[g.R.gk]}|mGK]] liegt ${g.wn} gegenüber: die Gegenkathete von ${g.wn}.${beide ? ` Die andere Kathete [[${g.sn[g.R.ak]}|mAK]] liegt an ${g.wn} an: die Ankathete.` : ""}`,
  zeigeNachRichtig: beide ? ["mGK", "mAK"] : ["mGK"] });

function seSeite(a) {
  const g = seGrund(a), { R, sn, wn, ecke, C } = g, was = a.sok.v === "seite" ? a.sok.was : "gk";
  const wort = WORT[was], von = was === "h" ? "" : ` von ${wn}`, loes = sn[R[was]];
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Im [[Dreieck ${g.namen.join("")}|flaeche]] liegt der [[rechte Winkel|rechter]] bei ${C}, der [[Winkel ${wn}|bogen]] bei ${ecke}. Gesucht ist die ${wort}${von}.\n\nWir gehen den sicheren Weg: erst die Hypotenuse, dann die beiden Katheten.` },
    seHyp(g),
    seGk(g, false),
    { id: "ak", typ: "wahl", text: `Welche Seite ist dann die Ankathete von ${wn}?`,
      optionen: ["a", "b", "c"].map((s) => (s === R.ak ? { text: `$${sn[s]}$`, richtig: true }
        : { text: `$${sn[s]}$`, hinweis: s === "c" ? `$${sn.c}$ berührt ${ecke} zwar auch, ist aber die Hypotenuse. Die Ankathete ist eine Kathete.` : `$${sn[s]}$ ist schon die Gegenkathete.` })),
      tipps: ["Die Ankathete ist die Kathete, die am Winkel anliegt."], richtig: `Genau. [[${sn[R.ak]}|mAK]] liegt an ${wn} an: die Ankathete.`, zeigeNachRichtig: ["mAK"] },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Die [[Hypotenuse ${sn.c}|mH]] liegt dem rechten Winkel gegenüber. Zum Winkel ${wn} ist [[${sn[R.gk]}|mGK]] die Gegenkathete und [[${sn[R.ak]}|mAK]] die Ankathete. Gesucht war die ${wort}${von}: $${loes}$.\n\nFür den anderen spitzen Winkel ${g.anderer} tauschen die Katheten ihre Rollen.` },
  ];
  return gespraech(a, {
    titel: "Seiten benennen", gegeben: `rechter Winkel bei ${C}, Winkel ${wn} bei ${ecke}`,
    vorwissen: ["Rechter Winkel", "Kathete und Hypotenuse"], merkzettel: [MERK.seiten], selbst: [],
    hefteintrag: `Rechter Winkel bei ${C}: Hypotenuse $${sn.c}$\n\nZum Winkel ${wn} bei ${ecke}: Gegenkathete $${sn[R.gk]}$ (liegt gegenüber), Ankathete $${sn[R.ak]}$ (liegt an)\n\nGesucht: ${wort}${von} ▸ $${loes}$`,
    rueckblick: {
      titel: "Erst die Hypotenuse", frage: `Welche Seite ist die ${wort}${von}?`,
      schritte: [
        { kurz: "Hypotenuse", text: `Dem rechten Winkel bei ${C} gegenüber liegt $${sn.c}$.` },
        { kurz: "Gegenkathete", text: `Die Kathete, die ${ecke} nicht berührt: $${sn[R.gk]}$.` },
        { kurz: "Ankathete", text: `Die Kathete, die an ${ecke} anliegt: $${sn[R.ak]}$.` },
      ],
      einsicht: "Gegenkathete und Ankathete gibt es nur zu einem bestimmten Winkel. Die Hypotenuse hängt nur vom rechten Winkel ab.",
      mitnehmen: "Ich frage zuerst: zu welchem Winkel? Dann suche ich die Hypotenuse und danach die Kathete gegenüber.",
    },
    geogebra: g.z.fertig(g.bild.sicht), schritte,
  });
}

function seBruch(a) {
  const fn = a.sok.fn, { w, namen } = a.sok, R0 = rollen(w);
  const sn0 = (s) => namen[{ a: 0, b: 1, c: 2 }[s]].toLowerCase();
  const alle = [[R0.gk, R0.h], [R0.ak, R0.h], [R0.gk, R0.ak], [R0.ak, R0.gk]], namenB = ["sin", "cos", "tan", "kehr"];
  const ri = { sin: 0, cos: 1, tan: 2 }[fn], [zr, nr] = alle[ri];
  const g = seGrund(a, { tex: `${FT(fn)}\\,${WT(w)} = ${sn0(zr)} : ${sn0(nr)}` }), { R, sn, wn, wt, ecke, C } = g;
  const bruch = `\\frac{${sn[zr]}}{${sn[nr]}}`;
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Im [[Dreieck ${namen.join("")}|flaeche]] liegt der [[rechte Winkel|rechter]] bei ${C}, der [[Winkel ${wn}|bogen]] bei ${ecke}. Gesucht ist der Bruch für $${FT(fn)}\\,${wt}$.\n\nDazu brauchst du die Rollen der Seiten. Wir beginnen mit der Hypotenuse.` },
    seHyp(g),
    seGk(g, true),
    { id: "paar", typ: "wahl", text: `Welche zwei Seiten gehören zum ${NAME[fn]}?`,
      optionen: ["sin", "cos", "tan"].map((f) => ({ text: PAARW(f), ...(f === fn ? { richtig: true } : { hinweis: `${PAARW(f)} gehören zum ${NAME[f]}.` }) })),
      tipps: ["Merkhilfe GHAHGA: sin = G : H, cos = A : H, tan = G : A."], richtig: `Genau: $${FT(fn)}\\,${wt} = ${BRUCH(fn)}$.` },
    { id: "bruch", typ: "wahl", text: `Welcher Bruch ist also $${FT(fn)}\\,${wt}$?`,
      optionen: alle.map(([zz, nn], i) => ({ text: `$\\frac{${sn[zz]}}{${sn[nn]}}$`,
        ...(i === ri ? { richtig: true } : { hinweis: namenB[i] === "kehr" ? `Das ist der Kehrwert von $\\tan ${wt}$: Gegenkathete und Ankathete sind vertauscht.` : `Dieser Bruch ist $${FT(namenB[i])}\\,${wt}$: ${WORT[PAAR[namenB[i]][0]]} durch ${WORT[PAAR[namenB[i]][1]]}.` }) })),
      tipps: [`Gegenkathete: $${sn[R.gk]}$, Ankathete: $${sn[R.ak]}$, Hypotenuse: $${sn.c}$.`],
      richtig: `${lob()} $${FT(fn)}\\,${wt} = ${bruch}$.`, zeigeNachRichtig: ["gl"] },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Erst die Rollen, dann der Bruch. $$${FT(fn)}\\,${wt} = ${BRUCH(fn)} = ${bruch}$$ Für den Winkel ${g.anderer} sähe der Bruch anders aus, weil die Katheten ihre Rollen tauschen.` },
  ];
  return gespraech(a, {
    titel: `Der Bruch für ${fn} ${wn}`, gegeben: `rechter Winkel bei ${C}, Winkel ${wn} bei ${ecke}`,
    vorwissen: ["Gegenkathete, Ankathete, Hypotenuse", "Sinus, Kosinus, Tangens"], merkzettel: [MERK.seiten, MERK.verh], selbst: [],
    hefteintrag: `Zum Winkel ${wn}: Gegenkathete $${sn[R.gk]}$, Ankathete $${sn[R.ak]}$, Hypotenuse $${sn.c}$\n\n$${FT(fn)}\\,${wt} = ${BRUCH(fn)} = ${bruch}$`,
    rueckblick: {
      titel: "Rollen, dann Bruch", frage: `Welcher Bruch ist $${FT(fn)}\\,${wt}$?`,
      schritte: [
        { kurz: "Rollen", text: `Zu ${wn}: Gegenkathete $${sn[R.gk]}$, Ankathete $${sn[R.ak]}$, Hypotenuse $${sn.c}$.` },
        { kurz: "Funktion", text: `Zum ${NAME[fn]} gehören ${PAARW(fn)}.` },
        { kurz: "Bruch", text: `$${FT(fn)}\\,${wt} = ${bruch}$` },
      ],
      einsicht: "Die drei Verhältnisse heißen: $$\\sin\\alpha = \\frac{\\text{GK}}{\\text{H}}, \\quad \\cos\\alpha = \\frac{\\text{AK}}{\\text{H}}, \\quad \\tan\\alpha = \\frac{\\text{GK}}{\\text{AK}}$$",
      mitnehmen: "Ich benenne zuerst die Seiten zum Winkel und setze dann ein. Merkhilfe: GHAHGA.",
    },
    geogebra: g.z.fertig(g.bild.sicht), schritte,
  });
}

/* ================= 2 · Sinus, Kosinus, Tangens ================= */
BAU["t-verhaeltnis"] = (a) => {
  const { p, q, h, w, fn, namen, fx, fy } = a.sok, R = rollen(w), f = feld(a, "x"), len = { a: p, b: q, c: h };
  const sn = { a: namen[0].toLowerCase(), b: namen[1].toLowerCase(), c: namen[2].toLowerCase() };
  const GK = len[R.gk], AK = len[R.ak], X = fn === "cos" ? AK : GK, Y = fn === "tan" ? AK : h, wert = f.wert;
  const wn = WN(w), wt = WT(w), ecke = namen[w], C = namen[2], fnw = `${FT(fn)}\\,${wt}`, bruch = `\\frac{${d(X)}}{${d(Y)}}`;
  const z = Zeichnung();
  const bild = dreieckZ(z, { r: p / q, fx, fy, namen, rollenVon: w, winkel: [{ ecke: w, tex: wt }],
    seiten: { a: { tex: `${sn.a} = ${d(p)}` }, b: { tex: `${sn.b} = ${d(q)}` }, c: { tex: `${sn.c} = ${d(h)}` } },
    gl: { tex: `${fnw} = ${d(X)} : ${d(Y)}`, wert: `${fnw} = ${d(X)} : ${d(Y)} \\approx ${d2(wert)}` } });
  const kath = ["a", "b"].map((s) => ({ s, t: `$${sn[s]} = ${d(len[s])}$` }));
  const probe = fn === "tan"
    ? { id: "probe", typ: "wahl", text: `Zur Probe: Ist $\\tan ${wt}$ hier größer oder kleiner als 1?`,
      optionen: [{ text: "größer als 1", ...(GK > AK ? { richtig: true } : { hinweis: `Die Gegenkathete ${kl(d(GK))} ist kürzer als die Ankathete ${kl(d(AK))}. Der Bruch ist kleiner als 1.` }) },
        { text: "kleiner als 1", ...(GK < AK ? { richtig: true } : { hinweis: `Die Gegenkathete ${kl(d(GK))} ist länger als die Ankathete ${kl(d(AK))}. Der Bruch ist größer als 1.` }) }],
      tipps: ["Vergleiche Zähler und Nenner."], richtig: `Genau. Der Tangens kann größer als 1 werden, Sinus und Kosinus nicht.` }
    : { id: "probe", typ: "wahl", text: `Zur Probe: Kann $${fnw}$ größer als 1 sein?`,
      optionen: [{ text: "Nein, im Nenner steht die Hypotenuse, die längste Seite", richtig: true },
        { text: "Ja, bei einem großen Winkel", hinweis: "Im Nenner steht immer die Hypotenuse. Sie ist länger als jede Kathete, also ist der Bruch kleiner als 1." }],
      tipps: ["Welche Seite steht im Nenner?"], richtig: `Genau. Ein ${NAME[fn]} über 1 zeigt: Zähler und Nenner sind vertauscht.` };
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Im [[Dreieck ${namen.join("")}|flaeche]] kennst du alle drei Seiten. Gesucht ist $${fnw}$ für den [[Winkel ${wn}|bogen]] bei ${ecke}.\n\nVon den drei Seiten brauchst du nur zwei. Welche, verrät der Winkel.` },
    { id: "hyp", typ: "wahl", text: `Welche Seite ist die Hypotenuse? Der rechte Winkel liegt bei ${C}.`,
      optionen: ["a", "b", "c"].map((s) => ({ text: `$${sn[s]} = ${d(len[s])}$`, ...(s === "c" ? { richtig: true } : { hinweis: `$${sn[s]}$ liegt am rechten Winkel bei ${C}. Die Hypotenuse liegt ihm gegenüber und ist die längste Seite.` }) })),
      tipps: ["Die Hypotenuse ist die längste Seite."], richtig: `Genau. [[${sn.c}|mH]] ist die Hypotenuse.`, zeigeNachRichtig: ["mH"] },
    { id: "gk", typ: "wahl", text: `Welche der beiden Katheten liegt dem Winkel ${wn} bei ${ecke} gegenüber?`,
      optionen: kath.map(({ s, t }) => (s === R.gk ? { text: t, richtig: true } : { text: t, hinweis: `$${sn[s]}$ geht von ${ecke} aus. Sie liegt an ${wn} an.` })),
      tipps: [`Die Gegenkathete berührt die Ecke ${ecke} nicht.`],
      richtig: `Genau. [[${sn[R.gk]}|mGK]] ist die Gegenkathete, [[${sn[R.ak]}|mAK]] liegt an ${wn} an: die Ankathete.`, zeigeNachRichtig: ["mGK", "mAK"] },
    { id: "formel", typ: "wahl", text: `Welches Verhältnis ist $${fnw}$?`,
      optionen: ["sin", "cos", "tan"].map((f2) => ({ text: `${WORT[PAAR[f2][0]]} durch ${WORT[PAAR[f2][1]]}`, ...(f2 === fn ? { richtig: true } : { hinweis: `Das ist der ${NAME[f2]}.` }) })),
      tipps: ["Merkhilfe GHAHGA: sin = G : H, cos = A : H, tan = G : A."], richtig: `Genau. Hier also $${fnw} = ${bruch}$.`, zeigeNachRichtig: ["gl"] },
    { id: "wert", typ: "zahl", text: `Rechne $${bruch}$ aus. Runde auf zwei Stellen nach dem Komma.`, loesung: wert, toleranz: f.tol,
      falsch: "Teile den Zähler durch den Nenner.", fehler: fe(f.fallen, wert, f.tol), tipps: [`$${d(X)} : ${d(Y)}$`], richtig: `${lob()} $${fnw} \\approx ${d2(wert)}$.` },
    probe,
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: erst die Rollen zum Winkel, dann das passende Verhältnis. $$${fnw} = ${BRUCH(fn)} = ${bruch} \\approx ${d2(wert)}$$`, zeige: ["glWert"], verberge: ["gl"] },
  ];
  return gespraech(a, {
    titel: `${NAME[fn]} als Seitenverhältnis`, gegeben: `${sn.a} = ${kl(d(p))}, ${sn.b} = ${kl(d(q))}, ${sn.c} = ${kl(d(h))}, rechter Winkel bei ${C}`,
    vorwissen: ["Gegenkathete, Ankathete, Hypotenuse", "Bruch als Division"], merkzettel: [MERK.verh],
    selbst: [frage(f, "wert", { tol: f.tol, kurz: `$${fnw}$ (zwei Nachkommastellen)` })],
    hefteintrag: `Zu ${wn}: Gegenkathete $${sn[R.gk]} = ${d(GK)}$, Ankathete $${sn[R.ak]} = ${d(AK)}$, Hypotenuse $${sn.c} = ${d(h)}$\n\n$${fnw} = ${BRUCH(fn)} = ${bruch} \\approx ${d2(wert)}$`,
    rueckblick: {
      titel: "Zwei Seiten, ein Verhältnis", frage: `Wie groß ist $${fnw}$?`,
      schritte: [
        { kurz: "Rollen", text: `Zu ${wn}: Gegenkathete $${d(GK)}$, Ankathete $${d(AK)}$, Hypotenuse $${d(h)}$.` },
        { kurz: "Verhältnis", text: `Der ${NAME[fn]} ist ${WORT[PAAR[fn][0]]} durch ${WORT[PAAR[fn][1]]}.` },
        { kurz: "Rechnen", text: `$${bruch} \\approx ${d2(wert)}$` },
      ],
      einsicht: "Alle rechtwinkligen Dreiecke mit demselben Winkel sind ähnlich. Darum hängt das Verhältnis zweier Seiten nur vom Winkel ab, nicht von der Größe des Dreiecks.",
      mitnehmen: fn === "tan" ? "Ich prüfe: Der Tangens darf größer als 1 sein, Sinus und Kosinus nicht." : "Ich prüfe: Ein Sinus oder Kosinus über 1 ist immer falsch.",
    },
    geogebra: z.fertig(bild.sicht), schritte,
  });
};

/* ================= 3 · Seiten berechnen ================= */
BAU["t-seite"] = (a) => {
  const { alpha, w, fall, g, namen, fx, fy } = a.sok, [ges, geg] = fall.split("-"), R = rollen(w), f = feld(a, "x"), X = f.wert;
  const fn = fnVon(ges, geg), imNenner = (fn === "tan" && ges === "ak") || ges === "h";
  const lg = sname(namen, R, geg), ls = sname(namen, R, ges), wn = WN(w), wt = WT(w), ecke = namen[w], C = namen[2];
  const gT = d(g), fnT = `${FT(fn)}\\,${GRZ(alpha)}`, zaehler = imNenner ? gT : ls, nenner = imNenner ? ls : gT, op = imNenner ? ":" : "\\cdot";
  const dritte = ["gk", "ak", "h"].find((r) => r !== ges && r !== geg), andere = fn === "cos" ? "sin" : fn === "sin" ? "cos" : "sin";
  const seiten = {};
  seiten[R[geg]] = { tex: `${lg} = ${gT}\\text{ cm}` };
  seiten[R[ges]] = { tex: `${ls} = ?`, wert: `${ls} \\approx ${d1(X)}\\text{ cm}`, wertFarbe: FARBE[ges] };
  seiten[R[dritte]] = { tex: sname(namen, R, dritte) };
  const z = Zeichnung();
  const bild = dreieckZ(z, { r: w === 0 ? tanG(alpha) : 1 / tanG(alpha), fx, fy, namen, rollenVon: w, seiten, winkel: [{ ecke: w, tex: GRZ(alpha) }],
    gl: { tex: `${FT(fn)} ${GRZ(alpha)} = ${zaehler} : ${nenner}` } });
  const oben = PAAR[fn][0] === ges ? ls : gT;
  const wo = `den Winkel ${wn} bei ${ecke}`;
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Im [[Dreieck ${namen.join("")}|flaeche]] liegt der [[rechte Winkel|rechter]] bei ${C}. Bekannt sind der [[Winkel ${wn} = ${alpha}°|bogen]] und die Seite [[${lg} = ${kl(gT)} cm|${labVon(R, geg)}]]. Gesucht ist [[${ls}|${labVon(R, ges)}]].\n\nEin Winkel und eine Seite genügen, wenn du weißt, welche Rollen die Seiten spielen.` },
    rolleWahl("rolleGeg", `Welche Rolle spielt $${lg}$ für den Winkel ${wn}?`, geg, wo, [MARKE[geg]], `Genau. [[${lg}|${MARKE[geg]}]] ist für ${wn} die ${WORT[geg]}.`),
    rolleWahl("rolleGes", `Und die gesuchte Seite $${ls}$?`, ges, wo, [MARKE[ges]], `Genau. [[${ls}|${MARKE[ges]}]] ist die ${WORT[ges]}.`),
    fnWahl("fn", `Welche Funktion verbindet ${WORT[geg]} und ${WORT[ges]}?`, fn, [], `Genau, der ${NAME[fn]}: $${FT(fn)}\\,${wt} = ${BRUCH(fn)}$.`),
    { id: "gleichung", typ: "wahl", text: "Setze ein. Welche Gleichung gilt?",
      optionen: [
        { text: `$${fnT} = \\frac{${zaehler}}{${nenner}}$`, richtig: true },
        { text: `$${fnT} = \\frac{${nenner}}{${zaehler}}$`, hinweis: `Im ${NAME[fn]} steht die ${WORT[PAAR[fn][0]]} oben. Das ist hier $${oben}$.` },
        { text: `$${FT(andere)}\\,${GRZ(alpha)} = \\frac{${zaehler}}{${nenner}}$`, hinweis: `Der ${NAME[andere]} gehört zu ${PAARW(andere)}. Hier kommen ${PAARW(fn)} vor.` },
      ],
      tipps: [`$${FT(fn)}\\,${wt} = ${BRUCH(fn)}$`], richtig: `Genau. Jetzt ist nur noch $${ls}$ unbekannt.`, zeigeNachRichtig: ["gl"] },
    umstellWahl(ls, gT, fnT, imNenner),
    { id: "rechnen", typ: "zahl", text: `Rechne $${ls} = ${gT} ${op} ${fnT}$ aus, in cm. Runde auf eine Stelle nach dem Komma.`, loesung: X, toleranz: f.tol,
      falsch: "Prüfe, ob der Rechner auf DEG steht, und tippe die Rechnung noch einmal.", fehler: fe(f.fallen, X, f.tol),
      tipps: ["Probe für den Rechner: $\\sin 30^{\\circ} = 0{,}5$.", `$${fnT} \\approx ${d4(FN[fn](alpha))}$`], richtig: `${lob()} $${ls} \\approx ${d1(X)}$ cm.` },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Rollen bestimmen, Funktion wählen, Gleichung aufstellen, umstellen. $$${ls} = ${gT} ${op} ${fnT} \\approx ${d1(X)}\\text{ cm}$$ ${imNenner ? "Stand die gesuchte Seite im Nenner, wird geteilt." : "Stand die gesuchte Seite im Zähler, wird malgenommen."}`,
      zeige: [labVon(R, ges) + "Wert"], verberge: [labVon(R, ges)] },
  ];
  return gespraech(a, {
    titel: "Eine Seite berechnen", gegeben: `rechter Winkel bei ${C}, ${wn} = ${alpha}°, ${lg} = ${kl(gT)} cm`,
    vorwissen: ["Sinus, Kosinus, Tangens", "Gleichungen umstellen"], merkzettel: [MERK.seiten, MERK.verh],
    selbst: [frage(f, "rechnen", { tol: f.tol, kurz: `$${ls}$ in cm (eine Nachkommastelle)` })],
    hefteintrag: `Zu ${wn} = ${alpha}°: $${lg}$ ist die ${WORT[geg]}, $${ls}$ die ${WORT[ges]} ▸ ${NAME[fn]}\n\n$${fnT} = \\frac{${zaehler}}{${nenner}}$\n\n$${ls} = ${gT} ${op} ${fnT} \\approx ${d1(X)}$ cm`,
    rueckblick: {
      titel: imNenner ? "Im Nenner: teilen" : "Im Zähler: malnehmen", frage: `Wie lang ist $${ls}$?`,
      schritte: [
        { kurz: "Rollen", text: `Zu ${wn}: $${lg}$ ist die ${WORT[geg]}, $${ls}$ die ${WORT[ges]}.` },
        { kurz: "Funktion", text: `${PAARW(fn)} gehören zum ${NAME[fn]}.` },
        { kurz: "Gleichung", text: `$${fnT} = \\frac{${zaehler}}{${nenner}}$` },
        { kurz: "Umstellen", text: `$${ls} = ${gT} ${op} ${fnT} \\approx ${d1(X)}$ cm` },
      ],
      einsicht: imNenner ? `Steht die gesuchte Seite im Nenner, wird durch die Funktion geteilt: $$${ls} = \\frac{${gT}}{${fnT}}$$` : `Steht die gesuchte Seite im Zähler, wird mit der Funktion malgenommen: $$${ls} = ${gT} \\cdot ${fnT}$$`,
      mitnehmen: "Ich bestimme zuerst die Rollen und prüfe, ob der Rechner auf DEG steht: $\\sin 30^{\\circ} = 0{,}5$.",
    },
    geogebra: z.fertig(bild.sicht), schritte,
  });
};

/* ================= 4 · Winkel berechnen ================= */
BAU["t-winkel"] = (a) => {
  const { w, fall, v1, v2, zweiter, namen, fx, fy } = a.sok, [s1, s2] = fall.split("-"), R = rollen(w), f = feld(a, "x");
  const fn = s2 === "h" ? (s1 === "gk" ? "sin" : "cos") : "tan", ratio = v1 / v2, wink = UMK[fn](ratio), wr = rd(wink);
  const n1 = sname(namen, R, s1), n2 = sname(namen, R, s2), wn = WN(w), wt = WT(w), ecke = namen[w], C = namen[2];
  const w2 = 1 - w, zn = zweiter ? WN(w2) : wn, zt = zweiter ? WT(w2) : wt, eckeZ = namen[zweiter ? w2 : w];
  const L = { gk: 0, ak: 0, h: 0 }; L[s1] = v1; L[s2] = v2;
  const gk = L.gk || Math.sqrt(L.h ** 2 - L.ak ** 2), ak = L.ak || Math.sqrt(L.h ** 2 - L.gk ** 2);
  const bruch = `\\frac{${d(v1)}}{${d(v2)}}`, dritte = ["gk", "ak", "h"].find((r) => r !== s1 && r !== s2);
  const seiten = {};
  seiten[R[s1]] = { tex: `${n1} = ${d(v1)}\\text{ cm}` };
  seiten[R[s2]] = { tex: `${n2} = ${d(v2)}\\text{ cm}` };
  seiten[R[dritte]] = { tex: sname(namen, R, dritte) };
  const z = Zeichnung();
  const bild = dreieckZ(z, { r: w === 0 ? gk / ak : ak / gk, fx, fy, namen, rollenVon: w, seiten,
    winkel: [{ ecke: w, tex: zweiter ? wt : `${wt} = ?`, wert: `${wt} \\approx ${d1(wink)}^{\\circ}` },
      ...(zweiter ? [{ ecke: w2, tex: `${zt} = ?`, wert: `${zt} \\approx ${d1(90 - wink)}^{\\circ}` }] : [])],
    gl: { tex: `${FT(fn)}\\,${wt} = ${d(v1)} : ${d(v2)}` } });
  const wo = `den Winkel ${wn} bei ${ecke}`;
  const tausch = fn === "tan" || v2 / v1 <= 1 ? UMK[fn](v2 / v1) : NaN;
  const fallenW = zweiter ? [F(RADU[fn](ratio), RAD), F(ratio, "Das ist das Verhältnis. Mit der Umkehrfunktion wird daraus der Winkel."),
    F(90 - wink, `Das ist schon der andere Winkel ${zn}. Gesucht ist hier zuerst ${wn}.`), F(tausch, "Zähler und Nenner vertauscht."),
    fn === "tan" ? F(asinG(Math.min(1, ratio)), "Ohne Hypotenuse hilft nur der Tangens.") : F(fn === "sin" ? acosG(ratio) : asinG(ratio), fn === "sin" ? "Gegenkathete und Hypotenuse gehören zum Sinus." : "Ankathete und Hypotenuse gehören zum Kosinus.")]
    : f.fallen;
  const loesW = zweiter ? wr : f.wert;
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Im [[Dreieck ${namen.join("")}|flaeche]] liegt der [[rechte Winkel|rechter]] bei ${C}. Bekannt sind [[${n1} = ${kl(d(v1))} cm|${labVon(R, s1)}]] und [[${n2} = ${kl(d(v2))} cm|${labVon(R, s2)}]]. Gesucht ist der [[Winkel ${zn}|${zweiter ? "bogen2" : "bogen"}]] bei ${eckeZ}.\n\n${zweiter ? `Wir berechnen zuerst den [[Winkel ${wn}|bogen]] bei ${ecke}. Der Rest folgt aus der Winkelsumme.` : "Aus zwei Seiten wird erst ein Verhältnis, dann ein Winkel."}` },
    rolleWahl("rolle1", `Welche Rolle spielt $${n1}$ für den Winkel ${wn}?`, s1, wo, [MARKE[s1]], `Genau. [[${n1}|${MARKE[s1]}]] ist die ${WORT[s1]} von ${wn}.`),
    rolleWahl("rolle2", `Und $${n2}$?`, s2, wo, [MARKE[s2]], `Genau. [[${n2}|${MARKE[s2]}]] ist die ${WORT[s2]}.`),
    fnWahl("fn", `Welche Funktion verbindet ${WORT[s1]} und ${WORT[s2]}?`, fn, ["gl"], `Genau: $${FT(fn)}\\,${wt} = ${bruch}$.`),
    umkehrWahl(fn, wt, bruch),
    { id: "winkel", typ: "zahl", text: `Tippe $${wt} = ${FT(fn)}^{-1}\\left(${bruch}\\right)$ in den Rechner. Runde auf ein Zehntelgrad.`, loesung: loesW, toleranz: TOLW,
      falsch: "Gib den Bruch ganz ein und runde erst den Winkel. Der Rechner muss auf DEG stehen.", fehler: fe(fallenW, loesW, TOLW),
      tipps: [`Erst die Umkehrfunktion (SHIFT, dann ${fn}), dann $${d(v1)} : ${d(v2)}$ in Klammern.`, `$${d(v1)} : ${d(v2)} \\approx ${d4(ratio)}$`], richtig: `${lob()} $${wt} \\approx ${d1(wink)}^{\\circ}$.` },
  ];
  if (zweiter) schritte.push({ id: "rest", typ: "zahl", text: `Die drei Winkel ergeben zusammen $180^{\\circ}$, der rechte Winkel hat $90^{\\circ}$. Wie groß ist ${zn}? Rechne $${zt} = 90^{\\circ} - ${wt}$ auf ein Zehntelgrad.`,
    loesung: f.wert, toleranz: f.tol, falsch: `Ziehe ${wn} von 90° ab.`, fehler: fe(f.fallen, f.wert, f.tol),
    tipps: [`$90^{\\circ} - ${d1(wink)}^{\\circ}$`], richtig: `${lob()} $${zt} \\approx ${d1(90 - wink)}^{\\circ}$.` });
  schritte.push({ id: "schluss", typ: "rede", text: `So halten wir fest, {name}: aus zwei Seiten das Verhältnis, mit der Umkehrfunktion der Winkel. $$${wt} = ${FT(fn)}^{-1}\\left(${bruch}\\right) \\approx ${d1(wink)}^{\\circ}$$${zweiter ? ` Der andere spitze Winkel: $${zt} = 90^{\\circ} - ${wt} \\approx ${d1(90 - wink)}^{\\circ}$.` : " Gerundet wird erst der Winkel, nicht das Verhältnis."}`,
    zeige: zweiter ? ["wTxtWert", "w2TxtWert"] : ["wTxtWert"], verberge: zweiter ? ["wTxt", "w2Txt"] : ["wTxt"] });
  return gespraech(a, {
    titel: "Einen Winkel berechnen", gegeben: `rechter Winkel bei ${C}, ${n1} = ${kl(d(v1))} cm, ${n2} = ${kl(d(v2))} cm`,
    vorwissen: ["Sinus, Kosinus, Tangens", "Winkelsumme im Dreieck"], merkzettel: [MERK.verh, MERK.umkehr],
    selbst: [frage(f, zweiter ? "rest" : "winkel", { tol: f.tol, kurz: `${zn} in Grad (ein Zehntelgrad)` })],
    hefteintrag: `$${n1}$: ${WORT[s1]}, $${n2}$: ${WORT[s2]} ▸ ${NAME[fn]}\n\n$${FT(fn)}\\,${wt} = ${bruch}$\n\n$${wt} = ${FT(fn)}^{-1}\\left(${bruch}\\right) \\approx ${d1(wink)}^{\\circ}$${zweiter ? `\n\n$${zt} = 90^{\\circ} - ${wt} \\approx ${d1(90 - wink)}^{\\circ}$` : ""}`,
    rueckblick: {
      titel: "Rückwärts zum Winkel", frage: `Wie groß ist der Winkel ${zn}?`,
      schritte: [
        { kurz: "Rollen", text: `Zu ${wn}: $${n1}$ ist die ${WORT[s1]}, $${n2}$ die ${WORT[s2]}.` },
        { kurz: "Verhältnis", text: `$${FT(fn)}\\,${wt} = ${bruch}$` },
        { kurz: "Umkehrfunktion", text: `$${wt} = ${FT(fn)}^{-1}\\left(${bruch}\\right) \\approx ${d1(wink)}^{\\circ}$` },
        ...(zweiter ? [{ kurz: "Winkelsumme", text: `$${zt} = 90^{\\circ} - ${wt} \\approx ${d1(90 - wink)}^{\\circ}$` }] : []),
      ],
      einsicht: "Sinus, Kosinus und Tangens machen aus einem Winkel ein Verhältnis. Die Umkehrfunktionen machen aus dem Verhältnis wieder den Winkel: $$\\sin\\alpha = 0{,}5 \\;\\Rightarrow\\; \\alpha = \\sin^{-1}(0{,}5) = 30^{\\circ}$$",
      mitnehmen: "Ich gebe den Bruch ganz ein und runde erst den Winkel. Ein Ergebnis wie 0,52 ist kein Winkel in Grad: Dann steht der Rechner auf RAD.",
    },
    geogebra: z.fertig(bild.sicht), schritte,
  });
};

/* ================= 5 · Anwendungen ================= */
BAU["t-anwendung"] = (a) => {
  const v = a.sok.v;
  if (v === "leiter-h" || v === "leiter-a") return anLeiter(a);
  if (v === "leiter-w") return anLeiterW(a);
  if (v === "rampe-w") return anRampeW(a);
  if (v === "rampe-p") return anRampeP(a);
  if (v === "baum") return anBaum(a);
  if (v === "drachen") return anDrachen(a);
  return anSchatten(a);
};

/* Wand rechts vom rechten Winkel, Boden darunter (Leiter) */
const wandDeko = (Bd, E) => {
  const H = E[1][1], W = -E[0][0];
  Bd.vieleck("wand", [[0, 0], [0.45, 0], [0.45, H + 0.9], [0, H + 0.9]], { farbe: "matt", dicke: 2, fuellung: 0.35 }, true);
  Bd.strecke("boden", [-W - 1.2, 0], [1.4, 0], { farbe: "matt", dicke: 4 }, true);
};

/* gemeinsamer Rahmen: Anfang, Vorschritte, Funktion, dann umstellen und rechnen (Seite)
   oder Umkehrfunktion und rechnen (Winkel), Schluss.
   o = { art: "seite"|"winkel", fn, fnFrage, fnRichtig, xN, gW, fnT, wN, bruch, e, ziel?: {wert, tol, fallen}, rechnenText, nachher } */
function sach(a, o) {
  const f = o.feld, ziel = o.ziel || { wert: f.wert, tol: f.tol, fallen: f.fallen };
  const schritte = [{ id: "anfang", typ: "rede", text: o.anfang }, ...(o.vorher || [])];
  schritte.push(fnWahl("fn", o.fnFrage, o.fn, ["gl"], o.fnRichtig));
  if (o.art === "winkel") {
    schritte.push(umkehrWahl(o.fn, o.wN, o.bruch));
    schritte.push({ id: "rechnen", typ: "zahl", text: `Tippe $${o.wN} = ${FT(o.fn)}^{-1}\\left(${o.bruch}\\right)$ in den Rechner. Runde auf ein Zehntelgrad.`, loesung: ziel.wert, toleranz: ziel.tol,
      falsch: "Gib den Bruch ganz ein und runde erst den Winkel. Der Rechner muss auf DEG stehen.", fehler: fe(ziel.fallen, ziel.wert, ziel.tol),
      tipps: [`Erst die Umkehrfunktion (SHIFT, dann ${o.fn}), dann den Bruch in Klammern.`], richtig: `${lob()} $${o.wN} \\approx ${d1(ziel.wert)}^{\\circ}$.` });
  } else {
    schritte.push(umstellWahl(o.xN, o.gW, o.fnT, false));
    schritte.push({ id: "rechnen", typ: "zahl", text: o.rechnenText || `Rechne $${o.xN} = ${o.gW} \\cdot ${o.fnT}$ aus, in ${o.e}. Runde auf eine Stelle nach dem Komma.`, loesung: ziel.wert, toleranz: ziel.tol,
      falsch: "Prüfe, ob der Rechner auf DEG steht, und tippe die Rechnung noch einmal.", fehler: fe(ziel.fallen, ziel.wert, ziel.tol),
      tipps: ["Probe für den Rechner: $\\sin 30^{\\circ} = 0{,}5$.", `$${o.fnT} \\approx ${d4(FN[o.fn](o.winkel))}$`], richtig: o.rechnenRichtig || `${lob()} $${o.xN} \\approx ${o.ziel && o.ziel.tol < 0.05 ? d2(ziel.wert) : d1(ziel.wert)}$ ${o.e}.` });
  }
  schritte.push(...(o.nachher || []));
  schritte.push({ id: "schluss", typ: "rede", text: o.schluss, zeige: o.schlussZeige || [], verberge: o.schlussVerberge || [] });
  return gespraech(a, {
    titel: o.titel, gegeben: o.gegeben, vorwissen: o.vorwissen || ["Sinus, Kosinus, Tangens", "Skizze mit rechtem Winkel"], merkzettel: o.merk || [MERK.verh],
    selbst: o.selbst || [frage(f, o.selbstAb || "rechnen", { tol: f.tol, kurz: o.selbstKurz })], hefteintrag: o.hefteintrag, rueckblick: o.rueckblick,
    geogebra: o.geogebra, schritte,
  });
}
const hypLeiter = (ding, nachher, falsch) => ({ id: "hyp", typ: "wahl", text: "Welche Strecke ist im rechtwinkligen Dreieck die Hypotenuse?",
  optionen: [{ text: ding, richtig: true }, ...falsch], tipps: ["Die Hypotenuse liegt dem rechten Winkel gegenüber."], richtig: nachher, zeigeNachRichtig: ["mH"] });

function anLeiter(a) {
  const { L, a: wk } = a.sok, hoch = a.sok.v === "leiter-h", f = feld(a, "x"), X = f.wert, fn = hoch ? "sin" : "cos", xn = hoch ? "h" : "x", ist = hoch ? "gk" : "ak";
  const LT = d(L), fnT = `${FT(fn)}\\,${GRZ(wk)}`, m = "\\text{ m}", z = Zeichnung();
  const bild = dreieckZ(z, { r: tanG(wk), fx: true, fy: false, namen: null, rollenVon: 0, deko: wandDeko, seitenName: { a: "hoehe", b: "abstand", c: "leiter" }, dicke: { c: 7 },
    seiten: { c: { tex: `\\text{Leiter } ${LT}${m}` }, ...(hoch ? { a: { tex: "h = ?", wert: `h \\approx ${d1(X)}${m}`, wertFarbe: "kupfer", extra: 0.7 } } : { b: { tex: "x = ?", wert: `x \\approx ${d1(X)}${m}`, wertFarbe: "wasser" } }) },
    winkel: [{ ecke: 0, tex: GRZ(wk) }], gl: { tex: `${FT(fn)} ${GRZ(wk)} = ${xn} : ${LT}` } });
  const lab = hoch ? "labA" : "labB";
  return sach(a, {
    art: "seite", feld: f, fn, xN: xn, gW: LT, fnT, e: "m", winkel: wk, titel: "Die Leiter an der Wand", geogebra: z.fertig(bild.sicht),
    gegeben: `Leiter ${kl(LT)} m, Winkel zum Boden ${wk}°`,
    anfang: `Sei gegrüßt, {name}. Eine [[Leiter|leiter]] lehnt an einer [[Wand|wand]]. Wand und [[Boden|boden]] bilden einen [[rechten Winkel|rechter]]. Der [[Winkel ${wk}°|bogen]] liegt unten am Fuß der Leiter. ${hoch ? "Wie hoch reicht sie?" : "Wie weit steht ihr Fuß von der Wand weg?"}`,
    vorher: [
      hypLeiter("die Leiter", "Genau. Die [[Leiter|mH]] liegt dem rechten Winkel gegenüber.", [{ text: "die Höhe an der Wand", hinweis: "Die Höhe liegt am rechten Winkel zwischen Wand und Boden. Sie ist eine Kathete." }, { text: "der Abstand am Boden", hinweis: "Der Abstand liegt am rechten Winkel. Er ist eine Kathete." }]),
      rolleWahl("rolle", `Welche Rolle spielt ${hoch ? "die Höhe h" : "der Abstand x"} für den Winkel am Boden?`, ist, "den Winkel am Boden", [MARKE[ist]], `Genau. ${hoch ? "Die [[Höhe|mGK]] liegt dem Winkel gegenüber" : "Der [[Abstand|mAK]] liegt am Winkel an"}: die ${WORT[ist]}.`),
    ],
    fnFrage: `Welche Funktion verbindet ${WORT[ist]} und Hypotenuse?`, fnRichtig: `Genau: $${fnT} = \\frac{${xn}}{${LT}}$.`,
    schluss: `So halten wir fest, {name}: Die Leiter ist die Hypotenuse, ${hoch ? "die Höhe die Gegenkathete" : "der Abstand die Ankathete"} zum Winkel am Boden. $$${xn} = ${LT} \\cdot ${fnT} \\approx ${d1(X)}\\text{ m}$$`,
    schlussZeige: [lab + "Wert"], schlussVerberge: [lab], selbstKurz: `${hoch ? "Höhe" : "Abstand"} in m (eine Nachkommastelle)`,
    hefteintrag: `Leiter = Hypotenuse, ${hoch ? "Höhe = Gegenkathete" : "Abstand = Ankathete"} ▸ ${NAME[fn]}\n\n$${fnT} = \\frac{${xn}}{${LT}}$\n\n$${xn} = ${LT} \\cdot ${fnT} \\approx ${d1(X)}$ m`,
    rueckblick: {
      titel: "Leiter, Wand und Boden", frage: hoch ? "Wie hoch reicht die Leiter?" : "Wie weit steht der Fuß von der Wand?",
      schritte: [
        { kurz: "Dreieck", text: "Leiter, Wand und Boden bilden ein rechtwinkliges Dreieck. Die Leiter ist die Hypotenuse." },
        { kurz: "Rolle", text: hoch ? "Die Höhe liegt dem Winkel am Boden gegenüber: Gegenkathete." : "Der Abstand liegt am Winkel am Boden an: Ankathete." },
        { kurz: "Rechnen", text: `$${xn} = ${LT} \\cdot ${fnT} \\approx ${d1(X)}$ m` },
      ],
      einsicht: `Ist die Hypotenuse bekannt, gilt: $$\\text{${WORT[ist]}} = \\text{Hypotenuse} \\cdot ${FT(fn)}\\,\\alpha$$`,
      mitnehmen: "Ich mache zuerst eine Skizze und markiere den rechten Winkel und den gegebenen Winkel.",
    },
  });
}

function anLeiterW(a) {
  const { L, h } = a.sok, f = feld(a, "x"), W = f.wert, m = "\\text{ m}", z = Zeichnung(), bruch = `\\frac{${d(h)}}{${d(L)}}`;
  const bild = dreieckZ(z, { r: h / Math.sqrt(L * L - h * h), fx: true, fy: false, namen: null, rollenVon: 0, deko: wandDeko, seitenName: { a: "hoehe", b: "abstand", c: "leiter" }, dicke: { c: 7 },
    seiten: { c: { tex: `\\text{Leiter } ${d(L)}${m}` }, a: { tex: `${d(h)}${m}`, extra: 0.7 } },
    winkel: [{ ecke: 0, tex: "\\alpha = ?", wert: `\\alpha \\approx ${d1(W)}^{\\circ}` }], gl: { tex: `\\sin\\alpha = ${d(h)} : ${d(L)}` } });
  return sach(a, {
    art: "winkel", feld: f, fn: "sin", wN: "\\alpha", bruch, titel: "Wie steil steht die Leiter?", geogebra: z.fertig(bild.sicht),
    gegeben: `Leiter ${kl(d(L))} m, Höhe ${kl(d(h))} m`, merk: [MERK.verh, MERK.umkehr],
    anfang: `Sei gegrüßt, {name}. Eine [[Leiter|leiter]] lehnt an einer [[Wand|wand]] und reicht [[${kl(d(h))} m|labA]] hoch. Wand und [[Boden|boden]] bilden einen [[rechten Winkel|rechter]]. Gesucht ist der [[Winkel α|bogen]] zwischen Leiter und Boden.`,
    vorher: [
      hypLeiter("die Leiter", "Genau. Die [[Leiter|mH]] liegt dem rechten Winkel gegenüber.", [{ text: "die Höhe an der Wand", hinweis: "Die Höhe liegt am rechten Winkel zwischen Wand und Boden. Sie ist eine Kathete." }, { text: "der Abstand am Boden", hinweis: "Der Abstand liegt am rechten Winkel. Er ist eine Kathete." }]),
      rolleWahl("rolle", "Welche Rolle spielt die Höhe an der Wand für den Winkel α am Boden?", "gk", "den Winkel am Boden", ["mGK"], "Genau. Die [[Höhe|mGK]] liegt dem Winkel α gegenüber: die Gegenkathete."),
    ],
    fnFrage: "Welche Funktion verbindet Gegenkathete und Hypotenuse?", fnRichtig: `Genau: $\\sin\\alpha = ${bruch}$.`,
    schluss: `So halten wir fest, {name}: Höhe und Leiter sind Gegenkathete und Hypotenuse, also Sinus. $$\\alpha = \\sin^{-1}\\left(${bruch}\\right) \\approx ${d1(W)}^{\\circ}$$`,
    schlussZeige: ["wTxtWert"], schlussVerberge: ["wTxt"], selbstKurz: "Winkel in Grad (ein Zehntelgrad)",
    hefteintrag: `Höhe = Gegenkathete, Leiter = Hypotenuse ▸ Sinus\n\n$\\sin\\alpha = ${bruch}$\n\n$\\alpha = \\sin^{-1}\\left(${bruch}\\right) \\approx ${d1(W)}^{\\circ}$`,
    rueckblick: {
      titel: "Vom Verhältnis zum Winkel", frage: "Unter welchem Winkel steht die Leiter?",
      schritte: [
        { kurz: "Rollen", text: "Höhe: Gegenkathete, Leiter: Hypotenuse." },
        { kurz: "Verhältnis", text: `$\\sin\\alpha = ${bruch}$` },
        { kurz: "Umkehrfunktion", text: `$\\alpha = \\sin^{-1}\\left(${bruch}\\right) \\approx ${d1(W)}^{\\circ}$` },
      ],
      einsicht: "Sind zwei Seiten bekannt, liefert ihr Verhältnis den Winkel, mit der Umkehrfunktion.",
      mitnehmen: "Ich prüfe am Schluss mit Augenmaß: Eine Leiter steht meist zwischen 65° und 80° steil.",
    },
  });
}

function anDrachen(a) {
  const { L, a: wk } = a.sok, f = feld(a, "x"), X = f.wert, fnT = `\\sin\\,${GRZ(wk)}`, m = "\\text{ m}", z = Zeichnung();
  const deko = (Bd, E) => { const B = E[1]; Bd.vieleck("drachen", [[B[0], B[1] + 0.5], [B[0] + 0.3, B[1] + 0.05], [B[0], B[1] - 0.25], [B[0] - 0.3, B[1] + 0.05]], { farbe: "kupfer", dicke: 2, fuellung: 0.6 }, true); };
  const bild = dreieckZ(z, { r: tanG(wk), fx: true, fy: false, namen: null, rollenVon: 0, deko, seitenName: { c: "schnur" },
    seiten: { c: { tex: `\\text{Schnur } ${L}${m}` }, a: { tex: "h = ?", wert: `h \\approx ${d1(X)}${m}`, wertFarbe: "kupfer" } },
    winkel: [{ ecke: 0, tex: GRZ(wk) }], gl: { tex: `\\sin ${GRZ(wk)} = h : ${L}` } });
  return sach(a, {
    art: "seite", feld: f, fn: "sin", xN: "h", gW: String(L), fnT, e: "m", winkel: wk, titel: "Wie hoch fliegt der Drachen?", geogebra: z.fertig(bild.sicht),
    gegeben: `Schnur ${L} m, Winkel zum Boden ${wk}°`,
    anfang: `Sei gegrüßt, {name}. Die [[Schnur|schnur]] zum [[Drachen|drachen]] ist straff gespannt. Mit der [[Höhe|seiteA]] und der waagerechten Linie in Höhe deiner Hand bildet sie ein rechtwinkliges Dreieck. Der [[Winkel ${wk}°|bogen]] liegt an deiner Hand.`,
    vorher: [
      hypLeiter("die Schnur", "Genau. Die [[Schnur|mH]] liegt dem rechten Winkel unter dem Drachen gegenüber.", [{ text: "die Höhe", hinweis: "Die Höhe steht senkrecht auf der waagerechten Linie, sie liegt am rechten Winkel: eine Kathete." }, { text: "die waagerechte Linie", hinweis: "Sie liegt am rechten Winkel unter dem Drachen. Sie ist eine Kathete." }]),
      rolleWahl("rolle", "Welche Rolle spielt die Höhe h für den Winkel an deiner Hand?", "gk", "den Winkel an deiner Hand", ["mGK"], "Genau. Die [[Höhe|mGK]] liegt dem Winkel gegenüber: die Gegenkathete."),
    ],
    fnFrage: "Welche Funktion verbindet Gegenkathete und Hypotenuse?", fnRichtig: `Genau: $${fnT} = \\frac{h}{${L}}$.`,
    schluss: `So halten wir fest, {name}: Die Schnur ist die Hypotenuse, die Höhe die Gegenkathete. $$h = ${L} \\cdot ${fnT} \\approx ${d1(X)}\\text{ m}$$ Gemessen ist von der Hand aus. Bis zum Boden kommt deine Armhöhe dazu.`,
    schlussZeige: ["labAWert"], schlussVerberge: ["labA"], selbstKurz: "Höhe in m (eine Nachkommastelle)",
    hefteintrag: `Schnur = Hypotenuse, Höhe = Gegenkathete ▸ Sinus\n\n$${fnT} = \\frac{h}{${L}}$\n\n$h = ${L} \\cdot ${fnT} \\approx ${d1(X)}$ m`,
    rueckblick: {
      titel: "Schnur als Hypotenuse", frage: "In welcher Höhe fliegt der Drachen?",
      schritte: [
        { kurz: "Dreieck", text: "Schnur, Höhe und waagerechte Linie bilden ein rechtwinkliges Dreieck." },
        { kurz: "Rollen", text: "Schnur: Hypotenuse, Höhe: Gegenkathete. Also Sinus." },
        { kurz: "Rechnen", text: `$h = ${L} \\cdot ${fnT} \\approx ${d1(X)}$ m` },
      ],
      einsicht: "Gegenkathete = Hypotenuse mal Sinus: $$h = s \\cdot \\sin\\alpha$$",
      mitnehmen: "Ich prüfe: Die Höhe muss kürzer sein als die Schnur.",
    },
  });
}

function anSchatten(a) {
  const { hT, sch } = a.sok, f = feld(a, "x"), W = f.wert, m = "\\text{ m}", z = Zeichnung(), bruch = `\\frac{${hT}}{${sch}}`;
  const deko = (Bd, E) => {
    const H = E[1][1], A = E[0], B = E[1], u = einheit([B[0] - A[0], B[1] - A[1]]), S = [B[0] + u[0] * 1.3, B[1] + u[1] * 1.3];
    Bd.vieleck("turm", [[0, 0], [0.6, 0], [0.6, H], [0, H]], { farbe: "matt", dicke: 2, fuellung: 0.35 }, true);
    Bd.strecke("boden", [A[0] - 1, 0], [1.8, 0], { farbe: "matt", dicke: 4 }, true);
    z.obj("sonne", `Circle(${P2(S)},0.32)`, { farbe: "gold", dicke: 2, fuellung: 0.7 }, true);
    Bd.sperre([S[0] - 0.4, S[1] - 0.4, S[0] + 0.4, S[1] + 0.4], "sonne");
  };
  const bild = dreieckZ(z, { r: hT / sch, fx: true, fy: false, namen: null, rollenVon: 0, deko, seitenName: { b: "schatten", c: "strahl" },
    seiten: { a: { tex: `${hT}${m}`, extra: 0.85 }, b: { tex: `\\text{Schatten } ${sch}${m}` } },
    winkel: [{ ecke: 0, tex: "\\alpha = ?", wert: `\\alpha \\approx ${d1(W)}^{\\circ}` }], gl: { tex: `\\tan\\alpha = ${hT} : ${sch}` } });
  return sach(a, {
    art: "winkel", feld: f, fn: "tan", wN: "\\alpha", bruch, titel: "Turm und Schatten", geogebra: z.fertig(bild.sicht),
    gegeben: `Turm ${hT} m hoch, Schatten ${sch} m lang`, merk: [MERK.verh, MERK.umkehr],
    anfang: `Sei gegrüßt, {name}. Der [[Turm|turm]] steht senkrecht auf ebenem Boden. Sein [[Schatten|schatten]] und der [[Sonnenstrahl|strahl]] über die Turmspitze bilden mit ihm ein rechtwinkliges Dreieck. Gesucht ist der [[Winkel α|bogen]], unter dem die Strahlen einfallen.`,
    vorher: [
      rolleWahl("rolleT", "Welche Rolle spielt die Turmhöhe für den Winkel α am Ende des Schattens?", "gk", "den Winkel am Ende des Schattens", ["mGK"], "Genau. Die [[Turmhöhe|mGK]] liegt dem Winkel gegenüber: die Gegenkathete."),
      rolleWahl("rolleS", "Und der Schatten?", "ak", "den Winkel am Ende des Schattens", ["mAK"], "Genau. Der [[Schatten|mAK]] liegt am Winkel an: die Ankathete."),
    ],
    fnFrage: "Welche Funktion verbindet Gegenkathete und Ankathete?", fnRichtig: `Genau: $\\tan\\alpha = ${bruch}$.`,
    schluss: `So halten wir fest, {name}: Turm und Schatten sind Gegenkathete und Ankathete, also Tangens. $$\\alpha = \\tan^{-1}\\left(${bruch}\\right) \\approx ${d1(W)}^{\\circ}$$ Je tiefer die Sonne steht, desto länger der Schatten.`,
    schlussZeige: ["wTxtWert"], schlussVerberge: ["wTxt"], selbstKurz: "Winkel in Grad (ein Zehntelgrad)",
    hefteintrag: `Turm = Gegenkathete, Schatten = Ankathete ▸ Tangens\n\n$\\tan\\alpha = ${bruch}$\n\n$\\alpha = \\tan^{-1}\\left(${bruch}\\right) \\approx ${d1(W)}^{\\circ}$`,
    rueckblick: {
      titel: "Der Winkel der Sonnenstrahlen", frage: "Unter welchem Winkel fallen die Sonnenstrahlen ein?",
      schritte: [
        { kurz: "Rollen", text: "Turmhöhe: Gegenkathete, Schatten: Ankathete." },
        { kurz: "Verhältnis", text: `$\\tan\\alpha = ${bruch}$` },
        { kurz: "Umkehrfunktion", text: `$\\alpha = \\tan^{-1}\\left(${bruch}\\right) \\approx ${d1(W)}^{\\circ}$` },
      ],
      einsicht: "Ohne Hypotenuse hilft der Tangens: Gegenkathete durch Ankathete.",
      mitnehmen: "Ich achte darauf, welche Strecke dem Winkel gegenüberliegt. Turm und Schatten zu vertauschen ergibt den anderen Winkel.",
    },
  });
}

/* Steigung: Zeichnung steiler als in Wirklichkeit */
const rampeDeko = (Bd, E) => Bd.strecke("boden", [E[0][0] - 1, 0], [1.2, 0], { farbe: "matt", dicke: 3 }, true);
const bedeutung = (p) => ({ id: "bedeutung", typ: "wahl", text: `Was bedeutet eine Steigung von ${p}?`,
  optionen: [
    { text: `${p === "p %" ? "p m" : p.replace(" %", " m")} Höhe auf 100 m waagerechtem Weg`, richtig: true },
    { text: `${p === "p %" ? "p m" : p.replace(" %", " m")} Höhe auf 100 m schrägem Weg`, hinweis: "Steigung bezieht sich auf den waagerechten Weg, wie auf einer Landkarte." },
    { text: `ein Winkel von ${p.replace(" %", "°")}`, hinweis: "Prozent sind kein Winkel. Sie geben ein Verhältnis an: Höhe durch waagerechten Weg." },
  ],
  tipps: ["Prozent heißt: von Hundert."], richtig: "Genau. Das zeigt das [[Steigungsdreieck|flaeche]]." });
const rollenRampe = { id: "rollen", typ: "wahl", text: "Welche Rollen haben die [[Höhe|seiteA]] und der [[waagerechte Weg|seiteB]] für den Winkel α?",
  optionen: [
    { text: "Gegenkathete und Ankathete", richtig: true },
    { text: "Gegenkathete und Hypotenuse", hinweis: "Der Weg ist waagerecht gemessen und liegt am Winkel an. Die Hypotenuse wäre die schräge Strecke." },
    { text: "Ankathete und Hypotenuse", hinweis: "Die Höhe liegt dem Winkel gegenüber. Und die Hypotenuse wäre die schräge Strecke." },
  ],
  tipps: ["Die Hypotenuse liegt dem rechten Winkel gegenüber, hier die schräge Strecke."], richtig: "Genau. Die [[Höhe|mGK]] liegt gegenüber, der [[waagerechte Weg|mAK]] liegt an.", zeigeNachRichtig: ["mGK", "mAK"] };

function anRampeW(a) {
  const { p, was } = a.sok, f = feld(a, "x"), W = f.wert, m = "\\text{ m}", z = Zeichnung(), bruch = `\\frac{${p}}{100}`;
  const bild = dreieckZ(z, { r: Math.max(0.3, (p / 100) * 2.5), fx: true, fy: false, namen: null, rollenVon: 0, deko: rampeDeko,
    seiten: { a: { tex: `${p}${m}` }, b: { tex: `100${m}` } },
    winkel: [{ ecke: 0, tex: "\\alpha = ?", wert: `\\alpha \\approx ${d1(W)}^{\\circ}` }], gl: { tex: `\\tan\\alpha = ${p} : 100` } });
  return sach(a, {
    art: "winkel", feld: f, fn: "tan", wN: "\\alpha", bruch, titel: "Steigung und Winkel", geogebra: z.fertig(bild.sicht),
    gegeben: `${was}, Steigung ${p} %`, merk: [MERK.steigung, MERK.umkehr],
    anfang: `Sei gegrüßt, {name}. ${was} steigt mit ${p} %. Gesucht ist der [[Steigungswinkel α|bogen]]. Die Zeichnung ist steiler als in Wirklichkeit, damit man etwas sieht.`,
    vorher: [bedeutung(`${p} %`), rollenRampe],
    fnFrage: "Welche Funktion verbindet Gegenkathete und Ankathete?", fnRichtig: `Genau: $\\tan\\alpha = ${bruch} = ${d2(p / 100)}$.`,
    schluss: `So halten wir fest, {name}: Die Steigung in Prozent ist ein Tangens, kein Winkel. $$\\alpha = \\tan^{-1}\\left(${bruch}\\right) \\approx ${d1(W)}^{\\circ}$$ ${p} % Steigung sind also nur etwa ${kl(d1(W))}°.`,
    schlussZeige: ["wTxtWert"], schlussVerberge: ["wTxt"], selbstKurz: "Winkel in Grad (ein Zehntelgrad)",
    hefteintrag: `${p} % Steigung: ${p} m Höhe auf 100 m waagerecht\n\n$\\tan\\alpha = ${bruch} = ${d2(p / 100)}$\n\n$\\alpha = \\tan^{-1}(${d2(p / 100)}) \\approx ${d1(W)}^{\\circ}$`,
    rueckblick: {
      titel: "Prozent sind ein Tangens", frage: `Welcher Winkel gehört zu ${p} % Steigung?`,
      schritte: [
        { kurz: "Bedeutung", text: `${p} m Höhe auf 100 m waagerechtem Weg.` },
        { kurz: "Tangens", text: `$\\tan\\alpha = ${bruch}$` },
        { kurz: "Winkel", text: `$\\alpha = \\tan^{-1}(${d2(p / 100)}) \\approx ${d1(W)}^{\\circ}$` },
      ],
      einsicht: "Steigung in Prozent ist $\\tan\\alpha \\cdot 100$. Winkel und Prozent sind nicht proportional: 100 % sind 45°, nicht 90°.",
      mitnehmen: "Ich rechne Prozent nie direkt in Grad um, sondern immer über den Tangens.",
    },
  });
}

function anRampeP(a) {
  const { a: wk } = a.sok, f = feld(a, "x"), X = f.wert, m = "\\text{ m}", z = Zeichnung(), fnT = `\\tan\\,${GRZ(wk)}`;
  const bild = dreieckZ(z, { r: Math.max(0.3, tanG(wk) * 2.5), fx: true, fy: false, namen: null, rollenVon: 0, deko: rampeDeko,
    seiten: { a: { tex: "h = ?", wert: `h \\approx ${d1(X)}${m}`, wertFarbe: "kupfer" }, b: { tex: `100${m}` } },
    winkel: [{ ecke: 0, tex: GRZ(wk) }], gl: { tex: `\\tan ${GRZ(wk)} = h : 100` } });
  return sach(a, {
    art: "seite", feld: f, fn: "tan", xN: "h", gW: "100", fnT, e: "m", winkel: wk, titel: "Vom Winkel zur Steigung", geogebra: z.fertig(bild.sicht),
    gegeben: `Steigungswinkel ${wk}°`, merk: [MERK.steigung, MERK.verh],
    anfang: `Sei gegrüßt, {name}. Ein Weg steigt unter [[${wk}°|bogen]] an. Wie viel Prozent Steigung sind das? Die Zeichnung ist steiler als in Wirklichkeit, damit man etwas sieht.`,
    vorher: [bedeutung("p %"), rollenRampe],
    fnFrage: "Welche Funktion verbindet Gegenkathete und Ankathete?", fnRichtig: `Genau: $${fnT} = \\frac{h}{100}$.`,
    rechnenText: `Wie viele Meter steigt der Weg auf 100 m waagerecht? Rechne $h = 100 \\cdot ${fnT}$ und runde auf eine Stelle nach dem Komma.`,
    rechnenRichtig: `${lob()} Auf 100 m steigt der Weg um ${kl(d1(X))} m.`,
    schluss: `So halten wir fest, {name}: Die Steigung ist die Höhe auf 100 m waagerecht. $$h = 100 \\cdot ${fnT} \\approx ${d1(X)}\\text{ m} \\quad\\Rightarrow\\quad ${d1(X)}\\,\\%$$ Kurz: Steigung in Prozent $= \\tan\\alpha \\cdot 100$.`,
    schlussZeige: ["labAWert"], schlussVerberge: ["labA"], selbstKurz: "Steigung in % (eine Nachkommastelle)",
    hefteintrag: `Steigung: Höhe auf 100 m waagerecht\n\n$${fnT} = \\frac{h}{100}$\n\n$h = 100 \\cdot ${fnT} \\approx ${d1(X)}$ m, also ${kl(d1(X))} %`,
    rueckblick: {
      titel: "Vom Winkel zu Prozent", frage: `Wie viel Prozent Steigung hat ein Weg mit ${wk}°?`,
      schritte: [
        { kurz: "Bedeutung", text: "Steigung in Prozent: Höhe auf 100 m waagerechtem Weg." },
        { kurz: "Tangens", text: `$h = 100 \\cdot ${fnT} \\approx ${d1(X)}$ m` },
        { kurz: "Prozent", text: `${kl(d1(X))} m auf 100 m sind ${kl(d1(X))} %.` },
      ],
      einsicht: "Steigung in % $= \\tan\\alpha \\cdot 100$. Darum sind 45° genau 100 %.",
      mitnehmen: "Ich nehme den Tangens, nicht den Sinus: Steigung bezieht sich auf den waagerechten Weg.",
    },
  });
}

/* Höhenwinkel: Auge, waagerechte Blicklinie, Gegenstand. Augenhöhe nicht maßstäblich.
   Namen: boden, person, auge, stamm, flaeche, waag, hoch, blick, mH/mGK/mAK, rechter, bogen, labE, labAug, labX (+Wert), wTxt, hWert, gl */
function hoehenZ(z, e, wk, aug, x, hGes) {
  const Bd = Bild(z), eh = 1.15;
  let D = 6, Xd = D * tanG(wk);
  if (Xd > 5) { Xd = 5; D = Xd / tanG(wk); }
  const Au = [0, eh], Fu = [D, eh], T = [D, eh + Xd];
  Bd.strecke("boden", [-1.4, 0], [D + 1.4, 0], { farbe: "matt", dicke: 4 }, true);
  Bd.strecke("person", [0, 0], Au, { farbe: "matt", dicke: 5 }, true);
  Bd.strecke("stamm", [D, 0], T, { farbe: "matt", dicke: 7 }, true);
  z.obj("auge", `Circle(${P2(Au)},0.13)`, { farbe: "creme", dicke: 2, fuellung: 1 }, true);
  Bd.sperre([-0.18, eh - 0.18, 0.18, eh + 0.18], "auge");
  Bd.vieleck("flaeche", [Au, Fu, T], { farbe: "matt", dicke: 1, fuellung: 0.12 }, true, true);
  Bd.strecke("waag", Au, Fu, { farbe: "creme", dicke: 4 }, true);
  Bd.strecke("hoch", Fu, T, { farbe: "creme", dicke: 4 }, true);
  Bd.strecke("blick", Au, T, { farbe: "creme", dicke: 4 }, true);
  z.obj("mH", seg(Au, T), { farbe: "gold", dicke: 9 }, false);
  z.obj("mGK", seg(Fu, T), { farbe: "kupfer", dicke: 9 }, false);
  z.obj("mAK", seg(Au, Fu), { farbe: "wasser", dicke: 9 }, false);
  rechterZ(Bd, z, "rechter", Fu, Au, T, 0.36);
  const rB = bogenZ(Bd, z, "bogen", Au, Fu, T);
  const tE = `${e}\\text{ m}`, tA = `${d(aug)}\\text{ m}`;
  Bd.suche("labE", tE, [[D / 2, eh / 2], [D / 2 + 0.8, eh / 2], [D / 2 - 0.8, eh / 2], [D / 2, -0.5]], "creme", true);
  Bd.suche("labAug", tA, [[-0.3 - breite(tA) / 2, eh / 2], [-0.3 - breite(tA) / 2, eh / 2 + 0.3], [-0.3 - breite(tA) / 2, -0.5]], "creme", true);
  Bd.seitenText("labX", "x = ?", Fu, T, Au, "creme", true, "labX", 0.25);
  Bd.seitenText("labXWert", `x \\approx ${d2(x)}\\text{ m}`, Fu, T, Au, "kupfer", false, "labX", 0.25);
  Bd.winkelText("wTxt", GRZ(wk), Au, Fu, T, rB, "leucht", true, "wTxt");
  const tH = `h \\approx ${d1(hGes)}\\text{ m}`;
  Bd.suche("hWert", tH, [[D, eh + Xd + 0.55], [D, eh + Xd + 0.85], [D - breite(tH) / 2, eh + Xd + 0.6]], "gold", false);
  Bd.unten("gl", `\\tan ${GRZ(wk)} = x : ${e}`, null, D / 2);
  return Bd.sicht();
}

function anBaum(a) {
  const { e, a: wk, aug, ding } = a.sok, f = feld(a, "x"), H = f.wert, x = rd(e * tanG(wk)), xr = Math.round(x * 1e4) / 1e4, fnT = `\\tan\\,${GRZ(wk)}`, tolX = 0.0051;
  const z = Zeichnung(), sicht = hoehenZ(z, e, wk, aug, x, H);
  const gross = (s) => s[0].toUpperCase() + s.slice(1);
  return sach(a, {
    art: "seite", feld: f, fn: "tan", xN: "x", gW: String(e), fnT, e: "m", winkel: wk, titel: "Der Höhenwinkel", geogebra: z.fertig(sicht),
    gegeben: `Abstand ${e} m, Höhenwinkel ${wk}°, Augenhöhe ${kl(d(aug))} m`,
    anfang: `Sei gegrüßt, {name}. Du stehst ${e} m vor ${ding[0]} und siehst ${ding[2]} unter einem Höhenwinkel von ${wk}°. Deine [[Augen|auge]] sind ${kl(d(aug))} m über dem Boden.\n\nDas rechtwinklige [[Dreieck|flaeche]] liegt über Augenhöhe: die [[Blicklinie|blick]], die [[waagerechte Linie|waag]] und das [[Stück darüber|hoch]].`,
    vorher: [
      rolleWahl("rolleE", `Welche Rolle spielt der Abstand ${e} m für den Höhenwinkel?`, "ak", "den Höhenwinkel an deinem Auge", ["mAK"], "Genau. Die [[waagerechte Linie|mAK]] liegt am Höhenwinkel an: die Ankathete."),
      rolleWahl("rolleX", "Und das Stück x über Augenhöhe?", "gk", "den Höhenwinkel an deinem Auge", ["mGK"], "Genau. Das [[Stück x|mGK]] liegt dem Höhenwinkel gegenüber: die Gegenkathete."),
    ],
    fnFrage: "Welche Funktion verbindet Gegenkathete und Ankathete?", fnRichtig: `Genau: $${fnT} = \\frac{x}{${e}}$.`,
    ziel: { wert: xr, tol: tolX, fallen: [F(e * sinG(wk), "Der Abstand ist waagerecht, also die Ankathete. Mit ihr gehört der Tangens."), F(e / tanG(wk), "x steht im Zähler: Hier wird malgenommen, nicht geteilt."),
      F(e * Math.tan(wk), RAD), F(e * tanG(wk) + aug, "Das ist schon mit Augenhöhe. Gefragt ist hier nur das Stück x.")] },
    rechnenText: `Rechne $x = ${e} \\cdot ${fnT}$ aus, in m. Runde auf zwei Stellen nach dem Komma.`,
    nachher: [{ id: "gesamt", typ: "zahl", text: `Wie hoch ist ${ding[1]}? Zähle die Augenhöhe dazu: $h = x + ${d(aug)}$. Runde auf eine Stelle nach dem Komma.`, loesung: H, toleranz: f.tol,
      falsch: `Zähle ${kl(d(aug))} m zu x dazu.`, fehler: fe(f.fallen, H, f.tol), tipps: [`$${d2(x)} + ${d(aug)}$`], richtig: `${lob()} ${gross(ding[1])} ist etwa ${kl(d1(H))} m hoch.` }],
    schluss: `So halten wir fest, {name}: Das rechtwinklige Dreieck liegt über Augenhöhe. $$x = ${e} \\cdot ${fnT} \\approx ${d2(x)}\\text{ m}, \\qquad h = x + ${d(aug)} \\approx ${d1(H)}\\text{ m}$$ Die Augenhöhe vergisst man leicht.`,
    schlussZeige: ["labXWert", "hWert"], schlussVerberge: ["labX"],
    selbst: [frage(f, "gesamt", { tol: f.tol, kurz: "Höhe in m (eine Nachkommastelle)" })],
    hefteintrag: `Über Augenhöhe: Abstand = Ankathete, x = Gegenkathete ▸ Tangens\n\n$x = ${e} \\cdot ${fnT} \\approx ${d2(x)}$ m\n\n$h = x + ${d(aug)} \\approx ${d1(H)}$ m`,
    rueckblick: {
      titel: "Augenhöhe nicht vergessen", frage: `Wie hoch ist ${ding[1]}?`,
      schritte: [
        { kurz: "Dreieck", text: "Das rechtwinklige Dreieck liegt über Augenhöhe: waagerechte Linie, Blicklinie und das Stück x." },
        { kurz: "Tangens", text: `$x = ${e} \\cdot ${fnT} \\approx ${d2(x)}$ m` },
        { kurz: "Augenhöhe", text: `$h = x + ${d(aug)} \\approx ${d1(H)}$ m` },
      ],
      einsicht: "Beim Höhenwinkel ist der Abstand die Ankathete und das Stück über Augenhöhe die Gegenkathete: $$x = e \\cdot \\tan\\alpha$$",
      mitnehmen: "Ich zeichne die Augenhöhe in die Skizze und zähle sie am Schluss dazu.",
    },
  });
}

/* Gemischte Stationen nehmen den Baukasten ihrer Herkunft */
BAU["t-mix"] = (a) => BAU[a.herkunft](a);
})(typeof window !== "undefined" ? window : globalThis);
