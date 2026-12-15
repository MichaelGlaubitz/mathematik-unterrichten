/* ============================================================
   4. Die Stationen · Terme und binomische Formeln (Klasse 8)
   Jede Station: id, titel, vor (Schritte, auf Wunsch mit Frage f),
   merke, stolper, neu() → Aufgabe, ziel (Serie richtig in Folge)
   Terme werden über ihre Zahlen abgefragt: „Zahl vor x²“, „Zahl vor x“,
   „Zahl ohne x“. Ein Glied ist [Zahl, Buchstaben], etwa [−12, "x"] oder
   [9, "xx"] für 9x²; ein Term ist eine Liste von Gliedern.
   sok: die gewürfelten Größen für das Gespräch mit Sokrates
   (public/trainer/sokrates-binomische-formeln.js).
   ============================================================ */
const STATIONEN = [];

const ohneNull = (a, b) => { let x; do x = zufall(a, b); while (x === 0); return x; };
const vzB = (k) => (k < 0 ? "−" : "") + Math.abs(k);               // −3
const klB = (k) => (k < 0 ? `(${vzB(k)})` : String(k));           // (−3)
const sortP = (p) => p.split("").sort().join("");
/* Buchstaben als Potenz: "xx" → x², "xy" → xy */
function potH(p) {
  const n = {};
  for (const c of p) n[c] = (n[c] || 0) + 1;
  return Object.keys(n).sort().map((c) => c + (n[c] === 2 ? "²" : n[c] === 3 ? "³" : "")).join("");
}
/* ein Glied als HTML; erst = ohne Pluszeichen davor */
function gliedH(k, p, erst) {
  const a = Math.abs(k), kern = p ? (a === 1 ? potH(p) : a + potH(p)) : String(a);
  return erst ? (k < 0 ? "−" : "") + kern : ` ${k < 0 ? "−" : "+"} ${kern}`;
}
/* Term aus Gliedern, Nullen fallen weg */
function termH(glieder) {
  let s = "";
  for (const [k, p] of glieder) { if (k === 0) continue; s += gliedH(k, p, !s); }
  return s || "0";
}
const klam = (glieder) => `(${termH(glieder)})`;
/* Glied für Glied malnehmen, ohne zusammenzufassen */
function malT(f1, f2) {
  const z = [];
  for (const [k1, p1] of f1) for (const [k2, p2] of f2) z.push([k1 * k2, sortP(p1 + p2)]);
  return z;
}
/* gleichartige Glieder zusammenfassen, Reihenfolge des ersten Auftretens */
function sammle(glieder) {
  const m = new Map();
  for (const [k, p] of glieder) m.set(p, (m.get(p) || 0) + k);
  return [...m].map(([p, k]) => [k, p]);
}
const koeff = (glieder, p) => glieder.filter((g) => g[1] === p).reduce((s, g) => s + g[0], 0);
/* Fallen, die zufällig die Lösung treffen oder doppelt sind, fallen weg */
const siebBi = (wert, fallen) => fallen.filter((f, i) => f.text && Number.isFinite(f.wert) && Math.abs(f.wert - wert) > 1e-9
  && fallen.findIndex((g) => Math.abs(g.wert - f.wert) < 1e-9) === i);
const FB = (id, label, wert, fallen = []) => ({ id, label, wert, tol: 1e-6, art: "z", fallen: siebBi(wert, fallen) });
const glB = (html) => `<p class="gl">${html}</p>`;
const grossB = (html) => `<div class="gl" style="font-size:1.3em;text-align:center;padding:16px 0">${html}</div>`;
const rechenweg = (zeilen) => `<div class="rweg">${zeilen.map(([g, r], i) => `<div class="rz${i === zeilen.length - 1 ? " neu" : ""}"><span>${g}</span>${r ? `<span class="rnr">${r}</span>` : ""}</div>`).join("")}</div>`;
const HINWEIS_NEG = `<p class="klein leise">Trage nur die Zahlen ein, negative mit Minus, etwa −12.</p>`;
/* Vorzeichenregel als Satz */
function vorzeichen(a, b) {
  const r = `${klB(a)} · ${klB(b)} = ${vzB(a * b)}`;
  if (a < 0 && b < 0) return `Achte auf das Vorzeichen: ${r}. Minus mal Minus ergibt Plus.`;
  if (a < 0 || b < 0) return `Achte auf das Vorzeichen: ${r}. Minus mal Plus ergibt Minus.`;
  return `Achte auf das Vorzeichen: ${r}.`;
}
/* Glied ohne Vorzeichenbetrachtung als Faktor: 3x, x, 2 */
const monoH = (k, p) => gliedH(k, p, true);
const klM = (k, p) => (k < 0 ? `(${monoH(k, p)})` : monoH(k, p));      // Faktor, negativ in Klammern
const qA = (a, v) => (a === 1 ? `${v}²` : `(${a}${v})²`);                  // (3x)², aber x²
/* Felder für einen Term in einer Variablen v: Zahl vor v², vor v, ohne v */
const LBL = { q: (v) => `Zahl vor ${v}²`, l: (v) => `Zahl vor ${v}`, c: (v) => `Zahl ohne ${v}` };

/* ---------- Rechteckmodell ---------- */
/* oben/links: Beschriftungen der Spalten und Zeilen, zellen[i][j]: Text, art[i][j]: fa | fb | fl */
function kasten(oben, links, zellen, art) {
  const C = oben.length, R = links.length, x0 = 76, cw = Math.min(140, 290 / C), ch = 42, y0 = 30;
  let s = `<svg class="fig" viewBox="0 0 380 ${y0 + R * ch + 8}" role="img" aria-label="Rechteckmodell">`;
  oben.forEach((t, j) => { s += `<text x="${(x0 + j * cw + cw / 2).toFixed(1)}" y="20" text-anchor="middle" class="tb">${t}</text>`; });
  links.forEach((t, i) => { s += `<text x="${x0 - 10}" y="${y0 + i * ch + ch / 2 + 5}" text-anchor="end" class="ta">${t}</text>`; });
  for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
    s += `<rect x="${(x0 + j * cw).toFixed(1)}" y="${y0 + i * ch}" width="${cw.toFixed(1)}" height="${ch}" class="${(art && art[i][j]) || "fl"}" style="stroke:var(--text-leise);stroke-width:1.4"/>`;
    s += `<text x="${(x0 + j * cw + cw / 2).toFixed(1)}" y="${y0 + i * ch + ch / 2 + 5}" text-anchor="middle" class="tl">${zellen[i][j]}</text>`;
  }
  return s + `</svg>`;
}
const artVon = (p) => (p.length === 2 && p[0] === p[1] ? "fa" : p.length ? "fb" : "fl");
/* Rechteckmodell zu f1 · f2 */
function kastenZu(f1, f2, leer) {
  return kasten(f2.map(([k, p]) => monoH(k, p)), f1.map(([k, p]) => monoH(k, p)),
    f1.map(([k1, p1]) => f2.map(([k2, p2]) => (leer ? "?" : monoH(k1 * k2, sortP(p1 + p2))))),
    f1.map(([, p1]) => f2.map(([, p2]) => artVon(sortP(p1 + p2)))));
}

