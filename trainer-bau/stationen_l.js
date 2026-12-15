/* ============================================================
   4. Die Stationen · Lineare Funktionen (Klasse 8)
   Jede Station: id, titel, vor (Schritte, auf Wunsch mit Frage f),
   merke, stolper, neu() → Aufgabe, ziel (Serie richtig in Folge)
   Aufgabe: { html, bild?, geschichte, felder:[{id,label,wert,tol,art,fallen}],
              auswahl?, tipps:[html], loesung:html, sok:{…} }
   Steigungen sind Brüche p/q (q = 1, 2, 3, 4, 5). Wo q = 3 vorkommt, gilt
   eine Toleranz von 0,006 (−0,67 und −2/3 zählen beide). Alle anderen Werte
   sind ganz oder abbrechend und gehen durch r6().
   sok trägt die gewürfelten Größen für das Gespräch mit Sokrates
   (public/trainer/sokrates-lineare-funktionen.js).
   ============================================================ */
const STATIONEN = [];

const r6 = (x) => Math.round(x * 1e6) / 1e6;
const zf = (x) => (r6(x) < 0 ? "−" : "") + kz(Math.abs(r6(x)), 6);           // −2,5
const zfK = (x) => (r6(x) < 0 ? `(${zf(x)})` : zf(x));                      // (−2) in Produkten
const pkt = (n, x, y) => `${n}(${zf(x)} | ${zf(y)})`;
const TOL3 = 0.006;
const tolM = (q) => (q % 3 === 0 ? TOL3 : 1e-6);
/* Bruch p/q gekürzt, mit Vorzeichen: HTML */
function mH(p, q) {
  const g = ggt(p, q); p /= g; q /= g;
  if (q < 0) { p = -p; q = -q; }
  if (q === 1) return zf(p);
  if (q === 2 || q === 4 || q === 5) return zf(p / q);
  return (p < 0 ? "−" : "") + brRoh(Math.abs(p), q);
}
/* „2x“, „−x“, „½x“ … ohne y = */
function mxH(p, q) {
  const g = ggt(p, q); p /= g; q /= g;
  if (p === 0) return "";
  if (q === 1 && p === 1) return "x";
  if (q === 1 && p === -1) return "−x";
  return mH(p, q) + "x";
}
/* Funktionsterm m·x + b als HTML: „2x − 3“, „−x + 4“, „5“ */
function termH(p, q, b) {
  const mx = mxH(p, q);
  if (!mx) return zf(b);
  if (r6(b) === 0) return mx;
  return `${mx} ${b < 0 ? "−" : "+"} ${zf(Math.abs(b))}`;
}
const glH = (p, q, b, f = "y") => `${f} = ${termH(p, q, b)}`;
/* Fallen: ohne Text, nicht endlich, mit dem Wert der Lösung oder doppelt fallen weg */
function sieb(wert, fallen, tol = 1e-6) {
  const da = new Set();
  return fallen.filter((f) => {
    if (!f.text || !Number.isFinite(f.wert) || Math.abs(f.wert - wert) <= tol + 1e-9) return false;
    const k = r6(f.wert);
    if (da.has(k)) return false;
    da.add(k); return true;
  }).map((f) => ({ ...f, wert: r6(f.wert) }));
}
const Fz = (id, label, wert, fallen = [], tol = 1e-6) => ({ id, label, wert: r6(wert), tol, art: "z", fallen: sieb(wert, fallen, tol) });
const rechenweg = (zeilen) => `<div class="rweg">${zeilen.map(([g, r], i) => `<div class="rz${i === zeilen.length - 1 ? " neu" : ""}"><span>${g}</span>${r ? `<span class="rnr">${r}</span>` : ""}</div>`).join("")}</div>`;
const gross = (html) => `<p class="gl" style="font-size:1.3em;text-align:center;padding:10px 0">${html}</p>`;
const nichtNull = (a, b) => { let v; do v = zufall(a, b); while (v === 0); return v; };
/* Steigung würfeln: {p, q} gekürzt, q aus der Liste */
function steigung(qs = [1, 1, 1, 2, 3, 4], pMax = 4) {
  for (;;) {
    const q = wahl(qs), p = nichtNull(-pMax * q, pMax * q);
    if (ggt(p, q) === 1 && Math.abs(p / q) <= pMax && !(q > 1 && Math.abs(p) > 2 * q + 1)) return { p, q };
  }
}

/* ---------- Koordinatensystem als SVG ----------
   o = {x:[x0,x1], y:[y0,y1], geraden:[{m, b, k}], punkte:[{x, y, k, t}],
        dreieck:{x, y, dx, dy, tx?, ty?}, beschr:[{x, y, t, k}]} */
