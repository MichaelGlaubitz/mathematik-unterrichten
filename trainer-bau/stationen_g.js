/* ============================================================
   4. Die Stationen · Terme und Gleichungen (Klasse 7)
   Jede Station: id, titel, vor (Schritte, auf Wunsch mit Frage f),
   merke, stolper, neu() → Aufgabe, ziel (Serie richtig in Folge)
   Terme werden über ihre Zahlen abgefragt: „Zahl vor x“ und „Zahl ohne x“.
   sok: die gewürfelten Größen für das Gespräch mit Sokrates
   (public/trainer/sokrates-gleichungen.js); g-mix setzt a.herkunft.
   ============================================================ */
const STATIONEN = [];

const zz = (x) => (x < -1e-12 ? "−" : "") + kz(Math.abs(x), 2);
const kl = (x) => (x < -1e-12 ? `(${zz(x)})` : zz(x));
const rd = (x) => Math.round(x * 1000) / 1000;
const nichtNull = (a, b) => { let x; do x = zufall(a, b); while (x === 0); return x; };
const fz = (id, label, wert, fallen = []) => ({ id, label, wert: rd(wert), tol: 1e-6, art: "z",
  fallen: fallen.filter((f) => f.text && Number.isFinite(f.wert) && Math.abs(f.wert - wert) > 1e-9).map((f) => ({ ...f, wert: rd(f.wert) })) });

/* Term aus Gliedern [[Zahl, "x"|"x²"|""], …], erstes ohne Pluszeichen */
function termT(glieder) {
  let s = "", erst = true;
  for (const [k, v] of glieder) {
    if (Math.abs(k) < 1e-12) continue;
    const z = Math.abs(k), kern = v ? (z === 1 ? v : kz(z, 2) + v) : kz(z, 2);
    s += erst ? (k < 0 ? "−" : "") + kern : ` ${k < 0 ? "−" : "+"} ${kern}`;
    erst = false;
  }
  return s || "0";
}
const lin = (a, b) => termT([[a, "x"], [b, ""]]);
const gross = (html) => `<div class="gl" style="font-size:1.35em;text-align:center;padding:18px 0">${html}</div>`;
const xg = (s) => `<span style="color:var(--akzent);font-weight:700">${s}</span>`;
const zg = (s) => `<span style="color:var(--teal);font-weight:700">${s}</span>`;
const rechenweg = (zeilen) => `<div class="rweg">${zeilen.map(([g, r], i) => `<div class="rz${i === zeilen.length - 1 ? " neu" : ""}"><span>${g}</span>${r ? `<span class="rnr">| ${r}</span>` : ""}</div>`).join("")}</div>`;

/* Wertetabelle */
function werteTafel(name, xs, f) {
  const B = 60 + 52 * xs.length;
  let s = `<svg class="fig" viewBox="0 0 ${B} 92" role="img" aria-label="Wertetabelle">`;
  s += `<rect x="4" y="8" width="${B - 8}" height="76" rx="8" class="fl"/>`;
  s += `<text x="32" y="38" text-anchor="middle" class="tl">x</text><text x="32" y="72" text-anchor="middle" class="tl">${name}</text>`;
  xs.forEach((x, i) => {
    const m = 86 + 52 * i;
    s += `<text x="${m}" y="38" text-anchor="middle" class="ta">${zz(x)}</text><text x="${m}" y="72" text-anchor="middle" class="tb">${zz(f(x))}</text>`;
  });
  return s + `<line class="l" x1="10" y1="48" x2="${B - 10}" y2="48"/></svg>`;
}

/* Waage mit zwei Schalen */
function waage(links, rechts) {
  return `<svg class="fig" viewBox="0 0 380 170" role="img" aria-label="Waage im Gleichgewicht">
    <path class="pt" d="M190,62 l-26,92 h52 z" style="opacity:.25"/>
    <line class="l" x1="50" y1="58" x2="330" y2="58" style="stroke-width:3"/>
    <circle cx="190" cy="58" r="5" class="pt"/>
    <line class="l" x1="80" y1="58" x2="62" y2="104"/><line class="l" x1="80" y1="58" x2="98" y2="104"/>
    <line class="l" x1="300" y1="58" x2="282" y2="104"/><line class="l" x1="300" y1="58" x2="318" y2="104"/>
    <path class="a" d="M30,104 Q80,136 130,104 Z" style="fill:var(--akzent);fill-opacity:.12"/>
    <path class="b" d="M250,104 Q300,136 350,104 Z" style="fill:var(--teal);fill-opacity:.14"/>
    <text x="80" y="94" text-anchor="middle" class="ta" style="font-size:16px">${links}</text>
    <text x="300" y="94" text-anchor="middle" class="tb" style="font-size:16px">${rechts}</text>
  </svg>`;
}

/* Flächenmodell zu k · (x + b) */
function flaeche(k, b) {
  return `<svg class="fig" viewBox="0 0 380 150" role="img" aria-label="Rechteck aus zwei Teilen">
    <rect x="50" y="30" width="190" height="80" class="fa" style="stroke:var(--akzent);stroke-width:2"/>
    <rect x="240" y="30" width="110" height="80" class="fb" style="stroke:var(--teal);stroke-width:2"/>
    <text x="145" y="22" text-anchor="middle" class="ta">x</text><text x="295" y="22" text-anchor="middle" class="tb">${b}</text>
    <text x="36" y="76" text-anchor="middle" class="tl" style="font-size:15px">${k}</text>
    <text x="145" y="76" text-anchor="middle" class="ta">${k} · x</text><text x="295" y="76" text-anchor="middle" class="tb">${k} · ${b}</text>
    <text x="200" y="138" text-anchor="middle">${k} · (x + ${b}) = ${k}x + ${k * b}</text>
  </svg>`;
}

