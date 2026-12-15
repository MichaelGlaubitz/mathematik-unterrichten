/* ============================================================
   4. Die Stationen · Pythagoras und Wurzeln (Klasse 9)
   Jede Station: id, titel, vor (Schritte, auf Wunsch mit Frage f),
   merke, stolper, neu() → Aufgabe, ziel (Serie richtig in Folge)
   Aufgabe: { html, bild?, geschichte, felder:[{id,label,wert,tol,art,fallen}],
              auswahl?, tipps:[html], loesung:html, sok }
   Ganze Ergebnisse exakt, Längen auf eine Stelle (Toleranz 0,051),
   Brüche wie 3/4 gelten auch.
   sok: die gewürfelten Größen für das Gespräch mit Sokrates
   (public/trainer/sokrates-pythagoras.js).
   ============================================================ */
const STATIONEN = [];

const rd = (x) => Math.round(x * 1e6) / 1e6;
/* gerundete Ergebnisse mit fester Stellenzahl: 12,0 statt 12 */
const k1 = (x) => (Math.round(x * 10) / 10).toFixed(1).replace(".", ","), k2 = (x) => (Math.round(x * 100) / 100).toFixed(2).replace(".", ",");
const mz = (v) => String(v).replace("-", "−"), kl = (v) => (v < 0 ? `(−${-v})` : String(v));
const EX = 0.001, L1 = 0.051, L2 = 0.0051;
/* Fallen, die zufällig die Lösung treffen, keinen Text haben oder doppelt sind, fallen weg */
const sieb = (wert, tol, fallen) => fallen.filter((f, i) => f.text && Number.isFinite(f.wert) && f.wert >= 0 && Math.abs(f.wert - wert) > 2 * tol + 1e-6
  && fallen.findIndex((g) => Math.abs(g.wert - f.wert) < 1e-9) === i).map((f) => ({ ...f, wert: rd(f.wert) }));
const F = (id, label, wert, tol, fallen = []) => ({ id, label, wert: rd(wert), tol, art: "z", fallen: sieb(wert, tol, fallen) });
const rechenweg = (zeilen) => `<div class="rweg">${zeilen.map(([g, r], i) => `<div class="rz${i === zeilen.length - 1 ? " neu" : ""}"><span>${g}</span>${r ? `<span class="rnr">${r}</span>` : ""}</div>`).join("")}</div>`;
const gross = (html) => `<div class="gl" style="font-size:1.3em;text-align:center;padding:16px 0">${html}</div>`;
const nachkomma = (x) => { const s = String(rd(x)); return s.includes(".") ? s.split(".")[1].length : 0; };
/* Pythagoreische Tripel (Katheten, Hypotenuse) */
const TRIPEL = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25], [20, 21, 29], [10, 24, 26], [9, 40, 41], [12, 35, 37]];

/* Fehlwerte, wenn die Hypotenuse gesucht ist (Katheten p, q) */
const fallenHyp = (p, q, h = "die Hypotenuse") => [
  { wert: p + q, text: "Seiten addieren reicht nicht: Erst jede Seite quadrieren, dann addieren, dann die Wurzel ziehen." },
  { wert: p * p + q * q, text: `Das ist das Quadrat. Für ${h} ziehst du noch die Wurzel.` },
  { wert: Math.sqrt(Math.abs(p * p - q * q)), text: `Gesucht ist ${h}, die längste Seite. Die Quadrate werden addiert, nicht subtrahiert.` },
  { wert: Math.sqrt(2 * p + 2 * q), text: "Quadrieren heißt mit sich selbst malnehmen, nicht verdoppeln." },
  { wert: Math.sqrt(p + q), text: "Erst jede Seite quadrieren, dann addieren. Die Wurzel kommt zum Schluss." },
];
/* Fehlwerte, wenn eine Kathete gesucht ist (Hypotenuse H, andere Kathete k) */
const fallenKat = (H, k) => [
  { wert: Math.sqrt(H * H + k * k), text: "Gesucht ist eine Kathete, und die ist kürzer als die Hypotenuse. Hier wird subtrahiert: Hypotenuse² minus Kathete²." },
  { wert: H - k, text: "Seiten subtrahieren reicht nicht: Erst quadrieren, dann subtrahieren, dann die Wurzel ziehen." },
  { wert: H * H - k * k, text: "Das ist das Quadrat der gesuchten Seite. Ziehe noch die Wurzel." },
  { wert: Math.sqrt(Math.abs(2 * H - 2 * k)), text: "Quadrieren heißt mit sich selbst malnehmen, nicht verdoppeln." },
];

/* ---------- Zeichnungen ---------- */
/* Rechtwinkliges Dreieck: rechter Winkel bei der dritten Ecke, Seiten heißen nach der Gegenecke.
   o: namen [3], k = senkrechte : waagerechte Kathete, fx/fy spiegeln, seiten {a,b,c}, farbe {a,b,c}: "a"|"b"|"c", ohneNamen */