/* ---------- 1 · Ausmultiplizieren ---------- */
STATIONEN.push({
  id: "bi-ausmult", titel: "Klammern ausmultiplizieren", ziel: 5,
  vor: [
    { t: `Eine Zahl vor der Klammer wird mit <b>jedem</b> Glied in der Klammer malgenommen: <span class="m">3(2x − 5) = 6x − 15</span>.`,
      v: () => kasten(["2x", "−5"], ["3"], [["6x", "−15"]], [["fb", "fl"]]) },
    { t: `Steht ein x vor der Klammer, entsteht beim ersten Produkt ein x²: <span class="m">x · x = x²</span>. Also <span class="m">2x(3x + 4) = 6x² + 8x</span>.`,
      v: () => kasten(["3x", "4"], ["2x"], [["6x²", "8x"]], [["fa", "fb"]]),
      f: { q: "−4(x − 3) = ?", o: [
        { t: "−4x + 12", ok: true, w: "(−4) · x = −4x und (−4) · (−3) = +12." },
        { t: "−4x − 12", w: "(−4) · (−3): Minus mal Minus ergibt Plus." },
        { t: "−4x − 3", w: "Auch die −3 wird mit −4 malgenommen." }] } },
    { t: `Klammer mal Klammer: <b>jedes Glied mit jedem</b>. Das Rechteckmodell zeigt die vier Produkte: <span class="m">(x + 5)(x + 2) = x² + 2x + 5x + 10</span>.`,
      v: () => kastenZu([[1, "x"], [5, ""]], [[1, "x"], [2, ""]]) },
    { t: `Zum Schluss gleichartige Glieder zusammenfassen: <span class="m">2x + 5x = 7x</span>. Also <span class="m">(x + 5)(x + 2) = x² + 7x + 10</span>.`,
      v: () => grossB(`(x + 5)(x + 2) = x² + <b>7x</b> + 10`),
      f: { q: "(x + 3)(x − 4) = x² + □x − 12. Was gehört in das Kästchen?", o: [
        { t: "−1", ok: true, w: "−4x + 3x = −x, die Zahl vor x ist −1." },
        { t: "0", w: "Es gibt zwei gemischte Glieder: x · (−4) = −4x und 3 · x = 3x." },
        { t: "7", w: "Achte auf das Vorzeichen: −4x + 3x = −x." }] } },
  ],
  merke: `Jedes Glied der einen Klammer mit jedem Glied der anderen malnehmen, dann gleichartige Glieder zusammenfassen. <b>(a + b)(c + d) = ac + ad + bc + bd</b>`,
  stolper: `Nicht nur die ersten und die letzten Glieder malnehmen: (x + 3)(x + 4) ist nicht x² + 12. Die gemischten Glieder 4x und 3x gehören dazu.`,
  neu() {
    const g = wahl(["zahl", "var", "var", "kk", "kk", "kk", "rechteck"]);
    const v = g === "rechteck" ? "x" : wahl(["x", "x", "a", "y"]);
    if (g === "zahl") {
      let k; do k = ohneNull(-9, 9); while (Math.abs(k) === 1);
      const b = ohneNull(-6, 6), c = ohneNull(-9, 9), L = k * b, C = k * c;
      const f1 = [[k, ""]], f2 = [[b, v], [c, ""]];
      return {
        html: `<p>Multipliziere aus.</p>${glB(`${vzB(k)}${klam(f2)} = □${v} + □`)}${HINWEIS_NEG}`, geschichte: "zahl",
        felder: [
          FB("l", LBL.l(v), L, [{ wert: b, text: `Auch ${monoH(b, v)} wird mit ${vzB(k)} malgenommen: ${klB(k)} · ${klB(b)} = ${vzB(L)}.` }, { wert: -L, text: vorzeichen(k, b) }]),
          FB("c", LBL.c(v), C, [{ wert: c, text: `Jedes Glied in der Klammer wird mit ${vzB(k)} malgenommen, auch die ${vzB(c)}.` }, { wert: -C, text: vorzeichen(k, c) }, { wert: k + c, text: `Malnehmen, nicht addieren: ${klB(k)} · ${klB(c)} = ${vzB(C)}.` }])],
        tipps: [`Die ${vzB(k)} wird mit jedem Glied in der Klammer malgenommen.`, `${klB(k)} · ${klB(b)}${v} und ${klB(k)} · ${klB(c)}`],
        loesung: rechenweg([[`${vzB(k)}${klam(f2)} = ${klB(k)} · ${klM(b, v)} + ${klB(k)} · ${klB(c)}`, "jedes Glied"], [`= <b>${termH([[L, v], [C, ""]])}</b>`, ""]]),
        sok: { art: "zahl", v, f1, f2 },
      };
    }
    if (g === "var") {
      const k = ohneNull(-6, 6), b = ohneNull(-6, 6), c = ohneNull(-9, 9), Q = k * b, L = k * c;
      const f1 = [[k, v]], f2 = [[b, v], [c, ""]];
      return {
        html: `<p>Multipliziere aus.</p>${glB(`${monoH(k, v)}${klam(f2)} = □${v}² + □${v}`)}${HINWEIS_NEG}`, geschichte: "var",
        felder: [
          FB("q", LBL.q(v), Q, [{ wert: -Q, text: vorzeichen(k, b) }, { wert: k + b, text: `Malnehmen, nicht addieren: ${klB(k)} · ${klB(b)} = ${vzB(Q)}.` }]),
          FB("l", LBL.l(v), L, [{ wert: c, text: `Auch die ${vzB(c)} wird mit ${monoH(k, v)} malgenommen: ${klB(k)} · ${klB(c)} = ${vzB(L)}.` }, { wert: -L, text: vorzeichen(k, c) }, { wert: Q + L, text: `${v}² und ${v} sind verschieden. Die beiden Glieder lassen sich nicht zusammenfassen.` }])],
        tipps: [`${v} · ${v} = ${v}². Das erste Produkt enthält ${v}², das zweite nur ${v}.`, `${monoH(k, v)} · ${monoH(b, v)} und ${monoH(k, v)} · ${klB(c)}`],
        loesung: rechenweg([[`${monoH(k, v)}${klam(f2)} = ${monoH(k, v)} · ${klM(b, v)} + ${klM(k, v)} · ${klB(c)}`, "jedes Glied"], [`= <b>${termH([[Q, v + v], [L, v]])}</b>`, ""]]),
        sok: { art: "var", v, f1, f2 },
      };
    }
    let a, b, c, d;
    if (g === "rechteck") { a = 1; c = 1; b = zufall(1, 9); do d = zufall(1, 9); while (d === b); }
    else {
      do { a = wahl([1, 1, 1, 2, 3]); c = wahl([1, 1, 1, 2, 3]); b = ohneNull(-9, 9); d = ohneNull(-9, 9); }
      while (a === c && Math.abs(b) === Math.abs(d));
    }
    const f1 = [[a, v], [b, ""]], f2 = [[c, v], [d, ""]], Q = a * c, L = a * d + b * c, C = b * d;
    const roh = malT(f1, f2);
    const ziel = `□${v}² + □${v} + □`;
    const html = g === "rechteck"
      ? `<p>Ein Rechteck ist (x + ${b}) cm lang und (x + ${d}) cm breit. Schreibe seinen Flächeninhalt ohne Klammern.</p>${glB(`A = (x + ${b})(x + ${d}) = ${ziel}`)}`
      : `<p>Multipliziere aus und fasse zusammen.</p>${glB(`${klam(f1)}${klam(f2)} = ${ziel}`)}${HINWEIS_NEG}`;
    const gemischt = `${monoH(a * d, v)} und ${monoH(b * c, v)}`;
    return {
      html, bild: g === "rechteck" ? kastenZu(f1, f2, true) : undefined, geschichte: g,
      felder: [
        FB("q", LBL.q(v), Q, [{ wert: a + c, text: `Malnehmen, nicht addieren: ${monoH(a, v)} · ${monoH(c, v)} = ${monoH(Q, v + v)}.` }]),
        FB("l", LBL.l(v), L, [
          { wert: 0, text: `Es fehlen die gemischten Glieder: Jedes Glied mit jedem ergibt vier Produkte, darunter ${gemischt}.` },
          { wert: a * d, text: `Das ist nur ein gemischtes Glied. Es gibt zwei: ${gemischt}.` },
          { wert: b * c, text: `Das ist nur ein gemischtes Glied. Es gibt zwei: ${gemischt}.` },
          { wert: a * d - b * c, text: `Achte auf die Vorzeichen der gemischten Glieder: ${gemischt}.` },
          { wert: b * c - a * d, text: `Achte auf die Vorzeichen der gemischten Glieder: ${gemischt}.` }]),
        FB("c", LBL.c(v), C, [{ wert: b + d, text: `Die beiden Zahlen werden malgenommen, nicht addiert: ${klB(b)} · ${klB(d)} = ${vzB(C)}.` }, { wert: -C, text: vorzeichen(b, d) }])],
      tipps: [`Jedes Glied der ersten Klammer mit jedem Glied der zweiten: vier Produkte.`, `${termH(roh)}. Jetzt die beiden ${v}-Glieder zusammenfassen.`],
      loesung: rechenweg([[`${klam(f1)}${klam(f2)} = ${termH(roh)}`, "jedes mit jedem"], [`= <b>${termH(sammle(roh))}</b>`, "zusammenfassen"]]),
      sok: { art: g, v, f1, f2 },
    };
  },
});