/* ---------- 1 · Einsetzen ---------- */
STATIONEN.push({
  id: "g-einsetzen", titel: "Termwerte berechnen", ziel: 4,
  vor: [
    { t: `Ein Term ist eine Rechenvorschrift mit einer Variablen. In <span class="m">3x − 5</span> setzen wir für x eine Zahl ein. Für x = 4: <span class="m">3 · 4 − 5 = 7</span>.`,
      v: () => gross(`3 · ${xg("4")} − 5 = 7`) },
    { t: `Negative Zahlen setzt du in Klammern ein. Für x = −2: <span class="m">3 · (−2) − 5 = −6 − 5 = −11</span>.`,
      v: () => gross(`3 · ${xg("(−2)")} − 5 = −11`),
      f: { q: "Was ergibt 2x + 7 für x = −3?", o: [
        { t: "1", ok: true, w: "2 · (−3) = −6, und −6 + 7 = 1." },
        { t: "13", w: "Du hast mit +3 gerechnet. Setz (−3) ein: 2 · (−3) = −6." },
        { t: "6", w: "2x heißt 2 · x, nicht 2 + x." }] } },
    { t: `Bei Quadraten hilft die Klammer besonders: Für x = −3 ist <span class="m">x² = (−3)² = 9</span>, positiv.`,
      v: () => gross(`${xg("(−3)")}² + 1 = 9 + 1 = 10`),
      f: { q: "x² + 1 für x = −4?", o: [
        { t: "17", ok: true, w: "(−4)² = 16, dazu 1." },
        { t: "−15", w: "(−4)² = (−4) · (−4) = +16. Das Minus wird mitquadriert, weil die ganze Zahl eingesetzt wird." },
        { t: "−7", w: "Quadrieren heißt mit sich selbst malnehmen, nicht verdoppeln." }] } },
    { t: `Eine <b>Wertetabelle</b> zeigt viele Einsetzungen auf einmal, hier für <span class="m">T = 3x − 5</span>.`,
      v: () => werteTafel("T", [-2, -1, 0, 1, 2, 3], (x) => 3 * x - 5) },
  ],
  merke: `Für x die Zahl einsetzen, negative Zahlen <b>in Klammern</b>. Dann wie gewohnt: Potenzen, Punkt vor Strich.`,
  stolper: `3x heißt 3 · x. Für x = −2 also 3 · (−2) = −6, nicht 3 − 2.`,
  neu() {
    const art = wahl(["lin", "lin", "quad", "klammer", "quad2", "tarif"]);
    if (art === "tarif") {
      const g = wahl([
        { n: "taxi", g: zufall(3, 5), p: wahl([1.5, 2, 2.5]), e: "km", s: (g, p) => `Eine Taxifahrt kostet ${zz(g)} € Grundpreis und ${zz(p)} € pro Kilometer. Der Preis in Euro ist T = ${zz(p)}x + ${zz(g)}, x ist die Strecke in km.`, q: "Was kostet eine Fahrt über" },
        { n: "kletter", g: zufall(6, 12), p: wahl([2, 3, 4]), e: "Stunden", s: (g, p) => `Eine Kletterhalle verlangt ${zz(g)} € Eintritt und ${zz(p)} € Leihgebühr pro Stunde: T = ${zz(p)}x + ${zz(g)}.`, q: "Was kostet ein Besuch über" },
      ]);
      const x = zufall(2, 12), e = g.p * x + g.g;
      return {
        html: `<p>${g.s(g.g, g.p)}</p><p>${g.q} ${x} ${g.e}?</p>`, geschichte: "einsetzen-" + g.n,
        felder: [fz("x", "Preis in €", e, [{ wert: (g.p + g.g) * x, text: "Der Grundpreis wird nur einmal bezahlt, nicht für jede Einheit." }, { wert: g.p * x, text: "Der Grundpreis fehlt." }])],
        tipps: [`Setze x = ${x} ein.`, `${zz(g.p)} · ${x} + ${zz(g.g)}`],
        loesung: `T = ${zz(g.p)} · ${x} + ${zz(g.g)} = ${zz(g.p * x)} + ${zz(g.g)} = <b>${zz(e)} €</b>`,
        sok: { art: "tarif", wo: g.n, grund: g.g, p: g.p, x, einheit: g.e },
      };
    }
    let a = nichtNull(-6, 9), b = nichtNull(-12, 12), x = nichtNull(-6, 6);
    if (Math.random() < 0.7 && x > 0) x = -x;
    let T, e, fallen, weg;
    if (art === "lin") {
      T = lin(a, b); e = a * x + b;
      fallen = [{ wert: a * Math.abs(x) + b, text: `Setze die Zahl mit Vorzeichen ein, in Klammern: ${zz(a)} · ${kl(x)}.` }, { wert: a + x + b, text: `${a === 1 ? "x" : zz(a) + "x"} heißt ${zz(a)} · x, nicht ${zz(a)} + x.` }];
      weg = `${zz(a)} · ${kl(x)} ${b < 0 ? "−" : "+"} ${zz(Math.abs(b))} = ${zz(a * x)} ${b < 0 ? "−" : "+"} ${zz(Math.abs(b))} = <b>${zz(e)}</b>`;
    } else if (art === "quad") {
      a = nichtNull(-3, 4);
      T = termT([[a, "x²"], [b, ""]]); e = a * x * x + b;
      fallen = [{ wert: -a * x * x + b, text: `(${zz(x)})² ist positiv: ${kl(x)} · ${kl(x)} = ${zz(x * x)}.` }, { wert: a * 2 * x + b, text: "Quadrieren heißt mit sich selbst malnehmen, nicht verdoppeln." }];
      weg = `${a === 1 ? "" : zz(a) + " · "}${kl(x)}² ${b < 0 ? "−" : "+"} ${zz(Math.abs(b))} = ${a === 1 ? "" : zz(a) + " · "}${zz(x * x)} ${b < 0 ? "−" : "+"} ${zz(Math.abs(b))} = <b>${zz(e)}</b>`;
    } else if (art === "quad2") {
      a = nichtNull(-5, 5);
      T = termT([[1, "x²"], [a, "x"]]); e = x * x + a * x;
      fallen = [{ wert: -x * x + a * x, text: `(${zz(x)})² ist positiv.` }, { wert: x * x + a * Math.abs(x), text: `Auch bei ${zz(a)}x die Zahl mit Vorzeichen einsetzen: ${zz(a)} · ${kl(x)}.` }];
      weg = `${kl(x)}² + ${kl(a)} · ${kl(x)} = ${zz(x * x)} + ${kl(a * x)} = <b>${zz(e)}</b>`;
    } else {
      T = `${zz(a)} · (x ${b < 0 ? "−" : "+"} ${Math.abs(b)})`; e = a * (x + b);
      fallen = [{ wert: a * x + b, text: "Die Klammer zuerst ausrechnen und dann das Ganze malnehmen." }, { wert: a * (Math.abs(x) + b), text: "Setze x mit seinem Vorzeichen ein." }];
      weg = `${zz(a)} · (${zz(x)} ${b < 0 ? "−" : "+"} ${Math.abs(b)}) = ${zz(a)} · ${kl(x + b)} = <b>${zz(e)}</b>`;
    }
    return {
      html: `<p>Berechne den Wert des Terms für <b>x = ${zz(x)}</b>.</p><p class="gl">T = ${T}</p>`, geschichte: "einsetzen-" + art,
      felder: [fz("x", "Wert von T", e, fallen)],
      tipps: [`Ersetze jedes x durch ${kl(x)}.`, `Dann Reihenfolge: Klammer, Potenz, Punkt vor Strich.`], loesung: weg,
      sok: { art, a, b, x },
    };
  },
});

