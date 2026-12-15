/* =====================================================================
   SOKRATISCHER TRAINER · „Kreis und Körper“ (Klasse 10)
   Baukästen je Station (k-…); Helfer aus sokrates-trainer.js.
   Die Stationen (trainer-bau/stationen_k.js) legen ihre Größen in  sok  ab.
   Zeichnungen (2D): Kreis mit Radius, Durchmesser und dem Quadrat r²,
   Kreisausschnitt mit Winkel und Bogen, Zylinder als Schrägbild mit
   abgerolltem Netz, Kegel mit Stützdreieck und flach gelegtem Mantel,
   Kugel mit Äquator. Nicht maßstäblich, aber in sich stimmig.
   ===================================================================== */
(function (g) {
"use strict";
const S = g.TrainerSokrates;
if (!S) return;
const { BAU, frage, feld, fehlerAus, gespraech, Zeichnung, lob, GANZ, T3, dz, fr } = S;

/* ---------- Zahlen ---------- */
const PI = Math.PI;
const rd = (x) => Math.round(x * 1e6) / 1e6;
const stellen = (x) => { const s = String(rd(x)); return s.includes(".") ? s.split(".")[1].length : 0; };
const tq = (x) => (stellen(x) === 0 ? GANZ : 0.6 * 10 ** -stellen(x));      // exakte Zahl
const tolVon = (w) => Math.max(0.051, Math.abs(w) * 0.001);                    // eine Stelle, π ≈ 3,14 gilt (wie im Trainer)
const tolN = (w, n) => (n === 1 ? tolVon(w) : Math.max(0.6 * 10 ** -n, Math.abs(w) * 0.001));   // n Nachkommastellen
const tolEx = (w) => Math.max(tq(w), Math.abs(w) * 0.001);                    // exakte Zwischenwerte, großzügig
const d = (x) => dz(x, 6);                                                     // TeX exakt: 7{,}5
const dn = (x, n) => (Math.round(x * 10 ** n) / 10 ** n).toFixed(n).replace(".", "{,}");
const d1 = (x) => dn(x, 1), d2 = (x) => dn(x, 2);
const kt = (s) => String(s).replace(/\{,\}/g, ",");                          // TeX-Zahl im Fließtext
const STELLE = ["", "eine Stelle", "zwei Stellen", "drei Stellen", "vier Stellen"];
const rundText = (n) => ` Runde auf ${STELLE[n]} nach dem Komma.`;
const E1 = (e) => `\\text{ ${e}}`, E2 = (e) => `\\text{ ${e}}^2`, E3 = (e) => `\\text{ ${e}}^3`;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const ggT = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
const F = (wert, text) => ({ wert, text });
/* Fehlwerte: nie in der Nähe der Lösung (doppelte Toleranz), keine zwei gleichen */
function fe(liste, loesung, tol) {
  const gut = [];
  for (const f of liste || []) {
    if (!f || !Number.isFinite(f.wert) || Math.abs(f.wert - loesung) <= 2 * tol + 1e-9) continue;
    if (gut.some((x) => Math.abs(x.wert - f.wert) <= tol)) continue;
    gut.push({ wert: rd(f.wert), text: f.text });
  }
  return fehlerAus(gut, loesung, tol);
}
/* Ergebnis in der Zeichnung: Der Schritt nach  nachId  zeigt den Wert und verbirgt das „?“ */
function danach(schritte, nachId, zeige, verberge = []) {
  const i = schritte.findIndex((s) => s.id === nachId), s = schritte[i + 1];
  if (i < 0 || !s) return;
  s.zeige = [...(s.zeige || []), ...zeige];
  s.verberge = [...(s.verberge || []), ...verberge];
}
const MERK = {
  kreis: { begriff: "Kreis", text: "$u = 2 \\cdot \\pi \\cdot r = \\pi \\cdot d$ und $A = \\pi \\cdot r^2$" },
  rueck: { begriff: "Rückwärts", text: "Aus dem Umfang $r = u : (2\\pi)$, aus der Fläche $r = \\sqrt{A : \\pi}$." },
  sektor: { begriff: "Kreisausschnitt", text: "Anteil $\\frac{\\alpha}{360^{\\circ}}$ vom ganzen Kreis: $A = \\frac{\\alpha}{360^{\\circ}} \\cdot \\pi r^2$, $b = \\frac{\\alpha}{360^{\\circ}} \\cdot 2 \\pi r$" },
  zyl: { begriff: "Zylinder", text: "$V = \\pi r^2 h$, $M = 2 \\pi r h$, $O = 2 \\pi r^2 + 2 \\pi r h$" },
  kegel: { begriff: "Kegel", text: "$V = \\frac{1}{3} \\pi r^2 h$, $s = \\sqrt{r^2 + h^2}$, $M = \\pi r s$, $O = \\pi r^2 + \\pi r s$" },
  kugel: { begriff: "Kugel", text: "$V = \\frac{4}{3} \\pi r^3$ und $O = 4 \\pi r^2$" },
  liter: { begriff: "Liter", text: "1 dm³ = 1 Liter, also 1000 cm³ = 1 l und 1 m³ = 1000 l." },
};

/* ---------- Zeichnen (GeoGebra) ---------- */
const k3 = (x) => String(Math.round(x * 1000) / 1000);
const P2 = (p) => `(${k3(p[0])},${k3(p[1])})`;
const poly = (pts) => `Polygon(${pts.map(P2).join(",")})`;
const seg = (p, q) => `Segment(${P2(p)},${P2(q)})`;
const kreis = (C, r) => `Circle(${P2(C)},${k3(r)})`;
const ellipse = (C, a, b) => { const c = Math.sqrt(a * a - b * b); return `Ellipse(${P2([C[0] - c, C[1]])},${P2([C[0] + c, C[1]])},${k3(a)})`; };
const ellBogen = (C, a, b, t0, t1) => `Curve(${k3(C[0])}+(${k3(a)})*cos(t),${k3(C[1])}+(${k3(b)})*sin(t),t,${k3(t0)},${k3(t1)})`;
const ellPunkte = (C, a, b, t0, t1, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const t = t0 + ((t1 - t0) * i) / n; return [C[0] + a * Math.cos(t), C[1] + b * Math.sin(t)]; });
const pol = (C, r, w) => [C[0] + r * Math.cos(w), C[1] + r * Math.sin(w)];
/* Zeichen × 0,24: Leerzeichen in \text{ cm} zählen mit, „=“, „≈“, „+“, „·“ bekommen den Abstand, den KaTeX um sie setzt */
const breite = (tex) => String(tex).replace(/\\text\{([^}]*)\}/g, (_, t) => t.replace(/ /g, "w")).replace(/=|\\approx/g, "xww").replace(/ [+-] |\\cdot/g, "xw")
  .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, (_, a, b) => (a.length > b.length ? a : b)).replace(/\\(sqrt|circ|pi|alpha)/g, "x").replace(/\\[a-zA-Z]+/g, "").replace(/[{}^_ ]|\\,/g, "").length * 0.24 + 0.15;
/* Bildausschnitt aus den Kästen; oben rechts liegen die Zoom-Knöpfe (obere 12 %, rechte 30 %): Dort steht keine Beschriftung */
function fenster(boxen, schilder, rand = 0.5) {
  const x0 = Math.min(...boxen.map((b) => b[0])) - rand, x1 = Math.max(...boxen.map((b) => b[2])) + rand;
  const y0 = Math.min(...boxen.map((b) => b[1])) - rand;
  let y1 = Math.max(...boxen.map((b) => b[3])) + rand;
  const xz = x1 - 0.3 * (x1 - x0), rechts = schilder.filter((b) => b[2] > xz).map((b) => b[3]);
  const oben = rechts.length ? Math.max(...rechts) : y0;
  if (oben > y1 - 0.12 * (y1 - y0)) y1 = (oben + 0.1 - 0.12 * y0) / 0.88;
  return [x0, x1, y0, y1];
}
/* Zeichnung mit Buchführung über die Kästen aller Beschriftungen und Flächen.
   ks: Schriftmaßstab. Schrift hat eine feste Pixelgröße; die Breiten oben gelten für einen Ausschnitt von etwa
   10 Einheiten. Ein größerer Ausschnitt braucht für denselben Text mehr Einheiten (siehe passend). */
function Bild(ks = 1) {
  const z = Zeichnung(), alle = [], schilder = [], B = { z, ks, hh: 0.27 * ks };
  B.w = (tex) => breite(tex) * ks;
  /* Text mit Mittelpunkt (cx, cy); GeoGebra hängt Texte an der linken oberen Ecke auf */
  B.text = (name, tex, cx, cy, farbe = "creme", an = true) => {
    const w = B.w(tex);
    z.text(name, tex, cx - w / 2, cy + 0.25 * ks, farbe, an);
    const box = [cx - w / 2, cy - B.hh, cx + w / 2, cy + B.hh];
    alle.push(box); schilder.push(box);
    return box;
  };
  B.rechtsVon = (name, tex, x, cy, farbe, an) => B.text(name, tex, x + B.w(tex) / 2, cy, farbe, an);
  B.linksVon = (name, tex, x, cy, farbe, an) => B.text(name, tex, x - B.w(tex) / 2, cy, farbe, an);
  /* außen neben der Strecke P–Q, auf der Seite, auf der G nicht liegt */
  B.neben = (name, tex, P, Q, G, farbe, an = true, extra = 0.2) => {
    const w = B.w(tex), mx = (P[0] + Q[0]) / 2, my = (P[1] + Q[1]) / 2, l = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
    let nx = -(Q[1] - P[1]) / l, ny = (Q[0] - P[0]) / l;
    if ((G[0] - mx) * nx + (G[1] - my) * ny > 0) { nx = -nx; ny = -ny; }
    const ab = extra + (Math.abs(nx) * w) / 2 + Math.abs(ny) * B.hh;
    return B.text(name, tex, mx + nx * ab, my + ny * ab, farbe, an);
  };
  /* vom Punkt C in Richtung w (Bogenmaß), der Text beginnt im Abstand ab */
  B.strahl = (name, tex, C, w, ab, farbe, an) => {
    const b = B.w(tex), c = Math.cos(w), s = Math.sin(w), t = ab + (Math.abs(c) * b) / 2 + Math.abs(s) * B.hh;
    return B.text(name, tex, C[0] + c * t, C[1] + s * t, farbe, an);
  };
  /* Abstand der Textmitte unter (über) einer Kante: halbe Texthöhe plus Luft; zeile(2) ist die zweite Zeile */
  B.zeile = (k = 1, luft = 0.18) => (2 * k - 1) * B.hh + luft + (k - 1) * 0.06;
  B.flaeche = (box) => { alle.push(box); return box; };
  B.marke = () => [alle.length, schilder.length];
  B.sicht = (von = [0, 0], bis = [alle.length, schilder.length]) => fenster(alle.slice(von[0], bis[0]), schilder.slice(von[1], bis[1]));
  return B;
}
/* Zeichnet mit wachsendem Schriftmaßstab, bis die Schrift zum größten Ausschnitt passt
   (Bezug: 10 Einheiten Breite, Fenster etwa 5 : 4). mal(B) gibt die Ausschnitte zurück oder nichts. */
function passend(mal) {
  let ks = 1, B;
  for (let i = 0; i < 16; i++) {
    B = Bild(ks);
    B.erg = mal(B);
    const sichten = B.erg ? Object.values(B.erg).filter(Boolean) : [B.sicht()];
    const k = Math.max(1, ...sichten.map((v) => Math.max(v[1] - v[0], 1.25 * (v[3] - v[2])) / 10));
    if (k <= ks * 1.01) break;
    ks = k * 1.01;
  }
  return B;
}

/* Kreis mit dem Radius 3 um (0,0).
   t = { r, rWert, d, dWert, u, uWert, A, AWert, Q (r² im Quadrat) }, an = { radius, durchm, linie, flaeche }
   Namen: flaeche, kreis, linie, durchm, radius, mitte, tR, tRWert, tD, tDWert, tU, tUWert, tA, tAWert, rquad, tQs, tQ */
function kreisZ(B, t, an = {}) {
  const z = B.z, R = 3;
  z.obj("flaeche", kreis([0, 0], R), { farbe: "wasser", dicke: 1, fuellung: 0.35 }, !!an.flaeche);
  z.obj("kreis", kreis([0, 0], R), { farbe: "matt", dicke: 3, fuellung: 0.06 }, true);
  z.obj("linie", kreis([0, 0], R), { farbe: "gold", dicke: 7, fuellung: 0 }, !!an.linie);
  z.strecke("durchm", -R, 0, R, 0, { farbe: "wasser", dicke: 5 }, !!an.durchm);
  z.strecke("radius", 0, 0, R, 0, { farbe: "kupfer", dicke: 6 }, !!an.radius);
  z.obj("mitte", kreis([0, 0], 0.09), { farbe: "creme", dicke: 1, fuellung: 1 }, true);
  B.flaeche([-R, -R, R, R]);
  /* über dem Radius rechts, unter dem Durchmesser links; nie über die Kreislinie hinaus */
  const ueber = (n, tex, a) => B.text(n, tex, Math.min(R / 2, 2.85 - B.w(tex) / 2), B.zeile(), "kupfer", a);
  const unter = (n, tex, a) => B.text(n, tex, Math.max(-R / 2, -2.85 + B.w(tex) / 2), -B.zeile(), "wasser", a);
  if (t.r) ueber("tR", t.r, !!an.radius);
  if (t.rWert) ueber("tRWert", t.rWert, false);
  if (t.d) unter("tD", t.d, !!an.durchm);
  if (t.dWert) unter("tDWert", t.dWert, false);
  if (t.u) B.text("tU", t.u, 0, -R - B.zeile(1, 0.33), "gold", !!an.linie);
  if (t.uWert) B.text("tUWert", t.uWert, 0, -R - B.zeile(1, 0.33), "gold", false);
  if (t.A) B.text("tA", t.A, 0, -1.75, "creme", !!an.flaeche);
  if (t.AWert) B.text("tAWert", t.AWert, 0, -1.75, "creme", false);
  if (t.Q) {
    z.obj("rquad", poly([[4, -3], [7, -3], [7, 0], [4, 0]]), { farbe: "hellgold", dicke: 3, fuellung: 0.3 }, false);
    B.flaeche([4, -3, 7, 0]);
    B.text("tQs", "r", 5.5, -3 - B.zeile(), "kupfer", false);
    /* r² ins Quadrat, wenn es hineinpasst, sonst darüber */
    B.text("tQ", t.Q, 5.5, B.w(t.Q) <= 2.7 ? -1.5 : B.zeile(), "creme", false);
  }
}