const NAMEN = [["A", "B", "C"], ["P", "Q", "R"], ["D", "E", "F"], ["K", "L", "M"], ["R", "S", "T"], ["U", "V", "W"]];
function dreieck(o = {}) {
  const n = o.namen || NAMEN[0];
  let k = Math.min(2.2, Math.max(0.3, o.k || 0.65)), bw = 240, ah = bw * k;
  if (ah > 140) { ah = 140; bw = ah / k; }
  const x0 = 190 - bw / 2, yb = 108 + ah / 2;
  const fx = (x) => (o.fx ? 380 - x : x), fy = (y) => (o.fy ? 216 - y : y);
  const P = [[fx(x0 + bw), fy(yb)], [fx(x0), fy(yb - ah)], [fx(x0), fy(yb)]];
  const G = [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3];
  const weg = (p, d) => { const dx = p[0] - G[0], dy = p[1] - G[1], l = Math.hypot(dx, dy) || 1; return [p[0] + (dx / l) * d, p[1] + (dy / l) * d]; };
  const kl = (s) => (o.farbe && o.farbe[s]) || "l";
  const seite = { a: [1, 2], b: [0, 2], c: [0, 1] };
  let s = `<svg class="fig" viewBox="-30 0 440 216" role="img" aria-label="Rechtwinkliges Dreieck">`;
  s += `<path d="M${P[0]} L${P[1]} L${P[2]} Z" class="fl"/>`;
  for (const [name, [i, j]] of Object.entries(seite)) {
    s += `<line x1="${P[i][0]}" y1="${P[i][1]}" x2="${P[j][0]}" y2="${P[j][1]}" class="${kl(name)}" ${kl(name) === "l" ? 'style="stroke-width:2"' : ""}/>`;
    const t = o.seiten ? o.seiten[name] : n[{ a: 0, b: 1, c: 2 }[name]].toLowerCase();
    if (t) {
      const dx = P[j][0] - P[i][0], dy = P[j][1] - P[i][1], l = Math.hypot(dx, dy), g = P[3 - i - j];
      let nx = -dy / l, ny = dx / l;
      const mx = (P[i][0] + P[j][0]) / 2, my = (P[i][1] + P[j][1]) / 2;
      if ((g[0] - mx) * nx + (g[1] - my) * ny > 0) { nx = -nx; ny = -ny; }
      const steil = Math.abs(nx) > 0.85;
      const ab = steil ? 8 : 10 + Math.abs(nx) * String(t).length * 3.7 + Math.abs(ny) * 8;
      const anker = steil ? (nx > 0 ? "start" : "end") : "middle";
      s += `<text x="${mx + nx * ab}" y="${my + ny * ab + 5}" text-anchor="${anker}" class="${kl(name) === "l" ? "" : "t" + kl(name)}">${t}</text>`;
    }
  }
  const u = (i, j, l) => { const dx = P[j][0] - P[i][0], dy = P[j][1] - P[i][1], d = Math.hypot(dx, dy); return [(dx / d) * l, (dy / d) * l]; };
  const e1 = u(2, 0, 13), e2 = u(2, 1, 13);
  s += `<path d="M${P[2][0] + e1[0]},${P[2][1] + e1[1]} l${e2[0]},${e2[1]} l${-e1[0]},${-e1[1]}" class="l"/>`;
  s += `<circle cx="${P[2][0] + (e1[0] + e2[0]) / 2.6}" cy="${P[2][1] + (e1[1] + e2[1]) / 2.6}" r="1.8" class="pt"/>`;
  if (!o.ohneNamen) n.forEach((name, i) => { const p = weg(P[i], 15); s += `<text x="${p[0]}" y="${p[1] + 5}" text-anchor="middle" class="tl" style="font-size:13px">${name}</text>`; });
  return s + `</svg>`;
}
/* Dreieck mit Quadraten über den Seiten. A senkrechte, B waagerechte Kathete; t = {a, b, c} Texte in den Quadraten */
function quadrateBild(A, B, t = {}) {
  const s = Math.min(330 / (2 * A + B), 230 / (A + 2 * B));
  const X = (x) => (20 + (x + A) * s).toFixed(1), Y = (y) => (10 + (A + B - y) * s).toFixed(1);
  const poly = (pts, cls) => `<path d="M${pts.map(([x, y]) => `${X(x)},${Y(y)}`).join(" L")} Z" class="${cls}"/>`;
  let h = `<svg class="fig" viewBox="0 0 380 ${Math.ceil(20 + (A + 2 * B) * s)}" role="img" aria-label="Quadrate über den Seiten">`;
  h += poly([[0, 0], [B, 0], [B, -B], [0, -B]], "fb") + poly([[0, 0], [B, 0], [B, -B], [0, -B]], "b");
  h += poly([[0, 0], [0, A], [-A, A], [-A, 0]], "fa") + poly([[0, 0], [0, A], [-A, A], [-A, 0]], "a");
  h += poly([[B, 0], [0, A], [A, A + B], [B + A, B]], "fl") + poly([[B, 0], [0, A], [A, A + B], [B + A, B]], "c");
  h += poly([[0, 0], [B, 0], [0, A]], "l");
  const txt = (x, y, tt, cls) => (tt ? `<text x="${X(x)}" y="${(+Y(y) + 5).toFixed(1)}" text-anchor="middle" class="${cls}">${tt}</text>` : "");
  h += txt(-A / 2, A / 2, t.a, "ta") + txt(B / 2, -B / 2, t.b, "tb") + txt((B + A) / 2, (A + B) / 2, t.c, "tc");
  return h + `</svg>`;
}
/* Quadrat mit Flächeninhalt (für Wurzeln) */
function quadratBild(innen, seite) {
  return `<svg class="fig" viewBox="0 0 380 190" role="img" aria-label="Quadrat"><rect x="120" y="15" width="140" height="140" class="fa"/><rect x="120" y="15" width="140" height="140" class="a"/>`
    + `<text x="190" y="90" text-anchor="middle" class="ta">${innen}</text><text x="190" y="178" text-anchor="middle" class="tb">${seite}</text><text x="108" y="90" text-anchor="end" class="tb">${seite}</text></svg>`;
}
/* Zahlenstrahl von n − 1 bis n + 2, darunter die Quadratzahlen, Marke bei √N */
function strahlBild(n, N, zeigen = true) {
  const X = (v) => 40 + (v - (n - 1)) * 100;
  let s = `<svg class="fig" viewBox="0 0 380 120" role="img" aria-label="Zahlenstrahl"><line x1="20" y1="50" x2="360" y2="50" class="l"/>`;
  for (let v = n - 1; v <= n + 2; v++) s += `<line x1="${X(v)}" y1="42" x2="${X(v)}" y2="58" class="l"/><text x="${X(v)}" y="34" text-anchor="middle">${v}</text><text x="${X(v)}" y="80" text-anchor="middle" class="tl">${v}² = ${v * v}</text>`;
  if (zeigen) { const x = X(Math.sqrt(N)); s += `<line x1="${x}" y1="40" x2="${x}" y2="60" class="a"/><text x="${x}" y="108" text-anchor="middle" class="ta">√${N}</text>`; }
  return s + `</svg>`;
}
/* Dreieck aus drei Seiten (längste unten), Seitenbeschriftungen t = [x, y, z] */
function seitenBild(x, y, z, t) {
  const px = (y * y - x * x + z * z) / (2 * z), py = Math.sqrt(Math.max(0, y * y - px * px));
  const s = Math.min(300 / z, 150 / Math.max(py, 0.1)), x0 = 190 - (z * s) / 2, yb = 180;
  const U = [x0, yb], V = [x0 + z * s, yb], Wp = [x0 + px * s, yb - py * s];
  const mitte = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const [m1, m2] = [mitte(U, Wp), mitte(V, Wp)];
  return `<svg class="fig" viewBox="0 0 380 205" role="img" aria-label="Dreieck"><path d="M${U} L${V} L${Wp} Z" class="fl"/><path d="M${U} L${V} L${Wp} Z" class="l" style="stroke-width:2"/>`
    + `<text x="190" y="199" text-anchor="middle" class="tc">${t[2]}</text><text x="${m1[0] - 12}" y="${m1[1]}" text-anchor="end" class="ta">${t[1]}</text><text x="${m2[0] + 12}" y="${m2[1]}" class="tb">${t[0]}</text></svg>`;
}
/* Gleichschenkliges Dreieck mit Höhe; tS Schenkel, tG Basis, tH Höhe */
function giebelBild(s, g, tS, tG, tH, tHalb) {
  const h = Math.sqrt(Math.max(0, s * s - (g * g) / 4)), sc = Math.min(260 / g, 150 / h), yb = 175, x0 = 190 - (g * sc) / 2;
  const L = [x0, yb], R = [x0 + g * sc, yb], T = [190, yb - h * sc];
  return `<svg class="fig" viewBox="0 0 380 205" role="img" aria-label="Gleichschenkliges Dreieck"><path d="M${L} L${R} L${T} Z" class="fl"/><path d="M${L} L${R} L${T} Z" class="l" style="stroke-width:2"/>`
    + `<line x1="190" y1="${yb}" x2="190" y2="${T[1]}" class="a"/><path d="M190,${yb - 12} l12,0 l0,12" class="l"/>`
    + `<text x="${(L[0] + T[0]) / 2 - 10}" y="${(L[1] + T[1]) / 2}" text-anchor="end" class="tc">${tS}</text><text x="${(R[0] + T[0]) / 2 + 10}" y="${(R[1] + T[1]) / 2}">${tS}</text>`
    + `<text x="196" y="${(yb + T[1]) / 2 + 5}" class="ta">${tH}</text><text x="190" y="199" text-anchor="middle">${tG}</text>`
    + (tHalb ? `<text x="${(x0 + 190) / 2}" y="${yb - 6}" text-anchor="middle" class="tb">${tHalb}</text>` : "") + `</svg>`;
}
/* Leiter an der Wand: L Leiter, x Abstand des Fußes, h Höhe; t = {L, x, h} */
function leiterBild(x, h, t) {
  const s = Math.min(150 / h, 200 / x), xw = 290, yb = 180, xf = xw - x * s, yt = yb - h * s;
  return `<svg class="fig" viewBox="0 0 380 205" role="img" aria-label="Leiter an der Wand"><rect x="${xw}" y="15" width="22" height="${yb - 15}" class="fl"/><line x1="${xw}" y1="15" x2="${xw}" y2="${yb}" class="l"/><line x1="30" y1="${yb}" x2="350" y2="${yb}" class="l"/>`
    + `<line x1="${xf}" y1="${yb}" x2="${xw}" y2="${yt}" class="c"/><path d="M${xw - 12},${yb} l0,-12 l12,0" class="l"/>`
    + `<text x="${(xf + xw) / 2 - 12}" y="${(yb + yt) / 2 - 6}" text-anchor="end" class="tc">${t.L}</text><text x="${(xf + xw) / 2}" y="${yb + 20}" text-anchor="middle" class="tb">${t.x}</text><text x="${xw + 30}" y="${(yb + yt) / 2 + 5}" class="ta">${t.h}</text></svg>`;
}
/* Rechteck mit Diagonale (Bildschirm, Beet, Platz); t = {b, h, d}, rahmen: Fernseher mit Fuß */
function diagonaleBild(b, h, t, o = {}) {
  const s = Math.min(260 / b, 140 / h), w = b * s, hh = h * s, x0 = 190 - w / 2, y0 = 20;
  let r = `<svg class="fig" viewBox="0 0 380 ${o.tv ? 215 : 200}" role="img" aria-label="Rechteck mit Diagonale">`;
  if (o.tv) r += `<rect x="${x0 - 6}" y="${y0 - 6}" width="${w + 12}" height="${hh + 12}" rx="4" class="l"/><line x1="190" y1="${y0 + hh + 6}" x2="190" y2="${y0 + hh + 22}" class="l"/><line x1="160" y1="${y0 + hh + 22}" x2="220" y2="${y0 + hh + 22}" class="l"/>`;
  r += `<rect x="${x0}" y="${y0}" width="${w}" height="${hh}" class="fl"/><rect x="${x0}" y="${y0}" width="${w}" height="${hh}" class="l"/>`;
  if (o.umweg) r += `<path d="M${x0},${y0 + hh} L${x0 + w},${y0 + hh} L${x0 + w},${y0}" class="d" style="stroke-width:3"/>`;
  r += `<line x1="${x0}" y1="${y0 + hh}" x2="${x0 + w}" y2="${y0}" class="c"/>`;
  r += `<text x="190" y="${y0 + hh + (o.tv ? 40 : 22)}" text-anchor="middle" class="tb">${t.b}</text><text x="${x0 + w + (o.tv ? 14 : 8)}" y="${y0 + hh / 2 + 5}" class="ta">${t.h}</text>`;
  r += `<text x="${190 - 8}" y="${y0 + hh / 2 - 8}" text-anchor="end" class="tc">${t.d}</text>`;
  return r + `</svg>`;
}
/* Haus mit Satteldach: Breite B, Dachhöhe H; t = {B, H, s} */
function dachBild(B, H, t) {
  const s = Math.min(240 / B, 80 / H), w = B * s, hh = H * s, x0 = 190 - w / 2, yd = 30 + hh;
  return `<svg class="fig" viewBox="0 0 380 210" role="img" aria-label="Haus mit Satteldach"><rect x="${x0}" y="${yd}" width="${w}" height="${180 - yd}" class="fl"/><rect x="${x0}" y="${yd}" width="${w}" height="${180 - yd}" class="l"/>`
    + `<path d="M${x0},${yd} L190,30 L${x0 + w},${yd} Z" class="fa"/><line x1="${x0}" y1="${yd}" x2="190" y2="30" class="c"/><line x1="190" y1="30" x2="${x0 + w}" y2="${yd}" class="l"/>`
    + `<line x1="190" y1="30" x2="190" y2="${yd}" class="a"/><line x1="${x0}" y1="${yd}" x2="${x0 + w}" y2="${yd}" class="d"/><path d="M190,${yd - 10} l-10,0 l0,10" class="l"/>`
    + `<text x="${(x0 + 190) / 2 - 10}" y="${(yd + 30) / 2}" text-anchor="end" class="tc">${t.s}</text><text x="196" y="${(yd + 30) / 2 + 8}" class="ta">${t.H}</text><text x="190" y="200" text-anchor="middle" class="tb">${t.B}</text>`
    + `<line x1="${x0}" y1="186" x2="${x0 + w}" y2="186" class="l"/></svg>`;
}
/* Rampe: waagerecht w, Höhe h, schräg L; rechter Winkel unten rechts */
function rampeBild(w, h, t) {
  const s = Math.min(280 / w, 120 / h, 300), ww = w * s, hh = Math.max(h * s, 14), x0 = 190 - ww / 2, yb = 170;
  return `<svg class="fig" viewBox="0 0 380 200" role="img" aria-label="Rampe"><path d="M${x0},${yb} L${x0 + ww},${yb} L${x0 + ww},${yb - hh} Z" class="fl"/>`
    + `<line x1="${x0}" y1="${yb}" x2="${x0 + ww}" y2="${yb}" class="b"/><line x1="${x0 + ww}" y1="${yb}" x2="${x0 + ww}" y2="${yb - hh}" class="a"/><line x1="${x0}" y1="${yb}" x2="${x0 + ww}" y2="${yb - hh}" class="c"/>`
    + `<path d="M${x0 + ww - 10},${yb} l0,-10 l10,0" class="l"/><text x="190" y="${yb + 20}" text-anchor="middle" class="tb">${t.w}</text><text x="${x0 + ww + 8}" y="${yb - hh / 2 + 5}" class="ta">${t.h}</text>`
    + `<text x="${x0 + ww / 2 - 6}" y="${yb - hh / 2 - 8}" text-anchor="end" class="tc">${t.L}</text></svg>`;
}
/* Koordinatensystem mit A, B und Steigungsdreieck */
function koordBild(A, B, mitDreieck = true) {
  const xs = [A[0], B[0], 0], ys = [A[1], B[1], 0];
  const x0 = Math.min(...xs) - 1, x1 = Math.max(...xs) + 1, y0 = Math.min(...ys) - 1, y1 = Math.max(...ys) + 1;
  const s = Math.min(320 / (x1 - x0), 190 / (y1 - y0)), X = (x) => (30 + (x - x0) * s).toFixed(1), Y = (y) => (12 + (y1 - y) * s).toFixed(1);
  let r = `<svg class="fig" viewBox="0 0 380 ${Math.ceil(30 + (y1 - y0) * s)}" role="img" aria-label="Punkte im Koordinatensystem">`;
  for (let x = Math.ceil(x0); x <= x1; x++) r += `<line x1="${X(x)}" y1="${Y(y0)}" x2="${X(x)}" y2="${Y(y1)}" class="l" style="stroke-width:${x === 0 ? 1.6 : 0.4}"/>`;
  for (let y = Math.ceil(y0); y <= y1; y++) r += `<line x1="${X(x0)}" y1="${Y(y)}" x2="${X(x1)}" y2="${Y(y)}" class="l" style="stroke-width:${y === 0 ? 1.6 : 0.4}"/>`;
  r += `<text x="${+X(x1) - 4}" y="${+Y(0) - 6}" text-anchor="end" class="tl">x</text><text x="${+X(0) + 6}" y="${+Y(y1) + 12}" class="tl">y</text>`;
  if (mitDreieck) r += `<line x1="${X(A[0])}" y1="${Y(A[1])}" x2="${X(B[0])}" y2="${Y(A[1])}" class="b"/><line x1="${X(B[0])}" y1="${Y(A[1])}" x2="${X(B[0])}" y2="${Y(B[1])}" class="a"/>`;
  r += `<line x1="${X(A[0])}" y1="${Y(A[1])}" x2="${X(B[0])}" y2="${Y(B[1])}" class="c"/>`;
  for (const [P, n] of [[A, "A"], [B, "B"]]) r += `<circle cx="${X(P[0])}" cy="${Y(P[1])}" r="4" class="pt"/><text x="${+X(P[0]) + 7}" y="${+Y(P[1]) - 7}" style="font-weight:700">${n}</text>`;
  return r + `</svg>`;
}
/* Quader schräg gezeichnet, mit Boden- und Raumdiagonale; t = {l, b, h, e, d} */
function quaderBild(l, b, h, t) {
  const s = Math.min(200 / (l + 0.5 * b), 150 / (h + 0.4 * b)), dx = 0.5 * b * s, dy = 0.4 * b * s, w = l * s, hh = h * s;
  const x0 = 190 - (w + dx) / 2, yb = 180;
  const P = { A: [x0, yb], B: [x0 + w, yb], C: [x0 + w + dx, yb - dy], D: [x0 + dx, yb - dy] };
  const H = (p) => [p[0], p[1] - hh];
  const li = (p, q, cls) => `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}" class="${cls}"/>`;
  let r = `<svg class="fig" viewBox="0 0 380 205" role="img" aria-label="Quader mit Raumdiagonale">`;
  r += li(P.A, P.B, "l") + li(P.B, P.C, "l") + li(P.C, H(P.C), "l") + li(P.A, H(P.A), "l") + li(P.B, H(P.B), "l");
  r += li(H(P.A), H(P.B), "l") + li(H(P.B), H(P.C), "l") + li(H(P.C), H(P.D), "l") + li(H(P.D), H(P.A), "l");
  r += li(P.A, P.D, "d") + li(P.D, P.C, "d") + li(P.D, H(P.D), "d");
  r += li(P.A, P.C, "b") + li(P.C, H(P.C), "a") + li(P.A, H(P.C), "c");
  r += `<text x="${(P.A[0] + P.B[0]) / 2}" y="${yb + 18}" text-anchor="middle">${t.l}</text><text x="${(P.B[0] + P.C[0]) / 2 + 8}" y="${(P.B[1] + P.C[1]) / 2 + 12}">${t.b}</text>`;
  r += `<text x="${P.C[0] + 8}" y="${P.C[1] - hh / 2}" class="ta">${t.h}</text><text x="${(P.A[0] + P.C[0]) / 2 + 6}" y="${(P.A[1] + P.C[1]) / 2 + 16}" class="tb">${t.e}</text>`;
  r += `<text x="${(P.A[0] + P.C[0]) / 2 - 8}" y="${(P.A[1] + P.C[1] - hh) / 2 - 4}" text-anchor="end" class="tc">${t.d}</text>`;
  return r + `</svg>`;
}