/* ---------- 2 · Zusammenfassen ---------- */
STATIONEN.push({
  id: "g-zusammen", titel: "Gleichartiges zusammenfassen", ziel: 4,
  vor: [
    { t: `Nur <b>Gleichartiges</b> lässt sich zusammenfassen: x-Glieder mit x-Gliedern, Zahlen mit Zahlen. <span class="m">3x + 2x = 5x</span>, so wie 3 Äpfel und 2 Äpfel 5 Äpfel sind.`,
      v: () => gross(`${xg("3x")} + ${xg("2x")} = ${xg("5x")}`) },
    { t: `Das Zeichen gehört zum Glied, vor dem es steht. In <span class="m">5x + 4 − 7x − 1</span> sind die x-Glieder <b>+5x</b> und <b>−7x</b>, die Zahlen <b>+4</b> und <b>−1</b>.`,
      v: () => gross(`${xg("5x")} ${zg("+ 4")} ${xg("− 7x")} ${zg("− 1")}`) },
    { t: `Sortieren und rechnen: <span class="m">5x − 7x = −2x</span> und <span class="m">4 − 1 = 3</span>. Das Ergebnis ist <span class="m">−2x + 3</span>.`,
      v: () => gross(`${xg("5x − 7x")} ${zg("+ 4 − 1")} = ${xg("−2x")} ${zg("+ 3")}`),
      f: { q: "4x − 6 − x + 9 = ?", o: [
        { t: "3x + 3", ok: true, w: "4x − x = 3x und −6 + 9 = 3." },
        { t: "5x + 3", w: "Vor dem x steht ein Minus: 4x − x = 3x." },
        { t: "6x", w: "3x und 3 sind nicht gleichartig. x-Glieder und Zahlen bleiben getrennt." },
        { t: "3x − 15", w: "Das Zeichen gehört zur Zahl dahinter: −6 + 9 = +3." }] } },
    { t: `x und x² sind <b>nicht</b> gleichartig: <span class="m">2x² + 3x</span> bleibt so stehen. Und <span class="m">x</span> allein heißt <span class="m">1x</span>.`,
      v: () => gross(`2x² + 3x &nbsp; · &nbsp; x = 1x`) },
  ],
  merke: `x-Glieder zu x-Gliedern, Zahlen zu Zahlen. <b>Das Zeichen davor gehört dazu.</b>`,
  stolper: `−x zählt als −1x. Und am Ende bleiben ein x-Glied und eine Zahl stehen, die man nicht weiter zusammenfassen kann.`,
  neu() {
    let a, c, b, d;
    do { a = nichtNull(-9, 9); c = nichtNull(-9, 9); b = nichtNull(-12, 12); d = nichtNull(-12, 12); } while (a + c === 0 || b + d === 0 || (a > 0 && c > 0 && Math.random() < 0.7));
    const glieder = mischen([[a, "x"], [b, ""], [c, "x"], [d, ""]]);
    const T = termT(glieder), A = a + c, B = b + d;
    return {
      html: `<p>Fasse zusammen. Trage das Ergebnis in der Form <b>□x + □</b> ein, Minus als negative Zahl.</p><p class="gl">${T}</p>`, geschichte: "zusammen",
      felder: [fz("A", "Zahl vor x", A, [{ wert: Math.abs(a) + Math.abs(c), text: "Das Zeichen vor einem x-Glied gehört dazu." }, { wert: a - c, text: `Die x-Glieder sind ${zz(a)}x und ${zz(c)}x.` }, { wert: A + B, text: "x-Glieder und Zahlen werden getrennt zusammengefasst." }]),
        fz("B", "Zahl ohne x", B, [{ wert: Math.abs(b) + Math.abs(d), text: "Das Zeichen vor einer Zahl gehört dazu." }, { wert: b - d, text: `Die Zahlen sind ${zz(b)} und ${zz(d)}.` }])],
      tipps: [`Die x-Glieder: ${zz(a)}x und ${zz(c)}x. Die Zahlen: ${zz(b)} und ${zz(d)}.`, `${zz(a)} + ${kl(c)} = ${zz(A)} und ${zz(b)} + ${kl(d)} = ${zz(B)}`],
      loesung: `${T} = <b>${lin(A, B)}</b>`,
      sok: { art: "zusammen", glieder, a, b, c, d },
    };
  },
});