/* Kreisausschnitt mit dem Winkel alpha, Radius 3,2 um (0,0).
   t = { r, w (Winkel), aus, ausWert (Fläche oder Bogen außen), aussen (Farbe), kreis (ganzer Kreis) }, an = { bogen, teile }
   Namen: flaeche, kreis, linie, teile, sektor, bogen, schenkel, winkel, mitte, tR, tW, tAus, tAusWert, tK */
function sektorZ(B, alpha, t, an = {}) {
  const z = B.z, R = 3.2, a = (alpha * PI) / 180, C = [0, 0], P = pol(C, R, a), n = 360 / alpha;
  z.obj("flaeche", kreis(C, R), { farbe: "wasser", dicke: 1, fuellung: 0.3 }, false);
  z.obj("kreis", kreis(C, R), { farbe: "matt", dicke: 2, fuellung: 0.05 }, true);
  z.obj("linie", kreis(C, R), { farbe: "wasser", dicke: 6, fuellung: 0 }, false);
  if (an.teile) z.liste("teile", Array.from({ length: n - 2 }, (_, k) => seg(C, pol(C, R, (k + 2) * a))), { farbe: "matt", dicke: 2, strich: "gestrichelt" }, false);
  z.obj("sektor", `CircularSector(${P2(C)},${P2([R, 0])},${P2(P)})`, { farbe: "gold", dicke: 3, fuellung: 0.45 }, true);
  z.obj("bogen", `CircularArc(${P2(C)},${P2([R, 0])},${P2(P)})`, { farbe: "leucht", dicke: 7 }, !!an.bogen);
  z.strecke("schenkel", 0, 0, R, 0, { farbe: "kupfer", dicke: 5 }, true);
  z.obj("winkel", `CircularSector(${P2(C)},${P2([0.75, 0])},${P2(pol(C, 0.75, a))})`, { farbe: "creme", dicke: 2, fuellung: 0.35 }, true);
  z.obj("mitte", kreis(C, 0.08), { farbe: "creme", dicke: 1, fuellung: 1 }, true);
  B.flaeche([-R, -R, R, R]);
  /* Radius: unter dem ersten Schenkel, solange dort nichts liegt; sonst rechts außen */
  const wr = B.w(t.r);
  /* über 270° liegt unter dem Schenkel kaum Platz: dann darüber im Ausschnitt, oberhalb des Winkelbogens */
  if (alpha <= 270 && wr <= 2.9 && !(an.teile && n >= 5)) B.text("tR", t.r, clamp(1.6, 0.12 + wr / 2, 3.02 - wr / 2), -B.zeile(), "kupfer");
  else if (alpha > 270 && (() => {
    /* im Ausschnitt unterhalb der Mitte: links begrenzt der Kreis, rechts der zweite Schenkel */
    const yo = -1.0, yu = yo - 2 * B.hh, xl = -Math.sqrt(R * R - yu * yu) + 0.15, xr = Math.min(Math.sqrt(R * R - yu * yu), yo / Math.tan(a)) - 0.2;
    if (xr - xl < wr) return false;
    B.text("tR", t.r, (xl + xr) / 2, yo - B.hh, "kupfer");
    return true;
  })()) { /* gesetzt */ }
  else B.rechtsVon("tR", t.r, R + 0.3, 0, "kupfer");
  /* Winkel: auf der Winkelhalbierenden im Ausschnitt; passt er nicht hinein, hinter dem Scheitel */
  const ww = B.w(t.w), phi = a / 2, drin = (p) => {
    const rho = Math.hypot(p[0], p[1]); let th = Math.atan2(p[1], p[0]); if (th < 0) th += 2 * PI;
    const ab = (b) => { const df = Math.abs(th - b); return df <= PI / 2 ? rho * Math.sin(df) : rho; };
    return rho >= 0.9 && rho <= R - 0.15 && th <= a && ab(0) >= 0.12 && ab(a) >= 0.12;
  };
  let wpos = null;
  const richtungen = [0, 0.25, -0.25, 0.5, -0.5].map((dw) => phi + dw).filter((w) => w > 0.05 && w < a - 0.05);
  for (let s = 1.05; s <= 2.9 && !wpos; s += 0.05) for (const w of richtungen) {
    if (wpos) break;
    const c = pol(C, s, w), x0 = c[0] - ww / 2, x1 = c[0] + ww / 2, y0 = c[1] - B.hh, y1 = c[1] + B.hh;
    if ([[x0, y0], [x1, y0], [x0, y1], [x1, y1], [c[0], y0], [c[0], y1], [x0, c[1]], [x1, c[1]]].every(drin)) wpos = c;
  }
  if (!wpos) { const ext = (Math.abs(Math.cos(phi)) * ww) / 2 + Math.abs(Math.sin(phi)) * B.hh; wpos = pol(C, -(0.35 + ext), phi); }
  B.text("tW", t.w, wpos[0], wpos[1], "creme");
  /* Fläche oder Bogen: außen an der Mitte des Bogens */
  B.strahl("tAus", t.aus, C, phi, R + 0.2, t.aussen, true);
  B.strahl("tAusWert", t.ausWert, C, phi, R + 0.2, t.aussen, false);
  B.text("tK", t.kreis, 0, -R - B.zeile(1, 0.33), "wasser", false);
}

/* Zylinder als Schrägbild, Grundkreis um (0,0); rechts daneben auf Wunsch das Netz.
   o = { Rd, Hd, offen, netz: null | "M" | "O", t: { r, d, h, G, V, L, Un, M, Gn, O }, an: { radius, durchm } }
   Namen: koerper, mantel, boden, hinten, deckel, durchm, radius, hoehe, hoeheEnden, tD, tR, tH, tG, tV, tL,
          netzMantel, netzBoden, netzDeckel, tHn, tUn, tM, tGn, tO.  Rückgabe: { klein, netz } (netz: eigener Ausschnitt bei x = 30) */
function zylinderZ(B, o) {
  const { Rd, Hd, t } = o, b = 0.3 * Rd, z = B.z;
  const vorn = ellPunkte([0, 0], Rd, b, PI, 2 * PI), obenHinten = ellPunkte([0, Hd], Rd, b, 0, PI), obenVorn = ellPunkte([0, Hd], Rd, b, 2 * PI, PI);
  z.obj("koerper", poly([...vorn, ...obenHinten]), { farbe: "matt", dicke: 3, fuellung: 0.12 }, true);
  z.obj("mantel", poly([...vorn, ...obenVorn]), { farbe: "wasser", dicke: 2, fuellung: 0.4 }, false);
  z.obj("boden", ellipse([0, 0], Rd, b), { farbe: "gold", dicke: 2, fuellung: 0.5 }, false);
  z.obj("hinten", ellBogen([0, 0], Rd, b, 0, PI), { farbe: "matt", dicke: 2, strich: "gestrichelt" }, true);
  z.obj("deckel", ellipse([0, Hd], Rd, b), { farbe: o.offen ? "matt" : "creme", dicke: 3, fuellung: o.offen ? 0 : 0.18 }, true);
  z.strecke("durchm", -Rd, 0, Rd, 0, { farbe: "wasser", dicke: 4 }, !!o.an.durchm);
  z.strecke("radius", 0, 0, Rd, 0, { farbe: "kupfer", dicke: 5 }, !!o.an.radius);
  const xh = Rd + 0.45;
  z.strecke("hoehe", xh, 0, xh, Hd, { farbe: "kupfer", dicke: 4 }, true);
  z.liste("hoeheEnden", [seg([xh - 0.15, 0], [xh + 0.15, 0]), seg([xh - 0.15, Hd], [xh + 0.15, Hd])], { farbe: "kupfer", dicke: 3 }, true);
  B.flaeche([-Rd, -b, xh + 0.15, Hd + b]);
  if (t.d) { B.text("tD", t.d, 0, -b - B.zeile(), "wasser", !!o.an.durchm); B.text("tR", t.r, Rd / 2, -b - B.zeile(2), "kupfer", false); }
  else B.text("tR", t.r, Rd / 2, -b - B.zeile(), "kupfer", true);
  const hBox = B.rechtsVon("tH", t.h, xh + 0.2, Hd / 2, "kupfer", true);
  if (t.G) B.linksVon("tG", t.G, -Rd - 0.3, 0, "gold", false);
  if (t.V) B.linksVon("tV", t.V, -Rd - 0.3, Hd / 2 + 0.1, "creme", false);
  if (t.L) B.linksVon("tL", t.L, -Rd - 0.3, Hd / 2 + 0.21 + 2 * B.hh, "creme", false);
  const m1 = B.marke();
  void hBox;
  let netz = null;
  if (o.netz) {
    /* Das Netz liegt abseits (x ab 30) und hat einen eigenen Ausschnitt: neben dem Körper würde das Bild zu breit */
    const xN = 30, Un = 2 * PI * Rd;
    z.obj("netzMantel", poly([[xN, 0], [xN + Un, 0], [xN + Un, Hd], [xN, Hd]]), { farbe: "wasser", dicke: 3, fuellung: 0.35 }, false);
    B.flaeche([xN, 0, xN + Un, Hd]);
    B.linksVon("tHn", t.h, xN - 0.25, Hd / 2, "kupfer", false);
    if (o.netz === "O") {
      z.obj("netzBoden", kreis([xN + Rd, -Rd], Rd), { farbe: "gold", dicke: 3, fuellung: 0.4 }, false);
      B.flaeche([xN, -2 * Rd, xN + 2 * Rd, 0]);
      if (!o.offen) { z.obj("netzDeckel", kreis([xN + Rd, Hd + Rd], Rd), { farbe: "gold", dicke: 3, fuellung: 0.4 }, false); B.flaeche([xN, Hd, xN + 2 * Rd, Hd + 2 * Rd]); }
      B.rechtsVon("tGn", t.Gn, xN + 2 * Rd + 0.3, -Rd, "gold", false);
      B.text("tO", t.O, xN + Un / 2, -2 * Rd - B.zeile(1, 0.33), "creme", false);
    } else B.text("tUn", t.Un, xN + Un / 2, -B.zeile(), "kupfer", false);
    /* M ins Rechteck, wenn es hineinpasst, sonst rechts daneben */
    if (B.w(t.M) <= Un - 0.3 && 2 * B.hh <= Hd - 0.2) B.text("tM", t.M, xN + Un / 2, Hd / 2, "creme", false);
    else B.rechtsVon("tM", t.M, xN + Un + 0.25, Hd / 2, "creme", false);
    netz = B.sicht(m1);
  }
  return { klein: B.sicht([0, 0], m1), netz };
}

/* Kegel als Schrägbild, Grundkreis um (0,0), Spitze (0,Hd); das Netz liegt abseits bei x = 30.
   o = { Rd, Hd, mitZyl, t: { r, h, s, sWert, G, V }, netz: { theta, Rn, s, M, G, O } | null }
   Namen: zylSeiten, zylDeckel, koerper, boden, hinten, dreieck, hoehe, radius, mantellinie, winkel, massH, massEnden,
          tH, tR, tS, tSWert, tG, tV, netzMantel, netzS, netzBoden, tSn, tMn, tGn, tOn.  Rückgabe: { kegel, netz } */