/* ---------- 1 · Quadratwurzeln ---------- */
const QUADRATFREI = [2, 3, 5, 6, 7, 10, 11];
STATIONEN.push({
  id: "p-wurzel", titel: "Quadratwurzeln", ziel: 5,
  vor: [
    { t: `Die <b>Quadratwurzel</b> √49 ist die Zahl (nicht negativ), die mit sich selbst malgenommen 49 ergibt: <span class="m">√49 = 7</span>, denn <span class="m">7² = 49</span>.`,
      v: () => quadratBild("A = 49", "7") },
    { t: `Ein Quadrat mit dem Flächeninhalt A hat die Seitenlänge √A. Daher der Name. Die Quadratzahlen bis 20² = 400 solltest du sicher kennen.`,
      v: () => gross(`11² = 121 · 12² = 144 · 13² = 169 · 14² = 196 · 15² = 225`),
      f: { q: "Was ist √169?", o: [
        { t: "13", ok: true, w: "13 · 13 = 169." },
        { t: "84,5", w: "Das ist die Hälfte. Wurzelziehen heißt nicht halbieren." },
        { t: "16,9", w: "Gesucht ist die Zahl, die mit sich selbst malgenommen 169 ergibt." }] } },
    { t: `Ist die Zahl keine Quadratzahl, liegt ihre Wurzel zwischen zwei ganzen Zahlen: <span class="m">49 &lt; 50 &lt; 64</span>, also <span class="m">7 &lt; √50 &lt; 8</span>. Der Taschenrechner liefert √50 ≈ 7,1.`,
      v: () => strahlBild(7, 50) },
    { t: `Bei Dezimalzahlen hat die Wurzel halb so viele Nachkommastellen: <span class="m">√0,49 = 0,7</span>, denn <span class="m">0,7 · 0,7 = 0,49</span>. Bei Brüchen zieht man die Wurzel aus Zähler und Nenner.`,
      v: () => gross(`√0,49 = 0,7 &nbsp; · &nbsp; √${brRoh(9, 16)} = ${brRoh(3, 4)}`),
      f: { q: "Was ist √0,09?", o: [
        { t: "0,3", ok: true, w: "0,3 · 0,3 = 0,09." },
        { t: "0,03", w: "0,03 · 0,03 = 0,0009. Unter der Wurzel stehen doppelt so viele Nachkommastellen wie im Ergebnis." },
        { t: "0,045", w: "Das ist die Hälfte. Wurzelziehen heißt nicht halbieren." }] } },
    { t: `Vorsicht bei Summen: <span class="m">√(9 + 16) = √25 = 5</span>, aber <span class="m">√9 + √16 = 3 + 4 = 7</span>. Unter der Wurzel wird zuerst gerechnet.`,
      v: () => gross(`√(9 + 16) = 5 &nbsp; ≠ &nbsp; 3 + 4`) },
    { t: `Steckt eine Quadratzahl als Faktor unter der Wurzel, kann man sie herausziehen: <span class="m">√12 = √(4 · 3) = 2 · √3</span>.`,
      v: () => rechenweg([["√12 = √(4 · 3)", "4 ist eine Quadratzahl"], ["= √4 · √3", ""], ["= 2 · √3", ""]]) },
  ],
  merke: `√a ist die Zahl ≥ 0, deren Quadrat a ist. <b>√(a · b) = √a · √b</b>, aber √(a + b) ist nicht √a + √b.`,
  stolper: `√(9 + 16) ist 5, nicht 7. Und eine Wurzel ist nie negativ: √((−6)²) = 6.`,
  neu() {
    const art = wahl(["exakt", "exakt", "zwischen", "zwischen", "dezimal", "bruch", "summe", "summe", "teilweise", "negativ"]);
    if (art === "exakt") {
      const n = Math.random() < 0.8 ? zufall(4, 25) : wahl([30, 40, 50, 60, 70, 80, 90]), N = n * n;
      return {
        html: `<p>Berechne ohne Taschenrechner.</p>${gross(`√${N} = ?`)}`, geschichte: "exakt", bild: quadratBild(`A = ${N}`, "?"),
        felder: [F("w", `√${N}`, n, EX, [{ wert: N / 2, text: "Das ist die Hälfte. Gesucht ist die Zahl, die mit sich selbst malgenommen " + N + " ergibt." }, { wert: N * N, text: "Das ist das Quadrat. Gesucht ist die Wurzel, also rückwärts." }])],
        tipps: [`Welche Zahl ergibt mit sich selbst malgenommen ${N}?`, `Probiere ${n - 1} · ${n - 1} = ${(n - 1) ** 2} und ${n + 1} · ${n + 1} = ${(n + 1) ** 2}.`],
        loesung: `√${N} = <b>${n}</b>, denn ${n}² = ${N}.`, sok: { v: "exakt", N, n },
      };
    }
    if (art === "negativ") {
      const m = zufall(2, 15);
      return {
        html: `<p>Berechne ohne Taschenrechner.</p>${gross(`√((−${m})²) = ?`)}`, geschichte: "negativ",
        felder: [F("w", `√((−${m})²)`, m, EX, [{ wert: m * m, text: `Das ist (−${m})². Jetzt noch die Wurzel ziehen.` }])],
        tipps: [`Rechne zuerst die Klammer: (−${m})² = ${m * m}.`, `√${m * m} = ? Eine Wurzel ist nie negativ.`],
        loesung: `(−${m})² = ${m * m}, also √${m * m} = <b>${m}</b>. Eine Wurzel ist nie negativ.`, sok: { v: "negativ", m },
        auswahl: { label: "Ist das Ergebnis positiv oder negativ?", optionen: ["positiv", "negativ"], richtig: 0, falsch: () => `Eine Wurzel ist nie negativ: (−${m})² = ${m * m} und √${m * m} = ${m}.` },
      };
    }
    if (art === "zwischen") {
      let N; do N = zufall(5, 380); while (Number.isInteger(Math.sqrt(N)));
      const n = Math.floor(Math.sqrt(N)), w = Math.sqrt(N);
      return {
        html: `<p>Zwischen welchen beiden aufeinanderfolgenden ganzen Zahlen liegt <b>√${N}</b>? Gib danach √${N} mit dem Taschenrechner auf eine Stelle nach dem Komma an.</p>`, geschichte: "zwischen",
        bild: strahlBild(n, N, false),
        felder: [
          F("u", "kleinere ganze Zahl", n, EX, [{ wert: n * n, text: `${n * n} ist die Quadratzahl unter ${N}. Gesucht ist ihre Wurzel: √${n * n} = ${n}.` }, { wert: Math.floor(N / 2), text: "Wurzelziehen heißt nicht halbieren. Suche die Quadratzahlen um " + N + "." }]),
          F("o", "größere ganze Zahl", n + 1, EX, [{ wert: (n + 1) ** 2, text: `${(n + 1) ** 2} ist die Quadratzahl über ${N}. Gesucht ist ihre Wurzel: √${(n + 1) ** 2} = ${n + 1}.` }]),
          F("w", `√${N} gerundet`, w, L1, [{ wert: N / 2, text: "Das ist die Hälfte, nicht die Wurzel." }, { wert: N * N, text: "Das ist das Quadrat, nicht die Wurzel." }]),
        ],
        tipps: [`Welche Quadratzahlen liegen direkt unter und über ${N}?`, `${n}² = ${n * n} und ${n + 1}² = ${(n + 1) ** 2}.`],
        loesung: rechenweg([[`${n * n} &lt; ${N} &lt; ${(n + 1) ** 2}`, "Quadratzahlen"], [`${n} &lt; √${N} &lt; ${n + 1}`, ""], [`√${N} ≈ <b>${k1(w)}</b>`, ""]]),
        sok: { v: "zwischen", N, n },
      };
    }
    if (art === "dezimal") {
      let k; do k = zufall(2, 19); while (k % 10 === 0);
      const st = Math.random() < 0.7 || k > 9 ? 1 : 2, x = rd(k / 10 ** st), X = rd(x * x);
      return {
        html: `<p>Berechne ohne Taschenrechner.</p>${gross(`√${kz(X, 6)} = ?`)}`, geschichte: "dezimal-" + st,
        felder: [F("w", `√${kz(X, 6)}`, x, 0.00001, [
          { wert: x / 10, text: `Probe: ${kz(x / 10, 6)} · ${kz(x / 10, 6)} = ${kz(x * x / 100, 8)}. Das ist zu klein. Die Wurzel hat halb so viele Nachkommastellen wie die Zahl darunter.` },
          { wert: x * 10, text: `Probe: ${kz(x * 10, 6)} · ${kz(x * 10, 6)} = ${kz(x * x * 100, 6)}. Das ist zu groß. Die Wurzel hat halb so viele Nachkommastellen wie die Zahl darunter.` },
          { wert: X / 2, text: "Das ist die Hälfte. Wurzelziehen heißt nicht halbieren." }])],
        tipps: [`Ohne Komma: √${k * k} = ${k}.`, `${kz(X, 6)} hat ${2 * st} Nachkommastellen, die Wurzel also ${st === 1 ? "eine" : "zwei"}.`],
        loesung: `√${kz(X, 6)} = <b>${kz(x, 6)}</b>, denn ${kz(x, 6)} · ${kz(x, 6)} = ${kz(X, 6)}.`, sok: { v: "dezimal", X, x, k, st },
      };
    }
    if (art === "bruch") {
      let p, q; do { p = zufall(1, 11); q = zufall(2, 15); } while (ggt(p, q) !== 1 || p === q);
      return {
        html: `<p>Berechne ohne Taschenrechner. Gib das Ergebnis als Bruch an.</p>${gross(`√${brRoh(p * p, q * q)} = ?`)}`, geschichte: "bruch",
        felder: [F("w", "Ergebnis (als Bruch, z. B. 3/4)", p / q, 2e-6, [
          { wert: p / (q * q), text: `Ziehe die Wurzel auch aus dem Nenner: √${q * q} = ${q}.` },
          { wert: (p * p) / q, text: `Ziehe die Wurzel auch aus dem Zähler: √${p * p} = ${p}.` },
          { wert: (p * p) / (q * q) / 2, text: "Das ist die Hälfte. Wurzelziehen heißt nicht halbieren." },
          { wert: (p * p) / (q * q), text: "Das ist der Bruch unter der Wurzel. Ziehe noch die Wurzel aus Zähler und Nenner." }])],
        tipps: ["Wurzel aus dem Zähler, Wurzel aus dem Nenner.", `√${p * p} = ${p} und √${q * q} = ${q}.`],
        loesung: `√${brRoh(p * p, q * q)} = ${brRoh(`√${p * p}`, `√${q * q}`)} = <b>${brRoh(p, q)}</b>`, sok: { v: "bruch", p, q },
      };
    }
    if (art === "summe") {
      const [a, b, c] = wahl(TRIPEL.slice(0, 9)), minus = Math.random() < 0.4;
      const [x, y, erg] = minus ? [c, a, b] : [a, b, c];
      const term = minus ? `√(${x * x} − ${y * y})` : `√(${x * x} + ${y * y})`;
      return {
        html: `<p>Berechne ohne Taschenrechner.</p>${gross(`${term} = ?`)}`, geschichte: minus ? "summe-minus" : "summe-plus",
        felder: [F("w", term, erg, EX, [
          { wert: minus ? x - y : x + y, text: `Die Wurzel aus einer ${minus ? "Differenz" : "Summe"} ist nicht die ${minus ? "Differenz" : "Summe"} der Wurzeln. Erst unter der Wurzel rechnen: ${x * x} ${minus ? "−" : "+"} ${y * y} = ${erg * erg}.` },
          { wert: erg * erg, text: `Das ist der Wert unter der Wurzel. Ziehe noch die Wurzel: √${erg * erg}.` }])],
        tipps: ["Zuerst unter der Wurzel rechnen.", `${x * x} ${minus ? "−" : "+"} ${y * y} = ${erg * erg}`],
        loesung: `${term} = √${erg * erg} = <b>${erg}</b>`, sok: { v: "summe", x, y, erg, minus },
      };
    }
    let a, b; do { a = zufall(2, 7); b = wahl(QUADRATFREI); } while (a * a * b > 300);
    const N = a * a * b;
    return {
      html: `<p>Ziehe teilweise die Wurzel: Schreibe √${N} in der Form <b>a · √b</b>, sodass unter der Wurzel keine Quadratzahl mehr als Faktor steckt.</p>`, geschichte: "teilweise",
      felder: [
        F("a", "a (vor der Wurzel)", a, EX, [{ wert: a * a, text: `Vor die Wurzel kommt nicht die Quadratzahl ${a * a}, sondern ihre Wurzel: √${a * a} = ${a}.` }, { wert: b, text: "Vertauscht: Vor die Wurzel kommt die Wurzel der Quadratzahl, darunter bleibt der Rest." }]),
        F("b", "b (unter der Wurzel)", b, EX, [{ wert: N / a, text: `Unter der Wurzel bleibt ${N} : ${a * a} = ${b}, nicht ${N} : ${a}.` }, { wert: a * a, text: "Die Quadratzahl wird herausgezogen. Unter der Wurzel bleibt der Rest." }]),
      ],
      tipps: [`Welche Quadratzahl (4, 9, 16, 25, 36, 49) teilt ${N}?`, `${N} = ${a * a} · ${b}`],
      loesung: rechenweg([[`√${N} = √(${a * a} · ${b})`, ""], [`= √${a * a} · √${b}`, ""], [`= <b>${a} · √${b}</b>`, ""]]),
      sok: { v: "teilweise", N, a, b },
    };
  },
});

