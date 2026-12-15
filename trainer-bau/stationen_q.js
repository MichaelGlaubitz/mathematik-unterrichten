/* ============================================================
   4. Die Stationen · Quadratische Funktionen (Klasse 9)
   Jede Station: id, titel, vor (Schritte, auf Wunsch mit Frage f),
   merke, stolper, neu() → Aufgabe, ziel (Serie richtig in Folge)
   Aufgabe: { html, bild?, geschichte, felder:[{id,label,wert,tol,art,fallen}],
              auswahl?, tipps:[html], loesung:html, sok:{…} }
   Alle Ergebnisse sind Zahlen (Feldart "z"). Zwei Lösungen stehen in den
   Feldern „kleinere“ und „größere Lösung“. Alle Werte gehen durch r6().
   sok trägt die gewürfelten Größen für das Gespräch mit Sokrates
   (public/trainer/sokrates-quadratische-funktionen.js).
   ============================================================ */
const STATIONEN = [];

const r6 = (x) => Math.round(x * 1e6) / 1e6;
const zq = (x) => kz(r6(x), 4).replace("-", "−");                // −0,5 · 12
const vz = (x) => (!x ? "" : x < 0 ? ` − ${zq(-x)}` : ` + ${zq(x)}`);   // „ + 3“ · „ − 3“ · 0 → „“
const nichtNull = (n) => { let x; do x = zufall(-n, n); while (x === 0); return x; };
const Pkt = (x, y) => `(${zq(x)} | ${zq(y)})`;
/* Fallen: ohne Text, nicht endlich, mit dem Wert der Lösung oder doppelt fallen weg */
function sieb(wert, fallen, tol = 1e-6) {
  const da = [];
  return fallen.filter((f) => {
    if (!f.text || !Number.isFinite(f.wert) || Math.abs(f.wert - wert) <= 2 * tol + 1e-7) return false;
    if (da.some((w) => Math.abs(w - f.wert) < 1e-7)) return false;
    da.push(f.wert); return true;
  }).map((f) => ({ ...f, wert: r6(f.wert) }));
}
const Fq = (id, label, wert, fallen = [], tol = 1e-6) => ({ id, label, wert: r6(wert), tol, art: "z", fallen: sieb(wert, fallen, tol) });
const rechenweg = (zeilen) => `<div class="rweg">${zeilen.map(([g, r], i) => `<div class="rz${i === zeilen.length - 1 ? " neu" : ""}"><span>${g}</span>${r ? `<span class="rnr">${r}</span>` : ""}</div>`).join("")}</div>`;
const gl = (html) => `<p class="gl" style="font-size:1.25em;text-align:center;padding:8px 0">${html}</p>`;
const M = (s) => `<span class="m">${s}</span>`;
const KLEIN = "kleinere Lösung", GROSS = "größere Lösung";

/* ---------- Terme ---------- */
function glied(k, v, erstes) {
  if (!k) return "";
  const b = Math.abs(k), s = (v && b === 1 ? "" : zq(b)) + v;
  return erstes ? (k < 0 ? "−" : "") + s : (k < 0 ? " − " : " + ") + s;
}
/* a·x² + b·x + c, ohne Nullglieder und ohne „1x“ */
function normT(a, b, c) {
  const t = [[a, "x²"], [b, "x"], [c, ""]].filter(([k]) => k);
  return t.length ? t.map(([k, v], i) => glied(k, v, i === 0)).join("") : "0";
}
const kl = (d) => (d === 0 ? "x" : `(x${vz(-d)})`);                // (x − d)
const vorA = (a) => (a === 1 ? "" : a === -1 ? "−" : zq(a));
/* a(x − d)² + e */
function scheitelT(a, d, e) {
  return vorA(a) + (d === 0 ? "x²" : `${kl(d)}²`) + (e ? vz(e) : "");
}
/* a(x − r)(x − s) */
const produktT = (a, r, s) => vorA(a) + kl(r) + kl(s);
/* zwei Lösungen als Felder */
function zweiFelder(x1, x2, f1 = [], f2 = [], tol) {
  return [
    Fq("x1", KLEIN, x1, [...f1, { wert: x2, text: "Das ist die größere Lösung. Oben steht die kleinere." }], tol),
    Fq("x2", GROSS, x2, [...f2, { wert: x1, text: "Das ist die kleinere Lösung. Unten steht die größere." }], tol),
  ];
}

/* ---------- Zeichnung: Koordinatensystem mit Parabeln ----------
   o = {x0,x1,y0,y1, dx?,dy?, lx?,ly?, kurven:[{f, cls, von?, bis?}], punkte:[{x,y,cls,t}]} */