const ZYLTEILE = ["koerper", "mantel", "boden", "hinten", "deckel", "durchm", "radius", "hoehe", "hoeheEnden", "tD", "tR", "tH", "tG", "tV", "tL"];
const KEGELTEILE = ["zylSeiten", "zylDeckel", "koerper", "boden", "hinten", "dreieck", "hoehe", "radius", "mantellinie", "winkel", "massH", "massEnden", "tH", "tR", "tS", "tSWert", "tG", "tV"];
function kegelZ(B, o) {
  const { Rd, Hd, t } = o, b = 0.3 * Rd, z = B.z, SP = [0, Hd];
  if (o.mitZyl) {
    z.liste("zylSeiten", [seg([-Rd, 0], [-Rd, Hd]), seg([Rd, 0], [Rd, Hd])], { farbe: "matt", dicke: 2, strich: "gestrichelt" }, false);
    z.obj("zylDeckel", ellBogen(SP, Rd, b, 0, 2 * PI), { farbe: "matt", dicke: 2, strich: "gestrichelt" }, false);
  }
  const vorn = ellPunkte([0, 0], Rd, b, PI, 2 * PI);
  z.obj("koerper", poly([...vorn, SP]), { farbe: "matt", dicke: 3, fuellung: 0.12 }, true);
  z.obj("boden", ellipse([0, 0], Rd, b), { farbe: "gold", dicke: 2, fuellung: 0.5 }, false);
  z.obj("hinten", ellBogen([0, 0], Rd, b, 0, PI), { farbe: "matt", dicke: 2, strich: "gestrichelt" }, true);
  z.obj("dreieck", poly([[0, 0], [Rd, 0], SP]), { farbe: "leucht", dicke: 1, fuellung: 0.3 }, false);
  z.strecke("hoehe", 0, 0, 0, Hd, { farbe: "kupfer", dicke: 4 }, true);
  z.strecke("radius", 0, 0, Rd, 0, { farbe: "wasser", dicke: 5 }, true);
  z.strecke("mantellinie", Rd, 0, 0, Hd, { farbe: "gold", dicke: 6 }, true);
  z.obj("winkel", poly([[0, 0], [0.28, 0], [0.28, 0.28], [0, 0.28]]), { farbe: "creme", dicke: 2, fuellung: 0.25 }, false);
  const xm = -Rd - 0.45;
  z.strecke("massH", xm, 0, xm, Hd, { farbe: "kupfer", dicke: 3 }, true);
  z.liste("massEnden", [seg([xm - 0.15, 0], [xm + 0.15, 0]), seg([xm - 0.15, Hd], [xm + 0.15, Hd])], { farbe: "kupfer", dicke: 3 }, true);
  B.flaeche([xm - 0.15, -b, Rd, Hd + (o.mitZyl ? b : 0)]);
  B.linksVon("tH", t.h, xm - 0.2, Hd / 2, "kupfer", true);
  B.text("tR", t.r, Rd / 2, -b - B.zeile(), "wasser", true);
  if (t.s) B.neben("tS", t.s, [Rd, 0], SP, [0, Hd / 3], "gold", true);
  if (t.sWert) B.neben("tSWert", t.sWert, [Rd, 0], SP, [0, Hd / 3], "gold", false);
  if (t.G) B.text("tG", t.G, 0, -b - B.zeile(2) - 0.05, "gold", false);
  if (t.V) B.rechtsVon("tV", t.V, Rd + 0.35, Hd / 2, "creme", false);
  const m1 = B.marke();
  let netz = null;
  if (o.netz) {
    /* Mantel und Grundkreis untereinander sollen zusammen nicht höher als etwa 6,5 Einheiten werden */
    const N = o.netz, Sn = Math.min(3.4, 6.5 / (1 + (N.G ? 2 * N.q : 0))), C = [30, 0], theta = 360 * N.q, a0 = ((270 - theta / 2) * PI) / 180, a1 = ((270 + theta / 2) * PI) / 180;
    const P0 = pol(C, Sn, a0), P1 = pol(C, Sn, a1);
    N.Rn = Sn * N.q;
    z.obj("netzMantel", `CircularSector(${P2(C)},${P2(P0)},${P2(P1)})`, { farbe: "gold", dicke: 3, fuellung: 0.4 }, false);
    const rand = [C, ...Array.from({ length: 49 }, (_, i) => pol(C, Sn, a0 + ((a1 - a0) * i) / 48))];
    const xs = rand.map((p) => p[0]), ys = rand.map((p) => p[1]);
    B.flaeche([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]);
    /* s: Bis 180° außen am linken Rand; ist der Mantel weiter geöffnet, liegt außen wieder Mantel: dann die obere rechte Kante (sie zeigt schräg nach oben), Text über ihrem Ende */
    if (theta <= 180) {
      z.strecke("netzS", C[0], C[1], P0[0], P0[1], { farbe: "leucht", dicke: 6 }, false);
      B.neben("tSn", N.s, C, P0, [C[0], C[1] - Sn / 2], "leucht", false);
    } else {
      z.strecke("netzS", C[0], C[1], P1[0], P1[1], { farbe: "leucht", dicke: 6 }, false);
      B.text("tSn", N.s, P1[0], P1[1] + B.zeile(), "leucht", false);
    }
    /* M: in den Mantel, wenn der Text hineinpasst, sonst rechts daneben */
    const drin = (p) => {
      const rho = Math.hypot(p[0] - C[0], p[1] - C[1]);
      let w = Math.atan2(p[1] - C[1], p[0] - C[0]); while (w < a0) w += 2 * PI;
      const ab = (g) => { const df = Math.abs(w - g); return df <= PI / 2 ? rho * Math.sin(df) : rho; };
      return rho <= Sn - 0.12 && w <= a1 && ab(a0) >= 0.12 && ab(a1) >= 0.12;
    };
    const wM = B.w(N.M), yM = C[1] - Sn * 0.62, ecken = [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [0, 1], [-1, 0], [1, 0]].map(([u, v]) => [C[0] + (u * wM) / 2, yM + v * B.hh]);
    if (ecken.every(drin)) B.text("tMn", N.M, C[0], yM, "creme", false);
    else B.rechtsVon("tMn", N.M, Math.max(...xs) + 0.3, C[1] - Sn * 0.55, "creme", false);
    if (N.G) {
      const Cb = [C[0], C[1] - Sn - N.Rn];
      z.obj("netzBoden", kreis(Cb, N.Rn), { farbe: "wasser", dicke: 3, fuellung: 0.35 }, false);
      B.flaeche([Cb[0] - N.Rn, Cb[1] - N.Rn, Cb[0] + N.Rn, Cb[1] + N.Rn]);
      B.rechtsVon("tGn", N.G, Cb[0] + Math.max(N.Rn, 0.6) + 0.3, Cb[1], "wasser", false);
      B.text("tOn", N.O, Cb[0], Cb[1] - N.Rn - B.zeile(1, 0.33), "creme", false);
    }
    netz = B.sicht(m1);
  }
  return { kegel: B.sicht([0, 0], m1), netz };
}

/* Kugel mit dem Radius 3 um (0,0) und Äquator. t = { r, d, V, O, L }, an = { radius, durchm }
   Namen: innen, kugel, huelle, aeqHinten, aeqVorn, durchm, radius, mitte, tD, tR, tV, tO, tL */
function kugelZ(B, t, an = {}) {
  const z = B.z, R = 3, b = 0.75;
  z.obj("innen", kreis([0, 0], R), { farbe: "wasser", dicke: 1, fuellung: 0.35 }, false);
  z.obj("kugel", kreis([0, 0], R), { farbe: "matt", dicke: 3, fuellung: 0.1 }, true);
  z.obj("huelle", kreis([0, 0], R), { farbe: "gold", dicke: 7, fuellung: 0 }, false);
  z.obj("aeqHinten", ellBogen([0, 0], R, b, 0, PI), { farbe: "matt", dicke: 2, strich: "gestrichelt" }, true);
  z.obj("aeqVorn", ellBogen([0, 0], R, b, PI, 2 * PI), { farbe: "matt", dicke: 2 }, true);
  z.strecke("durchm", -R, 0, R, 0, { farbe: "wasser", dicke: 4 }, !!an.durchm);
  z.strecke("radius", 0, 0, R, 0, { farbe: "kupfer", dicke: 5 }, !!an.radius);
  z.obj("mitte", kreis([0, 0], 0.09), { farbe: "creme", dicke: 1, fuellung: 1 }, true);
  B.flaeche([-R, -R, R, R]);
  if (t.d) { B.rechtsVon("tD", t.d, R + 0.3, B.hh + 0.08, "wasser", !!an.durchm); B.rechtsVon("tR", t.r, R + 0.3, -B.hh - 0.08, "kupfer", false); }
  else B.rechtsVon("tR", t.r, R + 0.3, 0, "kupfer", true);
  if (t.V) B.text("tV", t.V, 0, -R - B.zeile(1, 0.33), "creme", false);
  if (t.O) B.text("tO", t.O, 0, -R - B.zeile(1, 0.33), "gold", false);
  if (t.L) B.text("tL", t.L, 0, -R - B.zeile(2, 0.33), "creme", false);
}

/* ---------- Gesprächsbausteine ---------- */
function radiusSchritt(w, r, e, zeig) {
  const t = tq(r);
  return { id: "radius", typ: "zahl", text: `Alle Formeln brauchen den Radius. Gegeben ist der [[Durchmesser|durchm]] $d = ${d(w)}${E1(e)}$. Wie lang ist der Radius, in ${e}?`,
    loesung: r, toleranz: t, falsch: "Der Radius reicht vom Mittelpunkt bis zum Rand: Er ist halb so lang wie der Durchmesser.",
    fehler: fe([F(w, "Das ist der Durchmesser. Der Radius ist halb so lang."), F(2 * w, "Halbieren, nicht verdoppeln.")], r, t),
    tipps: [`$r = d : 2 = ${d(w)} : 2$`], richtig: `${lob()} $r = ${d(w)} : 2 = ${d(r)}${E1(e)}$.`, zeigeNachRichtig: zeig };
}
function quadSchritt(id, r, e, text, zeige, zeigNach) {
  const Q = rd(r * r), t = tolEx(Q);
  return { id, typ: "zahl", text, ...(zeige ? { zeige } : {}), loesung: Q, toleranz: t, falsch: `Nimm $${d(r)}$ mit sich selbst mal.`,
    fehler: fe([F(2 * r, "Quadrieren heißt mit sich selbst malnehmen, nicht verdoppeln."), F(r, "Das ist der Radius selbst. Nimm ihn mit sich selbst mal.")], Q, t),
    tipps: [`$${d(r)} \\cdot ${d(r)}$`], richtig: `${lob()} $r^2 = ${d(Q)}${E2(e)}$.`, zeigeNachRichtig: zeigNach || [] };
}
const flaechenFallen = (r, mitD) => [
  F(2 * PI * r, "Das ist der Umfang, eine Länge. Für die Fläche wird r quadriert: $\\pi \\cdot r^2$."),
  F(PI * r, "Der Radius wird quadriert: $r \\cdot r$."),
  F((PI * r) ** 2, "Nur r wird quadriert, π nicht."),
  ...(mitD ? [F(4 * PI * r * r, "Mit dem Durchmesser gerechnet. In die Formel gehört der Radius.")] : []),
];
/* G = π · r² mit n Nachkommastellen */
function grundSchritt(r, e, n, o = {}) {
  const G = PI * r * r, t = tolN(G, n);
  return { id: o.id || "grund", typ: "zahl", text: `${o.vor || ""}$G = \\pi \\cdot ${d(r)}^2 \\approx ?$${rundText(n)}`, ...(o.zeige ? { zeige: o.zeige } : {}),
    loesung: G, toleranz: t, falsch: `Tippe $\\pi \\cdot ${d(r)}^2$ in den Taschenrechner.`, fehler: fe(flaechenFallen(r, o.mitD), G, t),
    tipps: [`$${d(r)}^2 = ${d(rd(r * r))}$, dann mal π.`], richtig: `${lob()} $G \\approx ${dn(G, n)}${E2(e)}$.`, zeigeNachRichtig: o.nach || [] };
}