/* ---------- 2 · Hypotenuse ---------- */
/* zwei Katheten: als Tripel (exakt) oder frei (eine Stelle) */
function kathetenPaar(dezimal) {
  if (!dezimal && Math.random() < 0.5) { const [p, q] = wahl(TRIPEL); return Math.random() < 0.5 ? [p, q] : [q, p]; }
  if (dezimal) return [zufall(15, 90) / 10, zufall(15, 90) / 10];
  return [zufall(2, 16), zufall(2, 16)];
}
STATIONEN.push({
  id: "p-hypotenuse", titel: "Die Hypotenuse berechnen", ziel: 4,
  vor: [
    { t: `Im rechtwinkligen Dreieck heißt die Seite gegenüber dem rechten Winkel <b>Hypotenuse</b>. Sie ist die längste Seite. Die beiden Seiten am rechten Winkel heißen <b>Katheten</b>.`,
      v: () => dreieck({ farbe: { c: "c" }, seiten: { a: "Kathete", b: "Kathete", c: "Hypotenuse" }, ohneNamen: true }) },
    { t: `Zeichnet man über jede Seite ein Quadrat, haben die beiden kleinen Quadrate zusammen genau den Flächeninhalt des großen: <span class="m">a² + b² = c²</span>. Das ist der <b>Satz des Pythagoras</b>.`,
      v: () => quadrateBild(3, 4, { a: "9", b: "16", c: "25" }) },
    { t: `Beispiel: Katheten 6 cm und 8 cm. <span class="m">c² = 6² + 8² = 36 + 64 = 100</span>, also <span class="m">c = √100 = 10 cm</span>.`,
      v: () => rechenweg([["c² = 6² + 8²", ""], ["c² = 36 + 64 = 100", ""], ["c = √100 = 10 cm", ""]]),
      f: { q: "Katheten 5 cm und 12 cm. Wie lang ist die Hypotenuse?", o: [
        { t: "13 cm", ok: true, w: "25 + 144 = 169 und √169 = 13." },
        { t: "17 cm", w: "5 + 12 = 17: Seiten addieren geht nicht. Erst quadrieren." },
        { t: "169 cm", w: "Das ist c². Die Wurzel fehlt noch." }] } },
    { t: `Die Buchstaben können anders heißen. Im Dreieck PQR mit dem rechten Winkel bei R ist r die Hypotenuse, denn r liegt R gegenüber: <span class="m">p² + q² = r²</span>.`,
      v: () => dreieck({ namen: ["P", "Q", "R"], farbe: { c: "c" } }) },
  ],
  merke: `<b>c² = a² + b²</b>, also <b>c = √(a² + b²)</b>. Zuerst die Hypotenuse suchen: Sie liegt dem rechten Winkel gegenüber.`,
  stolper: `Nicht die Seiten addieren: Aus 3 und 4 wird 5, nicht 7.`,
  neu() {
    const art = wahl(["abc", "abc", "benannt", "benannt", "dezimal"]);
    const [p, q] = kathetenPaar(art === "dezimal"), c = Math.hypot(p, q), exakt = Number.isInteger(rd(c));
    const namen = art === "benannt" ? (() => { const n = [...wahl(NAMEN.slice(1))], r = zufall(0, 2); return [n[(r + 1) % 3], n[(r + 2) % 3], n[r]]; })() : NAMEN[0];
    const [sp, sq, sh] = namen.map((x) => x.toLowerCase());
    const runde = exakt ? "" : " Runde auf eine Stelle nach dem Komma.";
    const bild = dreieck({ namen, k: p / q, fx: Math.random() < 0.5, fy: art === "benannt" && Math.random() < 0.3, farbe: { c: "c" },
      seiten: { a: `${sp} = ${kz(p, 1)} cm`, b: `${sq} = ${kz(q, 1)} cm`, c: art === "benannt" ? "" : `${sh} = ?` } });
    const ab = [...namen].sort(), optionen = ab.map((x) => x.toLowerCase());
    const auswahl = art === "benannt" ? { label: "Welche Seite ist die Hypotenuse?", optionen, richtig: optionen.indexOf(sh),
      falsch: (i) => `${optionen[i]} liegt nicht dem rechten Winkel bei ${namen[2]} gegenüber. Sie ist eine Kathete.` } : undefined;
    const html = art === "benannt"
      ? `<p>Im Dreieck ${ab.join("")} liegt der rechte Winkel bei ${namen[2]}. Es gilt ${sp} = ${kz(p, 1)} cm und ${sq} = ${kz(q, 1)} cm. Welche Seite ist die Hypotenuse, und wie lang ist sie?${runde}</p>`
      : `<p>Im Dreieck ABC liegt der rechte Winkel bei C. Die Katheten sind a = ${kz(p, 1)} cm und b = ${kz(q, 1)} cm lang. Berechne die Hypotenuse c.${runde}</p>`;
    return {
      html, geschichte: art + (exakt ? "-exakt" : ""), bild, auswahl,
      felder: [F("x", `${sh} in cm`, c, exakt ? EX : L1, fallenHyp(p, q))],
      tipps: [`Die Hypotenuse ${sh} liegt dem rechten Winkel bei ${namen[2]} gegenüber.`, `${sh}² = ${kz(p, 1)}² + ${kz(q, 1)}² = ${kz(p * p, 2)} + ${kz(q * q, 2)}`],
      loesung: rechenweg([[`${sh}² = ${sp}² + ${sq}²`, ""], [`${sh}² = ${kz(p, 1)}² + ${kz(q, 1)}² = ${kz(p * p + q * q, 2)}`, ""], [`${sh} = √${kz(p * p + q * q, 2)} ${exakt ? "=" : "≈"} <b>${kz(c, 1)} cm</b>`, ""]]),
      sok: { v: "hyp", p, q, namen, exakt, benannt: art === "benannt" },
    };
  },
});