/* ---------- 3 · Klammern ---------- */
STATIONEN.push({
  id: "g-klammer", titel: "Klammern auflösen", ziel: 4,
  vor: [
    { t: `<span class="m">a · (b + c) = a · b + a · c</span>: <b>Jedes</b> Glied in der Klammer wird multipliziert. Das Rechteck zeigt, warum: <span class="m">3 · (x + 4)</span> besteht aus <span class="m">3 · x</span> und <span class="m">3 · 4</span>.`,
      v: () => flaeche(3, 4) },
    { t: `Ein negativer Faktor dreht die Zeichen: <span class="m">−2 · (x − 5) = −2x + 10</span>, denn <span class="m">(−2) · (−5) = +10</span>.`,
      v: () => gross(`${xg("−2")} · (x − 5) = ${xg("−2")} · x + ${xg("(−2)")} · (−5) = −2x + 10`),
      f: { q: "−3 · (2x − 4) = ?", o: [
        { t: "−6x + 12", ok: true, w: "(−3) · 2x = −6x und (−3) · (−4) = +12." },
        { t: "−6x − 12", w: "(−3) · (−4) ist +12: zwei Minuszeichen." },
        { t: "−6x − 4", w: "Auch die −4 wird mit −3 multipliziert." }] } },
    { t: `Ein Minus vor der Klammer heißt „mal (−1)“: <span class="m">− (3x − 2) = −3x + 2</span>. Alle Zeichen in der Klammer drehen sich um.`,
      v: () => gross(`− (3x ${zg("− 2")}) = −3x ${zg("+ 2")}`) },
    { t: `Danach zusammenfassen: <span class="m">7 − (2x − 3) = 7 − 2x + 3 = −2x + 10</span>.`,
      v: () => gross(`7 − (2x − 3) = 7 − 2x + 3 = −2x + 10`),
      f: { q: "5 − (x + 2) = ?", o: [
        { t: "−x + 3", ok: true, w: "5 − x − 2 = −x + 3." },
        { t: "−x + 7", w: "Das Minus vor der Klammer gilt auch für die +2: 5 − x − 2." },
        { t: "x + 3", w: "Das Minus dreht auch das Zeichen von x." }] } },
  ],
  merke: `Jedes Glied in der Klammer wird mit dem Faktor davor multipliziert, <b>mit Vorzeichen</b>. Ein Minus vor der Klammer dreht alle Zeichen darin um.`,
  stolper: `Nicht nur das erste Glied malnehmen: 4 · (x + 3) = 4x + 12, nicht 4x + 3.`,
  neu() {
    const art = wahl(["faktor", "faktor", "minus", "rest", "zwei"]);
    let T, A, B, fallen, sok;
    const a = nichtNull(-5, 6), b = nichtNull(-9, 9);
    if (art === "faktor") {
      let k; do k = nichtNull(-7, 8); while (Math.abs(k) === 1);
      T = `${zz(k)} · (${lin(a, b)})`; A = k * a; B = k * b; sok = { art, k, a, b };
      fallen = { A: [{ wert: a, text: "Auch das x-Glied wird multipliziert." }], B: [{ wert: b, text: `Auch ${zz(b)} wird mit ${zz(k)} multipliziert.` }, { wert: -k * b, text: `${zz(k)} · ${kl(b)}: Achte auf die Vorzeichen.` }] };
    } else if (art === "minus") {
      T = `− (${lin(a, b)})`; A = -a; B = -b; sok = { art, a, b };
      fallen = { A: [{ wert: a, text: "Das Minus vor der Klammer dreht auch das Zeichen des x-Glieds." }], B: [{ wert: b, text: "Das Minus vor der Klammer dreht auch das Zeichen der Zahl." }] };
    } else if (art === "rest") {
      const m = nichtNull(-10, 12);
      T = `${zz(m)} − (${lin(a, b)})`; A = -a; B = m - b; sok = { art, m, a, b };
      fallen = { A: [{ wert: a, text: "Das Minus vor der Klammer dreht auch das Zeichen von x." }], B: [{ wert: m + b, text: `Das Minus gilt für die ganze Klammer: ${zz(m)} ${b < 0 ? "+" : "−"} ${zz(Math.abs(b))}.` }] };
    } else {
      const k = zufall(2, 5), n = nichtNull(-4, 4), c = nichtNull(-4, 5), d = nichtNull(-6, 6);
      T = `${k} · (${lin(a, b)}) ${n < 0 ? "−" : "+"} ${Math.abs(n)} · (${lin(c, d)})`;
      A = k * a + n * c; B = k * b + n * d; sok = { art, k, a, b, n, c, d };
      fallen = { A: [{ wert: k * a + Math.abs(n) * c, text: "Das Zeichen vor dem zweiten Faktor gehört dazu." }], B: [{ wert: k * b + Math.abs(n) * d, text: "Das Zeichen vor dem zweiten Faktor gehört dazu." }] };
    }
    return {
      html: `<p>Löse die Klammer auf und fasse zusammen. Ergebnis in der Form <b>□x + □</b>.</p><p class="gl">${T}</p>`, geschichte: "klammer-" + art,
      felder: [fz("A", "Zahl vor x", A, fallen.A), fz("B", "Zahl ohne x", B, fallen.B)],
      tipps: [art === "minus" || art === "rest" ? `Minus vor der Klammer: Alle Zeichen in der Klammer drehen sich um.` : `Multipliziere jedes Glied in der Klammer mit dem Faktor davor.`, `Zum Schluss x-Glieder und Zahlen getrennt zusammenfassen.`],
      loesung: `${T} = <b>${lin(A, B)}</b>`, sok,
    };
  },
});