function ksys(o) {
  const [x0, x1] = o.x, [y0, y1] = o.y;
  const u = Math.min(24, 330 / (x1 - x0), 250 / (y1 - y0));
  const W = Math.round((x1 - x0) * u + 44), H = Math.round((y1 - y0) * u + 30);
  const X = (x) => 24 + (x - x0) * u, Y = (y) => 12 + (y1 - y) * u;
  const schritt = u < 13 ? 2 : 1;
  let s = `<svg class="fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="Koordinatensystem" style="max-width:${Math.min(W, 420)}px">`;
  for (let x = Math.ceil(x0); x <= x1; x++) s += `<line x1="${X(x)}" y1="${Y(y0)}" x2="${X(x)}" y2="${Y(y1)}" style="stroke:var(--text-leise);stroke-width:.5;opacity:.35"/>`;
  for (let y = Math.ceil(y0); y <= y1; y++) s += `<line x1="${X(x0)}" y1="${Y(y)}" x2="${X(x1)}" y2="${Y(y)}" style="stroke:var(--text-leise);stroke-width:.5;opacity:.35"/>`;
  s += `<line class="l" x1="${X(x0)}" y1="${Y(0)}" x2="${X(x1) + 8}" y2="${Y(0)}"/><path class="pt" d="M${X(x1) + 14},${Y(0)} l-9,-4.5 v9 z"/>`;
  s += `<line class="l" x1="${X(0)}" y1="${Y(y0)}" x2="${X(0)}" y2="${Y(y1) - 4}"/><path class="pt" d="M${X(0)},${Y(y1) - 10} l-4.5,9 h9 z"/>`;
  s += `<text x="${X(x1) + 10}" y="${Y(0) + 16}" class="tl">x</text><text x="${X(0) + 8}" y="${Y(y1) - 2}" class="tl">y</text>`;
  for (let x = Math.ceil(x0 / schritt) * schritt; x <= x1; x += schritt) if (x !== 0) s += `<text x="${X(x)}" y="${Y(0) + 13}" text-anchor="middle" class="tl" style="font-size:10px">${zf(x)}</text>`;
  for (let y = Math.ceil(y0 / schritt) * schritt; y <= y1; y += schritt) if (y !== 0) s += `<text x="${X(0) - 4}" y="${Y(y) + 3.5}" text-anchor="end" class="tl" style="font-size:10px">${zf(y)}</text>`;
  for (const g of o.geraden || []) {
    let lo = x0, hi = x1;
    if (g.m !== 0) { const xa = (y0 - g.b) / g.m, xb = (y1 - g.b) / g.m; lo = Math.max(x0, Math.min(xa, xb)); hi = Math.min(x1, Math.max(xa, xb)); }
    if (lo < hi) s += `<line class="${g.k || "a"}" x1="${X(lo)}" y1="${Y(g.m * lo + g.b)}" x2="${X(hi)}" y2="${Y(g.m * hi + g.b)}"/>`;
  }
  if (o.dreieck) {
    const d = o.dreieck, xa = d.x, ya = d.y, xb = d.x + d.dx, yb = d.y + d.dy;
    s += `<line class="b" x1="${X(xa)}" y1="${Y(ya)}" x2="${X(xb)}" y2="${Y(ya)}"/><line class="c" x1="${X(xb)}" y1="${Y(ya)}" x2="${X(xb)}" y2="${Y(yb)}"/>`;
    s += `<text x="${(X(xa) + X(xb)) / 2}" y="${Y(ya) + (d.dy > 0 ? 15 : -6)}" text-anchor="middle" class="tb">${d.tx ?? zf(d.dx)}</text>`;
    s += `<text x="${X(xb) + 6}" y="${(Y(ya) + Y(yb)) / 2 + 4}" class="tc">${d.ty ?? zf(d.dy)}</text>`;
  }
  for (const p of o.punkte || []) {
    s += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="4.5" class="p${p.k || "t"}"/>`;
    if (p.t) s += `<text x="${X(p.x) + 7}" y="${Y(p.y) - 7}" class="t${p.k || "a"}" style="font-size:12px">${p.t}</text>`;
  }
  for (const b of o.beschr || []) s += `<text x="${X(b.x)}" y="${Y(b.y)}" class="t${b.k || "a"}" style="font-size:12px">${b.t}</text>`;
  return s + `</svg>`;
}
/* Sichtfenster um ein paar Punkte, ganze Zahlen, mit Rand, mindestens −1…1 */
function fenster(xs, ys, rand = 1.5) {
  const a = Math.floor(Math.min(0, ...xs) - rand), b = Math.ceil(Math.max(0, ...xs) + rand);
  const c = Math.floor(Math.min(0, ...ys) - rand), d = Math.ceil(Math.max(0, ...ys) + rand);
  return { x: [a, b], y: [c, d] };
}

/* ---------- 1 · Steigung ---------- */
STATIONEN.push({
  id: "l-steigung", titel: "Steigung bestimmen", ziel: 5,
  vor: [
    { t: `Eine <b>lineare Funktion</b> hat die Gleichung <span class="m">y = m · x + b</span>. Ihr Graph ist eine Gerade. Die Zahl <b>m</b> heißt <b>Steigung</b>: Gehst du 1 nach rechts, geht es m nach oben.`,
      v: () => ksys({ x: [-1, 5], y: [-2, 6], geraden: [{ m: 2, b: -1 }], dreieck: { x: 1, y: 1, dx: 1, dy: 2 }, punkte: [{ x: 1, y: 1, k: "a" }] }) },
    { t: `Das <b>Steigungsdreieck</b> darf auch größer sein. Du teilst dann: <span class="m">m = Höhe : Breite</span>. Hier 3 nach oben bei 4 nach rechts, also <span class="m">m = ${brRoh(3, 4)} = 0,75</span>.`,
      v: () => ksys({ x: [-1, 6], y: [-1, 5], geraden: [{ m: 0.75, b: 0.5 }], dreieck: { x: 1, y: 1.25, dx: 4, dy: 3 } }),
      f: { q: "4 nach rechts, 3 nach oben. Wie groß ist m?", o: [
        { t: "0,75", ok: true, w: "Genau: 3 : 4 = 0,75. Die Höhe steht oben, die Breite unten." },
        { t: "1,33…", w: "Das ist 4 : 3. Die Breite gehört in den Nenner: m = Höhe : Breite." },
        { t: "3", w: "3 ist nur die Höhe. Sie verteilt sich auf 4 Schritte nach rechts." }] } },
    { t: `Geht die Gerade nach rechts <b>bergab</b>, ist m <b>negativ</b>. Aus zwei Punkten rechnest du: <span class="m">m = (y₂ − y₁) : (x₂ − x₁)</span>. Für P(1 | 4) und Q(3 | 0): <span class="m">m = (0 − 4) : (3 − 1) = −4 : 2 = −2</span>.`,
      v: () => ksys({ x: [-1, 5], y: [-1, 7], geraden: [{ m: -2, b: 6 }], dreieck: { x: 1, y: 4, dx: 2, dy: -4 }, punkte: [{ x: 1, y: 4, k: "a", t: "P" }, { x: 3, y: 0, k: "a", t: "Q" }] }),
      f: { q: "P(1 | 4), Q(3 | 0). Welche Steigung hat die Gerade?", o: [
        { t: "−2", ok: true, w: "Genau: (0 − 4) : (3 − 1) = −2. Es geht bergab." },
        { t: "2", w: "Die y-Werte werden kleiner: von 4 auf 0. Das ergibt eine negative Steigung." },
        { t: "−0,5", w: "Das ist Breite : Höhe. Richtig ist Höhe : Breite, also (y₂ − y₁) : (x₂ − x₁)." }] } },
    { t: `Steht die Gleichung schon da, liest du m ab: Es ist die Zahl <b>vor dem x</b>. In <span class="m">y = 5 − 3x</span> ist <span class="m">m = −3</span>, das Minus gehört dazu. Die 5 ist b.`,
      v: () => ksys({ x: [-1, 4], y: [-5, 6], geraden: [{ m: -3, b: 5 }], punkte: [{ x: 0, y: 5, k: "b", t: "b = 5" }] }) },
  ],
  merke: `m = (y₂ − y₁) : (x₂ − x₁) = Höhe : Breite des Steigungsdreiecks. Bergauf ist m positiv, bergab negativ. In y = m · x + b steht m vor dem x.`,
  stolper: `Nicht Breite : Höhe rechnen. Und bei beiden Differenzen denselben Punkt zuerst nehmen, sonst stimmt das Vorzeichen nicht.`,
  neu() {
    const art = wahl(["punkte", "punkte", "dreieck", "dreieck", "ablesen"]);
    if (art === "punkte") {
      const { p, q } = steigung([1, 1, 2, 3, 4]);
      const k = wahl([1, 1, 2]), dx = q * k * (Math.random() < 0.25 ? -1 : 1), dy = p * k * Math.sign(dx);
      const x1 = zufall(-5, 4), y1 = zufall(-5, 5), x2 = x1 + dx, y2 = y1 + dy, m = r6(p / q), tol = tolM(q);
      const fallen = [
        ...(dy !== 0 ? [{ wert: dx / dy, text: `Du hast Breite durch Höhe geteilt. Richtig ist (y₂ − y₁) : (x₂ − x₁) = ${zf(dy)} : ${zfK(dx)}.` }] : []),
        { wert: -m, text: `Das Vorzeichen stimmt nicht. Nimm bei beiden Differenzen Q zuerst: y: ${zf(y2)} − ${zfK(y1)} = ${zf(dy)}, x: ${zf(x2)} − ${zfK(x1)} = ${zf(dx)}.` },
        { wert: dy, text: `${zf(dy)} ist nur der Unterschied der y-Werte. Teile noch durch den Unterschied der x-Werte, ${zf(dx)}.` },
        { wert: (y2 + y1) / (x2 + x1), text: `Gesucht sind Unterschiede, keine Summen: y₂ − y₁ und x₂ − x₁.` },
      ];
      return {
        html: `<p>Eine Gerade geht durch die Punkte <b>${pkt("P", x1, y1)}</b> und <b>${pkt("Q", x2, y2)}</b>. Berechne die Steigung m.</p>`,
        geschichte: "punkte-" + (q === 1 ? "ganz" : "bruch"),
        felder: [Fz("m", "Steigung m", m, fallen, tol)],
        tipps: [`m = (y₂ − y₁) : (x₂ − x₁)`, `y: ${zf(y2)} − ${zfK(y1)} = ${zf(dy)}, x: ${zf(x2)} − ${zfK(x1)} = ${zf(dx)}.`, q > 1 ? "Du kannst auch einen Bruch eingeben, zum Beispiel 2/3." : "Teile die beiden Unterschiede."],
        loesung: rechenweg([[`m = (${zf(y2)} − ${zfK(y1)}) : (${zf(x2)} − ${zfK(x1)})`, ""], [`= ${zf(dy)} : ${zfK(dx)} = <b>${mH(p, q)}</b>`, ""]]),
        sok: { art, x1, y1, x2, y2, dx, dy, p, q, m },
      };
    }
    if (art === "dreieck") {
      const { p, q } = steigung([1, 2, 2, 3, 3, 4], 3);
      const k = q === 1 ? wahl([1, 2]) : 1, dx = q * k, dy = p * k, m = r6(p / q), tol = tolM(q);
      let b = zufall(-3, 3); const xa = zufall(-1, 2), ya = r6(m * xa + b);
      if (!Number.isInteger(ya)) b = r6(b + (Math.round(ya) - ya));
      const yaG = r6(m * xa + b), fw = fenster([xa, xa + dx], [yaG, yaG + dy, b], 1);
      const fallen = [
        { wert: dx / dy, text: `Du hast Breite durch Höhe geteilt. m = Höhe : Breite = ${zf(dy)} : ${dx}.` },
        { wert: -m, text: dy < 0 ? `Die Gerade fällt nach rechts. Dann ist die Steigung negativ.` : `Die Gerade steigt nach rechts. Dann ist die Steigung positiv.` },
        { wert: dy, text: `${zf(Math.abs(dy))} ist nur die Höhe. Sie verteilt sich auf ${dx} Kästchen nach rechts: Teile durch ${dx}.` },
        { wert: b, text: `${zf(b)} ist der y-Achsenabschnitt b, nicht die Steigung.` },
      ];
      return {
        html: `<p>Lies am Steigungsdreieck die Steigung der Geraden ab.</p>`,
        geschichte: "dreieck-" + (p < 0 ? "fallend" : "steigend"),
        bild: ksys({ ...fw, geraden: [{ m, b }], dreieck: { x: xa, y: yaG, dx, dy, tx: "", ty: "" }, punkte: [{ x: xa, y: yaG, k: "a" }, { x: xa + dx, y: r6(yaG + dy), k: "a" }] }),
        felder: [Fz("m", "Steigung m", m, fallen, tol)],
        tipps: [`Zähle die Kästchen: wie weit nach rechts, wie weit nach ${dy > 0 ? "oben" : "unten"}?`, `${dx} nach rechts, ${Math.abs(dy)} nach ${dy > 0 ? "oben" : "unten"}. m = Höhe : Breite.`],
        loesung: `${ksys({ ...fw, geraden: [{ m, b }], dreieck: { x: xa, y: yaG, dx, dy } })}${rechenweg([[`${dx} nach rechts, ${Math.abs(dy)} nach ${dy > 0 ? "oben" : "unten"}`, ""], [`m = ${zf(dy)} : ${dx} = <b>${mH(p, q)}</b>`, ""]])}`,
        sok: { art, xa, ya: yaG, dx, dy, p, q, m, b, fw },
      };
    }
    /* ablesen */
    const { p, q } = steigung([1, 1, 1, 2, 4], 5), m = r6(p / q);
    let b = zufall(-8, 8); if (b === 0) b = 3;
    const form = wahl(["normal", "normal", "vorn", "geteilt"].filter((f) => f !== "geteilt" || q === 2));
    let glText;
    if (form === "normal") glText = glH(p, q, b);
    else if (form === "vorn") glText = `y = ${zf(b)} ${p < 0 ? "−" : "+"} ${mxH(Math.abs(p), q)}`;
    else glText = `y = ${p < 0 ? "−" : ""}${brRoh(Math.abs(p) === 1 ? "x" : Math.abs(p) + "x", 2)} ${b < 0 ? "−" : "+"} ${zf(Math.abs(b))}`;
    const fallen = [
      { wert: b, text: `${zf(b)} ist der y-Achsenabschnitt b. Die Steigung ist die Zahl, die mit x malgenommen wird.` },
      { wert: -m, text: `Das Vorzeichen vor dem x gehört zur Steigung.` },
      ...(form === "geteilt" ? [{ wert: p, text: `Der ganze Term ${Math.abs(p) === 1 ? "x" : Math.abs(p) + "x"} wird durch 2 geteilt. Also ist m = ${zf(p)} : 2 = ${zf(m)}.` }] : []),
    ];
    return {
      html: `<p>Welche Steigung hat die Gerade?</p>${gross(glText)}`,
      geschichte: "ablesen-" + form,
      felder: [Fz("m", "Steigung m", m, fallen)],
      tipps: [`Ordne zur Form y = m · x + b: Welche Zahl wird mit x malgenommen?`, `Das Vorzeichen davor gehört dazu.`],
      loesung: rechenweg([[`${glText}`, ""], ...(form === "normal" ? [] : [[`y = ${termH(p, q, b)} <span class="leise">(geordnet)</span>`, ""]]), [`m = <b>${mH(p, q)}</b>`, `b = ${zf(b)}`]]),
      sok: { art, p, q, m, b, form },
    };
  },
});

/* ---------- 2 · Gleichung aufstellen ---------- */
STATIONEN.push({
  id: "l-gleichung", titel: "Gleichung aufstellen", ziel: 5,
  vor: [
    { t: `Für die Gleichung <span class="m">y = m · x + b</span> brauchst du zwei Zahlen: die Steigung <b>m</b> und den <b>y-Achsenabschnitt b</b>. b ist der y-Wert, an dem die Gerade die y-Achse schneidet.`,
      v: () => ksys({ x: [-2, 4], y: [-3, 5], geraden: [{ m: 1.5, b: -2 }], punkte: [{ x: 0, y: -2, k: "b", t: "b = −2" }], dreieck: { x: 0, y: -2, dx: 2, dy: 3 } }),
      f: { q: "Am Graphen: b = −2, 2 nach rechts und 3 nach oben. Wie heißt die Gleichung?", o: [
        { t: "y = 1,5x − 2", ok: true, w: "Genau: m = 3 : 2 = 1,5 und b = −2." },
        { t: "y = −2x + 1,5", w: "m und b sind vertauscht. Die Steigung steht vor dem x." },
        { t: "y = 3x − 2", w: "3 ist nur die Höhe. Sie gehört zu 2 Schritten nach rechts: m = 3 : 2." }] } },
    { t: `Kennst du <b>m und einen Punkt</b>, setzt du den Punkt ein und rechnest b aus. Für m = 2 und P(3 | 5): <span class="m">5 = 2 · 3 + b</span>, also <span class="m">5 = 6 + b</span> und <span class="m">b = −1</span>.`,
      v: () => ksys({ x: [-1, 5], y: [-2, 7], geraden: [{ m: 2, b: -1 }], punkte: [{ x: 3, y: 5, k: "a", t: "P(3 | 5)" }, { x: 0, y: -1, k: "b", t: "b" }] }),
      f: { q: "m = 2, P(3 | 5). Wie groß ist b?", o: [
        { t: "−1", ok: true, w: "Genau: 5 = 6 + b, also b = 5 − 6 = −1." },
        { t: "11", w: "Du hast 6 addiert statt abgezogen. Aus 5 = 6 + b folgt b = 5 − 6." },
        { t: "5", w: "5 ist der y-Wert von P. b ist der y-Wert bei x = 0." }] } },
    { t: `Kennst du <b>zwei Punkte</b>, rechnest du zuerst m aus den Unterschieden und dann b mit einem der Punkte. Zur Probe setzt du den anderen Punkt ein.`,
      v: () => ksys({ x: [-1, 6], y: [-1, 6], geraden: [{ m: -1, b: 5 }], punkte: [{ x: 1, y: 4, k: "a", t: "P(1 | 4)" }, { x: 4, y: 1, k: "a", t: "Q(4 | 1)" }] }) },
  ],
  merke: `Erst m bestimmen (Steigungsdreieck oder zwei Punkte), dann einen Punkt in y = m · x + b einsetzen und nach b auflösen. Probe mit einem zweiten Punkt.`,
  stolper: `b ist nicht der y-Wert irgendeines Punktes, sondern der y-Wert bei x = 0. Beim Auflösen nach b das Vorzeichen mitnehmen.`,
  neu() {
    const art = wahl(["mPunkt", "mPunkt", "zweiPunkte", "zweiPunkte", "graph"]);
    const { p, q } = steigung(art === "graph" ? [1, 1, 2, 3] : [1, 1, 1, 2, 3], 3), m = r6(p / q), tol = tolM(q);
    const b = nichtNull(-6, 6);
    const xP = q * zufall(-3, 3) || q, yP = r6(m * xP + b);
    const bFallen = [
      { wert: yP + m * xP, text: `Beim Auflösen ist ein Vorzeichen verrutscht: b = y − m · x = ${zf(yP)} − ${zfK(r6(m * xP))}.` },
      { wert: yP, text: `${zf(yP)} ist der y-Wert des Punktes. b ist der y-Wert bei x = 0.` },
      { wert: m, text: `Das ist die Steigung. Gefragt ist der y-Achsenabschnitt.` },
      { wert: yP - xP, text: `Du hast x statt m · x abgezogen. b = y − m · x.` },
    ];
    if (art === "mPunkt") {
      return {
        html: `<p>Eine Gerade hat die Steigung <b>m = ${mH(p, q)}</b> und geht durch den Punkt <b>${pkt("P", xP, yP)}</b>. Stelle die Funktionsgleichung y = m · x + b auf.</p>`,
        geschichte: "mPunkt",
        felder: [Fz("m", "m", m, [{ wert: -m, text: "Die Steigung ist in der Aufgabe gegeben." }], tol), Fz("b", "b", b, bFallen)],
        tipps: [`Setze P in y = m · x + b ein: ${zf(yP)} = ${mH(p, q)} · ${zfK(xP)} + b.`, `${zf(yP)} = ${zf(r6(m * xP))} + b. Löse nach b auf.`],
        loesung: rechenweg([[`${zf(yP)} = ${mH(p, q)} · ${zfK(xP)} + b`, "P eingesetzt"], [`${zf(yP)} = ${zf(r6(m * xP))} + b`, ""], [`b = ${zf(yP)} − ${zfK(r6(m * xP))} = ${zf(b)}`, ""], [`<b>${glH(p, q, b)}</b>`, ""]]),
        sok: { art, p, q, m, b, xP, yP },
      };
    }
    if (art === "zweiPunkte") {
      const k = wahl([1, 2]) * (Math.random() < 0.3 ? -1 : 1), xQ = xP + q * k, yQ = r6(m * xQ + b), dx = xQ - xP, dy = r6(yQ - yP);
      return {
        html: `<p>Eine Gerade geht durch <b>${pkt("P", xP, yP)}</b> und <b>${pkt("Q", xQ, yQ)}</b>. Stelle die Funktionsgleichung y = m · x + b auf.</p>`,
        geschichte: "zweiPunkte",
        felder: [
          Fz("m", "m", m, [
            ...(dy !== 0 ? [{ wert: dx / dy, text: `Breite durch Höhe ist falsch herum. m = (y₂ − y₁) : (x₂ − x₁) = ${zf(dy)} : ${zfK(dx)}.` }] : []),
            { wert: -m, text: `Das Vorzeichen stimmt nicht: beide Differenzen mit demselben Punkt zuerst bilden.` },
            { wert: dy, text: `Teile den Unterschied der y-Werte noch durch den der x-Werte (${zf(dx)}).` }], tol),
          Fz("b", "b", b, bFallen),
        ],
        tipps: [`Erst m: (${zf(yQ)} − ${zfK(yP)}) : (${zf(xQ)} − ${zfK(xP)}).`, `m = ${mH(p, q)}. Setze nun P ein: ${zf(yP)} = ${mH(p, q)} · ${zfK(xP)} + b.`],
        loesung: rechenweg([[`m = ${zf(dy)} : ${zfK(dx)} = ${mH(p, q)}`, ""], [`${zf(yP)} = ${zf(r6(m * xP))} + b`, "P eingesetzt"], [`b = ${zf(b)}`, ""], [`<b>${glH(p, q, b)}</b>`, `Probe mit Q: ${mH(p, q)} · ${zfK(xQ)} ${b < 0 ? "−" : "+"} ${zf(Math.abs(b))} = ${zf(yQ)}`]]),
        sok: { art, p, q, m, b, xP, yP, xQ, yQ, dx, dy },
      };
    }
    /* graph: Achsenabschnitt und Steigungsdreieck ablesen */
    const dx = q, dy = p, fw = fenster([0, dx, -1], [b, b + dy], 1);
    return {
      html: `<p>Lies am Graphen den y-Achsenabschnitt und die Steigung ab. Wie heißt die Funktionsgleichung?</p>`,
      geschichte: "graph-" + (q === 1 ? "ganz" : "bruch"),
      bild: ksys({ ...fw, geraden: [{ m, b }], dreieck: { x: 0, y: b, dx, dy, tx: "", ty: "" }, punkte: [{ x: 0, y: b, k: "b" }, { x: dx, y: b + dy, k: "a" }] }),
      felder: [
        Fz("m", "m", m, [{ wert: dx / dy, text: `Breite durch Höhe ist falsch herum: m = Höhe : Breite.` }, { wert: -m, text: p < 0 ? "Die Gerade fällt, m ist negativ." : "Die Gerade steigt, m ist positiv." }, { wert: b, text: "Das ist der y-Achsenabschnitt." }], tol),
        Fz("b", "b", b, [{ wert: m, text: "Das ist die Steigung. b ist die Stelle, an der die Gerade die y-Achse schneidet." }, { wert: -b, text: "Schau genau, ob der Schnittpunkt mit der y-Achse oberhalb oder unterhalb der x-Achse liegt." }, ...(m !== 0 ? [{ wert: -b / m, text: "Das ist die Stelle auf der x-Achse. b liegt auf der y-Achse." }] : [])]),
      ],
      tipps: [`Wo schneidet die Gerade die y-Achse? Das ist b.`, `Vom Punkt auf der y-Achse ${dx} nach rechts: Wie weit geht es nach ${dy > 0 ? "oben" : "unten"}?`],
      loesung: `${ksys({ ...fw, geraden: [{ m, b }], dreieck: { x: 0, y: b, dx, dy }, punkte: [{ x: 0, y: b, k: "b", t: `b = ${zf(b)}` }] })}${rechenweg([[`b = ${zf(b)}, m = ${zf(dy)} : ${dx} = ${mH(p, q)}`, ""], [`<b>${glH(p, q, b)}</b>`, ""]])}`,
      sok: { art, p, q, m, b, dx, dy, fw },
    };
  },
});

/* ---------- 3 · Punkte und Nullstelle ---------- */
STATIONEN.push({
  id: "l-punkte", titel: "Punkte und Nullstelle", ziel: 5,
  vor: [
    { t: `Liegt der Punkt P(2 | 1) auf der Geraden <span class="m">y = 3x − 5</span>? Setze x = 2 ein: <span class="m">3 · 2 − 5 = 1</span>. Das ist genau der y-Wert von P. Also liegt P auf der Geraden. Das heißt <b>Punktprobe</b>.`,
      v: () => ksys({ x: [-1, 4], y: [-6, 5], geraden: [{ m: 3, b: -5 }], punkte: [{ x: 2, y: 1, k: "a", t: "P(2 | 1)" }] }) },
    { t: `Ist <b>y gegeben</b> und x gesucht, setzt du y ein und löst die Gleichung: <span class="m">7 = 3x − 5</span>, also <span class="m">12 = 3x</span> und <span class="m">x = 4</span>.`,
      v: () => ksys({ x: [-1, 5], y: [-6, 8], geraden: [{ m: 3, b: -5 }], punkte: [{ x: 4, y: 7, k: "a", t: "(4 | 7)" }] }),
      f: { q: "y = 3x − 5. Für welches x ist y = 7?", o: [
        { t: "x = 4", ok: true, w: "Genau: 7 + 5 = 12 und 12 : 3 = 4. Probe: 3 · 4 − 5 = 7." },
        { t: "x = 16", w: "Das ist y für x = 7. Hier ist y gegeben, gesucht ist x." },
        { t: "x = 0,67", w: "Du hast 5 abgezogen statt addiert: 7 = 3x − 5, auf beiden Seiten + 5." }] } },
    { t: `Die <b>Nullstelle</b> ist die Stelle, an der die Gerade die x-Achse schneidet. Dort ist <span class="m">y = 0</span>: <span class="m">0 = 3x − 5</span>, also <span class="m">x = ${brRoh(5, 3)} ≈ 1,67</span>.`,
      v: () => ksys({ x: [-1, 4], y: [-6, 5], geraden: [{ m: 3, b: -5 }], punkte: [{ x: 5 / 3, y: 0, k: "b", t: "Nullstelle" }] }) },
  ],
  merke: `x gegeben: einsetzen und ausrechnen. y gegeben: einsetzen und nach x auflösen. Nullstelle: y = 0 setzen. Punktprobe: Kommt beim Einsetzen der y-Wert des Punktes heraus?`,
  stolper: `Bei negativem x Klammern setzen: 2 · (−3) + 1 = −5, nicht 2 · 3 + 1.`,
  neu() {
    const art = wahl(["probe", "yWert", "yWert", "xWert", "xWert", "null", "null"]);
    const { p, q } = steigung([1, 1, 1, 2], 4), m = r6(p / q);
    const b = nichtNull(-8, 8);
    const gl = glH(p, q, b);
    if (art === "probe") {
      const xP = q * zufall(-3, 4), yEcht = r6(m * xP + b), liegt = Math.random() < 0.5;
      const yP = liegt ? yEcht : r6(yEcht + wahl([-2, -1, 1, 2, 2 * b === 0 ? 3 : -2 * b].filter((d) => d !== 0)));
      return {
        html: `<p>Liegt der Punkt <b>${pkt("P", xP, yP)}</b> auf der Geraden?</p>${gross(gl)}`,
        geschichte: "probe-" + (liegt ? "ja" : "nein"),
        felder: [],
        auswahl: { label: "Der Punkt P …", optionen: ["liegt auf der Geraden", "liegt nicht auf der Geraden"], richtig: liegt ? 0 : 1,
          falsch: () => `Setze x = ${zf(xP)} ein: ${mH(p, q)} · ${zfK(xP)} ${b < 0 ? "−" : "+"} ${zf(Math.abs(b))} = ${zf(yEcht)}. ${liegt ? "Das ist genau der y-Wert von P." : `P hat aber den y-Wert ${zf(yP)}.`}` },
        tipps: [`Setze den x-Wert von P in die Gleichung ein.`, `Vergleiche das Ergebnis mit dem y-Wert von P.`],
        loesung: rechenweg([[`${mH(p, q)} · ${zfK(xP)} ${b < 0 ? "−" : "+"} ${zf(Math.abs(b))} = ${zf(yEcht)}`, "x eingesetzt"], [liegt ? `${zf(yEcht)} = ${zf(yP)}: P <b>liegt auf</b> der Geraden` : `${zf(yEcht)} ≠ ${zf(yP)}: P <b>liegt nicht auf</b> der Geraden`, ""]]),
        sok: { art, p, q, m, b, xP, yP, yEcht, liegt },
      };
    }
    if (art === "yWert") {
      const x = q * nichtNull(-4, 5), y = r6(m * x + b);
      return {
        html: `<p>Berechne den y-Wert für <b>x = ${zf(x)}</b>.</p>${gross(gl)}`,
        geschichte: "yWert-" + (x < 0 ? "neg" : "pos"),
        felder: [Fz("y", "y", y, [
          { wert: m * x - b, text: `Das Vorzeichen von b ist verrutscht: ${mH(p, q)} · ${zfK(x)} ${b < 0 ? "−" : "+"} ${zf(Math.abs(b))}.` },
          { wert: m * Math.abs(x) + b, text: `x ist negativ. Setze es mit Klammer ein: ${mH(p, q)} · ${zfK(x)}.` },
          { wert: m + x + b, text: `m wird mit x malgenommen, nicht addiert.` },
          { wert: (x - b) / m, text: `Hier ist x gegeben. Setze es einfach ein und rechne y aus.` }])],
        tipps: [`Setze x = ${zf(x)} ein: y = ${mH(p, q)} · ${zfK(x)} ${b < 0 ? "−" : "+"} ${zf(Math.abs(b))}.`, `Erst malnehmen, dann ${b < 0 ? "subtrahieren" : "addieren"}.`],
        loesung: rechenweg([[`y = ${mH(p, q)} · ${zfK(x)} ${b < 0 ? "−" : "+"} ${zf(Math.abs(b))}`, ""], [`y = ${zf(r6(m * x))} ${b < 0 ? "−" : "+"} ${zf(Math.abs(b))} = <b>${zf(y)}</b>`, ""]]),
        sok: { art, p, q, m, b, x, y },
      };
    }
    if (art === "xWert") {
      const x = q * nichtNull(-4, 5), y = r6(m * x + b);
      return {
        html: `<p>Für welches x hat die Funktion den Wert <b>y = ${zf(y)}</b>?</p>${gross(gl)}`,
        geschichte: "xWert",
        felder: [Fz("x", "x", x, [
          { wert: (y + b) / m, text: `Beim Rüberbringen von ${zf(b)} ist das Vorzeichen verrutscht. Rechne auf beiden Seiten ${b < 0 ? "+ " + zf(-b) : "− " + zf(b)}.` },
          { wert: m * y + b, text: `Das ist der y-Wert für x = ${zf(y)}. Hier ist y gegeben, x gesucht.` },
          { wert: (y - b) * m, text: `Zum Schluss durch ${mH(p, q)} teilen, nicht malnehmen.` },
          { wert: y / m - b, text: `Erst ${zf(b)} auf die andere Seite bringen, dann durch m teilen.` }])],
        tipps: [`Setze ein: ${zf(y)} = ${termH(p, q, b)}.`, `${b < 0 ? "Addiere " + zf(-b) : "Subtrahiere " + zf(b)} auf beiden Seiten, dann teile durch ${mH(p, q)}.`],
        loesung: rechenweg([[`${zf(y)} = ${termH(p, q, b)}`, ""], [`${zf(r6(y - b))} = ${mxH(p, q)}`, b < 0 ? `+ ${zf(-b)}` : `− ${zf(b)}`], [`x = <b>${zf(x)}</b>`, `: ${p < 0 ? `(${mH(p, q)})` : mH(p, q)}`]]),
        sok: { art, p, q, m, b, x, y },
      };
    }
    /* null: Nullstelle, ganz oder abbrechend */
    let x0, bb, pp = p, qq = q;
    do { x0 = r6(zufall(-12, 12) / wahl([1, 1, 2])); } while (x0 === 0);
    bb = r6(-m * x0);
    if (!Number.isInteger(bb * 2) || bb === 0) { pp = wahl([1, 2, 3, -1, -2, -3]); qq = 1; x0 = nichtNull(-6, 6); bb = -pp * x0; }
    const mm = r6(pp / qq), gl2 = glH(pp, qq, bb);
    return {
      html: `<p>Berechne die <b>Nullstelle</b> der Funktion.</p>${gross(gl2)}`,
      geschichte: "null-" + (Number.isInteger(x0) ? "ganz" : "halb"),
      felder: [Fz("x", "Nullstelle x", x0, [
        { wert: -x0, text: `Das Vorzeichen ist verrutscht: 0 = ${termH(pp, qq, bb)}, also ${mxH(pp, qq)} = ${zf(-bb)}.` },
        { wert: bb, text: `${zf(bb)} ist der y-Achsenabschnitt. Die Nullstelle liegt auf der x-Achse: setze y = 0.` },
        { wert: -bb * mm, text: `Zum Schluss durch ${mH(pp, qq)} teilen, nicht malnehmen.` }])],
      tipps: [`An der Nullstelle ist y = 0: 0 = ${termH(pp, qq, bb)}.`, `${mxH(pp, qq)} = ${zf(-bb)}. Teile durch ${mH(pp, qq)}.`],
      loesung: rechenweg([[`0 = ${termH(pp, qq, bb)}`, "y = 0"], [`${zf(-bb)} = ${mxH(pp, qq)}`, bb < 0 ? `+ ${zf(-bb)}` : `− ${zf(bb)}`], [`x = <b>${zf(x0)}</b>`, `: ${pp < 0 ? `(${mH(pp, qq)})` : mH(pp, qq)}`]]),
      sok: { art, p: pp, q: qq, m: mm, b: bb, x: x0 },
    };
  },
});

/* ---------- 4 · Schnittpunkt ---------- */
STATIONEN.push({
  id: "l-schnitt", titel: "Schnittpunkt zweier Geraden", ziel: 4,
  vor: [
    { t: `Im <b>Schnittpunkt</b> haben beide Geraden denselben x-Wert und denselben y-Wert. Darum setzt du die beiden Terme <b>gleich</b>: <span class="m">2x + 1 = −x + 7</span>.`,
      v: () => ksys({ x: [-1, 5], y: [-1, 8], geraden: [{ m: 2, b: 1 }, { m: -1, b: 7, k: "b" }], punkte: [{ x: 2, y: 5, k: "a", t: "S" }] }) },
    { t: `Dann löst du nach x auf: <span class="m">3x + 1 = 7</span>, <span class="m">3x = 6</span>, <span class="m">x = 2</span>. Den y-Wert bekommst du, wenn du x = 2 in <b>eine</b> der Gleichungen einsetzt: <span class="m">y = 2 · 2 + 1 = 5</span>. Der Schnittpunkt ist S(2 | 5).`,
      v: () => ksys({ x: [-1, 5], y: [-1, 8], geraden: [{ m: 2, b: 1 }, { m: -1, b: 7, k: "b" }], punkte: [{ x: 2, y: 5, k: "a", t: "S(2 | 5)" }] }),
      f: { q: "x = 2 ist gefunden. Wie bekommst du y?", o: [
        { t: "x = 2 in eine der beiden Gleichungen einsetzen", ok: true, w: "Genau. Zur Probe kannst du auch die andere nehmen: −2 + 7 = 5." },
        { t: "y = x, also y = 2", w: "Im Schnittpunkt sind x und y nicht gleich, sondern beide Geraden haben dort denselben y-Wert." },
        { t: "Die beiden b addieren: 1 + 7 = 8", w: "b ist nur der y-Wert bei x = 0. Setze x = 2 ein." }] } },
    { t: `Haben zwei Geraden <b>dieselbe Steigung</b> und verschiedene b, sind sie <b>parallel</b>: Sie schneiden sich nie. Beim Gleichsetzen fällt x weg und es bleibt etwas Falsches wie <span class="m">1 = 4</span>.`,
      v: () => ksys({ x: [-1, 5], y: [-1, 8], geraden: [{ m: 1, b: 1 }, { m: 1, b: 4, k: "b" }] }) },
  ],
  merke: `Terme gleichsetzen, nach x auflösen, x in eine Gleichung einsetzen. Gleiche Steigung, verschiedenes b: parallel, kein Schnittpunkt.`,
  stolper: `Beim Gleichsetzen x-Glieder auf eine Seite, Zahlen auf die andere. Das Vorzeichen wandert mit.`,
  neu() {
    const art = wahl(["schnitt", "schnitt", "schnitt", "lage"]);
    if (art === "schnitt") {
      const xs = nichtNull(-4, 5), ys = zufall(-5, 6);
      let m1, m2;
      do { m1 = nichtNull(-4, 4); m2 = nichtNull(-4, 4); } while (m1 === m2);
      const b1 = ys - m1 * xs, b2 = ys - m2 * xs;
      const g1 = glH(m1, 1, b1), g2 = glH(m2, 1, b2), dm = m1 - m2, db = b2 - b1;
      return {
        html: `<p>Berechne den Schnittpunkt der beiden Geraden.</p>${gross(`g: ${g1}`)}${gross(`h: ${g2}`)}`,
        geschichte: "schnitt",
        felder: [
          Fz("x", "x", xs, [
            { wert: -xs, text: `Das Vorzeichen ist verrutscht. Aus ${termH(m1, 1, b1)} = ${termH(m2, 1, b2)} folgt ${mxH(dm, 1)} = ${zf(db)}.` },
            { wert: (b1 + b2) / dm, text: `Bringe ${zf(b1)} mit umgedrehtem Vorzeichen auf die andere Seite.` },
            ...(m1 + m2 !== 0 ? [{ wert: db / (m1 + m2), text: `Bringe ${mxH(m2, 1)} mit umgedrehtem Vorzeichen auf die linke Seite: ${mxH(m1, 1)} ${m2 < 0 ? "+" : "−"} ${mxH(Math.abs(m2), 1)}.` }] : []),
            { wert: db * dm, text: `Zum Schluss durch ${zf(dm)} teilen.` }]),
          Fz("y", "y", ys, [
            { wert: xs, text: `Das ist x. Setze x = ${zf(xs)} in eine der Gleichungen ein.` },
            { wert: b1, text: `Das ist nur der y-Achsenabschnitt von g. Setze x = ${zf(xs)} ein.` },
            { wert: m1 * xs - b1, text: `Beim Einsetzen ist ein Vorzeichen verrutscht: ${zf(m1)} · ${zfK(xs)} ${b1 < 0 ? "−" : "+"} ${zf(Math.abs(b1))}.` }]),
        ],
        tipps: [`Setze gleich: ${termH(m1, 1, b1)} = ${termH(m2, 1, b2)}.`, `${mxH(dm, 1)} = ${zf(db)}. Dann x in g einsetzen.`],
        loesung: rechenweg([[`${termH(m1, 1, b1)} = ${termH(m2, 1, b2)}`, "gleichgesetzt"], [`${mxH(dm, 1)} = ${zf(db)}`, ""], [`x = ${zf(xs)}`, `: ${zfK(dm)}`], [`y = ${zf(m1)} · ${zfK(xs)} ${b1 < 0 ? "−" : "+"} ${zf(Math.abs(b1))} = ${zf(ys)}`, ""], [`<b>S(${zf(xs)} | ${zf(ys)})</b>`, ""]]),
        sok: { art, xs, ys, m1, m2, b1, b2, dm, db },
      };
    }
    /* lage: schneiden, parallel oder identisch */
    const fall = wahl(["schneiden", "parallel", "parallel", "gleich"]);
    const { p, q } = steigung([1, 1, 2], 3), m = r6(p / q);
    const b1 = nichtNull(-5, 5);
    let p2 = p, q2 = q, b2 = b1;
    if (fall === "parallel") do b2 = zufall(-6, 6); while (b2 === b1);
    if (fall === "schneiden") { do ({ p: p2, q: q2 } = steigung([1, 1, 2], 3)); while (p2 * q === p * q2); b2 = Math.random() < 0.5 ? b1 : zufall(-6, 6); }
    const g1 = glH(p, q, b1);
    const umf = fall === "gleich" ? wahl(["vorn", "doppelt"]) : "normal";
    let g2 = glH(p2, q2, b2);
    if (umf === "vorn") g2 = `y = ${zf(b2)} ${p2 < 0 ? "−" : "+"} ${mxH(Math.abs(p2), q2)}`;
    if (umf === "doppelt") g2 = `2y = ${termH(2 * p2, q2, 2 * b2)}`;
    const optionen = ["schneiden sich in genau einem Punkt", "sind parallel (kein Schnittpunkt)", "sind identisch (dieselbe Gerade)"];
    const richtig = { schneiden: 0, parallel: 1, gleich: 2 }[fall];
    return {
      html: `<p>Wie liegen die beiden Geraden zueinander?</p>${gross(`g: ${g1}`)}${gross(`h: ${g2}`)}`,
      geschichte: "lage-" + fall,
      felder: [],
      auswahl: { label: "Die Geraden …", optionen, richtig,
        falsch: (i) => (i === 0 ? `Vergleiche die Steigungen: g hat m = ${mH(p, q)}, h hat m = ${mH(p2, q2)}. Gleiche Steigung heißt: Sie schneiden sich nicht in genau einem Punkt.`
          : i === 1 ? (fall === "gleich" ? `Bringe h auf die Form y = m · x + b. Dann haben beide dieselbe Steigung und dasselbe b.` : `g hat m = ${mH(p, q)}, h hat m = ${mH(p2, q2)}. Verschiedene Steigungen: Sie schneiden sich.`)
            : `Identisch heißt: gleiche Steigung und gleiches b. ${fall === "parallel" ? `Hier ist b verschieden: ${zf(b1)} und ${zf(b2)}.` : `Hier sind die Steigungen verschieden.`}`) },
      tipps: [`Bringe beide Gleichungen in die Form y = m · x + b.`, `Vergleiche erst m, dann b.`],
      loesung: `<p>g: m = ${mH(p, q)}, b = ${zf(b1)}. h: ${umf === "normal" ? "" : `${glH(p2, q2, b2)}, also `}m = ${mH(p2, q2)}, b = ${zf(b2)}.</p><p>Die Geraden <b>${optionen[richtig]}</b>.</p>`,
      sok: { art, fall, p, q, m, b1, p2, q2, m2: r6(p2 / q2), b2, umf },
    };
  },
});

/* ---------- 5 · Sachaufgaben ---------- */
const N8 = ["Lena", "Finn", "Aylin", "Jonas", "Mila", "Elias", "Sophie", "Noah", "Emma", "Ben"];
STATIONEN.push({
  id: "l-sach", titel: "Sachaufgaben", ziel: 4,
  vor: [
    { t: `Viele Preise sind lineare Funktionen: eine feste <b>Grundgebühr</b> und dazu ein Preis <b>je Einheit</b>. Ein Taxi kostet 4 € Grundpreis und 2 € je Kilometer: <span class="m">y = 2x + 4</span>. Der Preis je Einheit ist m, die Grundgebühr ist b.`,
      v: () => ksys({ x: [0, 8], y: [0, 20], geraden: [{ m: 2, b: 4 }], punkte: [{ x: 0, y: 4, k: "b", t: "Grundpreis" }] }) },
    { t: `Wird etwas <b>weniger</b>, ist m negativ. Eine Kerze ist 24 cm hoch und brennt 3 cm pro Stunde ab: <span class="m">y = −3x + 24</span>. Abgebrannt ist sie, wenn y = 0 ist: <span class="m">x = 8</span> Stunden.`,
      v: () => ksys({ x: [0, 9], y: [0, 26], geraden: [{ m: -3, b: 24 }], punkte: [{ x: 8, y: 0, k: "b", t: "8 h" }] }),
      f: { q: "Kerze: 24 cm hoch, 3 cm pro Stunde. Wie hoch ist sie nach 5 Stunden?", o: [
        { t: "9 cm", ok: true, w: "Genau: −3 · 5 + 24 = 9." },
        { t: "15 cm", w: "15 cm sind abgebrannt. Übrig sind 24 − 15 = 9 cm." },
        { t: "39 cm", w: "Die Kerze wird kürzer, nicht länger: m ist negativ." }] } },
    { t: `Zwei Tarife vergleichst du mit dem <b>Schnittpunkt</b>: Ab dort ist der andere Tarif günstiger. Setze die beiden Terme gleich.`,
      v: () => ksys({ x: [0, 8], y: [0, 40], geraden: [{ m: 3, b: 12 }, { m: 6, b: 0, k: "b" }], punkte: [{ x: 4, y: 24, k: "a", t: "gleich teuer" }] }) },
  ],
  merke: `Was fest ist (am Anfang), ist b. Was je Einheit dazukommt oder wegfällt, ist m. Dann wie gewohnt: einsetzen, nach x auflösen, gleichsetzen.`,
  stolper: `Einheiten prüfen: Cent und Euro, Minuten und Stunden nicht mischen.`,
  neu() {
    const K = wahl(["taxi", "taxi", "kerze", "tank", "tarif"]);
    const wer = wahl(N8);
    if (K === "taxi") {
      const G = wahl([3, 3.5, 4, 4.5, 5]), pk = wahl([1.8, 2, 2.2, 2.4, 2.5]), frage = wahl(["gleichung", "wert", "umkehr"]);
      const km = zufall(3, 18), preis = r6(pk * km + G);
      const geld = (x) => r6(x).toFixed(2).replace(".", ",") + " €";
      const intro = `<p>Ein Taxi kostet ${geld(G)} Grundpreis und ${geld(pk)} je gefahrenem Kilometer.</p>`;
      if (frage === "gleichung") return {
        html: intro + `<p>Stelle die Funktion <i>Strecke in km → Preis in €</i> als y = m · x + b auf.</p>`, geschichte: "taxi-gleichung",
        felder: [Fz("m", "m (€ je km)", pk, [{ wert: G, text: "Das ist der Grundpreis. Er wird nicht mit den Kilometern malgenommen, er ist b." }]), Fz("b", "b (€)", G, [{ wert: pk, text: "Das ist der Preis je Kilometer. Er ist die Steigung m." }, { wert: 0, text: "Auch bei 0 km zahlst du schon den Grundpreis." }])],
        tipps: ["Was zahlst du schon bei 0 km? Das ist b.", "Was kommt je Kilometer dazu? Das ist m."],
        loesung: rechenweg([[`m = ${kz(pk, 2)} (je km), b = ${kz(G, 2)} (Grundpreis)`, ""], [`<b>y = ${kz(pk, 2)}x + ${kz(G, 2)}</b>`, ""]]),
        sok: { K, frage, m: pk, b: G, x: km, y: preis, wer },
      };
      if (frage === "wert") return {
        html: intro + `<p>${wer} fährt ${km} km. Wie viel kostet die Fahrt?</p>`, geschichte: "taxi-wert",
        felder: [Fz("y", "Preis (in €)", preis, [{ wert: pk * km, text: `Der Grundpreis von ${geld(G)} kommt noch dazu.` }, { wert: (pk + G) * km, text: "Der Grundpreis wird nur einmal gezahlt, nicht je Kilometer." }, { wert: G * km + pk, text: "Vertauscht: Der Preis je Kilometer wird mit den Kilometern malgenommen." }], 0.006)],
        tipps: [`y = ${kz(pk, 2)}x + ${kz(G, 2)}`, `Setze x = ${km} ein.`],
        loesung: rechenweg([[`y = ${kz(pk, 2)} · ${km} + ${kz(G, 2)}`, ""], [`= ${kz(pk * km, 2)} + ${kz(G, 2)} = <b>${geld(preis)}</b>`, ""]]),
        sok: { K, frage, m: pk, b: G, x: km, y: preis, wer },
      };
      return {
        html: intro + `<p>${wer} hat ${geld(preis)} bezahlt. Wie viele Kilometer ist ${wer} gefahren?</p>`, geschichte: "taxi-umkehr",
        felder: [Fz("x", "Strecke (in km)", km, [{ wert: preis / pk, text: `Zieh zuerst den Grundpreis ab: ${kz(preis, 2)} − ${kz(G, 2)}.` }, { wert: (preis + G) / pk, text: "Der Grundpreis wird abgezogen, nicht addiert." }, { wert: preis - G, text: `Das sind die Euro für die Kilometer. Teile noch durch ${kz(pk, 2)} € je km.` }], 0.006)],
        tipps: [`${kz(preis, 2)} = ${kz(pk, 2)}x + ${kz(G, 2)}`, `Erst ${kz(G, 2)} abziehen, dann durch ${kz(pk, 2)} teilen.`],
        loesung: rechenweg([[`${kz(preis, 2)} = ${kz(pk, 2)}x + ${kz(G, 2)}`, ""], [`${kz(preis - G, 2)} = ${kz(pk, 2)}x`, `− ${kz(G, 2)}`], [`x = <b>${km}</b> km`, `: ${kz(pk, 2)}`]]),
        sok: { K, frage, m: pk, b: G, x: km, y: preis, wer },
      };
    }
    if (K === "kerze") {
      const r = wahl([0.5, 1, 1.5, 2, 2.5, 3]), dauer = zufall(6, 16), h0 = r6(r * dauer);
      if (h0 < 8 || h0 > 32) return this.neu();
      const frage = wahl(["wert", "null", "gleichung"]), t = zufall(2, dauer - 1), h = r6(h0 - r * t);
      const intro = `<p>Eine Kerze ist ${kz(h0, 1)} cm hoch. Sie brennt gleichmäßig ${kz(r, 1)} cm pro Stunde ab.</p>`;
      if (frage === "gleichung") return {
        html: intro + `<p>Stelle die Funktion <i>Zeit in Stunden → Höhe in cm</i> als y = m · x + b auf.</p>`, geschichte: "kerze-gleichung",
        felder: [Fz("m", "m (cm je Stunde)", -r, [{ wert: r, text: "Die Kerze wird kürzer. Die Steigung ist negativ." }, { wert: h0, text: "Das ist die Anfangshöhe, also b." }]), Fz("b", "b (cm)", h0, [{ wert: -r, text: "Das ist die Steigung. b ist die Höhe zu Beginn." }, { wert: dauer, text: "Das ist die Brenndauer. b ist die Höhe bei x = 0." }])],
        tipps: ["Wie hoch ist die Kerze bei x = 0? Das ist b.", "Pro Stunde wird sie kürzer: m ist negativ."],
        loesung: rechenweg([[`m = −${kz(r, 1)}, b = ${kz(h0, 1)}`, ""], [`<b>y = −${kz(r, 1)}x + ${kz(h0, 1)}</b>`, ""]]),
        sok: { K, frage, m: -r, b: h0, x: t, y: h, dauer, wer },
      };
      if (frage === "wert") return {
        html: intro + `<p>Wie hoch ist die Kerze nach ${t} Stunden?</p>`, geschichte: "kerze-wert",
        felder: [Fz("y", "Höhe (in cm)", h, [{ wert: r * t, text: `So viel ist abgebrannt. Übrig sind ${kz(h0, 1)} − ${kz(r * t, 1)}.` }, { wert: h0 + r * t, text: "Die Kerze wird kürzer: m ist negativ." }])],
        tipps: [`y = −${kz(r, 1)}x + ${kz(h0, 1)}`, `Setze x = ${t} ein.`],
        loesung: rechenweg([[`y = −${kz(r, 1)} · ${t} + ${kz(h0, 1)}`, ""], [`= <b>${kz(h, 1)}</b> cm`, ""]]),
        sok: { K, frage, m: -r, b: h0, x: t, y: h, dauer, wer },
      };
      return {
        html: intro + `<p>Nach wie vielen Stunden ist die Kerze ganz abgebrannt?</p>`, geschichte: "kerze-null",
        felder: [Fz("x", "Zeit (in Stunden)", dauer, [{ wert: h0 * r, text: `Teile die Höhe durch das, was pro Stunde abbrennt: ${kz(h0, 1)} : ${kz(r, 1)}.` }, { wert: -dauer, text: "Eine Zeit ist nicht negativ. Prüfe die Vorzeichen." }])],
        tipps: ["Abgebrannt heißt: Höhe y = 0.", `0 = −${kz(r, 1)}x + ${kz(h0, 1)}`],
        loesung: rechenweg([[`0 = −${kz(r, 1)}x + ${kz(h0, 1)}`, "y = 0"], [`${kz(r, 1)}x = ${kz(h0, 1)}`, `+ ${kz(r, 1)}x`], [`x = <b>${dauer}</b> Stunden`, `: ${kz(r, 1)}`]]),
        sok: { K, frage, m: -r, b: h0, x: dauer, y: 0, dauer, wer },
      };
    }
    if (K === "tank") {
      const fuellen = Math.random() < 0.5, r = wahl([15, 20, 25, 30, 40, 50]), V0 = fuellen ? wahl([100, 150, 200, 250]) : wahl([600, 800, 900, 1000, 1200]);
      const ziel = fuellen ? V0 + r * zufall(8, 30) : 0, t = r6((ziel - V0) / (fuellen ? r : -r));
      if (!fuellen && !Number.isInteger(t)) return this.neu();
      const m = fuellen ? r : -r;
      const intro = fuellen
        ? `<p>In einem Regenwassertank sind ${V0} Liter. Eine Pumpe füllt pro Minute ${r} Liter nach.</p><p>Nach wie vielen Minuten sind ${ziel} Liter im Tank?</p>`
        : `<p>Ein Wassertank enthält ${V0} Liter. Pro Minute fließen ${r} Liter ab.</p><p>Nach wie vielen Minuten ist der Tank leer?</p>`;
      return {
        html: intro, geschichte: "tank-" + (fuellen ? "fuellen" : "leeren"),
        felder: [Fz("x", "Zeit (in Minuten)", t, fuellen
          ? [{ wert: ziel / r, text: `Im Tank waren schon ${V0} Liter. Rechne mit dem Unterschied: ${ziel} − ${V0}.` }, { wert: (ziel + V0) / r, text: "Die Anfangsmenge wird abgezogen, nicht addiert." }, { wert: ziel - V0, text: `Das sind Liter. Teile noch durch ${r} Liter pro Minute.` }]
          : [{ wert: -t, text: "Eine Zeit ist nicht negativ. Prüfe die Vorzeichen." }, { wert: V0, text: `Das sind Liter. Teile noch durch ${r} Liter pro Minute.` }, { wert: V0 * r, text: `Teile die Literzahl durch ${r}, nicht malnehmen.` }], 0.006)],
        tipps: [`y = ${zf(m)}x + ${V0}`, `Setze y = ${ziel} und löse nach x auf.`],
        loesung: rechenweg([[`${ziel} = ${zf(m)}x + ${V0}`, ""], [`${zf(ziel - V0)} = ${zf(m)}x`, `− ${V0}`], [`x = <b>${kz(t, 2)}</b> Minuten`, `: ${zfK(m)}`]]),
        sok: { K, frage: "umkehr", m, b: V0, x: t, y: ziel, fuellen, wer },
      };
    }
    /* tarif: zwei Tarife, ab wann gleich teuer */
    const A = wahl([{ g: 20, p: 3 }, { g: 30, p: 2 }, { g: 24, p: 4 }, { g: 15, p: 5 }, { g: 36, p: 3 }, { g: 40, p: 2 }]);
    const pB = A.p + wahl([2, 3, 4, 5, 6]), x = r6(A.g / (pB - A.p));
    if (!Number.isInteger(x) || x < 3) return this.neu();
    const y = A.p * x + A.g;
    const ort = wahl([{ n: "kletterhalle", t: "Kletterhalle", wo: "In der Kletterhalle", e: "Besuch", ee: "Besuche", vs: "Monatskarte" }, { n: "schwimmbad", t: "Schwimmbad", wo: "Im Schwimmbad", e: "Eintritt", ee: "Eintritte", vs: "Monatskarte" }]);
    return {
      html: `<p>${ort.wo} gibt es zwei Angebote. Tarif A: ${A.g} € für eine ${ort.vs} und dann ${A.p} € je ${ort.e}. Tarif B: ${pB} € je ${ort.e}, ohne Grundgebühr.</p><p>Bei wie vielen ${ort.ee}n sind beide Tarife gleich teuer? Wie viel kostet es dann?</p>`,
      geschichte: "tarif-" + ort.n,
      felder: [
        Fz("x", `Anzahl der ${ort.ee}`, x, [{ wert: A.g / pB, text: `Auch bei Tarif A kostet jeder ${ort.e} etwas. Setze gleich: ${A.p}x + ${A.g} = ${pB}x.` }, { wert: A.g / (pB + A.p), text: `Bringe ${A.p}x auf die rechte Seite: ${pB}x − ${A.p}x.` }]),
        Fz("y", "Preis (in €)", y, [{ wert: x, text: "Das ist die Anzahl. Setze sie in einen der Tarife ein." }, { wert: A.g, text: "Das ist nur die Grundgebühr." }]),
      ],
      tipps: [`Tarif A: y = ${A.p}x + ${A.g}, Tarif B: y = ${pB}x.`, `Setze gleich: ${A.p}x + ${A.g} = ${pB}x.`],
      loesung: rechenweg([[`${A.p}x + ${A.g} = ${pB}x`, "gleichgesetzt"], [`${A.g} = ${pB - A.p}x`, `− ${A.p}x`], [`x = <b>${x}</b>`, `: ${pB - A.p}`], [`y = ${pB} · ${x} = <b>${y} €</b>`, ""]]),
      sok: { K, frage: "schnitt", mA: A.p, bA: A.g, mB: pB, x, y, ort: ort.t, e: ort.e, ee: ort.ee, wer },
    };
  },
});

/* ---------- 6 · gemischt ---------- */
STATIONEN.push({
  id: "l-mix", titel: "Gemischte Aufgaben", ziel: 8, vor: null,
  merke: `y = m · x + b: m ist die Steigung (Höhe : Breite), b der y-Achsenabschnitt. Einsetzen, nach x auflösen, gleichsetzen.`,
  stolper: `Vorzeichen mitnehmen, beim Steigungsdreieck Höhe durch Breite.`,
  neu() {
    const quelle = wahl(["l-steigung", "l-gleichung", "l-punkte", "l-schnitt", "l-sach"]);
    const a = STATIONEN.find((s) => s.id === quelle).neu();
    a.herkunft = quelle;
    return a;
  },
});