/* ---------- 2 · Binomische Formeln ---------- */
const FORMEL = { 1: "(a + b)² = a² + 2ab + b²", 2: "(a − b)² = a² − 2ab + b²", 3: "(a + b)(a − b) = a² − b²" };
STATIONEN.push({
  id: "bi-binom", titel: "Die binomischen Formeln", ziel: 6,
  vor: [
    { t: `<span class="m">(a + b)²</span> heißt <span class="m">(a + b)(a + b)</span>. Im Quadrat sieht man vier Teile: <span class="m">a²</span>, zweimal <span class="m">ab</span> und <span class="m">b²</span>.`,
      v: () => kasten(["a", "b"], ["a", "b"], [["a²", "ab"], ["ab", "b²"]], [["fa", "fb"], ["fb", "fl"]]) },
    { t: `<b>1. Formel:</b> <span class="m">${FORMEL[1]}</span>. Zum Beispiel <span class="m">(x + 3)² = x² + 6x + 9</span>. Das Mittelglied ist <span class="m">2 · x · 3 = 6x</span>.`,
      v: () => kasten(["x", "3"], ["x", "3"], [["x²", "3x"], ["3x", "9"]], [["fa", "fb"], ["fb", "fl"]]),
      f: { q: "(x + 5)² = ?", o: [
        { t: "x² + 10x + 25", ok: true, w: "a² = x², 2ab = 2 · x · 5 = 10x, b² = 25." },
        { t: "x² + 25", w: "Das Mittelglied fehlt. Im Quadrat sind es vier Teile, zweimal 5x." },
        { t: "x² + 5x + 25", w: "Das Mittelglied ist 2ab: Die Teile 5x kommen zweimal vor." }] } },
    { t: `<b>2. Formel:</b> <span class="m">${FORMEL[2]}</span>. Nur das Mittelglied ist negativ: <span class="m">(x − 4)² = x² − 8x + 16</span>. Das letzte Glied ist positiv, denn <span class="m">(−4)² = 16</span>.`,
      v: () => kasten(["x", "−4"], ["x", "−4"], [["x²", "−4x"], ["−4x", "16"]], [["fa", "fb"], ["fb", "fl"]]) },
    { t: `<b>3. Formel:</b> <span class="m">${FORMEL[3]}</span>. Die gemischten Glieder heben sich auf: <span class="m">(x + 6)(x − 6) = x² − 6x + 6x − 36 = x² − 36</span>.`,
      v: () => kasten(["x", "−6"], ["x", "6"], [["x²", "−6x"], ["6x", "−36"]], [["fa", "fb"], ["fb", "fl"]]),
      f: { q: "(3x − 2)² = ?", o: [
        { t: "9x² − 12x + 4", ok: true, w: "(3x)² = 9x², 2 · 3x · 2 = 12x, und das Mittelglied ist negativ." },
        { t: "3x² − 12x + 4", w: "(3x)² = 3x · 3x = 9x². Auch die 3 wird quadriert." },
        { t: "9x² − 6x + 4", w: "Das Mittelglied ist 2ab = 2 · 3x · 2 = 12x." },
        { t: "9x² − 12x − 4", w: "(−2)² = +4: Das letzte Glied ist immer positiv." }] } },
  ],
  merke: `<b>${FORMEL[1]}</b> · <b>${FORMEL[2]}</b> · <b>${FORMEL[3]}</b>`,
  stolper: `(x + 3)² ist nicht x² + 9. Das Mittelglied 2 · x · 3 = 6x fehlt sonst. Und bei (3x)² wird auch die 3 quadriert.`,
  neu() {
    const g = wahl(["eins", "eins", "zwei", "zwei", "drei", "drei", "koeff", "koeff", "zweivar"]);
    if (g === "zweivar") {
      const p = zufall(1, 5), q = zufall(1, 5), s = wahl([1, -1]), M = 2 * p * q * s;
      const f1 = [[p, "x"], [q * s, "y"]];
      return {
        html: `<p>Löse die Klammer mit einer binomischen Formel auf.</p>${glB(`${klam(f1)}² = □x² + □xy + □y²`)}${HINWEIS_NEG}`, geschichte: "zweivar",
        felder: [
          FB("xx", "Zahl vor x²", p * p, p > 1 ? [{ wert: p, text: `(${monoH(p, "x")})² = ${p * p}x²: Auch die ${p} wird quadriert.` }] : []),
          FB("xy", "Zahl vor xy", M, [{ wert: 0, text: `Das Mittelglied fehlt: 2 · ${monoH(p, "x")} · ${monoH(q, "y")} = ${monoH(2 * p * q, "xy")}.` },
            { wert: p * q * s, text: `Das Mittelglied ist 2ab: Die 2 fehlt.` }, { wert: -M, text: s > 0 ? "Bei der 1. Formel ist das Mittelglied positiv." : "Bei der 2. Formel ist das Mittelglied negativ." }]),
          FB("yy", "Zahl vor y²", q * q, [{ wert: -q * q, text: "Das letzte Glied ist ein Quadrat und damit positiv." }, ...(q > 1 ? [{ wert: q, text: `(${monoH(q, "y")})² = ${q * q}y²: Auch die ${q} wird quadriert.` }] : [])])],
        tipps: [`${s > 0 ? "1." : "2."} binomische Formel mit a = ${monoH(p, "x")} und b = ${monoH(q, "y")}.`, `a² = ${monoH(p * p, "xx")}, 2ab = ${monoH(2 * p * q, "xy")}, b² = ${monoH(q * q, "yy")}`],
        loesung: rechenweg([[`${klam(f1)}² = (${monoH(p, "x")})² ${s > 0 ? "+" : "−"} 2 · ${monoH(p, "x")} · ${monoH(q, "y")} + (${monoH(q, "y")})²`, `${s > 0 ? 1 : 2}. Formel`],
          [`= <b>${termH([[p * p, "xx"], [M, "xy"], [q * q, "yy"]])}</b>`, ""]]),
        sok: { art: "binom", formel: s > 0 ? 1 : 2, v: "x", f1, f2: f1, zweivar: true },
      };
    }
    const f = g === "eins" ? 1 : g === "zwei" ? 2 : g === "drei" ? 3 : wahl([1, 2, 3]);
    const a = g === "koeff" ? wahl([2, 3, 4, 5]) : 1, b = zufall(1, a >= 3 ? 6 : 9), v = wahl(["x", "x", "y"]);   // kein a: das heißt schon in der Formel
    const Q = a * a, L = f === 1 ? 2 * a * b : f === 2 ? -2 * a * b : 0, C = f === 3 ? -b * b : b * b;
    let f1 = [[a, v], [f === 2 ? -b : b, ""]], f2 = f === 3 ? [[a, v], [-b, ""]] : f1;
    if (f === 3 && Math.random() < 0.4) [f1, f2] = [f2, f1];
    const A = monoH(a, v), Aq = a === 1 ? `${v}²` : `(${A})²`;
    const anzeige = f === 3 ? `${klam(f1)}${klam(f2)}` : `${klam(f1)}²`;
    const fallenQ = a > 1 ? [{ wert: a, text: `${Aq} = ${A} · ${A} = ${Q}${v}². Auch die ${a} wird quadriert.` }, { wert: 2 * a, text: `Quadrieren heißt mit sich selbst malnehmen: ${a} · ${a} = ${Q}, nicht ${a} · 2.` }] : [];
    const fallenL = f === 3
      ? [{ wert: 2 * a * b, text: `Bei der 3. Formel gibt es kein Mittelglied: ${monoH(a * b, v)} und ${monoH(-a * b, v)} heben sich auf.` }, { wert: -2 * a * b, text: `Bei der 3. Formel gibt es kein Mittelglied: ${monoH(a * b, v)} und ${monoH(-a * b, v)} heben sich auf.` }]
      : [{ wert: 0, text: `Das Mittelglied fehlt: ${FORMEL[f]}. Hier ist 2 · ${A} · ${b} = ${monoH(2 * a * b, v)}.` },
         { wert: L / 2, text: `Das Mittelglied heißt 2ab: Die 2 fehlt. 2 · ${A} · ${b} = ${monoH(2 * a * b, v)}.` },
         { wert: -L, text: f === 1 ? "Bei der 1. Formel ist das Mittelglied positiv: +2ab." : "Bei der 2. Formel ist das Mittelglied negativ: −2ab." },
         ...(a > 1 ? [{ wert: Math.sign(L) * 2 * b, text: `Im Mittelglied steckt auch die ${a} aus ${A}: 2 · ${a} · ${b} = ${2 * a * b}.` }] : [])];
    const fallenC = f === 3
      ? [{ wert: b * b, text: `Bei der 3. Formel steht hinten ein Minus: ${FORMEL[3]}.` }, { wert: -2 * b, text: `${b}² heißt ${b} · ${b} = ${b * b}.` }, { wert: -b, text: `Die ${b} wird quadriert: ${b}² = ${b * b}.` }]
      : [{ wert: -b * b, text: `Das letzte Glied ist ein Quadrat: ${f === 2 ? `(−${b})²` : `${b}²`} = ${b * b}, also positiv.` }, { wert: 2 * b, text: `${b}² heißt ${b} · ${b} = ${b * b}, nicht ${b} · 2.` }, { wert: b, text: `Die ${b} wird quadriert: ${b}² = ${b * b}.` }];
    const zeile1 = f === 3 ? `${anzeige} = ${Aq} − ${b}²` : `${anzeige} = ${Aq} ${f === 1 ? "+" : "−"} 2 · ${A} · ${b} + ${b}²`;
    return {
      html: `<p>Löse die Klammer${f === 3 ? "n" : ""} mit einer binomischen Formel auf.</p>${glB(`${anzeige} = □${v}² + □${v} + □`)}${HINWEIS_NEG}`, geschichte: `formel${f}${a > 1 ? "-koeff" : ""}`,
      felder: [FB("q", LBL.q(v), Q, fallenQ), FB("l", LBL.l(v), L, fallenL), FB("c", LBL.c(v), C, fallenC)],
      tipps: [`${f}. binomische Formel: ${FORMEL[f]} mit a = ${A} und b = ${b}.`, f === 3 ? `a² = ${monoH(Q, v + v)}, b² = ${b * b}, kein Mittelglied.` : `a² = ${monoH(Q, v + v)}, 2ab = ${monoH(2 * a * b, v)}, b² = ${b * b}`],
      loesung: rechenweg([[zeile1, `${f}. Formel`], [`= <b>${termH([[Q, v + v], [L, v], [C, ""]])}</b>`, ""]]),
      sok: { art: "binom", formel: f, v, f1, f2 },
    };
  },
});