/* ---------- 4 · Waage ---------- */
STATIONEN.push({
  id: "g-waage", titel: "Gleichungen lösen: die Waage", ziel: 4,
  vor: [
    { t: `Eine Gleichung ist wie eine <b>Waage im Gleichgewicht</b>. <span class="m">3x + 2 = 14</span>: links drei Säckchen x und 2 Gewichte, rechts 14 Gewichte.`,
      v: () => waage("3x + 2", "14") },
    { t: `Was du links tust, tust du auch rechts, dann bleibt die Waage im Gleichgewicht. Erst die 2 wegnehmen: <span class="m">3x + 2 = 14 &nbsp;| − 2</span>, also <span class="m">3x = 12</span>.`,
      v: () => waage("3x", "12"),
      f: { q: "5x − 3 = 22. Was ist der erste Schritt?", o: [
        { t: "+ 3 auf beiden Seiten", ok: true, w: "Dann steht 5x = 25 da." },
        { t: "− 3 auf beiden Seiten", w: "Um −3 wegzubekommen, addierst du 3. Mit − 3 stünde 5x − 6 = 19 da." },
        { t: ": 5 auf beiden Seiten", w: "Ginge auch, aber dann musst du auch die 3 durch 5 teilen. Erst die Zahl ohne x wegschaffen, dann teilen." }] } },
    { t: `Dann teilen: <span class="m">3x = 12 &nbsp;| : 3</span>, also <span class="m">x = 4</span>.`,
      v: () => waage("x", "4") },
    { t: `<b>Probe:</b> Setze die Lösung in die Ausgangsgleichung ein. <span class="m">3 · 4 + 2 = 14</span> ✓.`,
      v: () => rechenweg([["3x + 2 = 14", "− 2"], ["3x = 12", ": 3"], ["x = 4", ""]]) },
  ],
  merke: `Auf beiden Seiten dasselbe tun. Erst die Zahl ohne x wegschaffen (Gegenrechnung), dann durch die Zahl vor x teilen. Zum Schluss die Probe.`,
  stolper: `Bei −3x = 12 durch (−3) teilen, nicht durch 3: x = −4.`,
  neu() {
    const art = wahl(["plus", "plus", "minus", "negativ", "geteilt"]);
    let x = nichtNull(-9, 12), a = zufall(2, 9), b = nichtNull(-15, 15), G, fallen, weg, sok;
    if (art === "negativ") a = -a;
    if (art === "geteilt") {
      const q = zufall(2, 6); x = q * nichtNull(-6, 8);
      const c = x / q + b;
      G = `x : ${q} ${b < 0 ? "−" : "+"} ${Math.abs(b)} = ${zz(c)}`;
      fallen = [{ wert: (c - b) / q, text: `Am Ende wird nicht geteilt, sondern malgenommen: x : ${q} = ${zz(c - b)} heißt x = ${zz(c - b)} · ${q}.` }, { wert: (c + b) * q, text: `Gegenrechnung: ${b < 0 ? "+" : "−"} ${Math.abs(b)} auf beiden Seiten.` }];
      weg = rechenweg([[G, `${b < 0 ? "+" : "−"} ${Math.abs(b)}`], [`x : ${q} = ${zz(c - b)}`, `· ${q}`], [`x = ${zz(x)}`, ""]]);
      sok = { art, q, b, c, x };
    } else {
      const c = a * x + b;
      G = `${lin(a, b)} = ${zz(c)}`;
      fallen = [{ wert: (c + b) / a, text: `Gegenrechnung: ${b < 0 ? "+" : "−"} ${Math.abs(b)}, nicht ${b < 0 ? "−" : "+"} ${Math.abs(b)}.` }, { wert: (c - b) * a, text: `Am Ende durch ${zz(a)} teilen, nicht malnehmen.` }, { wert: (c - b) / -a, text: `Durch die Zahl vor x mit ihrem Vorzeichen teilen: : ${kl(a)}.` }, { wert: c - b - a, text: `${zz(a)}x heißt ${zz(a)} · x. Darum am Ende teilen.` }];
      weg = rechenweg([[G, `${b < 0 ? "+" : "−"} ${Math.abs(b)}`], [`${zz(a)}x = ${zz(c - b)}`, `: ${kl(a)}`], [`x = ${zz(x)}`, ""]]);
      sok = { art, a, b, c, x };
    }
    const links = G.split(" = ")[0], rechts = G.split(" = ")[1];
    return {
      html: `<p>Löse die Gleichung.</p><p class="gl">${G}</p>`, geschichte: "waage-" + art, bild: waage(links, rechts),
      felder: [fz("x", "x =", x, fallen)],
      tipps: [`Erst die Zahl ohne x auf die andere Seite: ${b < 0 ? "+" : "−"} ${Math.abs(b)} auf beiden Seiten.`, art === "geteilt" ? `Dann beide Seiten mal ${G.split(" : ")[1].split(" ")[0]}.` : `Dann beide Seiten durch ${kl(a)} teilen.`],
      loesung: `${weg} Probe: Einsetzen ergibt auf beiden Seiten ${rechts}.`, sok,
    };
  },
});