let KQ_NR = 0;
function koordBild(o) {
  const { x0, x1, y0, y1 } = o, B = 380, L = 26, R = 12, T = 10, U = 22;
  const sx = (B - L - R) / (x1 - x0);
  let sy = sx, H = (y1 - y0) * sy;
  if (H > 300) { sy = 300 / (y1 - y0); H = 300; }
  if (H < 140) { sy = 140 / (y1 - y0); H = 140; }
  const X = (x) => (L + (x - x0) * sx).toFixed(1), Y = (y) => (T + (y1 - y) * sy).toFixed(1);
  const id = "kq" + ++KQ_NR, dx = o.dx || 1, dy = o.dy || 1, lx = o.lx || 2 * dx, ly = o.ly || 2 * dy;
  let s = `<svg class="fig" viewBox="0 0 ${B} ${Math.round(T + H + U)}" role="img" aria-label="${o.aria || "Parabel im Koordinatensystem"}"><defs><clipPath id="${id}"><rect x="${L}" y="${T}" width="${B - L - R}" height="${H.toFixed(1)}"/></clipPath></defs>`;
  const fein = "stroke:var(--text-leise);stroke-width:.5;opacity:.35";
  for (let x = Math.ceil(x0 / dx) * dx; x <= x1 + 1e-9; x += dx) s += `<line x1="${X(x)}" y1="${T}" x2="${X(x)}" y2="${(T + H).toFixed(1)}" style="${fein}"/>`;
  for (let y = Math.ceil(y0 / dy) * dy; y <= y1 + 1e-9; y += dy) s += `<line x1="${L}" y1="${Y(y)}" x2="${B - R}" y2="${Y(y)}" style="${fein}"/>`;
  const yAchse = x0 <= 0 && x1 >= 0, xAchse = y0 <= 0 && y1 >= 0;
  if (xAchse) s += `<line class="l" x1="${L}" y1="${Y(0)}" x2="${B - R}" y2="${Y(0)}"/>`;
  if (yAchse) s += `<line class="l" x1="${X(0)}" y1="${T}" x2="${X(0)}" y2="${(T + H).toFixed(1)}"/>`;
  const yBeschr = Math.min(T + H + 15, Math.max(T + 14, Number(Y(0)) + 15));
  for (let x = Math.ceil(x0 / lx) * lx; x <= x1 + 1e-9; x += lx) if (Math.abs(x) > 1e-9) s += `<text x="${X(x)}" y="${yBeschr.toFixed(1)}" text-anchor="middle" class="tl">${zq(x)}</text>`;
  const xBeschr = yAchse ? Number(X(0)) - 5 : L - 4;
  for (let y = Math.ceil(y0 / ly) * ly; y <= y1 + 1e-9; y += ly) if (Math.abs(y) > 1e-9) s += `<text x="${xBeschr.toFixed(1)}" y="${(Number(Y(y)) + 4).toFixed(1)}" text-anchor="end" class="tl">${zq(y)}</text>`;
  for (const k of o.kurven || []) {
    const von = Math.max(x0, k.von ?? x0), bis = Math.min(x1, k.bis ?? x1), n = 160, span = y1 - y0;
    let d = "";
    for (let i = 0; i <= n; i++) {
      const x = von + ((bis - von) * i) / n, y = Math.max(y0 - span, Math.min(y1 + span, k.f(x)));
      d += `${i ? "L" : "M"}${X(x)},${Y(y)}`;
    }
    s += `<path d="${d}" class="${k.cls || "a"}" clip-path="url(#${id})"/>`;
  }
  for (const p of o.punkte || []) {
    s += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="4.2" class="${p.cls || "pa"}"/>`;
    if (p.t) s += `<text x="${(Number(X(p.x)) + (p.links ? -7 : 7)).toFixed(1)}" y="${(Number(Y(p.y)) + (p.unten ? 16 : -7)).toFixed(1)}" text-anchor="${p.links ? "end" : "start"}" class="${p.cls === "pb" ? "tb" : "ta"}">${p.t}</text>`;
  }
  return s + `</svg>`;
}
const par = (a, d, e) => (x) => a * (x - d) ** 2 + e;
/* (x + h)² als Fläche: Quadrat x·x, zwei Streifen h·x, kleines Quadrat h·h */
function binomBild(h) {
  const X = 130, H = 48, x0 = 110, y0 = 14;
  return `<svg class="fig" viewBox="0 0 380 ${y0 + X + H + 16}" role="img" aria-label="Quadrat mit Seitenlänge x plus ${h}">`
    + `<rect x="${x0}" y="${y0}" width="${X}" height="${X}" class="fl l"/><rect x="${x0 + X}" y="${y0}" width="${H}" height="${X}" class="fb b"/>`
    + `<rect x="${x0}" y="${y0 + X}" width="${X}" height="${H}" class="fb b"/><rect x="${x0 + X}" y="${y0 + X}" width="${H}" height="${H}" class="fa a"/>`
    + `<text x="${x0 + X / 2}" y="${y0 + X / 2 + 6}" text-anchor="middle" class="tl">x²</text><text x="${x0 + X + H / 2}" y="${y0 + X / 2 + 6}" text-anchor="middle" class="tb">${h}x</text>`
    + `<text x="${x0 + X / 2}" y="${y0 + X + H / 2 + 6}" text-anchor="middle" class="tb">${h}x</text><text x="${x0 + X + H / 2}" y="${y0 + X + H / 2 + 6}" text-anchor="middle" class="ta">${h * h}</text>`
    + `<text x="${x0 - 8}" y="${y0 + X / 2 + 5}" text-anchor="end" class="tl">x</text><text x="${x0 - 8}" y="${y0 + X + H / 2 + 5}" text-anchor="end" class="tl">${h}</text></svg>`;
}
const NORMAL = { f: (x) => x * x, cls: "d" };

/* ---------- 1 · Scheitelpunktform ---------- */
const FORMEN = [2, 3, 4, 0.5, 0.25, -2, -3, -0.5, -0.25, -1, 1];
function formText(a) {
  const auf = a > 0 ? "nach oben offen" : "nach unten offen", b = Math.abs(a);
  return `${auf}, ${b > 1 ? "schmaler als" : b < 1 ? "breiter als" : "so weit wie"} die Normalparabel`;
}
STATIONEN.push({
  id: "q-scheitel", titel: "Scheitelpunktform", ziel: 6,
  vor: [
    { t: `Die <b>Normalparabel</b> ${M("y = x²")} hat ihren tiefsten Punkt, den <b>Scheitel</b>, im Ursprung ${M("S(0 | 0)")}.`,
      v: () => koordBild({ x0: -5, x1: 5, y0: -2, y1: 8, kurven: [{ f: (x) => x * x }], punkte: [{ x: 0, y: 0, t: "S" }] }) },
    { t: `${M("y = (x − 3)² + 2")}: Die Normalparabel ist um <b>3 nach rechts</b> und um <b>2 nach oben</b> verschoben. Der Scheitel liegt bei ${M("S(3 | 2)")}. In der Klammer steht ein Minus, verschoben wird trotzdem nach rechts.`,
      v: () => koordBild({ x0: -3, x1: 7, y0: -1, y1: 9, kurven: [NORMAL, { f: par(1, 3, 2) }], punkte: [{ x: 3, y: 2, t: "S(3 | 2)", unten: true }] }),
      f: { q: "Wo liegt der Scheitel von y = (x + 1)² − 4?", o: [
        { t: "S(−1 | −4)", ok: true, w: "x + 1 = x − (−1): Die Klammer wird 0 bei x = −1. Hinter der Klammer steht −4." },
        { t: "S(1 | −4)", w: "Die Klammer (x + 1) wird 0 bei x = −1, nicht bei 1. Das Vorzeichen dreht sich um." },
        { t: "S(−4 | −1)", w: "Vertauscht: Die x-Koordinate steckt in der Klammer, die y-Koordinate steht dahinter." }] } },
    { t: `Der Faktor ${M("a")} vor der Klammer: Ist ${M("a > 0")}, ist die Parabel nach oben offen, bei ${M("a < 0")} nach unten. Ist ${M("|a| > 1")}, wird sie schmaler, bei ${M("|a| < 1")} breiter.`,
      v: () => koordBild({ x0: -5, x1: 5, y0: -6, y1: 6, kurven: [NORMAL, { f: (x) => 2 * x * x }, { f: (x) => -0.5 * x * x, cls: "b" }] }),
      f: { q: "Wie verläuft y = −3(x − 1)²?", o: [
        { t: "nach unten offen, schmaler", ok: true, w: "a = −3: negativ, also nach unten, und |−3| = 3 > 1, also schmaler." },
        { t: "nach unten offen, breiter", w: "|a| = 3 ist größer als 1. Die y-Werte wachsen dreimal so schnell, die Parabel wird schmaler." },
        { t: "nach oben offen, schmaler", w: "Das Minus vor der 3 kippt die Parabel nach unten." }] } },
    { t: `Einen Punkt berechnen: Erst die Klammer, dann quadrieren, dann mal ${M("a")}, dann ${M("e")} addieren. Für ${M("y = 2(x − 1)² − 3")} und ${M("x = 3")}: ${M("2 · 2² − 3 = 5")}.`,
      v: () => koordBild({ x0: -2, x1: 5, y0: -4, y1: 7, kurven: [{ f: par(2, 1, -3) }], punkte: [{ x: 1, y: -3, t: "S", unten: true }, { x: 3, y: 5, t: "(3 | 5)", cls: "pb" }] }) },
  ],
  merke: `${M("y = a(x − d)² + e")} hat den Scheitel <b>${M("S(d | e)")}</b>. Die Zahl in der Klammer mit umgedrehtem Vorzeichen, die Zahl dahinter wie sie dasteht.`,
  stolper: `Bei ${M("(x + 3)²")} liegt der Scheitel bei ${M("x = −3")}, nicht bei 3. Und nur die Klammer wird quadriert, nicht der Faktor ${M("a")}.`,
  neu() {
    const g = wahl(["ablesen", "ablesen", "verschoben", "form", "punkt", "streck"]);
    if (g === "ablesen") {
      const a = wahl([1, 1, 1, -1, 2, -2, 0.5, -0.5, 3]), d = nichtNull(6), e = zufall(-7, 7);
      return {
        html: `<p>Gib den Scheitel der Parabel an.</p>${gl(`y = ${scheitelT(a, d, e)}`)}`, geschichte: "ablesen",
        felder: [
          Fq("d", "x-Koordinate des Scheitels", d, [
            { wert: -d, text: `Vorzeichen: Die Klammer ${kl(d)} wird 0 bei x = ${zq(d)}. Dort liegt der Scheitel.` },
            { wert: e, text: "Das ist die y-Koordinate. Die x-Koordinate steckt in der Klammer." },
            { wert: a, text: `${zq(a)} ist der Faktor vor der Klammer. Er sagt, wie weit die Parabel ist, nicht, wo sie liegt.` }]),
          Fq("e", "y-Koordinate des Scheitels", e, [
            { wert: -e, text: `Die Zahl hinter der Klammer wird übernommen, wie sie dasteht: ${zq(e)}.` },
            { wert: d, text: "Das ist die x-Koordinate. Die y-Koordinate steht hinter der Klammer." }])],
        tipps: [`Für welches x wird die Klammer ${kl(d)} 0?`, `Hinter der Klammer steht ${e ? vz(e).trim() : "nichts, also 0"}: das ist die Höhe des Scheitels.`],
        loesung: rechenweg([[`${kl(d)} = 0 für x = ${zq(d)}`, "x-Koordinate"], [`dahinter ${e ? vz(e).trim() : "0"}`, "y-Koordinate"], [`S<b>${Pkt(d, e)}</b>`, ""]]),
        sok: { v: "ablesen", a, d, e },
      };
    }
    if (g === "verschoben") {
      const d = nichtNull(5), e = nichtNull(6), y0 = d * d + e;
      const rl = d > 0 ? "rechts" : "links", ou = e > 0 ? "oben" : "unten";
      return {
        html: `<p>Die Normalparabel ${M("y = x²")} wird um ${Math.abs(d)} nach ${rl} und um ${Math.abs(e)} nach ${ou} verschoben.</p><p>Wo liegt der neue Scheitel? Und wo schneidet die verschobene Parabel die y-Achse?</p>`,
        geschichte: "verschoben",
        felder: [
          Fq("d", "x-Koordinate des Scheitels", d, [{ wert: -d, text: `Nach ${rl} heißt: x wird ${d > 0 ? "größer" : "kleiner"}. Der Scheitel liegt bei x = ${zq(d)}.` }]),
          Fq("e", "y-Koordinate des Scheitels", e, [{ wert: -e, text: `Nach ${ou} heißt: y wird ${e > 0 ? "größer" : "kleiner"}.` }]),
          Fq("y0", "y-Achsenabschnitt (y bei x = 0)", y0, [
            { wert: e, text: `Das ist die Höhe des Scheitels. Setze x = 0 in ${M(`y = ${scheitelT(1, d, e)}`)} ein.` },
            { wert: e - d * d, text: `${M(`(0${vz(-d)})² = ${zq(d * d)}`)}: Ein Quadrat ist nie negativ.` },
            { wert: d + e, text: `Die Klammer wird noch quadriert: ${M(`(${zq(-d)})² = ${zq(d * d)}`)}.` }])],
        tipps: [`Die Gleichung heißt ${M(`y = ${scheitelT(1, d, e)}`)}.`, `Setze x = 0 ein: ${M(`(0${vz(-d)})²${vz(e)}`)}.`],
        loesung: rechenweg([[`y = ${scheitelT(1, d, e)}`, "Gleichung"], [`S<b>${Pkt(d, e)}</b>`, "Scheitel"], [`y = (0${vz(-d)})²${vz(e)} = <b>${zq(y0)}</b>`, "bei x = 0"]]),
        sok: { v: "verschoben", d, e, y0 },
      };
    }
    if (g === "form") {
      const a = wahl(FORMEN), d = zufall(-4, 4), e = zufall(-5, 5), b = Math.abs(a);
      const richtig = formText(a), kipp = formText(-a);
      const weit = b === 1 ? formText(2 * Math.sign(a)) : formText(Math.sign(a) / b);
      const beide = b === 1 ? formText(-2 * Math.sign(a)) : formText(-Math.sign(a) / b);
      const hinweis = {
        [richtig]: "",
        [kipp]: `Das Vorzeichen von a entscheidet: a = ${zq(a)} ist ${a > 0 ? "positiv, also nach oben offen" : "negativ, also nach unten offen"}.`,
        [weit]: b === 1 ? `a = ${zq(a)}: Der Betrag ist 1, die Parabel ist so weit wie die Normalparabel.` : `|a| = ${zq(b)} ist ${b > 1 ? "größer" : "kleiner"} als 1: Die Parabel wird ${b > 1 ? "schmaler" : "breiter"}.`,
        [beide]: `Beides stimmt nicht: Prüfe zuerst das Vorzeichen von a, dann den Betrag |a| = ${zq(b)}.`,
      };
      const opt = mischen([richtig, kipp, weit, beide]);
      return {
        html: `<p>Wie verläuft diese Parabel?</p>${gl(`y = ${scheitelT(a, d, e)}`)}`, geschichte: "form",
        felder: [],
        auswahl: { label: "Die Parabel ist", optionen: opt, richtig: opt.indexOf(richtig), falsch: (i) => hinweis[opt[i]] },
        tipps: [`Schau nur auf den Faktor vor der Klammer: a = ${zq(a)}.`, "Vorzeichen: oben oder unten offen. Betrag: schmaler (größer als 1) oder breiter (kleiner als 1)."],
        loesung: `a = ${zq(a)}: <b>${richtig}</b>.`,
        sok: { v: "form", a, d, e, opt, ok: opt.indexOf(richtig), w: opt.map((o) => hinweis[o]) },
      };
    }
    if (g === "punkt") {
      const a = wahl([1, -1, 2, -2, 0.5, 3]), d = zufall(-4, 4), e = zufall(-6, 6), t = nichtNull(3), x0 = d + t;
      const y = a * t * t + e;
      const fallen = [
        { wert: a * (x0 + d) ** 2 + e, text: `Vorzeichen in der Klammer: ${M(`${zq(x0)}${vz(-d)} = ${zq(t)}`)}.` },
        { wert: a * 2 * t + e, text: `Hoch 2 heißt mal sich selbst: ${M(`(${zq(t)})² = ${zq(t * t)}`)}, nicht mal 2.` },
        { wert: (a * t) ** 2 + e, text: `Nur die Klammer wird quadriert. Mit ${zq(a)} wird erst danach malgenommen.` },
        { wert: a * t * t, text: `Am Ende kommt noch ${M(vz(e).trim())} dazu.` }];
      return {
        html: `<p>Berechne den y-Wert der Parabel an der Stelle ${M(`x = ${zq(x0)}`)}.</p>${gl(`y = ${scheitelT(a, d, e)}`)}`, geschichte: "punkt",
        felder: [Fq("y", "y-Wert", y, fallen)],
        tipps: [`Zuerst die Klammer: ${M(`${zq(x0)}${vz(-d)} = ?`)}`, `${M(`${zq(x0)}${vz(-d)} = ${zq(t)}`)}. Quadrieren, dann mal ${zq(a)}${e ? `, dann ${vz(e).trim()}` : ""}.`],
        loesung: rechenweg([[`${zq(x0)}${vz(-d)} = ${zq(t)}`, "Klammer"], [`(${zq(t)})² = ${zq(t * t)}`, "quadrieren"], [`${a === 1 ? "" : zq(a) + " · "}${zq(t * t)}${e ? vz(e) : ""} = <b>${zq(y)}</b>`, a === 1 ? "" : "mal a"]]),
        sok: { v: "punkt", a, d, e, x0, t, y },
      };
    }
    /* streck: a aus Scheitel und Punkt */
    let a, t;
    do { a = wahl([0.5, -0.5, 1, -1, 2, -2, 3, -3, 0.25, -0.25]); t = nichtNull(2) * (Math.abs(a) === 0.25 ? 2 : 1); } while (Math.abs(a * t * t) > 12);
    const d = zufall(-4, 4), e = zufall(-5, 5), x0 = d + t, y0 = a * t * t + e;
    return {
      html: `<p>Eine Parabel hat den Scheitel ${M(`S${Pkt(d, e)}`)} und geht durch den Punkt ${M(`P${Pkt(x0, y0)}`)}.</p><p>Bestimme den Faktor ${M("a")} in ${M("y = a(x − d)² + e")}.</p>`,
      geschichte: "streck",
      felder: [Fq("a", "Faktor a", a, [
        { wert: (y0 - e) / t, text: `Die Klammer wird quadriert: ${M(`(${zq(x0)}${vz(-d)})² = ${zq(t * t)}`)}.` },
        { wert: y0 / (t * t), text: `Erst ${M(vz(e).trim())} auf die andere Seite bringen: ${M(`${zq(y0)}${vz(-e)} = ${zq(y0 - e)}`)}.` },
        { wert: (y0 + e) / (t * t), text: `Auf der anderen Seite dreht sich das Vorzeichen: ${M(`${zq(y0)}${vz(-e)} = ${zq(y0 - e)}`)}.` },
        { wert: -a, text: "Vorzeichen prüfen: Liegt P höher als der Scheitel, ist die Parabel nach oben offen, also a positiv." }])],
      tipps: [`Setze P ein: ${M(`${zq(y0)} = a · (${zq(x0)}${vz(-d)})²${vz(e)}`)}.`, `${M(`${zq(y0)} = a · ${zq(t * t)}${vz(e)}`)}. Nach a auflösen.`],
      loesung: rechenweg([[`${zq(y0)} = a · (${zq(x0)}${vz(-d)})²${vz(e)}`, "P einsetzen"], [`${zq(y0 - e)} = a · ${zq(t * t)}`, `${vz(-e).trim()}`], [`a = <b>${zq(a)}</b>`, `: ${zq(t * t)}`]]),
      sok: { v: "streck", a, d, e, x0, y0, t },
    };
  },
});

/* ---------- 2 · Quadratische Ergänzung ---------- */
STATIONEN.push({
  id: "q-ergaenzung", titel: "Quadratische Ergänzung", ziel: 5,
  vor: [
    { t: `Binomische Formel rückwärts: ${M("x² + 6x + 9 = (x + 3)²")}. Die Zahl in der Klammer ist die <b>Hälfte</b> von 6, und 9 ist ihr Quadrat.`, v: () => binomBild(3) },
    { t: `Bei ${M("x² + 6x + 2")} fehlt das passende Quadrat 9. Wir <b>ergänzen</b> 9 und ziehen 9 gleich wieder ab: ${M("x² + 6x + 9 − 9 + 2 = (x + 3)² − 7")}.`,
      v: () => binomBild(3),
      f: { q: "Welche Zahl ergänzt man bei x² − 10x + 4?", o: [
        { t: "25", ok: true, w: "10 : 2 = 5, und 5² = 25." },
        { t: "100", w: "Erst halbieren, dann quadrieren: 10 : 2 = 5, und 5² = 25." },
        { t: "5", w: "5 ist die Hälfte. Ergänzt wird ihr Quadrat: 25." }] } },
    { t: `Aus ${M("y = (x + 3)² − 7")} liest man den Scheitel ab: ${M("S(−3 | −7)")}. Die Parabel ist dieselbe wie ${M("y = x² + 6x + 2")}.`,
      v: () => koordBild({ x0: -8, x1: 2, y0: -8, y1: 4, kurven: [{ f: par(1, -3, -7) }], punkte: [{ x: -3, y: -7, t: "S(−3 | −7)" }] }) },
    { t: `Steht vor ${M("x²")} eine Zahl, klammert man sie zuerst aus: ${M("2x² + 12x + 10 = 2[x² + 6x] + 10 = 2[(x + 3)² − 9] + 10 = 2(x + 3)² − 8")}. Das Abgezogene wird mit 2 malgenommen.`,
      v: () => koordBild({ x0: -7, x1: 2, y0: -10, y1: 12, dy: 2, kurven: [{ f: par(2, -3, -8) }], punkte: [{ x: -3, y: -8, t: "S(−3 | −8)" }] }),
      f: { q: "Welchen Scheitel hat y = 2x² + 12x + 10?", o: [
        { t: "S(−3 | −8)", ok: true, w: "2(x + 3)² − 18 + 10 = 2(x + 3)² − 8." },
        { t: "S(−3 | 1)", w: "Die 9 steht in der Klammer und wird mit 2 malgenommen: −18 + 10 = −8." },
        { t: "S(−6 | −26)", w: "Erst 2 ausklammern. Dann ist die Hälfte von 6 zu nehmen, nicht von 12." }] } },
  ],
  merke: `${M("x² + px + q = (x + p/2)² − (p/2)² + q")}. Halbieren, quadrieren, ergänzen und gleich wieder abziehen.`,
  stolper: `Das Ergänzte muss auch wieder abgezogen werden, sonst ändert sich der Term. Und bei ${M("x² − 8x")} steht in der Klammer ${M("(x − 4)")}, der Scheitel liegt bei ${M("x = 4")}.`,
  neu() {
    const g = wahl(["gerade", "gerade", "ungerade", "mitA", "mitA"]);
    if (g === "gerade" || g === "ungerade") {
      let p; do p = g === "gerade" ? 2 * nichtNull(6) : 2 * zufall(-4, 3) + 1; while (p === 0);
      const q = zufall(-10, 10), h = p / 2, d = -h, e = r6(q - h * h);
      return {
        html: `<p>Bringe die Funktion mit quadratischer Ergänzung auf Scheitelpunktform und gib den Scheitel an.</p>${gl(`y = ${normT(1, p, q)}`)}`,
        geschichte: "ergaenzung-" + g,
        felder: [
          Fq("d", "x-Koordinate des Scheitels", d, [
            { wert: h, text: `Vorzeichen: ${M(`x² ${p > 0 ? "+" : "−"} ${zq(Math.abs(p))}x`)} gehört zu ${M(`(x ${p > 0 ? "+" : "−"} ${zq(Math.abs(h))})²`)}. Diese Klammer wird 0 bei x = ${zq(d)}.` },
            { wert: -p, text: `Halbieren: ${zq(p)} : 2 = ${zq(h)}.` }, { wert: p, text: `Halbieren: ${zq(p)} : 2 = ${zq(h)}.` }]),
          Fq("e", "y-Koordinate des Scheitels", e, [
            { wert: q + h * h, text: `Das Ergänzte ${zq(h * h)} wird wieder <b>abgezogen</b>: ${M(`${vz(-h * h).trim()}${vz(q)}`)}.` },
            { wert: q - p * p, text: `Erst halbieren, dann quadrieren: ${M(`(${zq(h)})² = ${zq(h * h)}`)}.` },
            { wert: q, text: `Das ist das alte Absolutglied. Die Ergänzung ${zq(h * h)} muss noch abgezogen werden.` }])],
        tipps: [`Die Hälfte von ${zq(p)} ist ${zq(h)}. Ihr Quadrat ist ${zq(h * h)}.`, `${M(`${normT(1, p, 0)} + ${zq(h * h)} − ${zq(h * h)}${vz(q)}`)}`],
        loesung: rechenweg([[`y = ${normT(1, p, 0)} + ${zq(h * h)} − ${zq(h * h)}${vz(q)}`, "ergänzen"], [`y = ${scheitelT(1, d, e)}`, "binomische Formel"], [`S<b>${Pkt(d, e)}</b>`, ""]]),
        sok: { v: "ergaenzung", p, q, h, d, e },
      };
    }
    let a, d;
    do { a = wahl([2, 3, -1, -2, 0.5]); d = nichtNull(4); } while (a === 0.5 && d % 2);
    const e = zufall(-8, 8), b = r6(-2 * a * d), c = r6(a * d * d + e);
    return {
      html: `<p>Bringe die Funktion mit quadratischer Ergänzung auf Scheitelpunktform und gib den Scheitel an.</p>${gl(`y = ${normT(a, b, c)}`)}`,
      geschichte: "ergaenzung-mitA",
      felder: [
        Fq("d", "x-Koordinate des Scheitels", d, [
          { wert: -d, text: `Vorzeichen: Die Klammer ${kl(d)} wird 0 bei x = ${zq(d)}.` },
          { wert: -b / 2, text: `Erst ${zq(a)} ausklammern: ${M(`${vorA(a)}[${normT(1, -2 * d, 0)}]`)}. Dann halbierst du ${zq(-2 * d)}, nicht ${zq(b)}.` }]),
        Fq("e", "y-Koordinate des Scheitels", e, [
          { wert: c - d * d, text: `Das abgezogene Quadrat ${zq(d * d)} steht in der eckigen Klammer. Es wird mit ${zq(a)} malgenommen: ${M(`${zq(a)} · ${zq(d * d)} = ${zq(a * d * d)}`)}.` },
          { wert: c - (b / 2) ** 2, text: `Erst ${zq(a)} ausklammern, dann ergänzen.` },
          { wert: c + a * d * d, text: `Das Ergänzte wird abgezogen, nicht addiert.` },
          { wert: c, text: `Aus der eckigen Klammer kommt noch ${M(`${zq(a)} · (−${zq(d * d)})`)} dazu.` }])],
      tipps: [`Klammere ${zq(a)} aus: ${M(`y = ${vorA(a)}[${normT(1, -2 * d, 0)}]${vz(c)}`)}.`, `In der eckigen Klammer: ${M(`${normT(1, -2 * d, 0)} = ${kl(d)}² − ${zq(d * d)}`)}.`],
      loesung: rechenweg([[`y = ${vorA(a)}[${normT(1, -2 * d, 0)}]${vz(c)}`, `${zq(a)} ausklammern`], [`y = ${vorA(a)}[${kl(d)}² − ${zq(d * d)}]${vz(c)}`, "ergänzen"], [`y = ${scheitelT(a, d, 0)}${vz(-a * d * d)}${vz(c)} = ${scheitelT(a, d, e)}`, "ausmultiplizieren"], [`S<b>${Pkt(d, e)}</b>`, ""]]),
      sok: { v: "mitA", a, b, c, d, e },
    };
  },
});

/* ---------- 3 · Quadratische Gleichungen ---------- */
function pqFallen(p, q, x1, x2) {
  const h = -p / 2, D = (p / 2) ** 2 - q;
  return [
    [{ wert: -x2, text: `Vorzeichen: In der Formel steht ${M("−p/2")}. Mit p = ${zq(p)} ist das ${zq(h)}.` }, { wert: h - D, text: `Unter der Wurzel steht ${zq(D)}. Die Wurzel daraus ist ${zq(Math.sqrt(D))}.` }],
    [{ wert: -x1, text: `Vorzeichen: In der Formel steht ${M("−p/2")}. Mit p = ${zq(p)} ist das ${zq(h)}.` }, { wert: h + D, text: `Unter der Wurzel steht ${zq(D)}. Die Wurzel daraus ist ${zq(Math.sqrt(D))}.` }],
  ];
}
STATIONEN.push({
  id: "q-gleichung", titel: "Quadratische Gleichungen", ziel: 6,
  vor: [
    { t: `${M("x² = 49")} hat <b>zwei</b> Lösungen: ${M("x = 7")} und ${M("x = −7")}, denn auch ${M("(−7)² = 49")}.`,
      v: () => koordBild({ x0: -9, x1: 9, y0: -5, y1: 60, dx: 1, dy: 5, lx: 3, ly: 10, kurven: [{ f: (x) => x * x }, { f: () => 49, cls: "b" }], punkte: [{ x: -7, y: 49, t: "−7", links: true, cls: "pb" }, { x: 7, y: 49, t: "7", cls: "pb" }] }),
      f: { q: "Welche Lösungen hat x² = 16?", o: [
        { t: "x = 4 oder x = −4", ok: true, w: "4² = 16 und (−4)² = 16." },
        { t: "nur x = 4", w: "Auch (−4)² = 16. Es gibt zwei Lösungen." },
        { t: "x = 8", w: "Gesucht ist die Wurzel, nicht die Hälfte: 4 · 4 = 16." }] } },
    { t: `Fehlt die Zahl ohne x, klammert man x aus: ${M("x² − 5x = 0 ⇔ x(x − 5) = 0")}. Ein Produkt ist 0, wenn ein Faktor 0 ist: ${M("x = 0")} oder ${M("x = 5")}.`,
      v: () => koordBild({ x0: -2, x1: 7, y0: -8, y1: 8, dy: 2, kurven: [{ f: (x) => x * x - 5 * x }], punkte: [{ x: 0, y: 0, t: "0", links: true, unten: true }, { x: 5, y: 0, t: "5", unten: true }] }) },
    { t: `Sonst hilft die <b>pq-Formel</b>: ${M("x² + px + q = 0")} hat ${M("x = −p/2 ± √((p/2)² − q)")}. Für ${M("x² − 2x − 8 = 0")}: ${M("x = 1 ± √(1 + 8) = 1 ± 3")}, also ${M("x = −2")} oder ${M("x = 4")}.`,
      v: () => koordBild({ x0: -4, x1: 6, y0: -10, y1: 8, dy: 2, kurven: [{ f: (x) => x * x - 2 * x - 8 }], punkte: [{ x: -2, y: 0, t: "−2", links: true }, { x: 4, y: 0, t: "4" }] }) },
    { t: `Unter der Wurzel steht die <b>Diskriminante</b> ${M("D = (p/2)² − q")}. Ist ${M("D > 0")}, gibt es zwei Lösungen, bei ${M("D = 0")} eine, bei ${M("D < 0")} keine.`,
      v: () => koordBild({ x0: -5, x1: 5, y0: -4, y1: 8, kurven: [{ f: par(1, -2, -3) }, { f: par(1, 0, 0), cls: "b" }, { f: par(1, 2, 2), cls: "c" }], punkte: [{ x: -2, y: -3, t: "D > 0", unten: true }, { x: 0, y: 0, t: "D = 0", cls: "pb", unten: true }, { x: 2, y: 2, t: "D < 0", cls: "pb", unten: true }] }),
      f: { q: "Wie viele Lösungen hat x² + 4x + 5 = 0?", o: [
        { t: "keine", ok: true, w: "D = 2² − 5 = −1 < 0. Aus einer negativen Zahl zieht man keine Wurzel." },
        { t: "zwei", w: "D = (4 : 2)² − 5 = 4 − 5 = −1. Das ist negativ." },
        { t: "eine", w: "Eine Lösung gibt es nur bei D = 0. Hier ist D = −1." }] } },
    { t: `Vor ${M("x²")} muss eine 1 stehen. ${M("2x² − 4x − 6 = 0")} erst durch 2 teilen: ${M("x² − 2x − 3 = 0")}. Das heißt <b>normieren</b>. Die Lösungen bleiben dieselben.`,
      v: () => koordBild({ x0: -3, x1: 5, y0: -9, y1: 8, dy: 2, kurven: [{ f: (x) => 2 * x * x - 4 * x - 6 }, { f: (x) => x * x - 2 * x - 3, cls: "b" }], punkte: [{ x: -1, y: 0, t: "−1", links: true }, { x: 3, y: 0, t: "3" }] }) },
  ],
  merke: `${M("x² + px + q = 0")}: ${M("x = −p/2 ± √((p/2)² − q)")}. Vorher normieren, und immer an beide Lösungen denken.`,
  stolper: `Vor der pq-Formel muss eine 1 vor ${M("x²")} stehen. Und ${M("−p/2")}: Bei ${M("x² − 6x + …")} ist ${M("−p/2 = 3")}.`,
  neu() {
    const g = wahl(["rein", "ausklammern", "pq", "pq", "normieren", "anzahl"]);
    if (g === "rein") {
      const r = zufall(2, 12), form = wahl(["quadrat", "minus", "faktor"]);
      const k = form === "faktor" ? wahl([2, 3, 4, 5]) : 1;
      const html = form === "quadrat" ? `x² = ${r * r}` : form === "minus" ? `x² − ${r * r} = 0` : `${k}x² − ${k * r * r} = 0`;
      const f2 = [{ wert: r * r, text: "Noch die Wurzel ziehen." }, { wert: k * r * r, text: `Erst durch ${k} teilen, dann die Wurzel ziehen.` }, { wert: (r * r) / 2, text: "Gesucht ist die Wurzel, nicht die Hälfte." }];
      return {
        html: `<p>Löse die Gleichung.</p>${gl(html)}`, geschichte: "rein-" + form,
        felder: zweiFelder(-r, r, [{ wert: r, text: `Es gibt zwei Lösungen. Die kleinere ist negativ: ${M(`(−${r})² = ${r * r}`)}.` }], f2),
        tipps: [form === "faktor" ? `Bringe ${k * r * r} nach rechts und teile durch ${k}.` : form === "minus" ? `Bringe ${r * r} auf die rechte Seite.` : "Welche Zahl mal sich selbst ergibt die rechte Seite?", `${M(`x² = ${r * r}`)}: Die Wurzel aus ${r * r} ist ${r}. Und die negative Zahl?`],
        loesung: rechenweg([...(form === "quadrat" ? [] : [[`x² = ${r * r}`, form === "faktor" ? `+ ${k * r * r}, : ${k}` : `+ ${r * r}`]]), [`x = <b>−${r}</b> oder x = <b>${r}</b>`, "Wurzel, beide Vorzeichen"]]),
        sok: { v: "rein", r, form, k },
      };
    }
    if (g === "ausklammern") {
      const a = wahl([1, 1, 2, 3, -1]), r = nichtNull(8), b = -a * r;
      const [x1, x2] = r < 0 ? [r, 0] : [0, r];
      const fr = [{ wert: -r, text: `Vorzeichen: ${M(`${normT(0, 1, -r)} = 0`)} ergibt ${M(`x = ${zq(r)}`)}.` }];
      return {
        html: `<p>Löse die Gleichung.</p>${gl(`${normT(a, b, 0)} = 0`)}`, geschichte: "ausklammern",
        felder: zweiFelder(x1, x2, r < 0 ? fr : [], r < 0 ? [] : fr),
        tipps: [`Klammere x aus: ${M(`x · (${normT(0, a, b)}) = 0`)}.`, "Ein Produkt ist 0, wenn einer der Faktoren 0 ist."],
        loesung: rechenweg([[`x · (${normT(0, a, b)}) = 0`, "x ausklammern"], [`x = 0 oder ${normT(0, a, b)} = 0`, "Nullprodukt"], [`x = <b>${zq(x1)}</b> oder x = <b>${zq(x2)}</b>`, ""]]),
        sok: { v: "ausklammern", a, b, r, x1, x2 },
      };
    }
    if (g === "pq" || g === "normieren") {
      let x1, x2;
      do { x1 = zufall(-9, 8); x2 = zufall(x1 + 1, 9); } while (x1 + x2 === 0 || x1 === 0 || x2 === 0 || (g === "pq" && Math.abs(x1 + x2) % 2 && Math.random() < 0.5));
      const p = -(x1 + x2), q = x1 * x2, a = g === "normieren" ? wahl([2, 3, -1, -2, 0.5]) : 1;
      const [f1, f2] = pqFallen(p, q, x1, x2);
      if (a !== 1) {
        const bb = a * p, cc = a * q, D2 = (bb / 2) ** 2 - cc;
        if (D2 >= 0) { const w = Math.sqrt(D2); f1.push({ wert: -bb / 2 - w, text: `Erst normieren: Teile die ganze Gleichung durch ${zq(a)}. Dann ist p = ${zq(p)}.` }); f2.push({ wert: -bb / 2 + w, text: `Erst normieren: Teile die ganze Gleichung durch ${zq(a)}. Dann ist p = ${zq(p)}.` }); }
      }
      const D = (p / 2) ** 2 - q, h = -p / 2;
      return {
        html: `<p>Löse die Gleichung.</p>${gl(`${normT(a, a * p, a * q)} = 0`)}`, geschichte: g,
        felder: zweiFelder(x1, x2, f1, f2),
        tipps: [a !== 1 ? `Normiere zuerst: Teile durch ${zq(a)}. Dann ${M(`${normT(1, p, q)} = 0`)}.` : `p = ${zq(p)}, q = ${zq(q)}.`, `${M(`x = ${zq(h)} ± √(${zq(h * h)}${vz(-q)})`)}`],
        loesung: rechenweg([...(a !== 1 ? [[`${normT(1, p, q)} = 0`, `: ${zq(a)}`]] : []), [`x = ${zq(h)} ± √(${zq(h * h)}${vz(-q)}) = ${zq(h)} ± √${zq(D)}`, "pq-Formel"], [`x = ${zq(h)} ± ${zq(Math.sqrt(D))}`, ""], [`x = <b>${zq(x1)}</b> oder x = <b>${zq(x2)}</b>`, ""]]),
        sok: { v: g, a, p, q, x1, x2, D },
      };
    }
    /* anzahl der Lösungen */
    const typ = wahl([0, 1, 2]), hh = nichtNull(5), p = 2 * hh;
    const q = typ === 2 ? hh * hh - zufall(1, 5) ** 2 : typ === 1 ? hh * hh : hh * hh + zufall(1, 9);
    const D = hh * hh - q, opt = ["keine Lösung", "genau eine Lösung", "zwei Lösungen"];
    const erkl = `${M(`D = (p/2)² − q = ${zq(hh * hh)}${vz(-q)} = ${zq(D)}`)}`;
    return {
      html: `<p>Wie viele Lösungen hat die Gleichung? Rechne die Diskriminante aus.</p>${gl(`${normT(1, p, q)} = 0`)}`, geschichte: "anzahl",
      felder: [],
      auswahl: { label: "Die Gleichung hat", optionen: opt, richtig: typ, falsch: () => `${erkl}. ${D > 0 ? "Positiv: zwei Lösungen." : D === 0 ? "Null: genau eine Lösung." : "Negativ: keine Lösung."}` },
      tipps: [`p = ${zq(p)}, q = ${zq(q)}. Berechne ${M("(p/2)² − q")}.`, `${erkl}. Ist das positiv, 0 oder negativ?`],
      loesung: `${erkl}, also <b>${opt[typ]}</b>.`,
      sok: { v: "anzahl", p, q, D, typ, opt },
    };
  },
});

/* ---------- 4 · Nullstellen und Schnittpunkte ---------- */
STATIONEN.push({
  id: "q-nullstellen", titel: "Nullstellen und Schnittpunkte", ziel: 5,
  vor: [
    { t: `<b>Nullstellen</b> sind die Stellen, an denen die Parabel die x-Achse schneidet. Dort ist ${M("y = 0")}.`,
      v: () => koordBild({ x0: -3, x1: 7, y0: -10, y1: 6, dy: 2, kurven: [{ f: par(1, 2, -9) }], punkte: [{ x: -1, y: 0, t: "−1", links: true }, { x: 5, y: 0, t: "5" }, { x: 2, y: -9, t: "S", cls: "pb" }] }) },
    { t: `Aus der Scheitelpunktform: ${M("(x − 2)² − 9 = 0 ⇔ (x − 2)² = 9")}. Also ${M("x − 2 = 3")} oder ${M("x − 2 = −3")}, das heißt ${M("x = 5")} oder ${M("x = −1")}.`,
      v: () => koordBild({ x0: -3, x1: 7, y0: -10, y1: 6, dy: 2, kurven: [{ f: par(1, 2, -9) }], punkte: [{ x: 2, y: -9, t: "S(2 | −9)", cls: "pb" }, { x: -1, y: 0, t: "2 − 3", links: true }, { x: 5, y: 0, t: "2 + 3" }] }),
      f: { q: "Welche Nullstellen hat y = (x + 1)² − 4?", o: [
        { t: "x = 1 und x = −3", ok: true, w: "(x + 1)² = 4, also x + 1 = 2 oder x + 1 = −2." },
        { t: "x = 3 und x = −5", w: "Noch die Wurzel ziehen: x + 1 = ±2, nicht ±4." },
        { t: "x = 3 und x = −1", w: "Vorzeichen: Aus x + 1 = 2 folgt x = 1. Der Scheitel liegt bei x = −1." }] } },
    { t: `In der <b>Produktform</b> liest man die Nullstellen ab: ${M("y = 2(x − 1)(x + 3)")} ist 0 für ${M("x = 1")} und für ${M("x = −3")}.`,
      v: () => koordBild({ x0: -5, x1: 3, y0: -10, y1: 8, dy: 2, kurven: [{ f: (x) => 2 * (x - 1) * (x + 3) }], punkte: [{ x: -3, y: 0, t: "−3", links: true }, { x: 1, y: 0, t: "1" }] }) },
    { t: `<b>Schnittpunkte</b> mit einer Geraden: Beide Terme gleichsetzen, alles auf eine Seite bringen, dann wie eine quadratische Gleichung lösen.`,
      v: () => koordBild({ x0: -3, x1: 5, y0: -3, y1: 10, dy: 2, kurven: [{ f: (x) => x * x - 2 * x }, { f: (x) => x + 4, cls: "b" }], punkte: [{ x: -1, y: 3, t: "−1", links: true }, { x: 4, y: 8, t: "4" }] }),
      f: { q: "Für y = x² − 2x und y = x + 4: Welche Gleichung löst man?", o: [
        { t: "x² − 3x − 4 = 0", ok: true, w: "x² − 2x = x + 4, also x² − 2x − x − 4 = 0." },
        { t: "x² − x + 4 = 0", w: "Beim Hinüberbringen dreht sich das Vorzeichen: −x und −4." },
        { t: "x² − 2x = 0", w: "Das wären die Nullstellen der Parabel. Gesucht ist, wo beide Terme gleich sind." }] } },
  ],
  merke: `Nullstellen: ${M("y = 0")} setzen. Schnittpunkte zweier Graphen: Terme gleichsetzen und auf ${M("… = 0")} bringen.`,
  stolper: `Beim Gleichsetzen müssen alle Glieder auf eine Seite, mit umgedrehtem Vorzeichen. Und ${M("(x − 2)² = 9")} hat zwei Lösungen.`,
  neu() {
    const g = wahl(["scheitel", "scheitel", "produkt", "schnitt", "schnitt"]);
    if (g === "scheitel") {
      const a = wahl([1, 1, -1, 2, -2, 0.5]), d = zufall(-5, 5), k = zufall(1, 6), e = -a * k * k;
      const x1 = d - k, x2 = d + k;
      const f1 = [{ wert: -d - k, text: `Vorzeichen: Die Klammer ${kl(d)} wird 0 bei ${zq(d)}. Die Nullstellen liegen ${k} links und rechts davon.` }, { wert: d - k * k, text: `Noch die Wurzel ziehen: ${M(`${kl(d)}² = ${zq(k * k)}`)} ergibt ${M(`${kl(d)} = ±${k}`)}.` }];
      const f2 = [{ wert: -d + k, text: f1[0].text }, { wert: d + k * k, text: f1[1].text }];
      return {
        html: `<p>Berechne die Nullstellen der Parabel.</p>${gl(`y = ${scheitelT(a, d, e)}`)}`, geschichte: "nullstellen-scheitel",
        felder: zweiFelder(x1, x2, f1, f2),
        tipps: [`Setze y = 0 und bringe ${zq(e)} auf die andere Seite${a !== 1 ? `, dann teile durch ${zq(a)}` : ""}.`, `${M(`${kl(d)}² = ${zq(k * k)}`)}, also ${M(`${kl(d)} = ${k}`)} oder ${M(`${kl(d)} = −${k}`)}.`],
        loesung: rechenweg([[`${scheitelT(a, d, e)} = 0`, "y = 0"], [`${kl(d)}² = ${zq(k * k)}`, a === 1 ? `${vz(-e).trim()}` : `${vz(-e).trim()}, : ${zq(a)}`], [`${kl(d)} = ±${k}`, "Wurzel"], [`x = <b>${zq(x1)}</b> oder x = <b>${zq(x2)}</b>`, ""]]),
        sok: { v: "nullScheitel", a, d, e, k, x1, x2 },
      };
    }
    if (g === "produkt") {
      const a = wahl([1, 2, -1, 3, 0.5, -2]);
      let x1, x2; do { x1 = zufall(-7, 6); x2 = zufall(x1 + 1, 7); } while (x1 === 0 && x2 === 0);
      return {
        html: `<p>Gib die Nullstellen der Parabel an.</p>${gl(`y = ${produktT(a, x1, x2)}`)}`, geschichte: "nullstellen-produkt",
        felder: zweiFelder(x1, x2, [{ wert: -x2, text: "Vorzeichen: Die Klammer (x − r) wird 0 bei x = r." }, { wert: -x1, text: "Vorzeichen: Die Klammer (x − r) wird 0 bei x = r." }],
          [{ wert: -x1, text: "Vorzeichen: Die Klammer (x − r) wird 0 bei x = r." }, { wert: -x2, text: "Vorzeichen: Die Klammer (x − r) wird 0 bei x = r." }]),
        tipps: ["Ein Produkt ist 0, wenn einer der Faktoren 0 ist.", `Für welches x wird ${kl(x1)} 0, für welches ${kl(x2)}?`],
        loesung: rechenweg([[`${kl(x1)} = 0 oder ${kl(x2)} = 0`, "Nullprodukt"], [`x = <b>${zq(x1)}</b> oder x = <b>${zq(x2)}</b>`, ""]]),
        sok: { v: "produkt", a, x1, x2 },
      };
    }
    /* Schnitt Parabel–Gerade */
    let x1, x2; do { x1 = zufall(-5, 4); x2 = zufall(x1 + 1, 5); } while (x1 + x2 === 0 && Math.random() < 0.7);
    const m = nichtNull(3), n = zufall(-5, 5), b = m - (x1 + x2), c = n + x1 * x2;
    const p = b - m, q = c - n, f1 = [], f2 = [];
    const Dp = (b / 2) ** 2 - c;
    if (Dp >= 0 && Number.isInteger(Math.sqrt(Dp) * 2)) { f1.push({ wert: -b / 2 - Math.sqrt(Dp), text: "Das sind die Nullstellen der Parabel. Gesucht ist, wo Parabel und Gerade gleich sind: gleichsetzen." }); f2.push({ wert: -b / 2 + Math.sqrt(Dp), text: "Das sind die Nullstellen der Parabel. Gesucht ist, wo Parabel und Gerade gleich sind: gleichsetzen." }); }
    const bf = b + m, cf = c + n, Df = (bf / 2) ** 2 - cf;
    if (Df >= 0) { const t = `Beim Hinüberbringen dreht sich das Vorzeichen: ${M(`${normT(1, p, q)} = 0`)}.`; f1.push({ wert: -bf / 2 - Math.sqrt(Df), text: t }); f2.push({ wert: -bf / 2 + Math.sqrt(Df), text: t }); }
    const y1 = m * x1 + n, y2 = m * x2 + n;
    return {
      html: `<p>Berechne die x-Koordinaten der Schnittpunkte von Parabel und Gerade.</p>${gl(`y = ${normT(1, b, c)}`)}${gl(`y = ${normT(0, m, n)}`)}`, geschichte: "schnitt",
      felder: zweiFelder(x1, x2, f1, f2),
      tipps: [`Gleichsetzen: ${M(`${normT(1, b, c)} = ${normT(0, m, n)}`)}.`, `Alles nach links: ${M(`${normT(1, p, q)} = 0`)}. Dann pq-Formel.`],
      loesung: rechenweg([[`${normT(1, b, c)} = ${normT(0, m, n)}`, "gleichsetzen"], [`${normT(1, p, q)} = 0`, "alles nach links"], [`x = <b>${zq(x1)}</b> oder x = <b>${zq(x2)}</b>`, "pq-Formel"], [`Schnittpunkte ${Pkt(x1, y1)} und ${Pkt(x2, y2)}`, ""]]),
      sok: { v: "schnitt", b, c, m, n, p, q, x1, x2, y1, y2 },
    };
  },
});

/* ---------- 5 · Sachaufgaben ---------- */
const WURF = [
  /* start: Abwurf über dem Boden (A Öffnung, e Gipfelhöhe in dm, h0 Abwurfhöhe in m); sonst vom Boden (k halbe Weite) */
  { g: "kugel", satz: "Beim Kugelstoßen fliegt die Kugel auf der Bahn", start: true, A: [0.05, 0.1], e: [30, 45], h0: [1.6, 2.4] },
  { g: "ball", satz: "Ein Basketball fliegt nach dem Wurf auf der Bahn", start: true, A: [0.1, 0.2, 0.25], e: [35, 50], h0: [1.8, 2.6] },
  { g: "brunnen", satz: "Der Wasserstrahl eines Springbrunnens kommt aus einer Düse am Boden und folgt der Bahn", start: false, A: [0.2, 0.25, 0.5, 1], k: [2, 3, 4, 5] },
  { g: "fussball", satz: "Ein Torwart schießt den Ball vom Boden ab. Der Ball fliegt auf der Bahn", start: false, A: [0.02, 0.025, 0.05], k: [15, 20] },
];
STATIONEN.push({
  id: "q-sach", titel: "Sachaufgaben", ziel: 4,
  vor: [
    { t: `Eine Wurfbahn ist eine nach unten offene Parabel. In ${M("h(x) = −0,1(x − 6)² + 4,6")} liest man den höchsten Punkt ab: Nach 6 m Weite ist der Ball 4,6 m hoch.`,
      v: () => koordBild({ x0: 0, x1: 14, y0: 0, y1: 6, dx: 1, dy: 1, lx: 2, ly: 1, kurven: [{ f: par(-0.1, 6, 4.6), von: 0, bis: 12.78 }], punkte: [{ x: 6, y: 4.6, t: "höchster Punkt" }, { x: 0, y: 1, t: "Abwurf", cls: "pb" }] }) },
    { t: `Wo landet der Ball? Dort ist die Höhe 0: ${M("−0,1(x − 6)² + 4,6 = 0 ⇔ (x − 6)² = 46")}, also ${M("x = 6 + √46 ≈ 12,8")}. Die zweite Lösung ${M("6 − √46")} ist negativ und gehört nicht zum Wurf.`,
      v: () => koordBild({ x0: -1, x1: 14, y0: 0, y1: 6, dx: 1, dy: 1, lx: 2, ly: 1, kurven: [{ f: par(-0.1, 6, 4.6), von: 0, bis: 12.78 }], punkte: [{ x: 12.78, y: 0, t: "≈ 12,8", links: true }] }) },
    { t: `Ein Rechteck mit festem Umfang, etwa 40 m: Ist eine Seite ${M("x")}, ist die andere ${M("20 − x")}. Der Flächeninhalt ${M("A(x) = x(20 − x)")} ist eine nach unten offene Parabel. Ihr Scheitel liegt genau zwischen den Nullstellen 0 und 20.`,
      v: () => koordBild({ x0: 0, x1: 20, y0: 0, y1: 110, dx: 2, dy: 10, lx: 4, ly: 20, kurven: [{ f: (x) => x * (20 - x), von: 0, bis: 20 }], punkte: [{ x: 10, y: 100, t: "S(10 | 100)" }] }),
      f: { q: "Bei welcher Seitenlänge x ist die Fläche am größten?", o: [
        { t: "x = 10 m, ein Quadrat", ok: true, w: "Genau zwischen den Nullstellen 0 und 20. Dann ist auch die andere Seite 10 m." },
        { t: "x = 20 m", w: "Bei x = 20 ist die andere Seite 0 m, die Fläche also 0 m²." },
        { t: "x = 5 m", w: "Der Scheitel liegt genau in der Mitte zwischen den Nullstellen 0 und 20." }] } },
  ],
  merke: "Höchster oder tiefster Wert: Scheitel. Wo etwas den Boden erreicht: Nullstelle. Dann prüfen, welche Lösung in der Sache Sinn ergibt.",
  stolper: "Der Scheitel hat zwei Koordinaten: x sagt, wo, y sagt, wie hoch. Lies genau, wonach gefragt ist.",
  neu() {
    const g = wahl(["wurf", "wurf", "bruecke", "gehege"]);
    if (g === "wurf") {
      const W = wahl(WURF);
      let A, d, e, k, h0, n = 0;
      do {
        A = wahl(W.A);
        if (W.start) { e = zufall(W.e[0], W.e[1]) / 10; k = Math.sqrt(e / A); d = zufall(2, Math.max(2, Math.floor(k) - 1)); }
        else { k = wahl(W.k); e = r6(A * k * k); d = k; }
        h0 = r6(e - A * d * d); n++;
      } while (n < 400 && (W.start ? h0 < W.h0[0] || h0 > W.h0[1] : e > 10 || e < 1.5));
      const a = -A, weite = d + k, wR = r6(Math.round(weite * 10) / 10), tol = W.start ? 0.051 : 1e-6;
      return {
        html: `<p>${W.satz}</p>${gl(`h(x) = ${scheitelT(a, d, e)}`)}<p class="klein leise">x: waagerechte Entfernung, h: Höhe, beide in m.${W.start ? " Runde die Weite auf eine Nachkommastelle." : ""}</p><p>Wie hoch kommt ${W.g === "brunnen" ? "der Strahl" : W.g === "kugel" ? "die Kugel" : "der Ball"} höchstens, und wie weit ${W.g === "brunnen" ? "reicht er" : "fliegt " + (W.g === "kugel" ? "sie" : "er")}?</p>`,
        geschichte: "wurf-" + W.g,
        felder: [
          Fq("hoch", "größte Höhe (in m)", e, [
            { wert: d, text: `Das ist die x-Koordinate des Scheitels: Dort, ${zq(d)} m weit, ist es am höchsten. Gefragt ist die Höhe.` },
            { wert: h0, text: "Das ist die Höhe beim Abwurf (x = 0). Am höchsten ist es im Scheitel." }]),
          Fq("weit", "Weite (in m)", W.start ? wR : weite, [
            { wert: d, text: "Dort ist der höchste Punkt. Gelandet wird, wo die Höhe 0 ist." },
            { wert: k, text: `Das ist der Abstand vom Scheitel bis zur Landung. Die Weite zählt ab x = 0: ${zq(d)} + ${zq(r6(k))}.` },
            { wert: d - k, text: `Das ist die andere Nullstelle. Sie liegt ${d - k < 0 ? "hinter dem Abwurf (x < 0)" : "am Abwurf"}. Nimm die andere.` },
            { wert: d + e / A, text: `Noch die Wurzel ziehen: ${M(`(x${vz(-d)})² = ${zq(e / A)}`)}.` }], tol)],
        tipps: ["Der höchste Punkt ist der Scheitel. Seine y-Koordinate ist die Höhe.", `Gelandet ist ${W.g === "kugel" ? "die Kugel" : W.g === "brunnen" ? "der Strahl" : "der Ball"} bei h = 0: ${M(`(x${vz(-d)})² = ${zq(e)} : ${zq(A)} = ${zq(e / A)}`)}.`],
        loesung: rechenweg([[`S${Pkt(d, e)}: höchstens <b>${zq(e)} m</b>`, "Scheitel"], [`${scheitelT(a, d, e)} = 0 ⇔ (x${vz(-d)})² = ${zq(e / A)}`, "h = 0"], [`x = ${zq(d)} + √${zq(e / A)} ${Number.isInteger(k) ? "=" : "≈"} <b>${zq(W.start ? wR : weite)} m</b>`, "positive Lösung"]]),
        sok: { v: "wurf", g: W.g, a, d, e, k: r6(k), h0, weite: r6(weite), wR, start: W.start },
      };
    }
    if (g === "bruecke") {
      let A, w; do { A = wahl([0.01, 0.02, 0.025, 0.04, 0.05, 0.1]); w = 5 * zufall(2, 8); } while (A * w * w > 60 || A * w * w < 5 || Math.abs(A * w * w * 10 - Math.round(A * w * w * 10)) > 1e-9);
      const h = r6(A * w * w);
      return {
        html: `<p>Ein Brückenbogen wird beschrieben durch</p>${gl(`y = ${scheitelT(-A, 0, h)}`)}<p class="klein leise">Die x-Achse liegt auf Höhe der Fußpunkte, alle Maße in m.</p><p>Wie hoch ist der Bogen, und wie weit liegen die beiden Fußpunkte auseinander?</p>`,
        geschichte: "bruecke",
        felder: [
          Fq("hoch", "Höhe des Bogens (in m)", h, [{ wert: A, text: "Das ist der Faktor vor x². Die Höhe ist die y-Koordinate des Scheitels." }]),
          Fq("weit", "Abstand der Fußpunkte (in m)", 2 * w, [
            { wert: w, text: `Das ist nur der Weg von der Mitte bis zu einem Fußpunkt. Die Fußpunkte liegen bei ${M(`x = −${w}`)} und ${M(`x = ${w}`)}.` },
            { wert: h / A, text: `Noch die Wurzel ziehen: ${M(`x² = ${zq(h / A)}`)}.` },
            { wert: 2 * h, text: "Gesucht sind die Nullstellen des Bogens, nicht die doppelte Höhe." }])],
        tipps: ["Der Scheitel liegt auf der y-Achse. Seine Höhe steht hinter dem x²-Glied.", `Fußpunkte: y = 0, also ${M(`${zq(A)}x² = ${zq(h)}`)}.`],
        loesung: rechenweg([[`S(0 | ${zq(h)}): Höhe <b>${zq(h)} m</b>`, "Scheitel"], [`${zq(A)}x² = ${zq(h)} ⇔ x² = ${zq(h / A)}`, "y = 0"], [`x = ±${w}, Abstand <b>${2 * w} m</b>`, ""]]),
        sok: { v: "bruecke", A, w, h },
      };
    }
    /* gehege: fester Zaun, größte Fläche */
    const wand = Math.random() < 0.5, L = 4 * zufall(wand ? 4 : 5, wand ? 15 : 20);
    const x = L / 4, A = wand ? (L * L) / 8 : (L * L) / 16, y = wand ? L - 2 * x : L / 2 - x;
    const term = wand ? `A(x) = x(${L} − 2x)` : `A(x) = x(${L / 2} − x)`;
    return {
      html: wand
        ? `<p>Mit ${L} m Zaun soll an einer Hauswand ein rechteckiges Gehege abgesteckt werden. An der Wand braucht man keinen Zaun.</p><p>Wie lang muss die Seite ${M("x")} quer zur Wand sein, damit die Fläche am größten wird? Wie groß ist sie dann?</p>`
        : `<p>Mit ${L} m Zaun soll ein rechteckiges Beet eingefasst werden.</p><p>Wie lang muss eine Seite ${M("x")} sein, damit die Fläche am größten wird? Wie groß ist sie dann?</p>`,
      geschichte: wand ? "gehege-wand" : "gehege-frei",
      felder: [
        Fq("x", wand ? "Seite quer zur Wand (in m)" : "Seitenlänge x (in m)", x, [
          { wert: wand ? L / 2 : L / 2, text: wand ? "Dann bliebe für die Seite an der Wand kein Zaun übrig. Der Scheitel liegt zwischen den Nullstellen." : `Das ist der halbe Umfang: zwei Seiten zusammen. Eine Seite ist halb so lang.` },
          { wert: wand ? L / 3 : L / 8, text: "Der Scheitel liegt genau in der Mitte zwischen den beiden Nullstellen." }]),
        Fq("A", "größte Fläche (in m²)", A, [
          { wert: x * x, text: wand ? `Die Seite an der Wand ist ${M(`${L} − 2 · ${zq(x)} = ${zq(y)}`)} m lang, nicht ${zq(x)} m.` : "" },
          { wert: (L / 2) ** 2, text: "Setze x in den Flächenterm ein." },
          { wert: L * L / 4, text: "Setze x in den Flächenterm ein." }])],
      tipps: [`Ist eine Seite x, ist die andere ${wand ? `${L} − 2x` : `${L / 2} − x`}. Also ${M(term)}.`, `Nullstellen von A: ${M(`x = 0`)} und ${M(`x = ${zq(wand ? L / 2 : L / 2)}`)}. Der Scheitel liegt in der Mitte.`],
      loesung: rechenweg([[term, "Flächenterm"], [`Nullstellen 0 und ${zq(L / 2)}, Mitte x = <b>${zq(x)} m</b>`, "Scheitel"], [`A = ${zq(x)} · ${zq(y)} = <b>${zq(A)} m²</b>`, ""]]),
      sok: { v: "gehege", wand, L, x, A, y },
    };
  },
});

/* ---------- 6 · Mix ---------- */
STATIONEN.push({
  id: "q-mix", titel: "Gemischte Aufgaben", ziel: 8, vor: null,
  merke: "Erst die Form erkennen: Scheitelpunktform, Normalform oder Produktform. Daraus folgt der kürzeste Weg zu Scheitel oder Nullstellen.",
  stolper: `Vorzeichen in der Klammer, Normieren vor der pq-Formel, und immer beide Lösungen.`,
  neu() {
    const quelle = wahl(["q-scheitel", "q-ergaenzung", "q-gleichung", "q-gleichung", "q-nullstellen", "q-sach"]);
    const a = STATIONEN.find((s) => s.id === quelle).neu();
    a.herkunft = quelle;
    return a;
  },
});