/* ---------- 3 · Faktorisieren ---------- */
const OPT_FORMEL = ["1. binomische Formel", "2. binomische Formel", "3. binomische Formel", "keine binomische Formel"];
STATIONEN.push({
  id: "bi-faktor", titel: "Faktorisieren", ziel: 5,
  vor: [
    { t: `<b>Ausklammern</b> ist Ausmultiplizieren rückwärts. In <span class="m">12x² + 18x</span> stecken in beiden Gliedern die 6 und das x: <span class="m">12x² + 18x = 6x(2x + 3)</span>.`,
      v: () => kasten(["2x", "3"], ["6x"], [["12x²", "18x"]], [["fa", "fb"]]),
      f: { q: "Klammere den größten Faktor aus: 8x + 20 = ?", o: [
        { t: "4(2x + 5)", ok: true, w: "4 ist der größte gemeinsame Teiler von 8 und 20." },
        { t: "2(4x + 10)", w: "Richtig ausgeklammert, aber in der Klammer steckt noch eine 2." },
        { t: "4(2x + 20)", w: "Auch die 20 wird durch 4 geteilt: 20 : 4 = 5." }] } },
    { t: `Binomische Formeln rückwärts: Erstes und letztes Glied sind Quadrate. <span class="m">x² + 10x + 25</span>: <span class="m">x² = x · x</span>, <span class="m">25 = 5 · 5</span>, und das Mittelglied passt: <span class="m">2 · x · 5 = 10x</span>. Also <span class="m">(x + 5)²</span>.`,
      v: () => kasten(["x", "5"], ["x", "5"], [["x²", "5x"], ["5x", "25"]], [["fa", "fb"], ["fb", "fl"]]) },
    { t: `Zwei Quadrate mit Minus dazwischen passen zur 3. Formel: <span class="m">9x² − 16 = (3x)² − 4² = (3x + 4)(3x − 4)</span>.`,
      v: () => grossB(`9x² − 16 = (3x + 4)(3x − 4)`),
      f: { q: "Welche Formel passt zu x² − 12x + 36?", o: [
        { t: "2. binomische Formel", ok: true, w: "x² und 36 = 6² sind Quadrate, das Mittelglied 2 · x · 6 = 12x ist negativ: (x − 6)²." },
        { t: "3. binomische Formel", w: "Die 3. Formel hat kein Mittelglied." },
        { t: "keine", w: "Prüfe: 36 = 6² und 2 · x · 6 = 12x. Es passt." }] } },
  ],
  merke: `Erst den größten gemeinsamen Faktor ausklammern. Dann prüfen: Zwei Quadrate und das Mittelglied 2ab? Dann <b>(a ± b)²</b>. Zwei Quadrate mit Minus? Dann <b>(a + b)(a − b)</b>.`,
  stolper: `x² + 9 lässt sich nicht mit einer binomischen Formel zerlegen: Die 3. Formel braucht ein Minus, die anderen ein Mittelglied.`,
  neu() {
    const g = wahl(["aus", "aus", "rueck", "rueck", "drei", "drei", "welche", "welche"]);
    const v = wahl(["x", "x", "y"]);
    if (g === "aus") {
      const mitV = Math.random() < 0.6, gf = wahl([2, 3, 4, 5, 6, 8, 9, 10, 12]);
      let m, n; do { m = zufall(1, 6); n = ohneNull(-9, 9); } while (ggt(m, n) !== 1);
      const A = gf * m, B = gf * n;
      const teiler = [...Array(gf).keys()].filter((t) => t > 1 && t < gf && gf % t === 0), d = teiler.length ? Math.max(...teiler) : 0;
      const vor = mitV ? `${gf}${v}` : String(gf);
      const gegeben = mitV ? termH([[A, v + v], [B, v]]) : termH([[A, v], [B, ""]]);
      return {
        html: `<p>Klammere den größten gemeinsamen Faktor aus.</p>${glB(`${gegeben} = □${mitV ? v : ""}(□${v} + □)`)}${HINWEIS_NEG}`, geschichte: mitV ? "aus-x" : "aus-zahl",
        felder: [
          FB("g", mitV ? `Zahl vor ${v} vor der Klammer` : "Zahl vor der Klammer", gf, [
            ...(d ? [{ wert: d, text: `${d} ist ein gemeinsamer Faktor, aber nicht der größte. In der Klammer steckt dann noch ${gf / d}.` }] : []),
            { wert: 1, text: `Mit 1 ist nichts ausgeklammert. ${A} und ${Math.abs(B)} haben einen gemeinsamen Teiler.` }]),
          FB("m", `Zahl vor ${v} in der Klammer`, m, [{ wert: A, text: `In die Klammer kommt, was nach dem Teilen übrig bleibt: ${mitV ? `${A}${v}² : ${vor} = ${monoH(m, v)}` : `${A}${v} : ${gf} = ${monoH(m, v)}`}.` }]),
          FB("n", "Zahl in der Klammer", n, [{ wert: B, text: `Auch ${vzB(B)} wird geteilt: ${vzB(B)} : ${gf} = ${vzB(n)}.` }, { wert: -n, text: `Das Vorzeichen bleibt erhalten: ${vzB(B)} : ${gf} = ${vzB(n)}.` }])],
        tipps: [`Größter gemeinsamer Teiler von ${A} und ${Math.abs(B)}${mitV ? `, und ${v} steckt in beiden Gliedern` : ""}.`, `${vor} ausklammern: Teile jedes Glied durch ${vor}.`],
        loesung: rechenweg([[`${gegeben} = ${vor} · ${mitV ? monoH(m, v) : monoH(m, v)} + ${vor} · ${klB(n)}`, `${vor} steckt in beiden`], [`= <b>${vor}(${termH([[m, v], [n, ""]])})</b>`, "ausklammern"]]),
        sok: { art: "aus", v, gf, m, n, mitV, d },
      };
    }
    if (g === "rueck") {
      const a = wahl([1, 1, 1, 2, 3, 4]), b = zufall(1, a >= 3 ? 7 : 9), s = wahl([1, -1]);
      const gegeben = termH([[a * a, v + v], [2 * a * b * s, v], [b * b, ""]]), A = monoH(a, v), zeichen = s > 0 ? "+" : "−";
      const felder = [];
      if (a > 1) felder.push(FB("a", `Zahl vor ${v} in der Klammer`, a, [{ wert: a * a, text: `${a * a}${v}² = (${A})²: Gesucht ist die Zahl, die mit sich selbst malgenommen ${a * a} ergibt.` }, { wert: (a * a) / 2, text: "Halbieren ist nicht Wurzelziehen. Welche Zahl mal sich selbst ergibt das?" }]));
      felder.push(FB("b", "Zahl in der Klammer", b, [
        { wert: b * b, text: `Gesucht ist die Zahl, deren Quadrat ${b * b} ist: ${b} · ${b} = ${b * b}.` },
        { wert: 2 * a * b, text: `${2 * a * b} gehört zum Mittelglied 2 · ${A} · b. Die Zahl b findest du am letzten Glied: ${b * b} = ${b}².` },
        { wert: a * b, text: `Das ist die Hälfte des Mittelglieds, also a · b. Die Zahl b steckt im letzten Glied: ${b * b} = ${b}².` },
        { wert: (b * b) / 2, text: "Halbieren ist nicht Wurzelziehen. Welche Zahl mal sich selbst ergibt das letzte Glied?" }]));
      return {
        html: `<p>Schreibe als Quadrat einer Klammer.</p>${glB(`${gegeben} = (${a > 1 ? "□" : ""}${v} ${zeichen} □)²`)}`, geschichte: `rueck${s > 0 ? 1 : 2}${a > 1 ? "-koeff" : ""}`,
        felder,
        tipps: [`${a > 1 ? `${a * a}${v}² = (${A})². ` : ""}Welche Zahl ergibt quadriert ${b * b}?`, `Prüfe das Mittelglied: 2 · ${A} · ${b} = ${monoH(2 * a * b, v)}.`],
        loesung: rechenweg([[`${gegeben} = ${qA(a, v)} ${zeichen} 2 · ${A} · ${b} + ${b}²`, `${s > 0 ? 1 : 2}. Formel rückwärts`], [`= <b>(${A} ${zeichen} ${b})²</b>`, ""]]),
        sok: { art: "rueck", v, a, b, s },
      };
    }
    if (g === "drei") {
      const a = wahl([1, 1, 2, 3, 4, 5]), b = zufall(1, 9), A = monoH(a, v);
      const gegeben = termH([[a * a, v + v], [-b * b, ""]]);
      const felder = [];
      if (a > 1) felder.push(FB("a", `Zahl vor ${v} in den Klammern`, a, [{ wert: a * a, text: `${a * a}${v}² = (${A})²: Gesucht ist die Zahl, die mit sich selbst malgenommen ${a * a} ergibt.` }, { wert: (a * a) / 2, text: "Halbieren ist nicht Wurzelziehen." }]));
      felder.push(FB("b", "Zahl in den Klammern", b, [{ wert: b * b, text: `Gesucht ist die Zahl, deren Quadrat ${b * b} ist: ${b} · ${b} = ${b * b}.` }, { wert: (b * b) / 2, text: `Halbieren ist nicht Wurzelziehen: ${b} · ${b} = ${b * b}.` }]));
      return {
        html: `<p>Zerlege mit der 3. binomischen Formel.</p>${glB(`${gegeben} = (${a > 1 ? "□" : ""}${v} + □)(${a > 1 ? "□" : ""}${v} − □)`)}`, geschichte: `drei${a > 1 ? "-koeff" : ""}`,
        felder,
        tipps: [`Beide Glieder sind Quadrate: ${a * a}${v}² = (${A})² und ${b * b} = ?²`, `${FORMEL[3]} rückwärts.`],
        loesung: rechenweg([[`${gegeben} = ${qA(a, v)} − ${b}²`, "zwei Quadrate"], [`= <b>(${A} + ${b})(${A} − ${b})</b>`, "3. Formel"]]),
        sok: { art: "drei", v, a, b },
      };
    }
    /* welche Formel passt? */
    const fall = wahl([1, 2, 3, "summe", "mitte"]);
    const a = wahl([1, 1, 2, 3]), b = zufall(1, 8), A = monoH(a, v);
    let L = 0, C = b * b;
    if (fall === 1) L = 2 * a * b;
    if (fall === 2) L = -2 * a * b;
    if (fall === 3) C = -b * b;
    if (fall === "mitte") { do L = wahl([1, -1]) * (2 * a * b + wahl([-2, -1, 1, 2]) * a); while (L === 0 || Math.abs(L) === 2 * a * b); }
    const gegeben = termH([[a * a, v + v], [L, v], [C, ""]]);
    const richtig = fall === 1 ? 0 : fall === 2 ? 1 : fall === 3 ? 2 : 3;
    const pruef = `${a * a}${v}² = (${A})², ${b * b} = ${b}²`;
    const falsch = (i) => {
      if (fall === "summe") return `Eine Summe von zwei Quadraten lässt sich nicht so zerlegen. Die 3. Formel braucht ein Minus, die 1. und 2. ein Mittelglied.`;
      if (fall === "mitte") return `Für (${A} ± ${b})² müsste das Mittelglied 2 · ${A} · ${b} = ${monoH(2 * a * b, v)} sein. Hier steht ${monoH(Math.abs(L), v)}.`;
      if (i === 3) return fall === 3 ? `${pruef}, dazwischen ein Minus: Das ist die 3. Formel.` : `Prüfe: ${pruef}, und 2 · ${A} · ${b} = ${monoH(2 * a * b, v)}. Es passt.`;
      if (fall === 3) return "Es gibt kein Mittelglied, und hinten steht ein Minus: Das ist die 3. Formel.";
      if (i === 2) return "Die 3. Formel hat kein Mittelglied und hinten ein Minus.";
      return fall === 1 ? "Das Mittelglied ist positiv: +2ab, also (a + b)²." : "Das Mittelglied ist negativ: −2ab, also (a − b)².";
    };
    return {
      html: `<p>Mit welcher binomischen Formel lässt sich der Term als Produkt schreiben?</p>${glB(gegeben)}`, geschichte: "welche-" + fall,
      felder: [],
      auswahl: { label: "Es passt die", optionen: OPT_FORMEL, richtig, falsch },
      tipps: [`Sind das erste und das letzte Glied Quadrate? ${a * a}${v}² = (${A})²${C > 0 ? `, ${b * b} = ${b}²` : ""}.`, `Für (${A} ± ${b})² müsste das Mittelglied ${monoH(2 * a * b, v)} sein. Und die 3. Formel hat kein Mittelglied, aber hinten ein Minus.`],
      loesung: fall === "summe" ? `Zwei Quadrate mit Plus dazwischen und ohne Mittelglied: <b>keine binomische Formel</b>.`
        : fall === "mitte" ? `Für (${A} ± ${b})² müsste das Mittelglied ${monoH(2 * a * b, v)} sein, hier steht ${monoH(Math.abs(L), v)}: <b>keine binomische Formel</b>.`
          : fall === 3 ? `${gegeben} = ${qA(a, v)} − ${b}² = <b>(${A} + ${b})(${A} − ${b})</b>, die 3. Formel.`
            : `${gegeben} = <b>(${A} ${fall === 1 ? "+" : "−"} ${b})²</b>, die ${fall}. Formel.`,
      sok: { art: "welche", v, a, b, L, C, fall },
    };
  },
});