/* ---------- 5 · x auf beiden Seiten ---------- */
STATIONEN.push({
  id: "g-beide", titel: "x auf beiden Seiten", ziel: 4,
  vor: [
    { t: `Steht x auf beiden Seiten, sammelst du zuerst die x-Glieder auf einer Seite: <span class="m">5x + 3 = 2x + 15 &nbsp;| − 2x</span>, also <span class="m">3x + 3 = 15</span>.`,
      v: () => waage("5x + 3", "2x + 15") },
    { t: `Weiter wie gewohnt: <span class="m">| − 3</span> ergibt <span class="m">3x = 12</span>, <span class="m">| : 3</span> ergibt <span class="m">x = 4</span>.`,
      v: () => rechenweg([["5x + 3 = 2x + 15", "− 2x"], ["3x + 3 = 15", "− 3"], ["3x = 12", ": 3"], ["x = 4", ""]]) },
    { t: `Negative Lösungen sind erlaubt: <span class="m">2x + 9 = 5x + 15</span>. Nach <span class="m">| − 5x</span> und <span class="m">| − 9</span> steht <span class="m">−3x = 6</span> da.`,
      v: () => rechenweg([["2x + 9 = 5x + 15", "− 5x"], ["−3x + 9 = 15", "− 9"], ["−3x = 6", ": (−3)"], ["x = −2", ""]]),
      f: { q: "Was ist bei −3x = 6 der letzte Schritt?", o: [
        { t: ": (−3)", ok: true, w: "Dann steht x allein da: x = −2." },
        { t: ": 3", w: "Dann bliebe −x = 2 stehen. Durch die ganze Zahl vor x teilen, mit Vorzeichen." },
        { t: "+ 3x", w: "Dann stünde 0 = 6 + 3x da, und x wäre wieder auf der anderen Seite." }] } },
    { t: `Mit Klammern: erst auflösen. <span class="m">2(x + 4) = x + 11</span> wird <span class="m">2x + 8 = x + 11</span>, und daraus <span class="m">x = 3</span>.`,
      v: () => rechenweg([["2(x + 4) = x + 11", "auflösen"], ["2x + 8 = x + 11", "− x"], ["x + 8 = 11", "− 8"], ["x = 3", ""]]) },
  ],
  merke: `Reihenfolge: Klammern auflösen, x-Glieder auf eine Seite, Zahlen auf die andere, durch die Zahl vor x teilen. Probe in der <b>Ausgangsgleichung</b>.`,
  stolper: `Beim Hinüberbringen ändert sich das Zeichen, weil auf beiden Seiten abgezogen oder addiert wird. Wer nur „rüberschiebt“, vergisst das leicht.`,
  neu() {
    let a, c, b, d, x, G, fallen, schritte, sok;
    const mitK = Math.random() < 0.35;
    do { a = nichtNull(-6, 9); c = nichtNull(-6, 9); b = nichtNull(-15, 15); x = nichtNull(-8, 9); } while (a === c);
    if (mitK) {
      const k = zufall(2, 5), m = nichtNull(-6, 6); a = k; b = k * m;
      d = a * x + b - c * x;
      G = `${k} · (x ${m < 0 ? "−" : "+"} ${Math.abs(m)}) = ${lin(c, d)}`;
      sok = { art: "klammer", k, m, a, b, c, d, x };
    } else { d = a * x + b - c * x; G = `${lin(a, b)} = ${lin(c, d)}`; sok = { art: "einfach", a, b, c, d, x }; }
    fallen = [{ wert: (d - b) / (a + c), text: `Wenn ${zz(c)}x auf die andere Seite soll, wird es auf beiden Seiten abgezogen: ${zz(a)}x − ${kl(c)}x.` },
      { wert: (d + b) / (a - c), text: `Die Zahl ${zz(b)} kommt mit der Gegenrechnung auf die andere Seite: ${zz(d)} − ${kl(b)}.` },
      { wert: -x, text: "Das Vorzeichen stimmt nicht. Mach die Probe." }];
    if (mitK) fallen.push({ wert: (d - b / a) / (a - c), text: `Beim Auflösen der Klammer wird auch die Zahl mit ${a} multipliziert.` });
    schritte = rechenweg([...(mitK ? [[G, "auflösen"]] : []), [`${lin(a, b)} = ${lin(c, d)}`, `${c < 0 ? "+" : "−"} ${Math.abs(c) === 1 ? "" : Math.abs(c)}x`], [`${lin(a - c, b)} = ${zz(d)}`, `${b < 0 ? "+" : "−"} ${Math.abs(b)}`], [`${lin(a - c, 0)} = ${zz(d - b)}`, `: ${kl(a - c)}`], [`x = ${zz(x)}`, ""]]);
    return {
      html: `<p>Löse die Gleichung.</p><p class="gl">${G}</p>`, geschichte: "beide" + (mitK ? "-k" : ""),
      felder: [fz("x", "x =", x, fallen)],
      tipps: [mitK ? `Klammer zuerst auflösen: ${lin(a, b)}.` : `Bring ${lin(c, 0)} auf die linke Seite: ${c < 0 ? "+" : "−"} ${Math.abs(c) === 1 ? "" : Math.abs(c)}x auf beiden Seiten.`, `Links bleibt ${lin(a - c, b)}. Dann wie bei der Waage.`],
      loesung: `${schritte} Probe: Links und rechts ergibt sich ${zz(a * x + b)}.`, sok,
    };
  },
});