/* ---------- 3 · Kathete ---------- */
STATIONEN.push({
  id: "p-kathete", titel: "Eine Kathete berechnen", ziel: 4,
  vor: [
    { t: `Ist die Hypotenuse bekannt und eine Kathete gesucht, stellst du den Satz um: <span class="m">a² = c² − b²</span>.`,
      v: () => dreieck({ farbe: { a: "a", c: "c" }, seiten: { a: "a = ?", b: "b", c: "c" }, ohneNamen: true }) },
    { t: `Beispiel: Hypotenuse 13 cm, Kathete 5 cm. <span class="m">a² = 13² − 5² = 169 − 25 = 144</span>, also <span class="m">a = 12 cm</span>.`,
      v: () => rechenweg([["a² = c² − b²", ""], ["a² = 169 − 25 = 144", ""], ["a = √144 = 12 cm", ""]]),
      f: { q: "Hypotenuse 10 cm, Kathete 6 cm. Welche Rechnung liefert die andere Kathete?", o: [
        { t: "√(100 − 36)", ok: true, w: "√64 = 8 cm." },
        { t: "√(100 + 36)", w: "Dann käme eine Kathete heraus, die länger als die Hypotenuse ist. Bei einer Kathete wird subtrahiert." },
        { t: "10 − 6", w: "Erst quadrieren, dann subtrahieren, dann die Wurzel ziehen." }] } },
    { t: `Probe mit Augenmaß: Eine Kathete ist immer kürzer als die Hypotenuse. Kommt etwas Längeres heraus, hast du addiert statt subtrahiert.`,
      v: () => gross(`Kathete &lt; Hypotenuse`) },
    { t: `Die Höhe teilt ein gleichschenkliges Dreieck in zwei rechtwinklige Dreiecke. Hypotenuse ist der Schenkel s, eine Kathete die <b>halbe</b> Basis: <span class="m">h = √(s² − (g/2)²)</span>.`,
      v: () => giebelBild(5, 8, "s = 5", "g = 8", "h", "4") },
  ],
  merke: `<b>a² = c² − b²</b>: Hypotenuse zum Quadrat minus die bekannte Kathete zum Quadrat, dann die Wurzel.`,
  stolper: `Bei einer Kathete wird subtrahiert. Und im gleichschenkligen Dreieck rechnest du mit der halben Basis.`,
  neu() {
    const art = wahl(["abc", "benannt", "benannt", "gleichschenklig", "gleichseitig"]);
    if (art === "gleichschenklig") {
      let s, g; do { s = zufall(5, 20); g = zufall(4, 30); } while (g >= 2 * s - 1 || g % 2);
      const h = Math.sqrt(s * s - (g * g) / 4), zelt = Math.random() < 0.4;
      const html = zelt
        ? `<p>Die Vorderseite eines Zeltes ist ein gleichschenkliges Dreieck: Die schrägen Seiten sind je ${s} dm lang, unten ist das Zelt ${g} dm breit. Wie hoch ist das Zelt? Runde auf eine Stelle nach dem Komma.</p>`
        : `<p>Ein gleichschenkliges Dreieck hat die Schenkel s = ${s} cm und die Basis g = ${g} cm. Berechne die Höhe h auf die Basis. Runde auf eine Stelle nach dem Komma.</p>`;
      const e = zelt ? "dm" : "cm";
      return {
        html, geschichte: zelt ? "zelt" : "gleichschenklig", bild: giebelBild(s, g, `${s} ${e}`, `${g} ${e}`, "h", ""),
        felder: [F("halb", `halbe Basis in ${e}`, g / 2, EX, [{ wert: g, text: "Die Höhe teilt die Basis in zwei gleiche Teile. Gesucht ist die Hälfte." }]),
          F("h", `Höhe h in ${e}`, h, Number.isInteger(rd(h)) ? EX : L1, [
            { wert: Math.sqrt(Math.max(0, s * s - g * g)), text: `Die Kathete im Teildreieck ist die halbe Basis, ${g / 2} ${e}, nicht ${g} ${e}.` },
            ...fallenKat(s, g / 2)])],
        tipps: ["Die Höhe teilt das Dreieck in zwei rechtwinklige Dreiecke. Hypotenuse ist der Schenkel.", `h² = ${s}² − ${g / 2}²`],
        loesung: rechenweg([[`h² = ${s}² − ${g / 2}²`, "halbe Basis"], [`h² = ${s * s} − ${(g * g) / 4} = ${s * s - (g * g) / 4}`, ""], [`h = √${s * s - (g * g) / 4} ≈ <b>${k1(h)} ${e}</b>`, ""]]),
        sok: { v: "schenkel", s, g, e, zelt },
      };
    }
    if (art === "gleichseitig") {
      const s = zufall(2, 15) * 2, h = (s * Math.sqrt(3)) / 2;
      return {
        html: `<p>Ein gleichseitiges Dreieck hat die Seitenlänge ${s} cm. Berechne seine Höhe. Runde auf eine Stelle nach dem Komma.</p>`, geschichte: "gleichseitig",
        bild: giebelBild(s, s, `${s} cm`, `${s} cm`, "h", `${s / 2} cm`),
        felder: [F("h", "Höhe in cm", h, L1, [{ wert: Math.sqrt(s * s - (s * s) / 4) * 2, text: "Das ist doppelt so viel. Ziehe die Wurzel aus s² − (s/2)²." }, { wert: Math.sqrt(s * s + (s * s) / 4), text: "Die Höhe ist eine Kathete, kürzer als die Seite. Hier wird subtrahiert." }, { wert: s - s / 2, text: "Seiten subtrahieren reicht nicht. Erst quadrieren, dann subtrahieren, dann die Wurzel ziehen." }, { wert: (s * s * 3) / 4, text: "Das ist h². Ziehe noch die Wurzel." }, { wert: 0, text: "Die Kathete im Teildreieck ist die halbe Seite." }])],
        tipps: ["Die Höhe halbiert die Grundseite. Hypotenuse ist eine Seite des Dreiecks.", `h² = ${s}² − ${s / 2}²`],
        loesung: rechenweg([[`h² = ${s}² − ${s / 2}² = ${s * s} − ${(s * s) / 4} = ${(s * s * 3) / 4}`, ""], [`h = √${(s * s * 3) / 4} ≈ <b>${k1(h)} cm</b>`, ""]]),
        sok: { v: "seitig", s },
      };
    }
    let H, k;
    if (Math.random() < 0.45) { const t = wahl(TRIPEL); H = t[2]; k = t[zufall(0, 1)]; }
    else { H = zufall(6, 25); k = zufall(2, H - 2); }
    const x = Math.sqrt(H * H - k * k), exakt = Number.isInteger(rd(x));
    const namen = art === "benannt" ? (() => { const n = [...wahl(NAMEN.slice(1))], r = zufall(0, 2); return [n[(r + 1) % 3], n[(r + 2) % 3], n[r]]; })() : NAMEN[0];
    const [sx, sk, sh] = namen.map((y) => y.toLowerCase());
    const runde = exakt ? "" : " Runde auf eine Stelle nach dem Komma.";
    const html = art === "benannt"
      ? `<p>Im Dreieck ${[...namen].sort().join("")} liegt der rechte Winkel bei ${namen[2]}. Es gilt ${sh} = ${H} cm und ${sk} = ${k} cm. Berechne ${sx}.${runde}</p>`
      : `<p>Im Dreieck ABC liegt der rechte Winkel bei C. Die Hypotenuse ist c = ${H} cm lang, die Kathete b = ${k} cm. Berechne die Kathete a.${runde}</p>`;
    return {
      html, geschichte: art + (exakt ? "-exakt" : ""),
      bild: dreieck({ namen, k: x / k, fx: Math.random() < 0.5, farbe: { a: "a", c: "c" }, seiten: { a: `${sx} = ?`, b: `${sk} = ${k} cm`, c: `${sh} = ${H} cm` } }),
      felder: [F("x", `${sx} in cm`, x, exakt ? EX : L1, fallenKat(H, k))],
      tipps: [`Die Hypotenuse ist ${sh}, sie liegt dem rechten Winkel bei ${namen[2]} gegenüber.`, `${sx}² = ${sh}² − ${sk}² = ${H * H} − ${k * k}`],
      loesung: rechenweg([[`${sx}² = ${sh}² − ${sk}²`, ""], [`${sx}² = ${H * H} − ${k * k} = ${H * H - k * k}`, ""], [`${sx} = √${H * H - k * k} ${exakt ? "=" : "≈"} <b>${k1(x)} cm</b>`, ""]]),
      sok: { v: "kat", H, k, namen, exakt, benannt: art === "benannt" },
    };
  },
});