/* ---------- 4 · Gleichungen mit Klammern ---------- */
STATIONEN.push({
  id: "bi-gleichung", titel: "Gleichungen mit Klammern", ziel: 4,
  vor: [
    { t: `Steht auf beiden Seiten <span class="m">x²</span>, fällt es nach dem Ausmultiplizieren weg. Übrig bleibt eine einfache Gleichung.`,
      v: () => rechenweg([["(x + 3)² = x² + 21", ""], ["x² + 6x + 9 = x² + 21", "ausmultiplizieren"], ["6x + 9 = 21", "− x²"], ["6x = 12", "− 9"], ["x = 2", ": 6"]]),
      f: { q: "(x + 2)² = x² + 16. Wie groß ist x?", o: [
        { t: "3", ok: true, w: "x² + 4x + 4 = x² + 16, also 4x = 12 und x = 3." },
        { t: "6", w: "Das Mittelglied heißt 2 · x · 2 = 4x, nicht 2x." },
        { t: "4", w: "Auch die 4 aus 2² muss auf die andere Seite: 4x = 16 − 4." }] } },
    { t: `Ein Minus vor einer Klammer dreht <b>alle</b> Vorzeichen in der Klammer. Darum erst die binomische Formel in Klammern schreiben: <span class="m">−(x + 1)² = −(x² + 2x + 1) = −x² − 2x − 1</span>.`,
      v: () => grossB(`−(x + 1)² = −x² − 2x − 1`) },
  ],
  merke: `Klammern auflösen, x² auf beiden Seiten abziehen, dann wie gewohnt: x-Glieder auf eine Seite, Zahlen auf die andere, durch die Zahl vor x teilen. Probe machen.`,
  stolper: `Nach einem Minus vor der Klammer ändern sich alle Vorzeichen: −(x − 3)² = −x² + 6x − 9.`,
  neu() {
    const g = wahl(["quadrat", "quadrat", "produkt", "produkt", "differenz", "sach"]);
    const X = (w) => FB("x", "x =", w.x0, w.fallen);
    if (g === "quadrat" || g === "sach") {
      const p = g === "sach" ? zufall(1, 5) : ohneNull(-9, 9), x0 = g === "sach" ? zufall(2, 12) : ohneNull(-9, 9), q = 2 * p * x0 + p * p;
      const gl = `${klam([[1, "x"], [p, ""]])}² = ${termH([[1, "xx"], [q, ""]])}`;
      const fallen = [
        { wert: (q - p * p) / p, text: `Das Mittelglied heißt 2 · x · ${klB(p)} = ${monoH(2 * p, "x")}, nicht ${monoH(p, "x")}.` },
        { wert: q / (2 * p), text: `Auch ${p * p} muss auf die andere Seite: ${monoH(2 * p, "x")} = ${vzB(q)} − ${p * p}.` },
        { wert: (q + p * p) / (2 * p), text: `${klB(p)}² = ${p * p}. Auf die andere Seite kommt es mit Minus: ${monoH(2 * p, "x")} = ${vzB(q)} − ${p * p}.` },
        { wert: -x0, text: `Beim Teilen durch ${vzB(2 * p)} auf das Vorzeichen achten.` }];
      const weg = rechenweg([[gl, ""], [`x² ${gliedH(2 * p, "x")} + ${p * p} = ${termH([[1, "xx"], [q, ""]])}`, "ausmultiplizieren"],
        [`${monoH(2 * p, "x")} + ${p * p} = ${vzB(q)}`, "− x²"], [`${monoH(2 * p, "x")} = ${vzB(q - p * p)}`, `− ${p * p}`], [`x = <b>${vzB(x0)}</b>`, `: ${klB(2 * p)}`]]);
      if (g === "sach") return {
        html: `<p>Ein Quadrat hat die Seitenlänge x cm. Verlängert man jede Seite um ${p} cm, wird der Flächeninhalt um ${q} cm² größer. Wie lang ist die Seite?</p>`, geschichte: "sach",
        bild: kasten(["x", String(p)], ["x", String(p)], [["x²", `${p}x`], [`${p}x`, String(p * p)]], [["fa", "fb"], ["fb", "fl"]]),
        felder: [FB("x", "Seitenlänge (in cm)", x0, fallen.slice(0, 3))],
        tipps: [`Die neue Fläche ist (x + ${p})², die alte x². Also (x + ${p})² = x² + ${q}.`, `(x + ${p})² = x² + ${2 * p}x + ${p * p}.`],
        loesung: weg, sok: { art: "quadrat", p, q, x0, sach: true },
      };
      return {
        html: `<p>Löse die Gleichung.</p>${glB(gl)}`, geschichte: "quadrat", felder: [X({ x0, fallen })],
        tipps: [`Löse (x ${p > 0 ? "+" : "−"} ${Math.abs(p)})² mit der ${p > 0 ? 1 : 2}. binomischen Formel auf.`, `x² ${gliedH(2 * p, "x")} + ${p * p} = ${termH([[1, "xx"], [q, ""]])}. Jetzt fällt x² weg.`],
        loesung: weg, sok: { art: "quadrat", p, q, x0 },
      };
    }
    if (g === "produkt") {
      let p, r; do { p = ohneNull(-9, 9); r = ohneNull(-9, 9); } while (p + r === 0 || p === r);
      const x0 = ohneNull(-9, 9), q = (p + r) * x0 + p * r, s = p + r;
      const gl = `${klam([[1, "x"], [p, ""]])}${klam([[1, "x"], [r, ""]])} = ${termH([[1, "xx"], [q, ""]])}`;
      return {
        html: `<p>Löse die Gleichung.</p>${glB(gl)}`, geschichte: "produkt",
        felder: [X({ x0, fallen: [
          { wert: (q + p * r) / s, text: `${vzB(p * r)} kommt mit dem umgekehrten Vorzeichen auf die andere Seite: ${monoH(s, "x")} = ${vzB(q)} ${p * r > 0 ? "−" : "+"} ${Math.abs(p * r)}.` },
          { wert: (q - p * r) / p, text: `Es gibt zwei gemischte Glieder: ${monoH(r, "x")} und ${monoH(p, "x")}, zusammen ${monoH(s, "x")}.` },
          { wert: (q - p * r) / r, text: `Es gibt zwei gemischte Glieder: ${monoH(r, "x")} und ${monoH(p, "x")}, zusammen ${monoH(s, "x")}.` },
          { wert: -x0, text: `Beim Teilen durch ${vzB(s)} auf das Vorzeichen achten.` }] })],
        tipps: [`Jedes Glied mit jedem: x² ${gliedH(r, "x")} ${gliedH(p, "x")} ${gliedH(p * r, "")}.`, `Nach dem Abziehen von x²: ${monoH(s, "x")} ${gliedH(p * r, "")} = ${vzB(q)}.`],
        loesung: rechenweg([[gl, ""], [`x² ${gliedH(s, "x")} ${gliedH(p * r, "")} = ${termH([[1, "xx"], [q, ""]])}`, "ausmultiplizieren"],
          [`${monoH(s, "x")} ${gliedH(p * r, "")} = ${vzB(q)}`, "− x²"], [`${monoH(s, "x")} = ${vzB(q - p * r)}`, `${p * r > 0 ? "−" : "+"} ${Math.abs(p * r)}`], [`x = <b>${vzB(x0)}</b>`, `: ${klB(s)}`]]),
        sok: { art: "produkt", p, r, q, x0 },
      };
    }
    let p, r; do { p = ohneNull(-6, 6); r = ohneNull(-6, 6); } while (p === r);
    const x0 = ohneNull(-6, 6), k = 2 * (p - r), q = k * x0 + p * p - r * r;
    const gl = `${klam([[1, "x"], [p, ""]])}² − ${klam([[1, "x"], [r, ""]])}² = ${vzB(q)}`;
    return {
      html: `<p>Löse die Gleichung.</p>${glB(gl)}`, geschichte: "differenz",
      felder: [X({ x0, fallen: [
        { wert: (q - p * p - r * r) / k, text: `Das Minus vor der Klammer dreht alle Vorzeichen: −(x² ${gliedH(2 * r, "x")} + ${r * r}) = −x² ${gliedH(-2 * r, "x")} − ${r * r}.` },
        { wert: (q - p * p + r * r) / (2 * (p + r)), text: `Das Minus vor der Klammer dreht auch das Mittelglied: ${monoH(2 * r, "x")} wird zu ${monoH(-2 * r, "x")}.` },
        { wert: -x0, text: `Beim Teilen durch ${vzB(k)} auf das Vorzeichen achten.` }] })],
      tipps: [`Schreibe die zweite binomische Formel in Klammern: −(x² ${gliedH(2 * r, "x")} + ${r * r}).`, `Das Minus dreht alle Vorzeichen in der Klammer. Danach fällt x² weg.`],
      loesung: rechenweg([[gl, ""], [`x² ${gliedH(2 * p, "x")} + ${p * p} − (x² ${gliedH(2 * r, "x")} + ${r * r}) = ${vzB(q)}`, "ausmultiplizieren"],
        [`${monoH(k, "x")} ${gliedH(p * p - r * r, "")} = ${vzB(q)}`, "Klammer auflösen, zusammenfassen"], [`${monoH(k, "x")} = ${vzB(k * x0)}`, `${p * p - r * r >= 0 ? "−" : "+"} ${Math.abs(p * p - r * r)}`], [`x = <b>${vzB(x0)}</b>`, `: ${klB(k)}`]]),
      sok: { art: "differenz", p, r, q, x0 },
    };
  },
});