/* ---------- 6 · Textaufgaben ---------- */
function textAufgabe() {
  const g = wahl(["raetsel", "alter", "rechteck", "kino", "teilen", "fahrrad"]);
  if (g === "raetsel") {
    const k = zufall(2, 6), m = zufall(3, 20), x = zufall(3, 15), e = k * x + m;
    const wort = { 2: "Verdopple", 3: "Verdreifache", 4: "Vervierfache", 5: "Verfünffache", 6: "Versechsfache" }[k];
    return { g, x, satz: `Denke dir eine Zahl. ${wort} sie und addiere ${m}. Du erhältst ${e}. Wie heißt die Zahl?`, x0: "x = die gedachte Zahl",
      opt: [`${k}x + ${m} = ${e}`, `${k}(x + ${m}) = ${e}`, `x + ${k} + ${m} = ${e}`, `${k}x = ${e} + ${m}`], f: ["Erst wird verdoppelt (usw.), dann addiert. Die Klammer hieße: erst addieren, dann vervielfachen.", `„${wort}“ heißt mal ${k}, nicht plus ${k}.`, `Die ${m} wird zur Zahl addiert, nicht zum Ergebnis.`],
      falle: [{ wert: (e + m) / k, text: `Gegenrechnung zu + ${m} ist − ${m}.` }, { wert: e / k - m, text: "Erst die addierte Zahl abziehen, dann teilen." }], einheit: "", sok: { k, m, e, wort } };
  }
  if (g === "alter") {
    const x = zufall(6, 16), d = zufall(2, 6), s = 2 * x + d;
    return { g, x, satz: `Lea ist ${d} Jahre älter als ihr Bruder. Zusammen sind sie ${s} Jahre alt. Wie alt ist der Bruder?`, x0: "x = Alter des Bruders",
      opt: [`x + (x + ${d}) = ${s}`, `x + ${d} = ${s}`, `${d}x = ${s}`, `x + (x − ${d}) = ${s}`], f: ["Das ist nur Leas Alter. Zusammen heißt: Bruder plus Lea.", `„${d} Jahre älter“ heißt + ${d}, nicht mal ${d}.`, "Lea ist älter, also x + " + d + "."],
      falle: [{ wert: s - d, text: "Das sind beide zusammen ohne den Altersunterschied. Es sind aber zwei Personen: 2x." }, { wert: (s + d) / 2, text: "Das ist Leas Alter, gefragt ist der Bruder." }], einheit: "Jahre", sok: { d, s } };
  }
  if (g === "rechteck") {
    const x = zufall(3, 14), d = zufall(2, 8), u = 2 * x + 2 * (x + d);
    return { g, x, satz: `Ein Rechteck ist ${d} cm länger als breit. Sein Umfang beträgt ${u} cm. Wie breit ist es?`, x0: "x = Breite in cm",
      opt: [`2x + 2(x + ${d}) = ${u}`, `x + (x + ${d}) = ${u}`, `x · (x + ${d}) = ${u}`, `2x + ${d} = ${u}`], f: ["Der Umfang enthält jede Seite zweimal.", "Das wäre der Flächeninhalt. Der Umfang ist die Summe aller Seiten.", "Es gibt zwei Breiten und zwei Längen: 2x + 2(x + " + d + ")."],
      falle: [{ wert: (u - d) / 2, text: "Der Umfang enthält vier Seiten, zwei Breiten und zwei Längen." }, { wert: x + d, text: "Das ist die Länge. Gefragt ist die Breite." }], einheit: "cm", sok: { d, u } };
  }
  if (g === "kino") {
    const n = zufall(2, 5), x = zufall(6, 12), p = zufall(3, 7), s = n * x + p;
    return { g, x, satz: `${n} Kinokarten und eine Tüte Popcorn für ${p} € kosten zusammen ${s} €. Was kostet eine Karte?`, x0: "x = Preis einer Karte in €",
      opt: [`${n}x + ${p} = ${s}`, `${n}(x + ${p}) = ${s}`, `x + ${p} = ${s}`, `${n}x = ${s} + ${p}`], f: ["Das Popcorn wird nur einmal gekauft, nicht zu jeder Karte.", `Es sind ${n} Karten: ${n}x.`, "Das Popcorn ist im Gesamtpreis enthalten. Es gehört auf die Seite mit den Karten."],
      falle: [{ wert: (s + p) / n, text: "Der Popcornpreis wird abgezogen, nicht addiert." }, { wert: s / n - p, text: "Erst den Popcornpreis abziehen, dann durch die Zahl der Karten teilen." }], einheit: "€", sok: { n, p, s } };
  }
  if (g === "teilen") {
    const x = zufall(8, 30), d = zufall(3, 10), s = x + (x + d) + 2 * x;
    return { g, x, satz: `Drei Geschwister teilen ${s} €. Die Mittlere bekommt ${d} € mehr als die Jüngste, der Älteste doppelt so viel wie die Jüngste. Wie viel bekommt die Jüngste?`, x0: "x = Anteil der Jüngsten in €",
      opt: [`x + (x + ${d}) + 2x = ${s}`, `x + ${d} + 2 = ${s}`, `x + (x + ${d}) + (x + 2) = ${s}`, `3x + ${d} = ${s}`], f: ["Es sind drei Anteile, und „doppelt so viel“ heißt 2x.", "„Doppelt so viel“ heißt 2 · x, nicht x + 2.", "Der Älteste bekommt 2x, also zusammen 4x + " + d + "."],
      falle: [{ wert: (s - d) / 3, text: "Der Älteste bekommt 2x. Zusammen sind es x + x + 2x = 4x." }], einheit: "€", sok: { d, s } };
  }
  const w = zufall(3, 8), x = zufall(12, 25) * 5, z = zufall(4, 12), s = x + w * z;
  return { g, x, satz: `Ben hat schon Geld gespart. Er legt ${w} Wochen lang jede Woche ${z} € dazu und hat dann ${s} € für ein Fahrrad. Wie viel hatte er am Anfang?`, x0: "x = Erspartes am Anfang in €",
    opt: [`x + ${w} · ${z} = ${s}`, `${w}x + ${z} = ${s}`, `x · ${w} + ${z} = ${s}`, `x = ${s} + ${w} · ${z}`], f: ["Das Ersparte ist einmal da. Jede Woche kommen " + z + " € dazu.", "Das Ersparte wird nicht vervielfacht.", "Zum Anfangsbetrag kommt etwas dazu. Er ist also kleiner als " + s + " €."],
    falle: [{ wert: s + w * z, text: "Am Anfang war es weniger: Das Dazugelegte wird abgezogen." }, { wert: s - z, text: `Es sind ${w} Wochen mit je ${z} €.` }], einheit: "€", sok: { w, z, s } };
}
STATIONEN.push({
  id: "g-text", titel: "Vom Text zur Gleichung", ziel: 4,
  vor: [
    { t: `Zuerst festlegen, wofür x steht. „3 Kinokarten und ein Popcorn für 5 € kosten 29 €.“ Gefragt ist der Preis einer Karte: <b>x = Preis einer Karte</b>.`,
      v: () => gross(`${xg("x")} = Preis einer Karte`) },
    { t: `Dann den Text Stück für Stück übersetzen: „3 Karten“ wird <span class="m">3x</span>, „und ein Popcorn für 5 €“ wird <span class="m">+ 5</span>, „kosten zusammen 29 €“ wird <span class="m">= 29</span>.`,
      v: () => gross(`${xg("3x")} ${zg("+ 5")} = 29`),
      f: { q: "Lea ist 4 Jahre älter als ihr Bruder (x). Zusammen sind sie 30. Welche Gleichung passt?", o: [
        { t: "x + (x + 4) = 30", ok: true, w: "Bruder x, Lea x + 4, zusammen 30." },
        { t: "x + 4 = 30", w: "Das ist nur Leas Alter. Gefragt ist, was zusammen 30 ergibt." },
        { t: "4x = 30", w: "„4 Jahre älter“ heißt + 4, nicht mal 4." }] } },
    { t: `Lösen: <span class="m">3x + 5 = 29</span>, dann <span class="m">3x = 24</span>, also <span class="m">x = 8</span>.`,
      v: () => rechenweg([["3x + 5 = 29", "− 5"], ["3x = 24", ": 3"], ["x = 8", ""]]) },
    { t: `<b>Probe am Text</b> und Antwortsatz: 3 Karten zu 8 € sind 24 €, mit Popcorn 29 € ✓. Eine Karte kostet 8 €.`,
      v: () => gross(`3 · 8 + 5 = 29 ✓`) },
  ],
  merke: `1. Festlegen, wofür x steht. 2. Text Stück für Stück übersetzen. 3. Lösen. 4. Probe <b>am Text</b> und Antwortsatz.`,
  stolper: `„doppelt so viel“ heißt 2x, „4 mehr“ heißt x + 4. Und gefragt ist nicht immer x selbst: Lies die Frage noch einmal.`,
  neu() {
    const t = textAufgabe();
    const reihenfolge = mischen([0, 1, 2, 3]);
    return {
      html: `<p>${t.satz}</p><p class="klein leise">${t.x0}</p>`, geschichte: "text-" + t.g,
      auswahl: { label: "Welche Gleichung passt?", optionen: reihenfolge.map((i) => t.opt[i]), richtig: reihenfolge.indexOf(0),
        falsch: (i) => t.f[reihenfolge[i] - 1] || "Diese Gleichung passt nicht zum Text." },
      felder: [fz("x", `Lösung${t.einheit ? " in " + t.einheit : ""}`, t.x, t.falle)],
      tipps: [`${t.x0}. Übersetze den Text Satz für Satz.`, `Die Gleichung lautet ${t.opt[0]}.`],
      loesung: `${t.opt[0]}, also x = <b>${zz(t.x)}</b>${t.einheit ? " " + t.einheit : ""}.`,
      sok: { art: t.g, x: t.x, einheit: t.einheit, ...t.sok },
    };
  },
});

/* ---------- 7 · Mix ---------- */
STATIONEN.push({
  id: "g-mix", titel: "Gemischte Aufgaben", ziel: 8,
  merke: `Erst erkennen, was verlangt ist: einsetzen, zusammenfassen, Klammern auflösen oder eine Gleichung lösen. Bei Gleichungen immer die Probe.`,
  stolper: `Die häufigsten Fehler: ein Vorzeichen beim Hinüberbringen und das Minus vor einer Klammer.`,
  neu() {
    const quelle = wahl(STATIONEN.filter((s) => s.id !== "g-mix"));
    const a = quelle.neu();
    a.herkunft = quelle.id;
    return a;
  },
});