/* ================= 1 · Umfang und Flächeninhalt ================= */
BAU["k-kreis"] = (a) => {
  const { d: mitD, r, frage: was, e } = a.sok, w = mitD ? 2 * r : r, u = 2 * PI * r, A = PI * r * r, Q = rd(r * r);
  const mitU = was !== "A", mitA = was !== "u", fu = feld(a, "u"), fA = feld(a, "A");
  const B = passend((B) => kreisZ(B, {
    r: `r = ${d(r)}${E1(e)}`, d: mitD ? `d = ${d(w)}${E1(e)}` : null,
    u: mitU ? "u = ?" : null, uWert: mitU ? `u \\approx ${d1(u)}${E1(e)}` : null,
    A: mitA ? "A = ?" : null, AWert: mitA ? `A \\approx ${d1(A)}${E2(e)}` : null,
    Q: mitA ? `r^2 = ${d(Q)}` : null,
  }, { radius: !mitD, durchm: mitD, linie: mitU, flaeche: mitA }));
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Vor dir liegt ein [[Kreis|kreis]] mit dem [[Mittelpunkt|mitte]]. Gegeben ist ${mitD ? `der [[Durchmesser|durchm]] $d = ${d(w)}${E1(e)}$` : `der [[Radius|radius]] $r = ${d(r)}${E1(e)}$`}. Gesucht ${was === "beide" ? "sind [[Umfang|linie]] und [[Flächeninhalt|flaeche]]" : was === "u" ? "ist der [[Umfang|linie]]" : "ist der [[Flächeninhalt|flaeche]]"}.` },
  ];
  if (mitD) schritte.push(radiusSchritt(w, r, e, ["radius", "tR"]));
  if (mitU) schritte.push(
    { id: "uformel", typ: "wahl", text: "Der Umfang ist die Länge der [[Kreislinie|linie]]. Mit welcher Formel berechnest du ihn?",
      optionen: [
        { text: "$u = 2 \\cdot \\pi \\cdot r$", richtig: true },
        { text: "$u = \\pi \\cdot r^2$", hinweis: "Das ist der Flächeninhalt. Der Umfang ist eine Länge: Darin steht r nur einmal." },
        { text: "$u = \\pi \\cdot r$", hinweis: "Das ist nur der halbe Umfang. Der Umfang ist π-mal der Durchmesser, und der Durchmesser ist 2r." },
      ],
      tipps: ["Der Umfang ist gut dreimal so lang wie der Durchmesser, genau π-mal: $u = \\pi \\cdot d$."],
      richtig: "Genau: $u = \\pi \\cdot d = 2 \\cdot \\pi \\cdot r$." },
    { id: "umfang", typ: "zahl", text: `Rechne mit der π-Taste: $u = 2 \\cdot \\pi \\cdot ${d(r)} \\approx ?$${rundText(1)}`, loesung: u, toleranz: fu.tol,
      falsch: `Tippe $2 \\cdot \\pi \\cdot ${d(r)}$ in den Taschenrechner.`, fehler: fe(fu.fallen, u, fu.tol),
      tipps: [`$2 \\cdot ${d(r)} = ${d(2 * r)}$ ist der Durchmesser. Nimm ihn mal π.`], richtig: `${lob()} $u = 2 \\cdot \\pi \\cdot ${d(r)} \\approx ${d1(u)}${E1(e)}$.` });
  if (mitA) schritte.push(
    { id: "aformel", typ: "wahl", text: "Der Flächeninhalt misst die [[Fläche innen|flaeche]]. Mit welcher Formel berechnest du ihn?",
      optionen: [
        { text: "$A = \\pi \\cdot r^2$", richtig: true },
        { text: "$A = 2 \\cdot \\pi \\cdot r$", hinweis: "Das ist der Umfang, eine Länge. Eine Fläche braucht zwei Längen: r mal r." },
        { text: "$A = \\pi \\cdot d^2$", hinweis: "Mit dem Durchmesser würde die Fläche viermal so groß. In die Formel gehört der Radius." },
      ],
      tipps: ["Flächen misst man in Quadraten, etwa in cm²."], richtig: "Genau: $A = \\pi \\cdot r^2$. Zuerst also $r^2$." },
    quadSchritt("quadrat", r, e, `$r^2$ ist der Flächeninhalt eines [[Quadrats mit der Seite r|rquad]]. Wie groß ist $r^2 = ${d(r)}^2$?`, ["rquad", "tQs"], ["tQ"]),
    { id: "flaeche", typ: "zahl", text: `In den Kreis passen gut drei solche Quadrate, genau π-mal so viel: $A = \\pi \\cdot ${d(Q)} \\approx ?$${rundText(1)}`, loesung: A, toleranz: fA.tol,
      falsch: `Tippe $\\pi \\cdot ${d(Q)}$ in den Taschenrechner.`, fehler: fe(fA.fallen, A, fA.tol),
      tipps: [`Etwas mehr als $3 \\cdot ${d(Q)} = ${d(3 * Q)}$.`], richtig: `${lob()} $A = \\pi \\cdot ${d(Q)} \\approx ${d1(A)}${E2(e)}$.` });
  schritte.push({ id: "schluss", typ: "rede", text: `So halten wir fest, {name}: ${mitD ? "Erst den Durchmesser halbieren. " : ""}Mit dem Radius in die Formel, mit der π-Taste rechnen und erst am Ende runden. $$${[mitU ? `u = 2 \\cdot \\pi \\cdot ${d(r)} \\approx ${d1(u)}${E1(e)}` : "", mitA ? `A = \\pi \\cdot ${d(r)}^2 \\approx ${d1(A)}${E2(e)}` : ""].filter(Boolean).join(", \\qquad ")}$$` });
  if (mitU) danach(schritte, "umfang", ["tUWert"], ["tU"]);
  if (mitA) danach(schritte, "flaeche", ["tAWert"], ["tA"]);
  const selbst = [];
  if (mitU) selbst.push(frage(fu, mitD ? "radius" : "uformel", { tol: fu.tol, kurz: `Umfang in ${e} (eine Nachkommastelle)` }));
  if (mitA) selbst.push(frage(fA, mitD ? "radius" : "aformel", { tol: fA.tol, kurz: `Flächeninhalt in ${e}² (eine Nachkommastelle)` }));
  const heft = [];
  if (mitD) heft.push(`$r = ${d(w)} : 2 = ${d(r)}${E1(e)}$`);
  if (mitU) heft.push(`$u = 2 \\cdot \\pi \\cdot r = 2 \\cdot \\pi \\cdot ${d(r)} \\approx ${d1(u)}${E1(e)}$`);
  if (mitA) heft.push(`$A = \\pi \\cdot r^2 = \\pi \\cdot ${d(r)}^2 = \\pi \\cdot ${d(Q)} \\approx ${d1(A)}${E2(e)}$`);
  return gespraech(a, {
    titel: mitU && mitA ? "Umfang und Fläche des Kreises" : mitU ? "Der Umfang des Kreises" : "Die Fläche des Kreises",
    gegeben: `$${mitD ? "d" : "r"} = ${d(w)}${E1(e)}$`,
    vorwissen: ["Radius und Durchmesser: $d = 2 \\cdot r$", "Quadrieren"], merkzettel: [MERK.kreis],
    selbst, hefteintrag: heft.join("\n\n"),
    rueckblick: {
      titel: "Erst der Radius, dann π", frage: `Wie berechnet man ${mitU && mitA ? "Umfang und Fläche" : mitU ? "den Umfang" : "die Fläche"} eines Kreises?`,
      schritte: [
        ...(mitD ? [{ kurz: "Radius", text: `Der Radius ist der halbe Durchmesser: $${d(w)} : 2 = ${d(r)}$.` }] : []),
        ...(mitU ? [{ kurz: "Umfang", text: `Eine Länge, darin steht r einmal: $u = 2 \\cdot \\pi \\cdot r \\approx ${d1(u)}${E1(e)}$.` }] : []),
        ...(mitA ? [{ kurz: "Fläche", text: `Eine Fläche, darin steht r zweimal: $A = \\pi \\cdot r^2 \\approx ${d1(A)}${E2(e)}$.` }] : []),
      ],
      einsicht: "Der Umfang ist π-mal der Durchmesser, die Fläche π-mal das Quadrat über dem Radius: $$u = 2 \\cdot \\pi \\cdot r, \\qquad A = \\pi \\cdot r^2$$",
      mitnehmen: "Ich prüfe zuerst, ob Radius oder Durchmesser gegeben ist. Die Einheit verrät die Formel: Länge beim Umfang, Länge im Quadrat bei der Fläche.",
    },
    geogebra: B.z.fertig(B.sicht()), schritte,
  });
};

/* ================= 2 · Rückwärts ================= */
BAU["k-rueck"] = (a) => (a.sok.art === "u" ? rueckU(a) : rueckA(a));

function rueckU(a) {
  const { u, e, fein } = a.sok, f = feld(a, "r"), n = fein ? 2 : 1, dd = u / PI, r = u / (2 * PI), tD = tolN(dd, n);
  const B = passend((B) => kreisZ(B, { u: `u = ${d(u)}${E1(e)}`, r: "r = ?", rWert: `r \\approx ${dn(r, n)}${E1(e)}`, dWert: `d \\approx ${dn(dd, n)}${E1(e)}` }, { radius: true, linie: true }));
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Von diesem [[Kreis|kreis]] kennst du den [[Umfang|linie]]: $u = ${d(u)}${E1(e)}$. Gesucht ist der [[Radius|radius]]. Wir gehen die Umfangsformel rückwärts.` },
    { id: "umkehr", typ: "wahl", text: "Der Umfang ist π-mal der Durchmesser: $u = \\pi \\cdot d$. Wie bekommst du d aus u?",
      optionen: [
        { text: "$d = u : \\pi$", richtig: true },
        { text: "$d = u \\cdot \\pi$", hinweis: "In u ist d schon mit π malgenommen. Malnehmen macht man durch Teilen rückgängig." },
        { text: "$d = u - \\pi$", hinweis: "d ist mit π malgenommen, nicht addiert. Rückgängig macht das nur das Teilen." },
      ],
      tipps: ["Welche Rechnung macht das Malnehmen rückgängig?"], richtig: "Genau: Teilen macht das Malnehmen rückgängig." },
    { id: "durchm", typ: "zahl", text: `Wie lang ist der Durchmesser? $d = ${d(u)} : \\pi \\approx ?$${rundText(n)}`, loesung: dd, toleranz: tD,
      falsch: `Tippe $${d(u)} : \\pi$ in den Taschenrechner.`,
      fehler: fe([F(u * PI, "Teilen, nicht malnehmen."), F(u / 2, "Teile durch π, nicht durch 2."), F(u / 3, "Rechne mit der π-Taste, nicht mit 3.")], dd, tD),
      tipps: ["$\\pi \\approx 3{,}14$"], richtig: `${lob()} $d = ${d(u)} : \\pi \\approx ${dn(dd, n)}${E1(e)}$.`, zeigeNachRichtig: ["durchm", "tDWert"] },
    { id: "radius", typ: "zahl", text: `Der [[Radius|radius]] ist halb so lang wie der Durchmesser. Wie lang ist er?${rundText(n)}`, loesung: r, toleranz: f.tol,
      falsch: "Halbiere den Durchmesser.", fehler: fe(f.fallen, r, f.tol), tipps: [`$r = ${dn(dd, n)} : 2$`],
      richtig: `${lob()} $r \\approx ${dn(r, n)}${E1(e)}$.` },
    { id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Den Umfang rückwärts heißt erst durch π teilen, dann halbieren. Zusammen ist das ein Teilen durch 2π: $$r = u : (2\\pi) = ${d(u)} : (2\\pi) \\approx ${dn(r, n)}${E1(e)}$$`, zeige: ["tRWert"], verberge: ["tR"] },
  ];
  return gespraech(a, {
    titel: "Vom Umfang zum Radius", gegeben: `$u = ${d(u)}${E1(e)}$`,
    vorwissen: ["$u = \\pi \\cdot d = 2 \\cdot \\pi \\cdot r$", "Teilen macht Malnehmen rückgängig"], merkzettel: [MERK.kreis, MERK.rueck],
    selbst: [frage(f, "umkehr", { tol: f.tol, kurz: `Radius in ${e} (${STELLE[n]} nach dem Komma)` })],
    hefteintrag: `$u = \\pi \\cdot d$, also $d = ${d(u)} : \\pi \\approx ${dn(dd, n)}${E1(e)}$\n\n$r = d : 2 \\approx ${dn(r, n)}${E1(e)}$\n\nKurz: $r = u : (2\\pi)$`,
    rueckblick: {
      titel: "Den Umfang rückwärts", frage: "Wie findet man den Radius, wenn der Umfang bekannt ist?",
      schritte: [
        { kurz: "Formel", text: "Der Umfang ist π-mal der Durchmesser: $u = \\pi \\cdot d$." },
        { kurz: "Teilen", text: `$d = ${d(u)} : \\pi \\approx ${dn(dd, n)}${E1(e)}$` },
        { kurz: "Halbieren", text: `$r = d : 2 \\approx ${dn(r, n)}${E1(e)}$` },
      ],
      einsicht: "Was beim Vorwärtsrechnen malgenommen wird, wird rückwärts geteilt: $$u = 2 \\cdot \\pi \\cdot r \\quad\\Rightarrow\\quad r = \\frac{u}{2 \\cdot \\pi}$$",
      mitnehmen: "Zur Probe setze ich mein r wieder in $u = 2 \\cdot \\pi \\cdot r$ ein.",
    },
    geogebra: B.z.fertig(B.sicht()), schritte,
  });
}

function rueckA(a) {
  const { art, A, e, fein } = a.sok, f = feld(a, "r"), mitD = art === "Ad", n = fein ? 2 : 1, nq = fein ? 4 : 2, nr = mitD ? n + 1 : n;
  const Q = A / PI, r = Math.sqrt(Q), tQ = tolN(Q, nq), tR = mitD ? tolN(r, nr) : f.tol;
  const B = passend((B) => kreisZ(B, {
    A: `A = ${d(A)}${E2(e)}`, r: mitD ? `r \\approx ${dn(r, nr)}${E1(e)}` : "r = ?", rWert: mitD ? null : `r \\approx ${dn(r, n)}${E1(e)}`,
    d: mitD ? "d = ?" : null, dWert: mitD ? `d \\approx ${dn(2 * r, n)}${E1(e)}` : null,
    Q: `r^2 \\approx ${dn(Q, fein ? 4 : Q >= 1000 ? 1 : 2)}`,
  }, { flaeche: true, radius: !mitD, durchm: mitD }));
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Von diesem [[Kreis|kreis]] kennst du den [[Flächeninhalt|flaeche]]: $A = ${d(A)}${E2(e)}$. Gesucht ist ${mitD ? "der [[Durchmesser|durchm]]" : "der [[Radius|radius]]"}. Wir gehen die Flächenformel rückwärts.` },
    { id: "formel", typ: "wahl", text: "Welche Formel verbindet den Flächeninhalt mit dem Radius?",
      optionen: [
        { text: "$A = \\pi \\cdot r^2$", richtig: true },
        { text: "$A = 2 \\cdot \\pi \\cdot r$", hinweis: "Das ist die Formel für den Umfang. Gegeben ist hier die Fläche." },
        { text: "$A = \\pi \\cdot r$", hinweis: "Eine Fläche braucht zwei Längen: Der Radius wird quadriert." },
      ],
      tipps: ["Flächen misst man in Quadraten."], richtig: `Genau: $${d(A)} = \\pi \\cdot r^2$. Rückwärts heißt: erst durch π teilen, dann die Wurzel ziehen.` },
    { id: "rquad", typ: "zahl", text: `Teile durch π: $r^2 = ${d(A)} : \\pi \\approx ?$${rundText(nq)} Das ist der Flächeninhalt des [[Quadrats mit der Seite r|rquad]].`, zeige: ["rquad", "tQs"],
      loesung: Q, toleranz: tQ, falsch: `Tippe $${d(A)} : \\pi$ in den Taschenrechner.`,
      fehler: fe([F(A * PI, "Teilen, nicht malnehmen."), F(A / (2 * PI), "Die Fläche ist $\\pi \\cdot r^2$, nicht $2 \\cdot \\pi \\cdot r$. Teile nur durch π."), F(A / 2, "Teile durch π, nicht durch 2."), F(Math.sqrt(A), "Erst durch π teilen. Die Wurzel kommt danach.")], Q, tQ),
      tipps: ["$\\pi \\approx 3{,}14$"], richtig: `${lob()} $r^2 \\approx ${dn(Q, nq)}${E2(e)}$. In den Kreis passen π solche Quadrate.`, zeigeNachRichtig: ["tQ"] },
    { id: "wurzel", typ: "zahl", text: `Welche Länge ergibt mit sich selbst malgenommen $${dn(Q, nq)}$? Ziehe die Wurzel: $r = \\sqrt{${dn(Q, nq)}} \\approx ?$${rundText(nr)}`, loesung: r, toleranz: tR,
      falsch: `Tippe $\\sqrt{${dn(Q, nq)}}$ in den Taschenrechner.`,
      fehler: mitD ? fe([F(Q, "Das ist $r^2$. Zieh noch die Wurzel."), F(Q / 2, "Wurzelziehen heißt nicht halbieren."), F(Math.sqrt(A) / PI, "Erst durch π teilen, dann die Wurzel ziehen.")], r, tR) : fe(f.fallen, r, tR),
      tipps: [`Probe: Dein r mal sich selbst muss etwa $${dn(Q, nq)}$ ergeben.`], richtig: `${lob()} $r = \\sqrt{${dn(Q, nq)}} \\approx ${dn(r, nr)}${E1(e)}$.`, zeigeNachRichtig: mitD ? ["radius", "tR"] : [] },
  ];
  if (mitD) schritte.push({ id: "durchmesser", typ: "zahl", text: `Der [[Durchmesser|durchm]] ist doppelt so lang wie der Radius. Wie lang ist er?${rundText(n)}`, loesung: 2 * r, toleranz: f.tol,
    falsch: "Nimm den Radius mal 2.", fehler: fe(f.fallen, 2 * r, f.tol), tipps: [`$d = 2 \\cdot ${dn(r, nr)}$`], richtig: `${lob()} $d \\approx ${dn(2 * r, n)}${E1(e)}$.` });
  schritte.push({ id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Erst durch π teilen, dann die Wurzel ziehen. $$r = \\sqrt{A : \\pi} = \\sqrt{${d(A)} : \\pi} \\approx ${dn(r, nr)}${E1(e)}$$ ${mitD ? `Der Durchmesser ist doppelt so lang: $d \\approx ${dn(2 * r, n)}${E1(e)}$.` : "Ohne die Wurzel hättest du nur $r^2$, den Flächeninhalt des Quadrats."}`,
    ...(mitD ? { zeige: ["tDWert"], verberge: ["tD"] } : { zeige: ["tRWert"], verberge: ["tR"] }) });
  return gespraech(a, {
    titel: mitD ? "Von der Fläche zum Durchmesser" : "Von der Fläche zum Radius", gegeben: `$A = ${d(A)}${E2(e)}$`,
    vorwissen: ["$A = \\pi \\cdot r^2$", "Quadratwurzel"], merkzettel: [MERK.kreis, MERK.rueck],
    selbst: [frage(f, "formel", { tol: f.tol, kurz: `${mitD ? "Durchmesser" : "Radius"} in ${e} (${STELLE[n]} nach dem Komma)` })],
    hefteintrag: `$A = \\pi \\cdot r^2$\n\n$r^2 = ${d(A)} : \\pi \\approx ${dn(Q, nq)}${E2(e)}$\n\n$r = \\sqrt{${dn(Q, nq)}} \\approx ${dn(r, nr)}${E1(e)}$${mitD ? `\n\n$d = 2 \\cdot r \\approx ${dn(2 * r, n)}${E1(e)}$` : ""}`,
    rueckblick: {
      titel: "Die Fläche rückwärts", frage: `Wie findet man ${mitD ? "den Durchmesser" : "den Radius"}, wenn die Fläche bekannt ist?`,
      schritte: [
        { kurz: "Formel", text: "$A = \\pi \\cdot r^2$" },
        { kurz: "Teilen", text: `$r^2 = ${d(A)} : \\pi \\approx ${dn(Q, nq)}$` },
        { kurz: "Wurzel", text: `$r = \\sqrt{${dn(Q, nq)}} \\approx ${dn(r, nr)}${E1(e)}$` },
        ...(mitD ? [{ kurz: "Verdoppeln", text: `$d = 2 \\cdot r \\approx ${dn(2 * r, n)}${E1(e)}$` }] : []),
      ],
      einsicht: "Rückwärts kehrt sich auch die Reihenfolge um. Vorwärts wird erst quadriert, dann mit π malgenommen; rückwärts wird erst durch π geteilt, dann die Wurzel gezogen: $$r = \\sqrt{\\frac{A}{\\pi}}$$",
      mitnehmen: "$A : \\pi$ ist noch nicht der Radius, sondern $r^2$. Ich vergesse die Wurzel nicht.",
    },
    geogebra: B.z.fertig(B.sicht()), schritte,
  });
}

/* ================= 3 · Kreisausschnitt ================= */
BAU["k-sektor"] = (a) => {
  const { alpha, r, e, frage: was } = a.sok, mitA = was === "A", f = feld(a, was), q = alpha / 360, n = 360 / alpha;
  const AK = PI * r * r, UK = 2 * PI * r, A = q * AK, bl = q * UK, teile = Number.isInteger(n) && n >= 3 && n <= 8;
  const gg = ggT(alpha, 360), exakt = Math.abs(q * 1000 - Math.round(q * 1000)) < 1e-9;
  const anteil = `${gg > 1 ? `= ${fr(alpha, 360)} ` : ""}${exakt ? "=" : "\\approx"} ${dz(q, 3)}`;
  const tT = f.tol + 0.05 * q;
  const B = passend((B) => sektorZ(B, alpha, {
    r: `r = ${d(r)}${E1(e)}`, w: `${alpha}^{\\circ}`, aus: mitA ? "A = ?" : "b = ?", ausWert: mitA ? `A \\approx ${d1(A)}${E2(e)}` : `b \\approx ${d1(bl)}${E1(e)}`,
    aussen: mitA ? "gold" : "leucht", kreis: mitA ? `A_{\\text{Kreis}} \\approx ${d1(AK)}${E2(e)}` : `u \\approx ${d1(UK)}${E1(e)}`,
  }, { bogen: !mitA, teile }));
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Vor dir liegt ein [[Kreisausschnitt|sektor]], ein Tortenstück aus einem [[Kreis|kreis]] mit dem Radius $r = ${d(r)}${E1(e)}$. Sein [[Mittelpunktswinkel|winkel]] ist $\\alpha = ${alpha}^{\\circ}$. Gesucht ist ${mitA ? "sein Flächeninhalt" : "die Länge des [[Kreisbogens|bogen]]"}.` },
    { id: "anteil", typ: "zahl", text: `Der ganze Kreis hat $360^{\\circ}$. Welcher Anteil des Kreises ist der Ausschnitt? Gib $\\frac{${alpha}}{360}$ als Bruch oder mit drei Stellen nach dem Komma an.`,
      loesung: q, toleranz: T3, falsch: `Teile ${alpha} durch 360.`,
      fehler: fe([F(alpha / 180, "Der ganze Kreis hat 360°, nicht 180°."), F(360 / alpha, "Andersherum: Der Winkel des Ausschnitts steht oben, 360° unten."), F(alpha / 100, "Ein Kreis hat 360°, nicht 100°.")], q, T3),
      tipps: [gg > 1 ? `Kürze $\\frac{${alpha}}{360}$ durch ${gg}.` : `$${alpha} : 360$`],
      richtig: `${lob()} Der Anteil ist $\\frac{${alpha}}{360} ${anteil}$.${teile ? ` Der Ausschnitt passt [[${n}-mal|teile]] in den Kreis.` : ""}`, zeigeNachRichtig: teile ? ["teile"] : [] },
  ];
  if (mitA) schritte.push(
    { id: "kreisA", typ: "zahl", text: `Erst der ganze [[Kreis|flaeche]]: $A_{\\text{Kreis}} = \\pi \\cdot ${d(r)}^2 \\approx ?$${rundText(1)}`, zeige: ["flaeche"], loesung: AK, toleranz: tolVon(AK),
      falsch: `Tippe $\\pi \\cdot ${d(r)}^2$ in den Taschenrechner.`, fehler: fe(flaechenFallen(r), AK, tolVon(AK)),
      tipps: [`$${d(r)}^2 = ${d(rd(r * r))}$, dann mal π.`], richtig: `${lob()} Der ganze Kreis hat etwa $${d1(AK)}${E2(e)}$.`, zeigeNachRichtig: ["tK"] },
    { id: "teil", typ: "zahl", text: `Der [[Ausschnitt|sektor]] ist der Anteil $\\frac{${alpha}}{360}$ davon: $A = \\frac{${alpha}}{360} \\cdot ${d1(AK)} \\approx ?$${rundText(1)}`, verberge: ["flaeche"], loesung: A, toleranz: tT,
      falsch: `Rechne $${d1(AK)} \\cdot ${alpha} : 360$.`, fehler: fe(f.fallen, A, tT),
      tipps: [`$${d1(AK)} \\cdot ${alpha} : 360$`], richtig: `${lob()} $A \\approx ${d1(A)}${E2(e)}$.` });
  else schritte.push(
    { id: "kreisU", typ: "zahl", text: `Erst der ganze [[Umfang|linie]]: $u = 2 \\cdot \\pi \\cdot ${d(r)} \\approx ?$${rundText(1)}`, zeige: ["linie"], loesung: UK, toleranz: tolVon(UK),
      falsch: `Tippe $2 \\cdot \\pi \\cdot ${d(r)}$ in den Taschenrechner.`,
      fehler: fe([F(PI * r, "Die 2 fehlt: $u = 2 \\cdot \\pi \\cdot r$."), F(AK, "Das ist die Fläche des Kreises. Der Bogen ist eine Länge.")], UK, tolVon(UK)),
      tipps: [`$2 \\cdot ${d(r)} = ${d(2 * r)}$, dann mal π.`], richtig: `${lob()} Der ganze Umfang ist etwa $${d1(UK)}${E1(e)}$.`, zeigeNachRichtig: ["tK"] },
    { id: "teil", typ: "zahl", text: `Der [[Bogen|bogen]] ist der Anteil $\\frac{${alpha}}{360}$ davon: $b = \\frac{${alpha}}{360} \\cdot ${d1(UK)} \\approx ?$${rundText(1)}`, verberge: ["linie"], loesung: bl, toleranz: tT,
      falsch: `Rechne $${d1(UK)} \\cdot ${alpha} : 360$.`, fehler: fe(f.fallen, bl, tT),
      tipps: [`$${d1(UK)} \\cdot ${alpha} : 360$`], richtig: `${lob()} $b \\approx ${d1(bl)}${E1(e)}$.` });
  const formel = mitA ? `A = \\frac{${alpha}}{360} \\cdot \\pi \\cdot ${d(r)}^2 \\approx ${d1(A)}${E2(e)}` : `b = \\frac{${alpha}}{360} \\cdot 2 \\cdot \\pi \\cdot ${d(r)} \\approx ${d1(bl)}${E1(e)}`;
  schritte.push({ id: "schluss", typ: "rede", text: `So halten wir fest, {name}: Erst den Anteil am ganzen Kreis bestimmen, dann mit der Kreisformel malnehmen. $$${formel}$$`, zeige: ["tAusWert"], verberge: ["tAus"] });
  return gespraech(a, {
    titel: mitA ? "Die Fläche des Kreisausschnitts" : "Die Länge des Kreisbogens", gegeben: `$r = ${d(r)}${E1(e)}$, $\\alpha = ${alpha}^{\\circ}$`,
    vorwissen: ["Der Vollkreis hat 360°", "$u = 2 \\cdot \\pi \\cdot r$ und $A = \\pi \\cdot r^2$"], merkzettel: [MERK.sektor],
    selbst: [frage(f, "anteil", { tol: f.tol, kurz: mitA ? `Flächeninhalt in ${e}² (eine Nachkommastelle)` : `Bogenlänge in ${e} (eine Nachkommastelle)` })],
    hefteintrag: `Anteil: $\\frac{${alpha}}{360} ${anteil}$\n\n$${formel}$`,
    rueckblick: {
      titel: "Ein Stück vom Kreis", frage: mitA ? "Wie berechnet man die Fläche eines Kreisausschnitts?" : "Wie berechnet man die Länge eines Kreisbogens?",
      schritte: [
        { kurz: "Anteil", text: `$\\frac{${alpha}}{360} ${anteil}$` },
        { kurz: "Ganzer Kreis", text: mitA ? `$\\pi \\cdot ${d(r)}^2 \\approx ${d1(AK)}${E2(e)}$` : `$2 \\cdot \\pi \\cdot ${d(r)} \\approx ${d1(UK)}${E1(e)}$` },
        { kurz: "Anteil davon", text: `$${formel}$` },
      ],
      einsicht: "Ein Ausschnitt mit dem Winkel α ist der Anteil $\\frac{\\alpha}{360^{\\circ}}$ vom ganzen Kreis: $$A = \\frac{\\alpha}{360^{\\circ}} \\cdot \\pi r^2, \\qquad b = \\frac{\\alpha}{360^{\\circ}} \\cdot 2 \\pi r$$",
      mitnehmen: "Ich prüfe mit Augenmaß: Bei 90° muss ein Viertel des ganzen Kreises herauskommen.",
    },
    geogebra: B.z.fertig(B.sicht()), schritte,
  });
};