/* ---------- 5 · Geschickt rechnen ---------- */
STATIONEN.push({
  id: "bi-geschickt", titel: "Geschickt rechnen", ziel: 5,
  vor: [
    { t: `<span class="m">49²</span> im Kopf: <span class="m">49 = 50 − 1</span>, also <span class="m">49² = (50 − 1)² = 2500 − 100 + 1 = 2401</span>.`,
      v: () => kasten(["50", "−1"], ["50", "−1"], [["2500", "−50"], ["−50", "1"]], [["fa", "fb"], ["fb", "fl"]]) },
    { t: `Zwei Zahlen gleich weit links und rechts von einer runden Zahl: <span class="m">51 · 49 = (50 + 1)(50 − 1) = 2500 − 1 = 2499</span>.`,
      v: () => grossB(`51 · 49 = 50² − 1² = 2499`),
      f: { q: "Wie viel ist 31²?", o: [
        { t: "961", ok: true, w: "(30 + 1)² = 900 + 60 + 1 = 961." },
        { t: "901", w: "Das Mittelglied 2 · 30 · 1 = 60 fehlt." },
        { t: "931", w: "Das Mittelglied ist 2 · 30 · 1 = 60, nicht 30." }] } },
  ],
  merke: `Zahl an eine runde Zahl anlehnen: <b>(50 ± d)² = 2500 ± 100d + d²</b>, und <b>(50 + d)(50 − d) = 2500 − d²</b>.`,
  stolper: `49² ist nicht 50² − 1² = 2499. Das Mittelglied 2 · 50 · 1 = 100 gehört dazu.`,
  neu() {
    const g = wahl(["plus", "minus", "minus", "produkt", "produkt", "garten"]);
    const B = wahl([20, 30, 40, 50, 60, 70, 80, 90, 100]);
    if (g === "produkt") {
      const d = zufall(1, 9), w = B * B - d * d, links = Math.random() < 0.5;
      const anzeige = links ? `${B + d} · ${B - d}` : `${B - d} · ${B + d}`;
      return {
        html: `<p>Rechne geschickt mit einer binomischen Formel.</p>${glB(anzeige)}`, geschichte: "produkt",
        felder: [FB("e", "Ergebnis", w, [
          { wert: B * B + d * d, text: `3. Formel: (a + b)(a − b) = a² <b>−</b> b². Also ${B * B} − ${d * d}.` },
          { wert: B * B - d, text: `b² heißt ${d} · ${d} = ${d * d}. Also ${B * B} − ${d * d}.` },
          { wert: B * B - 2 * B * d + d * d, text: `Das wäre (${B} − ${d})². Hier sind es zwei verschiedene Zahlen: (${B} + ${d})(${B} − ${d}).` }])],
        tipps: [`${B + d} = ${B} + ${d} und ${B - d} = ${B} − ${d}.`, `(${B} + ${d})(${B} − ${d}) = ${B}² − ${d}²`],
        loesung: rechenweg([[`${anzeige} = (${B} + ${d})(${B} − ${d})`, "um " + B + " herum"], [`= ${B}² − ${d}² = ${B * B} − ${d * d}`, "3. Formel"], [`= <b>${w}</b>`, ""]]),
        sok: { art: "produkt", B, d },
      };
    }
    const s = g === "plus" ? 1 : g === "minus" ? -1 : wahl([1, -1]), d = zufall(1, B === 100 ? 5 : 3), n = B + s * d, w = n * n;
    const zeichen = s > 0 ? "+" : "−", M = 2 * B * d;
    const fallen = [
      { wert: B * B + s * d * d, text: `Das Mittelglied fehlt: (${B} ${zeichen} ${d})² = ${B}² ${zeichen} 2 · ${B} · ${d} + ${d}².` },
      { wert: B * B - s * d * d, text: `Das Mittelglied fehlt: (${B} ${zeichen} ${d})² = ${B}² ${zeichen} 2 · ${B} · ${d} + ${d}².` },
      { wert: B * B + s * B * d + d * d, text: `Das Mittelglied ist 2 · ${B} · ${d} = ${M}, nicht ${B * d}.` },
      { wert: B * B - s * M + d * d, text: s > 0 ? `Bei (a + b)² ist das Mittelglied positiv: + ${M}.` : `Bei (a − b)² ist das Mittelglied negativ: − ${M}.` }];
    const weg = rechenweg([[`${n}² = (${B} ${zeichen} ${d})²`, ""], [`= ${B * B} ${zeichen} ${M} + ${d * d}`, `${s > 0 ? 1 : 2}. Formel`], [`= <b>${w}</b>`, ""]]);
    if (g === "garten") return {
      html: `<p>Ein quadratischer Garten hat eine Seitenlänge von ${n} m. Berechne seinen Flächeninhalt im Kopf mit einer binomischen Formel.</p>`, geschichte: "garten",
      felder: [FB("e", "Flächeninhalt (in m²)", w, fallen)],
      tipps: [`A = ${n}², und ${n} = ${B} ${zeichen} ${d}.`, `(${B} ${zeichen} ${d})² = ${B}² ${zeichen} 2 · ${B} · ${d} + ${d}²`],
      loesung: weg, sok: { art: "quadrat", B, d, s, garten: true },
    };
    return {
      html: `<p>Rechne geschickt mit einer binomischen Formel.</p>${glB(`${n}²`)}`, geschichte: g,
      felder: [FB("e", "Ergebnis", w, fallen)],
      tipps: [`${n} = ${B} ${zeichen} ${d}`, `(${B} ${zeichen} ${d})² = ${B}² ${zeichen} 2 · ${B} · ${d} + ${d}²`],
      loesung: weg, sok: { art: "quadrat", B, d, s },
    };
  },
});

/* ---------- 6 · Mix ---------- */
STATIONEN.push({
  id: "bi-mix", titel: "Gemischte Aufgaben", ziel: 8,
  merke: `Erst schauen, was verlangt ist: ausmultiplizieren, eine Formel anwenden, faktorisieren oder eine Gleichung lösen. Die drei Formeln gelten in beide Richtungen.`,
  stolper: `Quadrate von Klammern immer mit Mittelglied: (a + b)² = a² + 2ab + b², nie nur a² + b².`,
  neu() {
    const quelle = wahl(["bi-ausmult", "bi-binom", "bi-binom", "bi-faktor", "bi-faktor", "bi-gleichung", "bi-geschickt"]);
    const a = STATIONEN.find((s) => s.id === quelle).neu();
    a.herkunft = quelle;
    return a;
  },
});