/* ---------- 4 · Rechtwinklig oder nicht? ---------- */
/* drei Seiten: rechtwinklig (Tripel · f) oder knapp daneben */
function dreiSeiten() {
  const [a, b, c] = wahl(TRIPEL.slice(0, 9)), f = wahl([1, 1, 2, 3]);
  let s = [a * f, b * f, c * f], recht = true;
  if (Math.random() < 0.5) {
    recht = false;
    const i = zufall(0, 2), d = wahl([-2, -1, 1, 2]);
    s[i] += d;
    const t = [...s].sort((x, y) => x - y);
    if (t[0] * t[0] + t[1] * t[1] === t[2] * t[2] || t[0] + t[1] <= t[2]) return dreiSeiten();
  }
  return { s, recht };
}
STATIONEN.push({
  id: "p-pruefen", titel: "Rechtwinklig oder nicht?", ziel: 4,
  vor: [
    { t: `Der Satz gilt auch umgekehrt: Gilt für die drei Seiten eines Dreiecks <span class="m">a² + b² = c²</span>, dann ist das Dreieck rechtwinklig. Der rechte Winkel liegt der längsten Seite c gegenüber.`,
      v: () => seitenBild(3, 4, 5, ["3", "4", "5"]) },
    { t: `So prüfst du: Die beiden kürzeren Seiten quadrieren und addieren, die längste quadrieren, vergleichen. Bei 5, 12 und 13: <span class="m">25 + 144 = 169 = 13²</span>. Rechtwinklig.`,
      v: () => rechenweg([["5² + 12² = 25 + 144 = 169", "die beiden kürzeren"], ["13² = 169", "die längste"], ["169 = 169: rechtwinklig", ""]]) },
    { t: `Bei 6, 7 und 9: <span class="m">36 + 49 = 85</span>, aber <span class="m">9² = 81</span>. Nicht rechtwinklig.`,
      v: () => seitenBild(6, 7, 9, ["6", "7", "9"]),
      f: { q: "Ist ein Dreieck mit den Seiten 8, 15 und 17 rechtwinklig?", o: [
        { t: "ja", ok: true, w: "64 + 225 = 289 = 17²." },
        { t: "nein", w: "Rechne nach: 8² + 15² = 64 + 225 = 289, und 17² = 289." }] } },
    { t: `Zahlen wie 3, 4, 5 oder 5, 12, 13 heißen <b>pythagoreische Tripel</b>. Ihre Vielfachen passen auch: 6, 8, 10. Mit einer Schnur mit 12 gleichen Abständen steckten schon Baumeister rechte Winkel ab.`,
      v: () => gross(`3, 4, 5 &nbsp;▸&nbsp; 6, 8, 10 &nbsp;▸&nbsp; 9, 12, 15`) },
  ],
  merke: `Prüfen: <b>kürzere² + kürzere² = längste²?</b> Gleich: rechtwinklig, der rechte Winkel liegt der längsten Seite gegenüber.`,
  stolper: `Die längste Seite muss die Hypotenuse sein. Wer eine andere Seite als c nimmt, prüft das Falsche.`,
  neu() {
    const art = wahl(["pruef", "pruef", "pruef", "ecke", "beet"]);
    const JN = ["ja, rechtwinklig", "nein, nicht rechtwinklig"];
    if (art === "beet") {
      const D = wahl([
        { n: "beet", satz: (l, b, m) => `Herr Kaya legt ein rechteckiges Beet an: ${kz(l, 1)} m lang und ${kz(b, 1)} m breit. Er misst die Diagonale und kommt auf ${kz(m, 1)} m.`, frage: "Ist die Ecke ein rechter Winkel?", e: "m" },
        { n: "tisch", satz: (l, b, m) => `Eine Tischplatte soll ${l} cm lang und ${b} cm breit sein. Die Schreinerin misst die Diagonale: ${kz(m, 1)} cm.`, frage: "Hat sie rechtwinklig gesägt?", e: "cm" },
        { n: "feld", satz: (l, b, m) => `Für ein Kleinfeld werden die Ecken abgesteckt: ${l} m lang, ${b} m breit. Die Diagonale misst ${kz(m, 1)} m.`, frage: "Ist die Ecke rechtwinklig?", e: "m" },
      ]);
      let l, b;
      if (D.n === "beet") { l = zufall(30, 90) / 10; b = zufall(15, Math.round(l * 10) - 5) / 10; }
      else if (D.n === "tisch") { l = zufall(12, 22) * 10; b = zufall(6, 10) * 10; }
      else { l = zufall(20, 40); b = zufall(12, l - 4); }
      const d = Math.hypot(l, b), recht = Math.random() < 0.5;
      const m = recht ? Math.round(d * 10) / 10 : Math.round((d + wahl([-1, 1]) * (D.e === "m" ? zufall(2, 6) / 10 : zufall(10, 30) / 10)) * 10) / 10;
      return {
        html: `<p>${D.satz(l, b, m)} ${D.frage} Berechne dazu, wie lang die Diagonale bei einem rechten Winkel wäre. Runde auf eine Stelle nach dem Komma.</p>`, geschichte: "beet-" + D.n,
        bild: diagonaleBild(l, b, { b: `${kz(l, 1)} ${D.e}`, h: `${kz(b, 1)} ${D.e}`, d: `${kz(m, 1)} ${D.e}` }),
        felder: [F("d", `Diagonale bei rechtem Winkel (in ${D.e})`, d, L1, fallenHyp(l, b, "die Diagonale"))],
        auswahl: { label: D.frage, optionen: ["ja", "nein"], richtig: recht ? 0 : 1,
          falsch: () => (recht ? `Bei einem rechten Winkel wäre die Diagonale ${k1(d)} ${D.e} lang. Gemessen: ${kz(m, 1)} ${D.e}. Das passt.` : `Bei einem rechten Winkel wäre die Diagonale ${k1(d)} ${D.e} lang. Gemessen wurden ${kz(m, 1)} ${D.e}. Das passt nicht.`) },
        tipps: ["Die Diagonale teilt das Rechteck in zwei rechtwinklige Dreiecke. Sie ist die Hypotenuse.", `d² = ${kz(l, 1)}² + ${kz(b, 1)}²`],
        loesung: rechenweg([[`d = √(${kz(l, 1)}² + ${kz(b, 1)}²) ≈ ${k1(d)} ${D.e}`, "bei rechtem Winkel"], [`gemessen: ${kz(m, 1)} ${D.e}`, ""], [`<b>${recht ? "ja, rechtwinklig" : "nein, nicht rechtwinklig"}</b>`, ""]]),
        sok: { v: "beet", l, b, m, recht, e: D.e, ding: D.n },
      };
    }
    const { s, recht } = dreiSeiten();
    const t = [...s].sort((x, y) => x - y), [x, y, z] = t;
    const sum = x * x + y * y;
    const felder = [
      F("s", "kürzere² + kürzere²", sum, EX, [
        { wert: x * x + z * z, text: `Du hast die längste Seite ${z} mitgenommen. Addiert werden die Quadrate der beiden kürzeren Seiten: ${x} und ${y}.` },
        { wert: y * y + z * z, text: `Du hast die längste Seite ${z} mitgenommen. Addiert werden die Quadrate der beiden kürzeren Seiten: ${x} und ${y}.` },
        { wert: x + y, text: "Erst quadrieren, dann addieren." },
        { wert: 2 * x + 2 * y, text: "Quadrieren heißt mit sich selbst malnehmen, nicht verdoppeln." }]),
      F("z", "längste²", z * z, EX, [
        { wert: 2 * z, text: "Quadrieren heißt mit sich selbst malnehmen, nicht verdoppeln." },
        { wert: x * x, text: `Das ist nicht die längste Seite. Die längste ist ${z}.` },
        { wert: y * y, text: `Das ist nicht die längste Seite. Die längste ist ${z}.` }]),
    ];
    if (art === "ecke") {
      if (!recht) return STATIONEN.find((q) => q.id === "p-pruefen").neu();
      const ecken = wahl(NAMEN), seitenNamen = ecken.map((e) => e.toLowerCase());
      const zuord = {}; seitenNamen.forEach((n, i) => (zuord[n] = s[i]));
      const iz = s.indexOf(z);
      return {
        html: `<p>Im Dreieck ${ecken.join("")} gilt ${seitenNamen.map((n, i) => `${n} = ${s[i]} cm`).join(", ")}. Das Dreieck ist rechtwinklig. An welcher Ecke liegt der rechte Winkel? Rechne zur Kontrolle die Probe.</p>`, geschichte: "ecke",
        bild: seitenBild(t[0] === s[(iz + 1) % 3] ? t[0] : t[1], t[0] === s[(iz + 1) % 3] ? t[1] : t[0], z, [`${seitenNamen[(iz + 1) % 3]} = ${s[(iz + 1) % 3]}`, `${seitenNamen[(iz + 2) % 3]} = ${s[(iz + 2) % 3]}`, `${seitenNamen[iz]} = ${z}`]),
        felder,
        auswahl: { label: "Der rechte Winkel liegt bei", optionen: ecken, richtig: iz,
          falsch: (i) => `Der rechte Winkel liegt der längsten Seite gegenüber. Die längste Seite ist ${seitenNamen[iz]} = ${z} cm, gegenüber liegt ${ecken[iz]}, nicht ${ecken[i]}.` },
        tipps: [`Die längste Seite ist ${seitenNamen[iz]} = ${z} cm. Sie ist die Hypotenuse.`, `${x}² + ${y}² = ${sum} und ${z}² = ${z * z}`],
        loesung: rechenweg([[`${x}² + ${y}² = ${sum}`, ""], [`${z}² = ${z * z}`, "gleich"], [`rechter Winkel gegenüber ${seitenNamen[iz]}: bei <b>${ecken[iz]}</b>`, ""]]),
        sok: { v: "ecke", s, ecken },
      };
    }
    return {
      html: `<p>Ein Dreieck hat die Seiten ${s[0]} cm, ${s[1]} cm und ${s[2]} cm. Ist es rechtwinklig? Rechne die Probe mit dem Satz des Pythagoras.</p>`, geschichte: "pruef-" + (recht ? "ja" : "nein"),
      bild: seitenBild(x, y, z, [String(x), String(y), String(z)]),
      felder,
      auswahl: { label: "Ist das Dreieck rechtwinklig?", optionen: JN, richtig: recht ? 0 : 1,
        falsch: () => (recht ? `${x}² + ${y}² = ${sum} und ${z}² = ${z * z}. Beide sind gleich: rechtwinklig.` : `${x}² + ${y}² = ${sum}, aber ${z}² = ${z * z}. Das ist nicht gleich.`) },
      tipps: [`Die längste Seite ist ${z} cm. Nur sie kann die Hypotenuse sein.`, `${x}² + ${y}² = ? und ${z}² = ?`],
      loesung: rechenweg([[`${x}² + ${y}² = ${x * x} + ${y * y} = ${sum}`, ""], [`${z}² = ${z * z}`, ""], [`${sum} ${recht ? "=" : "≠"} ${z * z}: <b>${recht ? "rechtwinklig" : "nicht rechtwinklig"}</b>`, ""]]),
      sok: { v: "pruef", s, recht },
    };
  },
});