/* ================= 4 · Zylinder ================= */
BAU["k-zylinder"] = (a) => {
  const { r, h, d: mitD, e, art, offen, n } = a.sok, w = 2 * r, liter = art === "Liter", f = feld(a, liter ? "V" : art);
  const G = PI * r * r, U = 2 * PI * r, M = U * h, V = G * h, O = (offen ? 1 : 2) * G + M;
  const netz = art === "M" || art === "O", fakt = e === "m" ? 1000 : 0.001, kV = liter && e === "m" ? 3 : 1;
  const nG = kV === 3 ? 3 : PI * r * r < 10 ? 2 : 1, nO = PI * r * r < 10 ? 2 : 1, dG = (x) => dn(x, nO);   // kleine Grundfläche: zwei Stellen, sonst wird G · h zu grob
  const Rd = netz ? 1 : 1.5, Hd = clamp((Rd * h) / r, netz ? 1.6 : 2, netz ? 3.4 : 4.5);
  const ding = { dose: "eine Konservendose", glas: "ein Glas", tank: "ein Wassertank", litfass: "eine Litfaßsäule" }[n] || "ein Körper";
  const mitV = art === "V" || liter;
  const B = passend((B) => zylinderZ(B, { Rd, Hd, offen, netz: netz ? art : null, an: { radius: !mitD, durchm: mitD },
    t: { r: `r = ${d(r)}${E1(e)}`, d: mitD ? `d = ${d(w)}${E1(e)}` : null, h: `h = ${d(h)}${E1(e)}`,
      G: mitV ? `G \\approx ${dn(G, nG)}${E2(e)}` : null, V: mitV ? `V \\approx ${dn(V, kV)}${E3(e)}` : null, L: liter ? `\\approx ${d1(V * fakt)}\\text{ Liter}` : null,
      Un: art === "M" ? `u \\approx ${d2(U)}${E1(e)}` : null, M: netz ? `M \\approx ${d1(M)}${E2(e)}` : null,
      Gn: art === "O" ? `G \\approx ${dn(G, nO)}${E2(e)}` : null, O: art === "O" ? `O \\approx ${d1(O)}${E2(e)}` : null } })), sicht = B.erg;
  const gegebenR = mitD ? `dem [[Durchmesser|durchm]] $d = ${d(w)}${E1(e)}$` : `dem [[Radius|radius]] $r = ${d(r)}${E1(e)}$`;
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Vor dir steht ${ding}, ein [[Zylinder|koerper]]. ${offen ? `Der Boden ist ein Kreis mit ${gegebenR}, oben ist das Glas [[offen|deckel]].` : `Boden und [[Deckel|deckel]] sind gleiche Kreise mit ${gegebenR}.`} Dazwischen liegt die [[Höhe|hoehe]] $h = ${d(h)}${E1(e)}$.${art === "M" ? " Beklebt wird nur der [[Mantel|mantel]], die gewölbte Seitenfläche." : ""}`,
      ...(art === "M" ? { zeige: ["mantel"] } : {}) },
  ];
  if (mitD) schritte.push(radiusSchritt(w, r, e, ["radius", "tR"]));
  let schluss, heft, rb, ab;
  if (mitV) {
    const tV = tolN(V, kV) + 0.6 * 10 ** -nG * h;
    ab = "vformel";
    schritte.push(
      { id: "vformel", typ: "wahl", text: "Wie berechnet man das Volumen eines Zylinders?",
        optionen: [
          { text: "$V = \\pi \\cdot r^2 \\cdot h$", richtig: true },
          { text: "$V = 2 \\cdot \\pi \\cdot r \\cdot h$", hinweis: "Das ist der Mantel, eine Fläche. Für das Volumen brauchst du die Grundfläche mal die Höhe." },
          { text: "$V = \\frac{1}{3} \\cdot \\pi \\cdot r^2 \\cdot h$", hinweis: "Das Drittel gehört zum Kegel. Der Zylinder ist ein Prisma: Grundfläche mal Höhe." },
        ], tipps: ["Wie beim Quader: Grundfläche mal Höhe."], richtig: "Genau: Grundfläche mal Höhe, und die Grundfläche ist ein Kreis." },
      grundSchritt(r, e, nG, { vor: "Erst die [[Grundfläche|boden]]: ", zeige: ["boden"], nach: ["tG"], mitD }),
      { id: "volumen", typ: "zahl", text: `Bis zur [[Höhe|hoehe]] liegen lauter solche Kreise übereinander: $V = G \\cdot h \\approx ${dn(G, nG)} \\cdot ${d(h)} \\approx ?$${rundText(kV)} Rechne am besten mit dem ungerundeten G weiter.`,
        loesung: V, toleranz: tV, falsch: `Nimm die Grundfläche mal die Höhe ${kt(d(h))}.`,
        fehler: liter ? fe([F(4 * V, "Mit dem Durchmesser statt dem Radius gerechnet."), F(2 * PI * r * h, "Der Radius wird quadriert: $\\pi \\cdot r^2 \\cdot h$."), F(V / 3, "Das Drittel gehört zum Kegel, nicht zum Zylinder.")], V, tV) : fe(f.fallen, V, tV),
        tipps: [`$${dn(G, nG)} \\cdot ${d(h)}$`], richtig: `${lob()} $V \\approx ${dn(V, kV)}${E3(e)}$.`, zeigeNachRichtig: ["tV"] });
    if (liter) schritte.push({ id: "liter", typ: "zahl", text: `${e === "m" ? "1 m³ sind 1000 Liter." : "1000 cm³ sind 1 Liter."} Wie viele Liter passen hinein?${rundText(1)}`, loesung: V * fakt, toleranz: f.tol,
      falsch: e === "m" ? "Nimm die m³ mal 1000." : "Teile die cm³ durch 1000.",
      fehler: fe([...f.fallen, F(V / fakt, e === "m" ? "Andersherum: Ein m³ ist viel mehr als ein Liter, die Zahl wird größer." : "Andersherum: Ein Liter ist viel mehr als ein cm³, die Zahl wird kleiner.")], V * fakt, f.tol),
      tipps: [e === "m" ? `$${dn(V, kV)} \\cdot 1000$` : `$${dn(V, kV)} : 1000$`], richtig: `${lob()} Es passen etwa ${kt(d1(V * fakt))} Liter hinein.`, zeigeNachRichtig: ["tL"] });
    schluss = `So halten wir fest, {name}: Der Zylinder ist ein Prisma mit einem Kreis als Grundfläche. $$V = \\pi \\cdot r^2 \\cdot h = \\pi \\cdot ${d(r)}^2 \\cdot ${d(h)} \\approx ${dn(V, kV)}${E3(e)}$$${liter ? ` Das sind etwa ${kt(d1(V * fakt))} Liter.` : ""}`;
    heft = `$G = \\pi \\cdot ${d(r)}^2 \\approx ${dn(G, nG)}${E2(e)}$\n\n$V = G \\cdot h \\approx ${dn(G, nG)} \\cdot ${d(h)} \\approx ${dn(V, kV)}${E3(e)}$${liter ? `\n\n$${dn(V, kV)}${E3(e)} \\approx ${d1(V * fakt)}\\text{ Liter}$` : ""}`;
    rb = { titel: "Grundfläche mal Höhe", frage: liter ? "Wie viel passt in den Zylinder?" : "Wie groß ist das Volumen des Zylinders?",
      schritte: [{ kurz: "Grundfläche", text: `Ein Kreis: $G = \\pi \\cdot ${d(r)}^2 \\approx ${dn(G, nG)}${E2(e)}$.` }, { kurz: "Höhe", text: `$V = G \\cdot h \\approx ${dn(V, kV)}${E3(e)}$` },
        ...(liter ? [{ kurz: "Liter", text: e === "m" ? "1 m³ = 1000 Liter: mal 1000." : "1000 cm³ = 1 Liter: durch 1000." }] : [])],
      einsicht: "Wie bei jedem Prisma ist das Volumen Grundfläche mal Höhe: $$V = \\pi \\cdot r^2 \\cdot h$$",
      mitnehmen: "Ich rechne mit dem ungerundeten Zwischenergebnis weiter und runde erst am Schluss." };
  } else if (art === "M") {
    const tU = tolN(U, 2), tM = f.tol + 0.006 * h;
    ab = "netz";
    schritte.push(
      { id: "netz", typ: "wahl", text: "Schneidest du den Mantel senkrecht auf und rollst ihn ab, entsteht ein [[Rechteck|netzMantel]], so hoch wie die Säule. Wie lang ist dieses Rechteck?",
        zeige: ["netzMantel", "tHn"], verberge: ZYLTEILE, sicht: sicht.netz,
        optionen: [
          { text: "So lang wie der Umfang des Kreises", richtig: true },
          { text: "So lang wie der Durchmesser", hinweis: "Der Mantel reicht einmal ganz um die Säule herum. Das ist der ganze Umfang, nicht nur der Durchmesser." },
          { text: "So lang wie die Höhe", hinweis: "Die Höhe ist die andere Seite des Rechtecks, die senkrechte." },
        ], tipps: ["Stell dir vor, du wickelst ein Plakat einmal ganz um die Säule."], richtig: "Genau. Das Rechteck ist so lang wie der Umfang und so hoch wie die Säule." },
      { id: "umfang", typ: "zahl", text: `Wie lang ist der Umfang? $u = 2 \\cdot \\pi \\cdot ${d(r)} \\approx ?$${rundText(2)}`, loesung: U, toleranz: tU,
        falsch: `Tippe $2 \\cdot \\pi \\cdot ${d(r)}$ in den Taschenrechner.`,
        fehler: fe([F(PI * r, "Die 2 fehlt: $u = 2 \\cdot \\pi \\cdot r$."), F(PI * r * r, "Das ist die Kreisfläche. Gesucht ist eine Länge."), ...(mitD ? [F(2 * PI * w, "Mit dem Durchmesser gerechnet: $u = \\pi \\cdot d = 2 \\cdot \\pi \\cdot r$.")] : [])], U, tU),
        tipps: [`$2 \\cdot ${d(r)} = ${d(w)}$, dann mal π.`], richtig: `${lob()} $u \\approx ${d2(U)}${E1(e)}$.`, zeigeNachRichtig: ["tUn"] },
      { id: "mantel", typ: "zahl", text: `Das [[Rechteck|netzMantel]] ist ${kt(d2(U))} ${e} lang und ${kt(d(h))} ${e} hoch: $M = u \\cdot h \\approx ${d2(U)} \\cdot ${d(h)} \\approx ?$${rundText(1)}`, loesung: M, toleranz: tM,
        falsch: "Länge mal Breite des Rechtecks.", fehler: fe(f.fallen, M, tM), tipps: [`$${d2(U)} \\cdot ${d(h)}$`], richtig: `${lob()} $M \\approx ${d1(M)}${E2(e)}$.`, zeigeNachRichtig: ["tM"] });
    schluss = `So halten wir fest, {name}: Abgerollt ist der Mantel ein Rechteck aus Umfang mal Höhe. $$M = 2 \\cdot \\pi \\cdot r \\cdot h = 2 \\cdot \\pi \\cdot ${d(r)} \\cdot ${d(h)} \\approx ${d1(M)}${E2(e)}$$ Boden und Deckel werden nicht beklebt.`;
    heft = `$u = 2 \\cdot \\pi \\cdot ${d(r)} \\approx ${d2(U)}${E1(e)}$\n\n$M = u \\cdot h \\approx ${d2(U)} \\cdot ${d(h)} \\approx ${d1(M)}${E2(e)}$`;
    rb = { titel: "Den Mantel abrollen", frage: "Wie groß ist die Mantelfläche des Zylinders?",
      schritte: [{ kurz: "Abrollen", text: "Der Mantel wird ein Rechteck." }, { kurz: "Länge", text: `So lang wie der Umfang: $u \\approx ${d2(U)}${E1(e)}$.` }, { kurz: "Fläche", text: `$M = u \\cdot h \\approx ${d1(M)}${E2(e)}$` }],
      einsicht: "Abgerollt ist der Mantel ein Rechteck aus Umfang mal Höhe: $$M = 2 \\cdot \\pi \\cdot r \\cdot h$$",
      mitnehmen: "Ich frage zuerst, welche Flächen wirklich gebraucht werden: nur der Mantel oder auch Boden und Deckel." };
  } else {
    const tM = tolVon(M), tO = f.tol + 0.1 + (offen ? 1 : 2) * 0.6 * 10 ** -nO;
    ab = "teile";
    schritte.push(
      { id: "teile", typ: "wahl", text: `Aus welchen Flächen besteht die Oberfläche${offen ? " des oben offenen Glases" : ""}? Schneide den Körper auf und lege ihn flach: Das [[Netz|netzMantel]] hilft.`, zeige: ["netzMantel", "tHn"], verberge: ZYLTEILE, sicht: sicht.netz,
        optionen: offen ? [
          { text: "Ein Kreis und der Mantel", richtig: true },
          { text: "Zwei Kreise und der Mantel", hinweis: "Das Glas ist oben offen: Der Deckel fehlt." },
          { text: "Nur der Mantel", hinweis: "Der Boden gehört zur Oberfläche dazu." },
        ] : [
          { text: "Zwei Kreise und der Mantel", richtig: true },
          { text: "Ein Kreis und der Mantel", hinweis: "Boden und Deckel: Es sind zwei Kreise." },
          { text: "Nur der Mantel", hinweis: "Boden und Deckel gehören zur Oberfläche dazu." },
        ], tipps: ["Denk dir den Zylinder aus Papier: Was musst du ausschneiden?"],
        richtig: offen ? "Genau: der [[Boden|netzBoden]] und der [[Mantel|netzMantel]]. Ein Deckel fehlt." : "Genau: [[Boden und Deckel|netzBoden,netzDeckel]] und der [[Mantel|netzMantel]].",
        zeigeNachRichtig: offen ? ["netzBoden"] : ["netzBoden", "netzDeckel"] },
      grundSchritt(r, e, nO, { id: "kreis", vor: "Ein Kreis: ", nach: ["tGn"], mitD }),
      { id: "mantel", typ: "zahl", text: `Der [[Mantel|netzMantel]] ist ein Rechteck aus Umfang mal Höhe: $M = 2 \\cdot \\pi \\cdot ${d(r)} \\cdot ${d(h)} \\approx ?$${rundText(1)}`, loesung: M, toleranz: tM,
        falsch: `Tippe $2 \\cdot \\pi \\cdot ${d(r)} \\cdot ${d(h)}$ in den Taschenrechner.`,
        fehler: fe([F(PI * r * h, "Die 2 fehlt: Der Umfang ist $2 \\cdot \\pi \\cdot r$."), F(U, "Das ist erst der Umfang. Nimm ihn noch mal die Höhe."), F(V, "Das ist das Volumen, $\\pi \\cdot r^2 \\cdot h$.")], M, tM),
        tipps: [`Umfang: $2 \\cdot \\pi \\cdot ${d(r)} \\approx ${d2(U)}$, dann mal ${kt(d(h))}.`], richtig: `${lob()} $M \\approx ${d1(M)}${E2(e)}$.`, zeigeNachRichtig: ["tM"] },
      { id: "summe", typ: "zahl", text: `Zusammen: $O = ${offen ? "" : "2 \\cdot "}${dn(G, nO)} + ${d1(M)} \\approx ?$${rundText(1)}`, loesung: O, toleranz: tO,
        falsch: offen ? "Addiere einen Kreis und den Mantel." : "Zwei Kreise und den Mantel addieren.", fehler: fe(f.fallen, O, tO),
        tipps: [offen ? `$${dn(G, nO)} + ${d1(M)}$` : `$2 \\cdot ${dn(G, nO)} = ${dn(2 * G, nO)}$, dazu ${kt(d1(M))}.`], richtig: `${lob()} $O \\approx ${d1(O)}${E2(e)}$.`, zeigeNachRichtig: ["tO"] });
    schluss = `So halten wir fest, {name}: Die Oberfläche ist das ganze Netz. $$O = ${offen ? "" : "2 \\cdot "}\\pi \\cdot r^2 + 2 \\cdot \\pi \\cdot r \\cdot h \\approx ${d1(O)}${E2(e)}$$ ${offen ? "Beim offenen Glas zählt nur ein Kreis." : "Boden und Deckel sind zwei Kreise."}`;
    heft = `${offen ? "Boden" : "Boden und Deckel"}: $${offen ? "" : "2 \\cdot "}\\pi \\cdot ${d(r)}^2 \\approx ${d1((offen ? 1 : 2) * G)}${E2(e)}$\n\nMantel: $2 \\cdot \\pi \\cdot ${d(r)} \\cdot ${d(h)} \\approx ${d1(M)}${E2(e)}$\n\n$O \\approx ${d1(O)}${E2(e)}$`;
    rb = { titel: "Das ganze Netz", frage: "Wie groß ist die Oberfläche des Zylinders?",
      schritte: [{ kurz: "Netz", text: offen ? "Ein Kreis und ein Rechteck, der Deckel fehlt." : "Zwei Kreise und ein Rechteck." }, { kurz: "Kreis", text: `$\\pi \\cdot ${d(r)}^2 \\approx ${dG(G)}${E2(e)}$` },
        { kurz: "Mantel", text: `$2 \\cdot \\pi \\cdot ${d(r)} \\cdot ${d(h)} \\approx ${d1(M)}${E2(e)}$` }, { kurz: "Summe", text: `$O \\approx ${d1(O)}${E2(e)}$` }],
      einsicht: "Die Oberfläche ist die Fläche des Netzes: $$O = 2 \\cdot \\pi \\cdot r^2 + 2 \\cdot \\pi \\cdot r \\cdot h$$ Fehlt ein Deckel, zählt nur ein Kreis.",
      mitnehmen: "Ich zeichne mir das Netz und zähle die Kreise, bevor ich rechne." };
  }
  schritte.push({ id: "schluss", typ: "rede", text: schluss });
  const kurz = { V: `Volumen in ${e}³ (eine Nachkommastelle)`, Liter: "Volumen in Litern (eine Nachkommastelle)", M: `Mantelfläche in ${e}² (eine Nachkommastelle)`, O: `Oberfläche in ${e}² (eine Nachkommastelle)` }[art];
  return gespraech(a, {
    titel: mitV ? "Das Volumen des Zylinders" : art === "M" ? "Der Mantel des Zylinders" : "Die Oberfläche des Zylinders",
    gegeben: `$${mitD ? "d" : "r"} = ${d(mitD ? w : r)}${E1(e)}$, $h = ${d(h)}${E1(e)}$${offen ? ", oben offen" : ""}`,
    vorwissen: ["Kreis: $A = \\pi \\cdot r^2$, $u = 2 \\cdot \\pi \\cdot r$", mitV ? "Prisma: Grundfläche mal Höhe" : "Netz eines Körpers"], merkzettel: [MERK.zyl, ...(liter ? [MERK.liter] : [])],
    selbst: [frage(f, mitD ? "radius" : ab, { tol: f.tol, kurz })],
    hefteintrag: (mitD ? `$r = ${d(w)} : 2 = ${d(r)}${E1(e)}$\n\n` : "") + heft, rueckblick: rb,
    geogebra: B.z.fertig(sicht.klein), schritte,
  });
};

/* ================= 5 · Kegel ================= */
BAU["k-kegel"] = (a) => {
  const { r, h, e, art, n } = a.sok, f = feld(a, art), S2 = rd(r * r + h * h), s = Math.sqrt(S2), G = PI * r * r, V = (G * h) / 3, M = PI * r * s, O = G + M;
  const ding = { waffel: "eine Eiswaffel", zelt: "ein Zelt", sand: "ein Sandhaufen", huetchen: "ein Partyhütchen" }[n] || "";
  const nK = G < 10 ? 2 : 1, dG = (x) => dn(x, nK);   // kleine Grundfläche: zwei Stellen
  const netz = art === "M" || art === "O", ns = netz ? 2 : 1, gl = Math.abs(s * 100 - Math.round(s * 100)) < 1e-9 ? "=" : "\\approx";
  const Rd = 1.3, Hd = clamp((1.3 * h) / r, 2, 4.2);
  const B = passend((B) => kegelZ(B, { Rd, Hd, mitZyl: art === "V",
    t: { r: `r = ${d(r)}${E1(e)}`, h: `h = ${d(h)}${E1(e)}`, s: art === "V" ? null : "s = ?", sWert: art === "V" ? null : `s ${gl} ${dn(s, ns)}${E1(e)}`,
      G: art === "V" ? `G \\approx ${dG(G)}${E2(e)}` : null, V: art === "V" ? `V \\approx ${d1(V)}${E3(e)}` : null },
    netz: netz ? { q: r / s, s: `s ${gl} ${d2(s)}${E1(e)}`, M: `M \\approx ${d1(M)}${E2(e)}`,
      G: art === "O" ? `G \\approx ${dG(G)}${E2(e)}` : null, O: art === "O" ? `O \\approx ${d1(O)}${E2(e)}` : null } : null })), sicht = B.erg;
  const was = { V: "das Volumen", s: "die [[Mantellinie|mantellinie]] s, die schräge Strecke von der Spitze zum Rand", M: n === "zelt" ? "die Fläche der Zeltplane, also der Mantel" : n === "huetchen" ? "die Pappfläche, also der Mantel" : "die Mantelfläche", O: "die Oberfläche" }[art];
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Vor dir steht ${ding ? `${ding}, ` : ""}ein [[Kegel|koerper]] mit dem [[Radius|radius]] $r = ${d(r)}${E1(e)}$ und der [[Höhe|hoehe]] $h = ${d(h)}${E1(e)}$. Gesucht ist ${was}.${netz ? " Dafür brauchst du zuerst die [[Mantellinie|mantellinie]] s." : ""}` },
  ];
  let schluss, heft, rb, ab;
  if (art === "V") {
    const tV = f.tol + (0.6 * 10 ** -nK * h) / 3;
    ab = "vformel";
    schritte.push(
      { id: "vformel", typ: "wahl", text: "Ein Kegel fasst genau ein Drittel des [[Zylinders|zylSeiten,zylDeckel]] mit gleicher Grundfläche und Höhe. Welche Formel gilt?", zeige: ["zylSeiten", "zylDeckel"],
        optionen: [
          { text: "$V = \\frac{1}{3} \\cdot \\pi \\cdot r^2 \\cdot h$", richtig: true },
          { text: "$V = \\pi \\cdot r^2 \\cdot h$", hinweis: "Das ist der ganze Zylinder. Der Kegel fasst nur ein Drittel davon." },
          { text: "$V = \\frac{1}{3} \\cdot \\pi \\cdot r \\cdot h$", hinweis: "Die Grundfläche ist ein Kreis: $\\pi \\cdot r^2$. Der Radius wird quadriert." },
        ], tipps: ["Grundfläche mal Höhe, davon ein Drittel."], richtig: "Genau: ein Drittel von Grundfläche mal Höhe." },
      grundSchritt(r, e, nK, { vor: "Erst die [[Grundfläche|boden]]: ", zeige: ["boden"], nach: ["tG"] }),
      { id: "volumen", typ: "zahl", text: `Davon ein Drittel mal der Höhe: $V = \\frac{1}{3} \\cdot ${dG(G)} \\cdot ${d(h)} \\approx ?$${rundText(1)} Rechne am besten mit dem ungerundeten G weiter.`, loesung: V, toleranz: tV,
        falsch: `Rechne $${dG(G)} \\cdot ${d(h)} : 3$.`, fehler: fe(f.fallen, V, tV), tipps: [`$${dG(G)} \\cdot ${d(h)} : 3$`], richtig: `${lob()} $V \\approx ${d1(V)}${E3(e)}$.`, zeigeNachRichtig: ["tV"] });
    schluss = `So halten wir fest, {name}: Der Kegel fasst ein Drittel des Zylinders mit gleicher Grundfläche und Höhe. $$V = \\frac{1}{3} \\cdot \\pi \\cdot r^2 \\cdot h = \\frac{1}{3} \\cdot \\pi \\cdot ${d(r)}^2 \\cdot ${d(h)} \\approx ${d1(V)}${E3(e)}$$`;
    heft = `$G = \\pi \\cdot ${d(r)}^2 \\approx ${dG(G)}${E2(e)}$\n\n$V = \\frac{1}{3} \\cdot G \\cdot h \\approx \\frac{1}{3} \\cdot ${dG(G)} \\cdot ${d(h)} \\approx ${d1(V)}${E3(e)}$`;
    rb = { titel: "Ein Drittel des Zylinders", frage: "Wie groß ist das Volumen des Kegels?",
      schritte: [{ kurz: "Grundfläche", text: `$G = \\pi \\cdot ${d(r)}^2 \\approx ${dG(G)}${E2(e)}$` }, { kurz: "Zylinder", text: `$G \\cdot h \\approx ${d1(G * h)}${E3(e)}$` }, { kurz: "Drittel", text: `$V \\approx ${d1(V)}${E3(e)}$` }],
      einsicht: "Ein Kegel fasst ein Drittel des passenden Zylinders: $$V = \\frac{1}{3} \\cdot \\pi \\cdot r^2 \\cdot h$$",
      mitnehmen: "Ich vergesse das Drittel nicht. Zur Probe: Der Kegel ist kleiner als der Zylinder um ihn herum." };
  } else {
    const tS = art === "s" ? f.tol : tolN(s, 2), tS2 = tolEx(S2);
    ab = "dreieck";
    schritte.push(
      { id: "dreieck", typ: "wahl", text: "Die Mantellinie s liegt schräg. In welchem rechtwinkligen Dreieck steckt sie?",
        optionen: [
          { text: "Höhe, Radius und Mantellinie bilden ein rechtwinkliges Dreieck", richtig: true },
          { text: "Zwei Mantellinien und der Durchmesser bilden ein rechtwinkliges Dreieck", hinweis: "Ob dieses Dreieck einen rechten Winkel hat, hängt von der Form des Kegels ab. Sicher ist der rechte Winkel unten in der Mitte, zwischen Höhe und Radius." },
          { text: "Im Kegel gibt es kein rechtwinkliges Dreieck", hinweis: "Die Höhe steht senkrecht auf der Grundfläche. Mit dem Radius bildet sie einen rechten Winkel." },
        ], tipps: ["Wo steht die Höhe senkrecht?"],
        richtig: "Genau. Die [[Höhe|hoehe]] steht senkrecht auf dem [[Radius|radius]]. Die [[Mantellinie|mantellinie]] liegt dem rechten Winkel gegenüber: Sie ist die Hypotenuse.", zeigeNachRichtig: ["dreieck", "winkel"] },
      { id: "quadrate", typ: "zahl", text: `Mit Pythagoras: $s^2 = r^2 + h^2 = ${d(r)}^2 + ${d(h)}^2 = ?$`, loesung: S2, toleranz: tS2, falsch: "Quadriere Radius und Höhe und addiere.",
        fehler: fe([F((r + h) ** 2, "Erst quadrieren, dann addieren: $r^2 + h^2$, nicht $(r + h)^2$."), F(Math.abs(h * h - r * r), "Die Mantellinie ist die Hypotenuse: Die Quadrate werden addiert."), F(2 * r + 2 * h, "Quadrieren heißt mit sich selbst malnehmen, nicht verdoppeln."), F(r + h, "Erst quadrieren, dann addieren.")], S2, tS2),
        tipps: [`$${d(r)}^2 = ${d(rd(r * r))}$ und $${d(h)}^2 = ${d(rd(h * h))}$`], richtig: `${lob()} $s^2 = ${d(S2)}$.` },
      { id: "wurzel", typ: "zahl", text: `Ziehe die Wurzel: $s = \\sqrt{${d(S2)}} \\approx ?$${rundText(ns)}`, loesung: s, toleranz: tS,
        falsch: `Tippe $\\sqrt{${d(S2)}}$ in den Taschenrechner.`,
        fehler: art === "s" ? fe(f.fallen, s, tS) : fe([F(r + h, "Wurzeln darf man nicht einzeln ziehen: $\\sqrt{r^2 + h^2}$ ist nicht $r + h$."), F(S2, "Das ist $s^2$. Zieh noch die Wurzel.")], s, tS),
        tipps: ["Die Mantellinie ist länger als Radius und Höhe."], richtig: `${lob()} $s = \\sqrt{${d(S2)}} ${gl} ${dn(s, ns)}${E1(e)}$.` });
    if (art === "s") {
      schluss = `So halten wir fest, {name}: Höhe, Radius und Mantellinie bilden ein rechtwinkliges Dreieck. $$s = \\sqrt{r^2 + h^2} = \\sqrt{${d(r)}^2 + ${d(h)}^2} ${gl} ${d1(s)}${E1(e)}$$ Die Mantellinie ist länger als Radius und Höhe, wie jede Hypotenuse.`;
      heft = `$s^2 = r^2 + h^2 = ${d(r)}^2 + ${d(h)}^2 = ${d(S2)}$\n\n$s = \\sqrt{${d(S2)}} ${gl} ${d1(s)}${E1(e)}$`;
      rb = { titel: "Pythagoras im Kegel", frage: "Wie lang ist die Mantellinie?",
        schritte: [{ kurz: "Dreieck", text: "Höhe und Radius stehen senkrecht aufeinander, die Mantellinie ist die Hypotenuse." }, { kurz: "Quadrate", text: `$s^2 = ${d(r)}^2 + ${d(h)}^2 = ${d(S2)}$` }, { kurz: "Wurzel", text: `$s ${gl} ${d1(s)}${E1(e)}$` }],
        einsicht: "Im Kegel steckt ein rechtwinkliges Dreieck aus Höhe, Radius und Mantellinie: $$s = \\sqrt{r^2 + h^2}$$",
        mitnehmen: "Wurzeln ziehe ich nie einzeln: $\\sqrt{r^2 + h^2}$ ist nicht $r + h$." };
    } else {
      const tM = (art === "M" ? f.tol : tolVon(M)) + PI * r * 0.006;
      schritte.push(
        { id: "mformel", typ: "wahl", text: "Schneide den Mantel an einer Mantellinie auf und lege ihn flach. Es entsteht ein [[Kreisausschnitt|netzMantel]] mit dem [[Radius s|netzS]]. Sein Bogen ist so lang wie der Umfang der Grundfläche. Welche Formel gilt für den Mantel?",
          zeige: ["netzMantel", "netzS", "tSn", ...(art === "O" ? ["netzBoden"] : [])], verberge: KEGELTEILE, sicht: sicht.netz,
          optionen: [
            { text: "$M = \\pi \\cdot r \\cdot s$", richtig: true },
            { text: "$M = \\pi \\cdot r \\cdot h$", hinweis: "Der Radius des flachen Mantels ist die Mantellinie s, nicht die Höhe h." },
            { text: "$M = 2 \\cdot \\pi \\cdot r \\cdot s$", hinweis: "Ohne die 2: Der Mantel ist nur ein Teil des Kreises mit dem Radius s, kein Rechteck aus Umfang mal s." },
          ], tipps: ["Im Mantel steht die schräge Länge s, nicht die Höhe."], richtig: "Genau: $M = \\pi \\cdot r \\cdot s$." },
        { id: "mantel", typ: "zahl", text: `$M = \\pi \\cdot ${d(r)} \\cdot ${d2(s)} \\approx ?$${rundText(1)}`, loesung: M, toleranz: tM, falsch: `Tippe $\\pi \\cdot ${d(r)} \\cdot ${d2(s)}$ in den Taschenrechner.`,
          fehler: art === "M" ? fe(f.fallen, M, tM) : fe([F(PI * r * h, "Im Mantel steht die Mantellinie s, nicht die Höhe h."), F(2 * PI * r * s, "$M = \\pi \\cdot r \\cdot s$, ohne die 2.")], M, tM),
          tipps: [`$\\pi \\cdot ${d(r)} \\cdot ${d2(s)}$`], richtig: `${lob()} $M \\approx ${d1(M)}${E2(e)}$.`, zeigeNachRichtig: ["tMn"] });
      if (art === "O") {
        const tO = f.tol + 0.1;
        schritte.push(
          grundSchritt(r, e, nK, { vor: "Dazu kommt die [[Grundfläche|netzBoden]]: ", nach: ["tGn"] }),
          { id: "summe", typ: "zahl", text: `Zusammen: $O = G + M \\approx ${dG(G)} + ${d1(M)} \\approx ?$${rundText(1)}`, loesung: O, toleranz: tO, falsch: "Addiere Grundfläche und Mantel.",
            fehler: fe(f.fallen, O, tO), tipps: [`$${dG(G)} + ${d1(M)}$`], richtig: `${lob()} $O \\approx ${d1(O)}${E2(e)}$.`, zeigeNachRichtig: ["tOn"] });
      }
      const O_ = art === "O";
      schluss = O_ ? `So halten wir fest, {name}: Die Oberfläche ist Grundkreis plus Mantel, und im Mantel steht die Mantellinie s. $$O = \\pi \\cdot r^2 + \\pi \\cdot r \\cdot s \\approx ${dG(G)} + ${d1(M)} \\approx ${d1(O)}${E2(e)}$$`
        : `So halten wir fest, {name}: Flach gelegt ist der Mantel ein Kreisausschnitt mit dem Radius s. $$M = \\pi \\cdot r \\cdot s = \\pi \\cdot ${d(r)} \\cdot ${d2(s)} \\approx ${d1(M)}${E2(e)}$$ Erst s mit Pythagoras, dann der Mantel.`;
      heft = `$s = \\sqrt{${d(r)}^2 + ${d(h)}^2} ${gl} ${d2(s)}${E1(e)}$\n\n$M = \\pi \\cdot r \\cdot s \\approx \\pi \\cdot ${d(r)} \\cdot ${d2(s)} \\approx ${d1(M)}${E2(e)}$${O_ ? `\n\n$G = \\pi \\cdot ${d(r)}^2 \\approx ${dG(G)}${E2(e)}$\n\n$O = G + M \\approx ${d1(O)}${E2(e)}$` : ""}`;
      rb = { titel: O_ ? "Grundkreis und Mantel" : "Der flache Mantel", frage: O_ ? "Wie groß ist die Oberfläche des Kegels?" : "Wie groß ist der Mantel des Kegels?",
        schritte: [{ kurz: "Mantellinie", text: `$s = \\sqrt{${d(r)}^2 + ${d(h)}^2} ${gl} ${d2(s)}${E1(e)}$` }, { kurz: "Mantel", text: `$M = \\pi \\cdot r \\cdot s \\approx ${d1(M)}${E2(e)}$` },
          ...(O_ ? [{ kurz: "Grundfläche", text: `$G = \\pi \\cdot r^2 \\approx ${dG(G)}${E2(e)}$` }, { kurz: "Summe", text: `$O \\approx ${d1(O)}${E2(e)}$` }] : [])],
        einsicht: `Flach gelegt ist der Mantel ein Kreisausschnitt mit dem Radius s: $$M = \\pi \\cdot r \\cdot s${O_ ? ", \\qquad O = \\pi \\cdot r^2 + \\pi \\cdot r \\cdot s" : ""}$$`,
        mitnehmen: "Im Mantel steht die Mantellinie s, nie die Höhe h. Darum rechne ich zuerst s aus." };
    }
  }
  schritte.push({ id: "schluss", typ: "rede", text: schluss });
  if (art !== "V") danach(schritte, "wurzel", ["tSWert"], ["tS"]);
  const kurz = { V: `Volumen in ${e}³ (eine Nachkommastelle)`, s: `Mantellinie in ${e} (eine Nachkommastelle)`, M: `Mantelfläche in ${e}² (eine Nachkommastelle)`, O: `Oberfläche in ${e}² (eine Nachkommastelle)` }[art];
  return gespraech(a, {
    titel: { V: "Das Volumen des Kegels", s: "Die Mantellinie des Kegels", M: "Der Mantel des Kegels", O: "Die Oberfläche des Kegels" }[art],
    gegeben: `$r = ${d(r)}${E1(e)}$, $h = ${d(h)}${E1(e)}$`,
    vorwissen: art === "V" ? ["Zylinder: $V = \\pi \\cdot r^2 \\cdot h$", "Kreisfläche"] : ["Satz des Pythagoras", "Kreisfläche und Kreisausschnitt"], merkzettel: [MERK.kegel],
    selbst: [frage(f, ab, { tol: f.tol, kurz })],
    hefteintrag: heft, rueckblick: rb,
    geogebra: B.z.fertig(sicht.kegel), schritte,
  });
};