/* ---------- 5 · Sachaufgaben ---------- */
STATIONEN.push({
  id: "p-sach", titel: "Sachaufgaben", ziel: 4,
  vor: [
    { t: `In Sachaufgaben steckt das rechtwinklige Dreieck oft versteckt: Leiter, Wand und Boden. Erst skizzieren, den rechten Winkel markieren, dann die Hypotenuse suchen. Hier ist es die Leiter.`,
      v: () => leiterBild(1.5, 4.7, { L: "Leiter 5 m", x: "1,5 m", h: "h" }) },
    { t: `<b>Abstand zweier Punkte</b>: Waagerecht und senkrecht zu einem Steigungsdreieck ergänzen. Von A(1 | 2) nach B(5 | 5) geht es 4 nach rechts und 3 nach oben: <span class="m">AB = √(16 + 9) = 5</span>.`,
      v: () => koordBild([1, 2], [5, 5]) },
    { t: `<b>Raumdiagonale</b> im Quader: zweimal Pythagoras. Erst die Diagonale e des Bodens, dann mit der Höhe die Raumdiagonale: <span class="m">d = √(e² + h²) = √(a² + b² + h²)</span>.`,
      v: () => quaderBild(4, 3, 2.4, { l: "a", b: "b", h: "h", e: "e", d: "d" }) },
    { t: `Bildschirme misst man über die Diagonale, in Zoll: <span class="m">1 Zoll = 2,54 cm</span>.`,
      v: () => diagonaleBild(16, 9, { b: "Breite", h: "Höhe", d: "Diagonale" }, { tv: true }),
      f: { q: "Ein Bildschirm hat 50 Zoll Diagonale. Wie viele Zentimeter sind das?", o: [
        { t: "127 cm", ok: true, w: "50 · 2,54 = 127." },
        { t: "19,7 cm", w: "Das ist geteilt. Von Zoll nach Zentimeter wird mit 2,54 malgenommen." },
        { t: "52,54 cm", w: "Umrechnen heißt malnehmen, nicht addieren." }] } },
  ],
  merke: `Skizze ▸ rechten Winkel suchen ▸ Hypotenuse benennen ▸ Hypotenuse gesucht: addieren, Kathete gesucht: subtrahieren ▸ Wurzel ▸ Antwortsatz.`,
  stolper: `Erst alle Längen in dieselbe Einheit umrechnen. Und beim Satteldach reicht ein Sparren nur bis zur Mitte.`,
  neu() {
    const art = wahl(["leiter", "leiter", "bildschirm", "dach", "rampe", "abstand", "abstand", "quader", "acker"]);
    if (art === "leiter") {
      const L = wahl([3, 3.5, 4, 4.5, 5, 6, 7, 8]), fall = wahl(["hoch", "hoch", "fuss", "laenge"]);
      const x = zufall(6, Math.round(L * 3)) / 10, h = Math.round(Math.sqrt(L * L - x * x) * 10) / 10;
      if (fall === "laenge") {
        const LL = Math.hypot(x, h);
        return {
          html: `<p>Eine Leiter soll an einer Wand ${kz(h, 1)} m hoch reichen. Ihr Fuß steht ${kz(x, 1)} m von der Wand entfernt. Wie lang muss die Leiter sein? Runde auf eine Stelle nach dem Komma.</p>`, geschichte: "leiter-laenge",
          bild: leiterBild(x, h, { L: "Leiter ?", x: `${kz(x, 1)} m`, h: `${kz(h, 1)} m` }),
          felder: [F("x", "Länge der Leiter in m", LL, L1, fallenHyp(x, h, "die Leiter"))],
          tipps: ["Die Leiter liegt dem rechten Winkel zwischen Wand und Boden gegenüber: Sie ist die Hypotenuse.", `L² = ${kz(x, 1)}² + ${kz(h, 1)}²`],
          loesung: rechenweg([[`L² = ${kz(x, 1)}² + ${kz(h, 1)}² = ${kz(x * x + h * h, 2)}`, ""], [`L = √${kz(x * x + h * h, 2)} ≈ <b>${k1(LL)} m</b>`, ""]]),
          sok: { v: "leiter", fall, L: rd(LL), x, h },
        };
      }
      const hoch = fall === "hoch", gesucht = hoch ? Math.sqrt(L * L - x * x) : Math.sqrt(L * L - h * h), bek = hoch ? x : h;
      return {
        html: hoch
          ? `<p>Eine ${kz(L, 1)} m lange Leiter lehnt an einer Hauswand. Ihr Fuß steht ${kz(x, 1)} m von der Wand entfernt. Wie hoch reicht die Leiter? Runde auf eine Stelle nach dem Komma.</p>`
          : `<p>Eine ${kz(L, 1)} m lange Leiter lehnt an einer Wand und reicht ${kz(h, 1)} m hoch. Wie weit steht ihr Fuß von der Wand entfernt? Runde auf eine Stelle nach dem Komma.</p>`,
        geschichte: "leiter-" + fall,
        bild: leiterBild(x, h, { L: `Leiter ${kz(L, 1)} m`, x: hoch ? `${kz(x, 1)} m` : "x = ?", h: hoch ? "h = ?" : `${kz(h, 1)} m` }),
        felder: [F("x", hoch ? "Höhe in m" : "Abstand in m", gesucht, L1, fallenKat(L, bek))],
        tipps: ["Die Leiter ist die Hypotenuse. Gesucht ist eine Kathete.", `${hoch ? "h" : "x"}² = ${kz(L, 1)}² − ${kz(bek, 1)}²`],
        loesung: rechenweg([[`${hoch ? "h" : "x"}² = ${kz(L, 1)}² − ${kz(bek, 1)}² = ${kz(L * L - bek * bek, 2)}`, ""], [`${hoch ? "h" : "x"} = √${kz(L * L - bek * bek, 2)} ≈ <b>${k1(gesucht)} m</b>`, ""]]),
        sok: { v: "leiter", fall, L, x, h },
      };
    }
    if (art === "bildschirm") {
      const Z = wahl([24, 27, 32, 43, 50, 55, 65]), dcm = Z * 2.54;
      const b = Math.round((dcm * 16) / Math.sqrt(337)), h = Math.round((dcm * 9) / Math.sqrt(337));
      const d = Math.hypot(b, h), zoll = Math.round(d / 2.54), ding = Z <= 27 ? "Ein Computerbildschirm" : "Ein Fernseher";
      return {
        html: `<p>${ding} hat ein Bild im Format 16 : 9, das ${b} cm breit und ${h} cm hoch ist. Wie lang ist die Bilddiagonale? Wie viel Zoll sind das (1 Zoll = 2,54 cm)? Runde die Diagonale auf eine Stelle, die Zoll auf ganze Zahlen.</p>`, geschichte: "bildschirm-" + (Z <= 27 ? "pc" : "tv"),
        bild: diagonaleBild(b, h, { b: `${b} cm`, h: `${h} cm`, d: "d = ?" }, { tv: true }),
        felder: [F("d", "Diagonale in cm", d, L1, fallenHyp(b, h, "die Diagonale")),
          F("z", "Diagonale in Zoll", zoll, EX, [{ wert: Math.round(d * 2.54), text: "Von Zentimeter nach Zoll wird durch 2,54 geteilt, nicht malgenommen." }, { wert: Math.round((b + h) / 2.54), text: "Umgerechnet wird die Diagonale, nicht Breite plus Höhe." }, { wert: Math.round(d), text: "Das sind noch Zentimeter. Teile durch 2,54." }])],
        tipps: ["Die Diagonale teilt das Rechteck in zwei rechtwinklige Dreiecke. Sie ist die Hypotenuse.", `d² = ${b}² + ${h}², dann d : 2,54`],
        loesung: rechenweg([[`d = √(${b}² + ${h}²) = √${b * b + h * h} ≈ <b>${k1(d)} cm</b>`, ""], [`${k1(d)} : 2,54 ≈ <b>${zoll} Zoll</b>`, ""]]),
        sok: { v: "bildschirm", b, h, Z },
      };
    }
    if (art === "dach") {
      const B = zufall(4, 7) * 2, H = zufall(20, 50) / 10, s = Math.sqrt((B / 2) ** 2 + H * H);
      return {
        html: `<p>Ein Haus ist ${B} m breit und hat ein Satteldach. Der First liegt ${kz(H, 1)} m über dem Dachboden, genau in der Mitte. Wie lang ist ein Dachsparren vom First bis zur Traufkante? Runde auf eine Stelle nach dem Komma.</p>`, geschichte: "dach",
        bild: dachBild(B, H, { B: `${B} m`, H: `${kz(H, 1)} m`, s: "s = ?" }),
        felder: [F("halb", "halbe Hausbreite in m", B / 2, EX, [{ wert: B, text: "Der Sparren reicht nur bis zur Mitte. Die Kathete ist die halbe Breite." }]),
          F("s", "Sparren in m", s, L1, [{ wert: Math.hypot(B, H), text: `Der Sparren reicht nur bis zur Mitte. Rechne mit der halben Breite: ${B / 2} m.` }, ...fallenHyp(B / 2, H, "der Sparren")])],
        tipps: ["Die Höhe steht in der Mitte senkrecht. Links und rechts entsteht je ein rechtwinkliges Dreieck.", `s² = ${B / 2}² + ${kz(H, 1)}²`],
        loesung: rechenweg([[`halbe Breite: ${B} : 2 = ${B / 2} m`, ""], [`s² = ${B / 2}² + ${kz(H, 1)}² = ${kz((B / 2) ** 2 + H * H, 2)}`, ""], [`s ≈ <b>${k1(s)} m</b>`, ""]]),
        sok: { v: "dach", B, H },
      };
    }
    if (art === "rampe") {
      if (Math.random() < 0.5) {
        const L = zufall(25, 45) / 10, h = zufall(6, 14) / 10, w = Math.sqrt(L * L - h * h);
        return {
          html: `<p>Die schräge Fahrfläche einer Skaterrampe ist ${kz(L, 1)} m lang, die Rampe ist ${kz(h, 1)} m hoch. Wie lang ist die Rampe am Boden? Runde auf zwei Stellen nach dem Komma.</p>`, geschichte: "rampe-skate",
          bild: rampeBild(w, h, { w: "w = ?", h: `${kz(h, 1)} m`, L: `${kz(L, 1)} m` }),
          felder: [F("w", "Länge am Boden in m", w, L2, fallenKat(L, h))],
          tipps: ["Die Fahrfläche liegt dem rechten Winkel gegenüber: Sie ist die Hypotenuse.", `w² = ${kz(L, 1)}² − ${kz(h, 1)}²`],
          loesung: rechenweg([[`w² = ${kz(L, 1)}² − ${kz(h, 1)}² = ${kz(L * L - h * h, 2)}`, ""], [`w ≈ <b>${k2(w)} m</b>`, ""]]),
          sok: { v: "skate", L, h },
        };
      }
      const hcm = zufall(3, 8) * 6, w = Math.round(hcm / 6) , L = Math.hypot(w, hcm / 100);
      return {
        html: `<p>Eine Rollstuhlrampe überwindet ${hcm} cm Höhe auf ${w} m waagerechter Strecke. Wie lang ist die schräge Fläche? Rechne in Metern und runde auf zwei Stellen nach dem Komma.</p>`, geschichte: "rampe-rollstuhl",
        bild: rampeBild(w, hcm / 100, { w: `${w} m`, h: `${hcm} cm`, L: "L = ?" }),
        felder: [F("L", "schräge Fläche in m", L, L2, [{ wert: Math.hypot(w, hcm), text: `Erst die Einheiten angleichen: ${hcm} cm = ${kz(hcm / 100, 2)} m.` }, ...fallenHyp(w, hcm / 100, "die schräge Fläche")])],
        tipps: [`Erst umrechnen: ${hcm} cm = ${kz(hcm / 100, 2)} m.`, `L² = ${w}² + ${kz(hcm / 100, 2)}²`],
        loesung: rechenweg([[`${hcm} cm = ${kz(hcm / 100, 2)} m`, ""], [`L² = ${w}² + ${kz(hcm / 100, 2)}² = ${kz(w * w + (hcm / 100) ** 2, 4)}`, ""], [`L ≈ <b>${k2(L)} m</b>`, ""]]),
        sok: { v: "rollstuhl", hcm, w },
      };
    }
    if (art === "abstand") {
      let A, B; do { A = [zufall(-5, 6), zufall(-4, 6)]; B = [zufall(-5, 7), zufall(-4, 7)]; } while (A[0] === B[0] || A[1] === B[1] || Math.abs(A[0] - B[0]) + Math.abs(A[1] - B[1]) < 4);
      if (A[0] > B[0]) [A, B] = [B, A];
      const dx = B[0] - A[0], dy = Math.abs(B[1] - A[1]), d = Math.hypot(dx, dy), exakt = Number.isInteger(rd(d));
      const P = (Q) => `(${String(Q[0]).replace("-", "−")} | ${String(Q[1]).replace("-", "−")})`;
      return {
        html: `<p>Berechne den Abstand der Punkte <b>A${P(A)}</b> und <b>B${P(B)}</b>. Bestimme dazu erst, wie weit es waagerecht und senkrecht ist.${exakt ? "" : " Runde den Abstand auf eine Stelle nach dem Komma."}</p>`, geschichte: "abstand" + (exakt ? "-exakt" : ""),
        bild: koordBild(A, B),
        felder: [
          F("dx", "waagerecht (Längeneinheiten)", dx, EX, A[0] < 0 ? [{ wert: Math.abs(B[0] + A[0]), text: `Der Abstand ist x von B minus x von A: ${mz(B[0])} − ${kl(A[0])} = ${dx}. Minus und Minus ergibt Plus.` }] : []),
          F("dy", "senkrecht (Längeneinheiten)", dy, EX, Math.min(A[1], B[1]) < 0 ? [{ wert: Math.abs(B[1] + A[1]), text: `Der Abstand ist der Unterschied der y-Werte: ${mz(Math.max(A[1], B[1]))} − ${kl(Math.min(A[1], B[1]))} = ${dy}. Minus und Minus ergibt Plus.` }] : []),
          F("d", "Abstand AB", d, exakt ? EX : L1, fallenHyp(dx, dy, "der Abstand")),
        ],
        tipps: ["Zeichne das Steigungsdreieck: waagerecht von A, dann senkrecht bis B. Die Strecke AB ist die Hypotenuse.", `AB² = ${dx}² + ${dy}²`],
        loesung: rechenweg([[`waagerecht: ${mz(B[0])} − ${kl(A[0])} = ${dx}`, ""], [`senkrecht: ${mz(Math.max(A[1], B[1]))} − ${kl(Math.min(A[1], B[1]))} = ${dy}`, ""], [`AB = √(${dx * dx} + ${dy * dy}) = √${dx * dx + dy * dy} ${exakt ? "=" : "≈"} <b>${k1(d)}</b>`, ""]]),
        sok: { v: "abstand", A, B },
      };
    }
    if (art === "quader") {
      const D = wahl([
        { n: "karton", ding: "Ein Umzugskarton", e: "cm", l: [40, 70], b: [25, 45], h: [25, 45], stab: "eine Gardinenstange" },
        { n: "schrank", ding: "Ein Schrankfach", e: "cm", l: [60, 100], b: [35, 60], h: [30, 50], stab: "ein Besenstiel" },
        { n: "kiste", ding: "Eine Holzkiste", e: "cm", l: [30, 60], b: [20, 40], h: [20, 40], stab: "ein Stab" },
      ]);
      const l = zufall(D.l[0], D.l[1]), b = zufall(D.b[0], Math.min(D.b[1], l)), h = zufall(D.h[0], D.h[1]);
      const e = Math.hypot(l, b), d = Math.hypot(l, b, h), passt = Math.random() < 0.5;
      const stab = passt ? Math.floor(d) - zufall(2, 8) : Math.ceil(d) + zufall(2, 8);
      return {
        html: `<p>${D.ding} ist innen ${l} cm lang, ${b} cm breit und ${h} cm hoch. Passt ${D.stab} mit ${stab} cm Länge schräg hinein? Berechne dazu die Diagonale des Bodens und die Raumdiagonale. Runde auf eine Stelle nach dem Komma.</p>`, geschichte: "quader-" + D.n,
        bild: quaderBild(l, b, h, { l: `${l} cm`, b: `${b} cm`, h: `${h} cm`, e: "e", d: "d" }),
        felder: [F("e", "Bodendiagonale e in cm", e, L1, fallenHyp(l, b, "die Bodendiagonale")),
          F("d", "Raumdiagonale d in cm", d, L1, [{ wert: e, text: "Das ist erst die Diagonale des Bodens. Mit der Höhe folgt die Raumdiagonale: d² = e² + h²." }, { wert: e + h, text: "Auch hier gilt Pythagoras: d² = e² + h². Nicht addieren." }, { wert: l + b + h, text: "Längen addieren geht nicht. Quadrieren, addieren, Wurzel ziehen." }, { wert: Math.sqrt(Math.abs(e * e - h * h)), text: "Die Raumdiagonale ist die Hypotenuse: e² und h² werden addiert." }])],
        auswahl: { label: `Passt der Stab (${stab} cm) hinein?`, optionen: ["ja", "nein"], richtig: passt ? 0 : 1,
          falsch: () => (passt ? `Die Raumdiagonale ist ${k1(d)} cm lang, länger als ${stab} cm. Schräg passt der Stab hinein.` : `Die Raumdiagonale ist nur ${k1(d)} cm lang, der Stab ${stab} cm. Er passt nicht.`) },
        tipps: ["Erst die Bodendiagonale: e² = Länge² + Breite².", `Dann d² = e² + h² = ${l * l + b * b} + ${h * h}`],
        loesung: rechenweg([[`e = √(${l}² + ${b}²) = √${l * l + b * b} ≈ ${k1(e)} cm`, ""], [`d = √(${l * l + b * b} + ${h}²) = √${l * l + b * b + h * h} ≈ ${k1(d)} cm`, ""], [`${stab} cm ${passt ? "&lt;" : "&gt;"} ${k1(d)} cm: <b>${passt ? "passt" : "passt nicht"}</b>`, ""]]),
        sok: { v: "quader", l, b, h, stab },
      };
    }
    const l = zufall(6, 18) * 10, b = zufall(3, Math.floor(l / 10) - 1) * 10, d = Math.hypot(l, b), spar = l + b - d;
    const ort = wahl(["einen rechteckigen Sportplatz", "eine rechteckige Wiese", "einen rechteckigen Schulhof"]);
    return {
      html: `<p>Mia läuft über ${ort}, der ${l} m lang und ${b} m breit ist, von einer Ecke zur gegenüberliegenden: einmal am Rand entlang, einmal quer. Wie lang ist der Weg quer? Wie viele Meter spart sie? Runde auf eine Stelle nach dem Komma.</p>`, geschichte: "acker",
      bild: diagonaleBild(l, b, { b: `${l} m`, h: `${b} m`, d: "quer" }, { umweg: true }),
      felder: [F("d", "Weg quer in m", d, L1, fallenHyp(l, b, "der Weg quer")),
        { ...F("s", "Ersparnis in m", spar, 0.11, [{ wert: l + b, text: `Das ist der Weg am Rand. Die Ersparnis ist der Unterschied: ${l + b} m minus der Weg quer.` }, { wert: d, text: "Das ist der Weg quer. Gefragt ist der Unterschied zum Weg am Rand." }]) }],
      tipps: ["Der Weg quer ist die Diagonale, also die Hypotenuse.", `Am Rand: ${l} + ${b} = ${l + b} m. Quer: √(${l}² + ${b}²).`],
      loesung: rechenweg([[`quer: √(${l}² + ${b}²) = √${l * l + b * b} ≈ ${k1(d)} m`, ""], [`am Rand: ${l} + ${b} = ${l + b} m`, ""], [`gespart: ${l + b} − ${k1(d)} ≈ <b>${k1(spar)} m</b>`, ""]]),
      sok: { v: "acker", l, b },
    };
  },
});

/* ---------- 6 · Mix ---------- */
STATIONEN.push({
  id: "p-mix", titel: "Gemischte Aufgaben", ziel: 8,
  merke: `Erst klären: Wo ist der rechte Winkel, welche Seite ist die Hypotenuse? Hypotenuse gesucht: addieren. Kathete gesucht: subtrahieren. Zum Schluss die Wurzel.`,
  stolper: `Nie die Seiten selbst addieren oder subtrahieren, sondern ihre Quadrate.`,
  neu() {
    const quelle = wahl(["p-wurzel", "p-hypotenuse", "p-hypotenuse", "p-kathete", "p-kathete", "p-pruefen", "p-sach", "p-sach"]);
    const a = STATIONEN.find((s) => s.id === quelle).neu();
    a.herkunft = quelle;
    return a;
  },
});