/* ================= 6 · Kugel ================= */
BAU["k-kugel"] = (a) => {
  const { r, d: mitD, e, art, n } = a.sok, w = 2 * r, liter = art === "Liter", f = feld(a, art === "O" ? "O" : "V");
  const R3 = rd(r ** 3), Q = rd(r * r), V = (4 / 3) * PI * r ** 3, O = 4 * PI * r * r;
  const ding = { ball: "ein Ball", murmel: "eine Glasmurmel", kuppel: "eine kugelförmige Wetterstation", orange: "eine Orange" }[n] || "";
  const B = passend((B) => kugelZ(B, { r: `r = ${d(r)}${E1(e)}`, d: mitD ? `d = ${d(w)}${E1(e)}` : null, V: art !== "O" ? `V \\approx ${d1(V)}${E3(e)}` : null, O: art === "O" ? `O \\approx ${d1(O)}${E2(e)}` : null,
    L: liter ? `\\approx ${d1(V / 1000)}\\text{ Liter}` : null }, { radius: !mitD, durchm: mitD }));
  const schritte = [
    { id: "anfang", typ: "rede", text: `Sei gegrüßt, {name}. Vor dir liegt ${ding ? `${ding}, ` : ""}eine [[Kugel|kugel]]. Bei ihr genügt eine Angabe: ${mitD ? `der [[Durchmesser|durchm]] $d = ${d(w)}${E1(e)}$` : `der [[Radius|radius]] $r = ${d(r)}${E1(e)}$`}. Gesucht ist ${art === "O" ? "die [[Oberfläche|huelle]]" : liter ? "das [[Volumen|innen]] in Litern" : "das [[Volumen|innen]]"}.`, zeige: [art === "O" ? "huelle" : "innen"] },
  ];
  if (mitD) schritte.push(radiusSchritt(w, r, e, ["radius", "tR"]));
  let schluss, heft, rb, ab;
  if (art === "O") {
    ab = "oformel";
    schritte.push(
      { id: "oformel", typ: "wahl", text: "Mit welcher Formel berechnest du die Oberfläche einer Kugel?",
        optionen: [
          { text: "$O = 4 \\cdot \\pi \\cdot r^2$", richtig: true },
          { text: "$O = \\pi \\cdot r^2$", hinweis: "Das ist ein Kreis mit dem Radius r. Die Kugeloberfläche ist genau viermal so groß." },
          { text: "$O = \\frac{4}{3} \\cdot \\pi \\cdot r^3$", hinweis: "Das ist das Volumen. Eine Fläche braucht $r^2$, nicht $r^3$." },
        ], tipps: ["Eine Fläche: Darin steht r im Quadrat."], richtig: "Genau: so viel wie vier Kreise mit dem Radius r." },
      quadSchritt("quadrat", r, e, `Zuerst $r^2 = ${d(r)}^2 = ?$`),
      { id: "ober", typ: "zahl", text: `$O = 4 \\cdot \\pi \\cdot ${d(Q)} \\approx ?$${rundText(1)}`, loesung: O, toleranz: f.tol, falsch: `Tippe $4 \\cdot \\pi \\cdot ${d(Q)}$ in den Taschenrechner.`,
        fehler: fe(f.fallen, O, f.tol), tipps: [`$4 \\cdot ${d(Q)} = ${d(4 * Q)}$, dann mal π.`], richtig: `${lob()} $O \\approx ${d1(O)}${E2(e)}$.`, zeigeNachRichtig: ["tO"] });
    schluss = `So halten wir fest, {name}: Die Oberfläche der Kugel ist so groß wie vier Kreise mit ihrem Radius. $$O = 4 \\cdot \\pi \\cdot r^2 = 4 \\cdot \\pi \\cdot ${d(r)}^2 \\approx ${d1(O)}${E2(e)}$$`;
    heft = `$O = 4 \\cdot \\pi \\cdot r^2 = 4 \\cdot \\pi \\cdot ${d(Q)} \\approx ${d1(O)}${E2(e)}$`;
    rb = { titel: "Vier Kreise", frage: "Wie groß ist die Oberfläche der Kugel?",
      schritte: [{ kurz: "Quadrieren", text: `$r^2 = ${d(Q)}$` }, { kurz: "Vier Kreise", text: `$O = 4 \\cdot \\pi \\cdot ${d(Q)} \\approx ${d1(O)}${E2(e)}$` }],
      einsicht: "Die Kugeloberfläche ist genau viermal so groß wie ein Kreis mit demselben Radius: $$O = 4 \\cdot \\pi \\cdot r^2$$",
      mitnehmen: "Fläche heißt $r^2$, Volumen heißt $r^3$. Die Einheit verrät es mir: cm² oder cm³." };
  } else {
    const tR3 = tolEx(R3), tV = liter ? tolVon(V) : f.tol;
    ab = "vformel";
    schritte.push(
      { id: "vformel", typ: "wahl", text: "Mit welcher Formel berechnest du das Volumen einer Kugel?",
        optionen: [
          { text: "$V = \\frac{4}{3} \\cdot \\pi \\cdot r^3$", richtig: true },
          { text: "$V = 4 \\cdot \\pi \\cdot r^2$", hinweis: "Das ist die Oberfläche. Ein Volumen braucht drei Längen: r hoch drei." },
          { text: "$V = \\frac{4}{3} \\cdot \\pi \\cdot r^2$", hinweis: "Im Volumen steht r hoch drei, nicht $r^2$: Ein Volumen hat drei Längen." },
        ], tipps: ["Ein Volumen misst man in cm³: Darin steht r dreimal."], richtig: "Genau: $V = \\frac{4}{3} \\cdot \\pi \\cdot r^3$. Zuerst also $r^3$." },
      { id: "hoch3", typ: "zahl", text: `$r^3 = ${d(r)}^3 = ${d(r)} \\cdot ${d(r)} \\cdot ${d(r)} = ?$`, loesung: R3, toleranz: tR3, falsch: `Nimm $${d(r)}$ dreimal mit sich selbst mal.`,
        fehler: fe([F(3 * r, "Hoch drei heißt dreimal mit sich selbst malnehmen, nicht mal 3."), F(r * r, "Das ist $r^2$. Nimm noch einmal mit r mal."), ...(mitD ? [F(w ** 3, "Das ist $d^3$. In die Formel gehört der Radius.")] : [])], R3, tR3),
        tipps: [`$${d(r)} \\cdot ${d(r)} = ${d(Q)}$, dann noch einmal mal ${kt(d(r))}.`], richtig: `${lob()} $r^3 = ${d(R3)}$.` },
      { id: "volumen", typ: "zahl", text: `$V = \\frac{4}{3} \\cdot \\pi \\cdot ${d(R3)} \\approx ?$${rundText(1)}`, loesung: V, toleranz: tV, falsch: `Rechne $4 \\cdot \\pi \\cdot ${d(R3)} : 3$.`,
        fehler: liter ? fe([F(8 * V, "Mit dem Durchmesser gerechnet. Der Radius ist halb so groß."), F(PI * r ** 3, "Der Faktor $\\frac{4}{3}$ fehlt."), F(4 * PI * r ** 3, "Es heißt $\\frac{4}{3} \\cdot \\pi \\cdot r^3$, nicht $4 \\cdot \\pi \\cdot r^3$."), F((4 / 3) * PI * r * r, "Im Volumen steht $r^3$, nicht $r^2$.")], V, tV) : fe(f.fallen, V, tV),
        tipps: [`$4 \\cdot \\pi \\cdot ${d(R3)} : 3$`], richtig: `${lob()} $V \\approx ${d1(V)}${E3(e)}$.`, zeigeNachRichtig: ["tV"] });
    if (liter) schritte.push({ id: "liter", typ: "zahl", text: `1000 cm³ sind 1 Liter. Wie viele Liter sind das?${rundText(1)}`, loesung: V / 1000, toleranz: f.tol, falsch: "Teile die cm³ durch 1000.",
      fehler: fe([...f.fallen, F(V * 1000, "Andersherum: Ein Liter ist viel mehr als ein cm³, die Zahl wird kleiner.")], V / 1000, f.tol),
      tipps: [`$${d1(V)} : 1000$`], richtig: `${lob()} Das sind etwa ${kt(d1(V / 1000))} Liter.`, zeigeNachRichtig: ["tL"] });
    schluss = `So halten wir fest, {name}: Für die Kugel genügt der Radius, und er steht hoch drei. $$V = \\frac{4}{3} \\cdot \\pi \\cdot r^3 = \\frac{4}{3} \\cdot \\pi \\cdot ${d(r)}^3 \\approx ${d1(V)}${E3(e)}$$${liter ? ` Das sind etwa ${kt(d1(V / 1000))} Liter.` : ""}`;
    heft = `$r^3 = ${d(r)}^3 = ${d(R3)}$\n\n$V = \\frac{4}{3} \\cdot \\pi \\cdot ${d(R3)} \\approx ${d1(V)}${E3(e)}$${liter ? `\n\n$${d1(V)}\\text{ cm}^3 \\approx ${d1(V / 1000)}\\text{ Liter}$` : ""}`;
    rb = { titel: "Hoch drei", frage: liter ? "Wie viel passt in die Kugel?" : "Wie groß ist das Volumen der Kugel?",
      schritte: [{ kurz: "Hoch drei", text: `$r^3 = ${d(R3)}$` }, { kurz: "Formel", text: `$V = \\frac{4}{3} \\cdot \\pi \\cdot ${d(R3)} \\approx ${d1(V)}${E3(e)}$` },
        ...(liter ? [{ kurz: "Liter", text: "1000 cm³ = 1 Liter: durch 1000." }] : [])],
      einsicht: "Im Volumen steht r hoch drei: Doppelter Radius heißt achtfaches Volumen. $$V = \\frac{4}{3} \\cdot \\pi \\cdot r^3$$",
      mitnehmen: "Ich halbiere einen Durchmesser zuerst. Sonst wird das Volumen achtmal zu groß." };
  }
  schritte.push({ id: "schluss", typ: "rede", text: schluss });
  const kurz = { V: `Volumen in ${e}³ (eine Nachkommastelle)`, Liter: "Volumen in Litern (eine Nachkommastelle)", O: `Oberfläche in ${e}² (eine Nachkommastelle)` }[art];
  return gespraech(a, {
    titel: art === "O" ? "Die Oberfläche der Kugel" : "Das Volumen der Kugel",
    gegeben: `$${mitD ? "d" : "r"} = ${d(mitD ? w : r)}${E1(e)}$`,
    vorwissen: ["Radius und Durchmesser: $d = 2 \\cdot r$", art === "O" ? "Quadrieren" : "Potenzen: $r^3 = r \\cdot r \\cdot r$"], merkzettel: [MERK.kugel, ...(liter ? [MERK.liter] : [])],
    selbst: [frage(f, mitD ? "radius" : ab, { tol: f.tol, kurz })],
    hefteintrag: (mitD ? `$r = ${d(w)} : 2 = ${d(r)}${E1(e)}$\n\n` : "") + heft, rueckblick: rb,
    geogebra: B.z.fertig(B.sicht()), schritte,
  });
};

/* Gemischte Stationen nehmen den Baukasten ihrer Herkunft */
BAU["k-mix"] = (a) => BAU[a.herkunft](a);
})(typeof window !== "undefined" ? window : globalThis);
