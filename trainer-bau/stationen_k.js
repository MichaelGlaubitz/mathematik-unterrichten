/* ============================================================
   4. Die Stationen · Kreis und Körper (Klasse 10)
   Jede Station: id, titel, vor (Schritte, auf Wunsch mit Frage f),
   merke, stolper, neu() → Aufgabe, ziel (Serie richtig in Folge)
   Ergebnisse auf eine Stelle nach dem Komma; die Toleranz lässt auch
   π ≈ 3,14 gelten (0,1 % des Werts, mindestens 0,051).
   ============================================================ */
const STATIONEN = [];

const PI = Math.PI;
const rd = (x) => Math.round(x * 1000) / 1000;
const r1 = (x) => Math.round(x * 10) / 10;
const k1 = (x) => kz(r1(x), 1);
const tolVon = (w) => Math.max(0.051, Math.abs(w) * 0.001);
/* Feld mit gerundetem Ergebnis; Fallen, die zu nah an der Lösung liegen, fallen weg */
const fk = (id, label, wert, fallen = []) => {
  const tol = tolVon(wert);
  return { id, label, wert: rd(wert), tol, art: "z",
    fallen: fallen.filter((f) => f.text && Number.isFinite(f.wert) && Math.abs(f.wert - wert) > 2 * tol + 0.1).map((f) => ({ ...f, wert: rd(f.wert) })) };
};
const E = (e, h = "") => `${e}${h}`;                     // Einheit mit Hochzahl
const qe = (e) => E(e, "²"), ke = (e) => E(e, "³");
const rechenweg = (zeilen) => `<div class="rweg">${zeilen.map(([g, r], i) => `<div class="rz${i === zeilen.length - 1 ? " neu" : ""}"><span>${g}</span>${r ? `<span class="rnr">${r}</span>` : ""}</div>`).join("")}</div>`;
const gross = (html) => `<div class="gl" style="font-size:1.3em;text-align:center;padding:16px 0">${html}</div>`;
const halbe = () => Math.random() < 0.3;
const mass = (a, b) => (halbe() ? zufall(a * 2, b * 2) / 2 : zufall(a, b));

/* ---------- Zeichnungen ---------- */
function kreisBild(o = {}) {
  const r = 70, cx = 190, cy = 95;
  let s = `<svg class="fig" viewBox="0 0 380 190" role="img" aria-label="Kreis">`;
  s += `<circle cx="${cx}" cy="${cy}" r="${r}" class="${o.flaeche ? "fa" : "fl"}" style="stroke:var(--text-leise);stroke-width:1.6"/>`;
  if (o.umfang) s += `<circle cx="${cx}" cy="${cy}" r="${r}" class="b"/>`;
  if (o.d) s += `<line class="c" x1="${cx - r}" y1="${cy}" x2="${cx + r}" y2="${cy}"/><text x="${cx - 30}" y="${cy + 20}" text-anchor="middle" class="tc">${o.d}</text>`;
  else s += `<line class="a" x1="${cx}" y1="${cy}" x2="${cx + r}" y2="${cy}"/><text x="${cx + r / 2}" y="${cy - 8}" text-anchor="middle" class="ta">${o.r || "r"}</text>`;
  s += `<circle cx="${cx}" cy="${cy}" r="3.5" class="pt"/>`;
  if (o.text) s += `<text x="${cx}" y="185" text-anchor="middle" class="tl">${o.text}</text>`;
  return s + `</svg>`;
}
function sektorBild(alpha, o = {}) {
  const r = 78, cx = 190, cy = 100, a = (alpha * PI) / 180;
  const x2 = cx + r * Math.cos(-a), y2 = cy + r * Math.sin(-a), gross = alpha > 180 ? 1 : 0;
  const m = (r * 0.38), xm = cx + m * Math.cos(-a / 2), ym = cy + m * Math.sin(-a / 2);
  let s = `<svg class="fig" viewBox="0 0 380 200" role="img" aria-label="Kreisausschnitt">`;
  s += `<circle cx="${cx}" cy="${cy}" r="${r}" class="d"/>`;
  s += `<path d="M${cx},${cy} L${cx + r},${cy} A${r},${r} 0 ${gross} 0 ${x2},${y2} Z" class="fa" style="stroke:var(--akzent);stroke-width:2"/>`;
  if (o.bogen) s += `<path d="M${cx + r},${cy} A${r},${r} 0 ${gross} 0 ${x2},${y2}" class="b"/>`;
  s += `<text x="${xm}" y="${ym + 5}" text-anchor="middle" class="ta">${kz(alpha, 1)}°</text>`;
  s += `<text x="${cx + r / 2}" y="${cy + 18}" text-anchor="middle" class="tl">${o.r || "r"}</text>`;
  return s + `</svg>`;
}
function zylinderBild(r = "r", h = "h") {
  return `<svg class="fig" viewBox="0 0 380 210" role="img" aria-label="Zylinder">
    <path d="M130,50 v120 a60,18 0 0 0 120,0 v-120" class="fl"/>
    <ellipse cx="190" cy="50" rx="60" ry="18" class="fb" style="stroke:var(--teal);stroke-width:2"/>
    <line class="l" x1="130" y1="50" x2="130" y2="170"/><line class="l" x1="250" y1="50" x2="250" y2="170"/>
    <path d="M130,170 a60,18 0 0 0 120,0" class="l"/><path d="M130,170 a60,18 0 0 1 120,0" class="d"/>
    <line class="a" x1="190" y1="170" x2="250" y2="170"/><text x="220" y="164" text-anchor="middle" class="ta">${r}</text>
    <line class="c" x1="272" y1="50" x2="272" y2="170"/><text x="290" y="115" class="tc">${h}</text>
  </svg>`;
}
function kegelBild(r = "r", h = "h", s = "s") {
  return `<svg class="fig" viewBox="0 0 380 220" role="img" aria-label="Kegel">
    <path d="M190,30 L125,175 a65,20 0 0 0 130,0 Z" class="fl"/>
    <line class="l" x1="190" y1="30" x2="125" y2="175"/><line class="b" x1="190" y1="30" x2="255" y2="175"/>
    <path d="M125,175 a65,20 0 0 0 130,0" class="l"/><path d="M125,175 a65,20 0 0 1 130,0" class="d"/>
    <line class="c" x1="190" y1="30" x2="190" y2="175" style="stroke-dasharray:6 4"/><text x="178" y="112" text-anchor="end" class="tc">${h}</text>
    <line class="a" x1="190" y1="175" x2="255" y2="175"/><text x="222" y="169" text-anchor="middle" class="ta">${r}</text>
    <text x="232" y="98" class="tb">${s}</text>
    <path d="M190,163 h10 v12" class="l"/>
  </svg>`;
}
function kugelBild(r = "r") {
  return `<svg class="fig" viewBox="0 0 380 200" role="img" aria-label="Kugel">
    <circle cx="190" cy="100" r="80" class="fl" style="stroke:var(--text-leise);stroke-width:1.6"/>
    <path d="M110,100 a80,22 0 0 0 160,0" class="l"/><path d="M110,100 a80,22 0 0 1 160,0" class="d"/>
    <line class="a" x1="190" y1="100" x2="270" y2="100"/><text x="230" y="93" text-anchor="middle" class="ta">${r}</text>
    <circle cx="190" cy="100" r="3.5" class="pt"/>
  </svg>`;
}

/* ---------- 1 · Umfang und Flächeninhalt ---------- */
STATIONEN.push({
  id: "k-kreis", titel: "Umfang und Flächeninhalt", ziel: 4,
  vor: [
    { t: `Jeder Kreis hat einen <b>Mittelpunkt</b> und einen <b>Radius</b> r. Der <b>Durchmesser</b> ist doppelt so lang: <span class="m">d = 2r</span>.`,
      v: () => kreisBild({ text: "Radius r vom Mittelpunkt zum Rand" }) },
    { t: `Der <b>Umfang</b> ist gut dreimal so lang wie der Durchmesser, genau π-mal: <span class="m">u = π · d = 2 · π · r</span>. Dabei ist π ≈ 3,14159.`,
      v: () => kreisBild({ umfang: true, d: "d", text: "u = π · d" }),
      f: { q: "Ein Rad hat den Durchmesser 60 cm. Wie lang ist sein Umfang ungefähr?", o: [
        { t: "rund 188 cm", ok: true, w: "π · 60 ≈ 188,5 cm." },
        { t: "rund 377 cm", w: "Das wäre 2 · π · 60. Mit dem Durchmesser rechnet man nur π · d." },
        { t: "rund 94 cm", w: "Das wäre π · 30, also mit dem Radius ohne die 2." }] } },
    { t: `Der <b>Flächeninhalt</b>: <span class="m">A = π · r²</span>. Achtung: Hier steht der <b>Radius</b>, und er wird quadriert.`,
      v: () => kreisBild({ flaeche: true, text: "A = π · r²" }),
      f: { q: "r = 5 cm. Welche Rechnung liefert den Flächeninhalt?", o: [
        { t: "π · 5 · 5", ok: true, w: "π · r² = π · 25 ≈ 78,5 cm²." },
        { t: "π · 10 · 10", w: "10 ist der Durchmesser. In die Flächenformel gehört der Radius." },
        { t: "2 · π · 5", w: "Das ist der Umfang, kein Flächeninhalt." }] } },
    { t: `Mit dem Taschenrechner und der π-Taste rechnen, erst am Ende runden. Für r = 4 cm: <span class="m">u = 2 · π · 4 ≈ 25,1 cm</span> und <span class="m">A = π · 4² ≈ 50,3 cm²</span>.`,
      v: () => rechenweg([["u = 2 · π · 4 ≈ 25,1 cm", ""], ["A = π · 4² = π · 16 ≈ 50,3 cm²", ""]]) },
  ],
  merke: `<b>u = 2 · π · r = π · d</b> und <b>A = π · r²</b>. Ist der Durchmesser gegeben, zuerst halbieren.`,
  stolper: `Die häufigste Verwechslung: Durchmesser statt Radius in A = π · r². Das macht die Fläche viermal so groß.`,
  neu() {
    const g = wahl([
      { n: "rein", e: "cm", s: (w, d) => `Ein Kreis hat ${d ? "den Durchmesser" : "den Radius"} ${w} cm.` },
      { n: "pizza", e: "cm", s: (w, d) => `Eine Pizza hat ${d ? "einen Durchmesser" : "einen Radius"} von ${w} cm.` },
      { n: "beet", e: "m", s: (w, d) => `Ein rundes Blumenbeet hat ${d ? "einen Durchmesser" : "einen Radius"} von ${w} m.` },
      { n: "uhr", e: "cm", s: (w, d) => `Das Zifferblatt einer Bahnhofsuhr hat ${d ? "einen Durchmesser" : "einen Radius"} von ${w} cm.` },
      { n: "teich", e: "m", s: (w, d) => `Ein kreisrunder Teich hat ${d ? "einen Durchmesser" : "einen Radius"} von ${w} m.` },
    ]);
    const d = Math.random() < 0.45;
    const r = g.e === "m" ? mass(2, 9) : mass(3, 30), w = d ? 2 * r : r;
    const frage = wahl(["u", "A", "beide"]);
    const u = 2 * PI * r, A = PI * r * r;
    const felder = [];
    if (frage !== "A") felder.push(fk("u", `Umfang in ${g.e}`, u, [{ wert: PI * r, text: "Der Umfang ist π · d = 2 · π · r. Die 2 fehlt." }, { wert: 2 * PI * 2 * r, text: d ? "Gegeben ist der Durchmesser. u = π · d, nicht 2 · π · d." : "Du hast mit dem doppelten Radius gerechnet." }, { wert: A, text: "Das ist der Flächeninhalt." }]));
    if (frage !== "u") felder.push(fk("A", `Flächeninhalt in ${qe(g.e)}`, A, [{ wert: PI * 4 * r * r, text: "In A = π · r² gehört der Radius, nicht der Durchmesser." }, { wert: 2 * PI * r, text: "Das ist der Umfang." }, { wert: PI * 2 * r, text: "Der Radius wird quadriert: r · r, nicht 2 · r." }, { wert: (PI * r) ** 2, text: "Nur r wird quadriert, π nicht." }]));
    return {
      html: `<p>${g.s(kz(w, 1), d)} Berechne ${frage === "u" ? "den Umfang" : frage === "A" ? "den Flächeninhalt" : "Umfang und Flächeninhalt"}. Runde auf eine Stelle nach dem Komma.</p>`,
      geschichte: "kreis-" + g.n + (d ? "-d" : ""), bild: kreisBild({ [d ? "d" : "r"]: kz(w, 1) + " " + g.e, umfang: frage === "u", flaeche: frage === "A" }),
      felder,
      tipps: [d ? `Erst den Radius: r = ${kz(w, 1)} : 2 = ${kz(r, 1)} ${g.e}.` : `r = ${kz(r, 1)} ${g.e}.`, `u = 2 · π · r und A = π · r².`],
      loesung: rechenweg([...(d ? [[`r = ${kz(w, 1)} : 2 = ${kz(r, 1)} ${g.e}`, ""]] : []), ...(frage !== "A" ? [[`u = 2 · π · ${kz(r, 1)} ≈ <b>${k1(u)} ${g.e}</b>`, ""]] : []), ...(frage !== "u" ? [[`A = π · ${kz(r, 1)}² ≈ <b>${k1(A)} ${qe(g.e)}</b>`, ""]] : [])]),
      sok: { d, r, frage, e: g.e },
    };
  },
});

/* ---------- 2 · Rückwärts ---------- */
STATIONEN.push({
  id: "k-rueck", titel: "Vom Umfang oder der Fläche zum Radius", ziel: 4,
  vor: [
    { t: `Ist der Umfang bekannt, stellst du <span class="m">u = 2 · π · r</span> nach r um: <span class="m">r = u : (2π)</span>.`,
      v: () => rechenweg([["u = 2 · π · r", "| : (2π)"], ["r = u : (2π)", ""]]) },
    { t: `Beispiel: Ein Baumstamm hat 1,5 m Umfang. <span class="m">r = 1,5 : (2π) ≈ 0,24 m</span>, der Durchmesser also rund 48 cm.`,
      v: () => kreisBild({ umfang: true, text: "u = 1,5 m  ▸  r ≈ 0,24 m" }) },
    { t: `Ist die Fläche bekannt: <span class="m">A = π · r²</span>, also erst <span class="m">: π</span>, dann die <b>Wurzel</b> ziehen: <span class="m">r = √(A : π)</span>.`,
      v: () => rechenweg([["A = π · r²", "| : π"], ["r² = A : π", "| √"], ["r = √(A : π)", ""]]),
      f: { q: "A = 50 cm². Was ist r ungefähr?", o: [
        { t: "4,0 cm", ok: true, w: "50 : π ≈ 15,9 und √15,9 ≈ 4,0." },
        { t: "15,9 cm", w: "Das ist r². Die Wurzel fehlt noch." },
        { t: "8,0 cm", w: "Das ist der Durchmesser, gefragt ist der Radius." }] } },
    { t: `Probe: Setze dein r wieder in die Formel ein. √(15,9) ≈ 3,99, und π · 3,99² ≈ 50 ✓.`,
      v: () => gross(`π · 3,99² ≈ 50 ✓`) },
  ],
  merke: `Aus dem Umfang: <b>r = u : (2π)</b>. Aus der Fläche: <b>r = √(A : π)</b>. Den Durchmesser bekommst du mit d = 2r.`,
  stolper: `A : π ist noch nicht der Radius, sondern r². Erst die Wurzel liefert r.`,
  neu() {
    const art = wahl(["u", "u", "A", "A", "Ad"]);
    const g = wahl([
      { n: "rein", e: "cm", su: (u) => `Ein Kreis hat den Umfang ${u} cm.`, sa: (a) => `Ein Kreis hat den Flächeninhalt ${a} cm².` },
      { n: "baum", e: "m", su: (u) => `Ein Baumstamm hat in Brusthöhe einen Umfang von ${u} m.`, sa: (a) => `Der Querschnitt eines Baumstamms ist ${a} m² groß.` },
      { n: "manege", e: "m", su: (u) => `Der Rand einer runden Zirkusmanege ist ${u} m lang.`, sa: (a) => `Eine runde Zirkusmanege hat eine Fläche von ${a} m².` },
      { n: "tisch", e: "cm", su: (u) => `Ein runder Tisch hat einen Umfang von ${u} cm.`, sa: (a) => `Eine runde Tischplatte ist ${a} cm² groß.` },
    ]);
    const roh = g.e === "m" ? (g.n === "baum" ? zufall(15, 80) / 100 : zufall(40, 90) / 10) : zufall(20, 90) / 2;
    if (art === "u") {
      const u = r1(2 * PI * roh), r = u / (2 * PI);
      return {
        html: `<p>${g.su(kz(u, 1))} Wie groß ist der Radius? Runde auf ${g.n === "baum" ? "zwei Stellen" : "eine Stelle"} nach dem Komma.</p>`, geschichte: "rueck-u-" + g.n, bild: kreisBild({ umfang: true, r: "r = ?" }),
        felder: [g.n === "baum" ? { ...fk("r", `Radius in ${g.e}`, r, [{ wert: u / PI, text: "u : π ergibt den Durchmesser. Für den Radius noch durch 2 teilen." }, { wert: u / 2, text: "Durch 2π teilen, nicht nur durch 2." }]), tol: Math.max(0.0051, r * 0.001) } :
          fk("r", `Radius in ${g.e}`, r, [{ wert: u / PI, text: "u : π ergibt den Durchmesser. Für den Radius noch durch 2 teilen." }, { wert: u / 2, text: "Durch 2π teilen, nicht nur durch 2." }, { wert: Math.sqrt(u / PI), text: "Die Wurzel braucht man nur bei der Fläche." }])],
        tipps: [`u = 2 · π · r. Stelle nach r um.`, `r = ${kz(u, 1)} : (2 · π)`],
        loesung: rechenweg([[`r = u : (2π) = ${kz(u, 1)} : (2π)`, ""], [`r ≈ <b>${kz(Math.round(r * (g.n === "baum" ? 100 : 10)) / (g.n === "baum" ? 100 : 10), 2)} ${g.e}</b>`, ""]]),
        sok: { art: "u", u, e: g.e, fein: g.n === "baum" },
      };
    }
    const fein = g.n === "baum", st = fein ? 2 : 1;
    const A = Math.round(PI * roh * roh * 10 ** st) / 10 ** st, r = Math.sqrt(A / PI), mitD = art === "Ad";
    const rf = (x) => kz(Math.round(x * 10 ** st) / 10 ** st, st);
    return {
      html: `<p>${g.sa(kz(A, st))} Wie groß ist ${mitD ? "der <b>Durchmesser</b>" : "der Radius"}? Runde auf ${fein ? "zwei Stellen" : "eine Stelle"} nach dem Komma.</p>`, geschichte: "rueck-A-" + g.n + (mitD ? "-d" : ""), bild: kreisBild({ flaeche: true, [mitD ? "d" : "r"]: mitD ? "d = ?" : "r = ?" }),
      felder: [{ ...fk("r", `${mitD ? "Durchmesser" : "Radius"} in ${g.e}`, mitD ? 2 * r : r, [{ wert: A / PI, text: "A : π ist erst r². Zieh noch die Wurzel." }, { wert: mitD ? r : 2 * r, text: mitD ? "Das ist der Radius. Der Durchmesser ist doppelt so lang." : "Das ist der Durchmesser. Gefragt ist der Radius." }, { wert: Math.sqrt(A) / PI, text: "Erst durch π teilen, dann die Wurzel ziehen." }, { wert: A / (2 * PI), text: "Die Fläche ist π · r², nicht 2 · π · r. Teile durch π und zieh die Wurzel." }]), ...(fein ? { tol: Math.max(0.0051, r * 0.002) } : {}) }],
      tipps: [`A = π · r². Erst durch π teilen.`, `r = √(${kz(A, st)} : π)${mitD ? ", danach d = 2r" : ""}`],
      loesung: rechenweg([[`r² = ${kz(A, st)} : π ≈ ${kz(A / PI, 4)}`, ""], [`r = √${kz(A / PI, 4)} ≈ ${mitD ? rf(r) : "<b>" + rf(r)} ${g.e}${mitD ? "" : "</b>"}`, ""], ...(mitD ? [[`d = 2r ≈ <b>${rf(2 * r)} ${g.e}</b>`, ""]] : [])]),
      sok: { art, A, e: g.e, fein, st },
    };
  },
});

/* ---------- 3 · Kreisausschnitt ---------- */
STATIONEN.push({
  id: "k-sektor", titel: "Kreisausschnitt und Kreisbogen", ziel: 4,
  vor: [
    { t: `Ein <b>Kreisausschnitt</b> ist ein „Tortenstück“. Sein Mittelpunktswinkel α sagt, welcher Teil vom ganzen Kreis (360°) er ist. Bei α = 90° ist es ein Viertel.`,
      v: () => sektorBild(90) },
    { t: `Der Anteil ist <span class="m">α : 360°</span>. Mit ihm wird alles verkleinert: <span class="m">A = (α : 360°) · π · r²</span>.`,
      v: () => sektorBild(120),
      f: { q: "Welcher Anteil des Kreises ist ein Ausschnitt mit α = 120°?", o: [
        { t: "ein Drittel", ok: true, w: "120 : 360 = 1/3." },
        { t: "ein Viertel", w: "Ein Viertel wären 90°." },
        { t: "120 Prozent", w: "Der Anteil ist 120 : 360, also weniger als die Hälfte." }] } },
    { t: `Der <b>Kreisbogen</b> ist das passende Stück vom Umfang: <span class="m">b = (α : 360°) · 2 · π · r</span>.`,
      v: () => sektorBild(120, { bogen: true }) },
    { t: `Beispiel: r = 6 cm, α = 60°. Anteil 60 : 360 = 1/6. <span class="m">A = π · 36 : 6 ≈ 18,8 cm²</span>, <span class="m">b = 2π · 6 : 6 ≈ 6,3 cm</span>.`,
      v: () => rechenweg([["Anteil: 60 : 360 = 1/6", ""], ["A = 1/6 · π · 6² ≈ 18,8 cm²", ""], ["b = 1/6 · 2 · π · 6 ≈ 6,3 cm", ""]]) },
  ],
  merke: `Erst den Anteil <b>α : 360°</b> bestimmen, dann mit der Kreisformel malnehmen: <b>A = α/360° · π r²</b>, <b>b = α/360° · 2π r</b>.`,
  stolper: `Nicht durch 180° teilen und den Anteil nicht vergessen: Ohne ihn erhält man den ganzen Kreis.`,
  neu() {
    const alpha = wahl([30, 40, 45, 60, 72, 75, 80, 100, 120, 135, 144, 150, 210, 240, 270, zufall(2, 34) * 10]);
    const g = wahl([
      { n: "rein", e: "cm", s: (r) => `Ein Kreisausschnitt hat den Radius ${r} cm und den Mittelpunktswinkel ${alpha}°.` },
      { n: "pizza", e: "cm", s: (r) => `Ein Pizzastück stammt aus einer runden Pizza mit ${r} cm Radius. Sein Winkel an der Spitze beträgt ${alpha}°.` },
      { n: "rasen", e: "m", s: (r) => `Ein Rasensprenger bewässert ein Kreisstück mit ${r} m Reichweite. Er dreht sich um ${alpha}°.` },
      { n: "scheibenwischer", e: "cm", s: (r) => `Ein Scheibenwischer ist ${r} cm lang und schwenkt um ${alpha}°. (Vereinfacht: Er wischt einen ganzen Kreisausschnitt.)` },
    ]);
    const r = g.e === "m" ? mass(3, 12) : mass(4, 30), q = alpha / 360;
    const A = q * PI * r * r, b = q * 2 * PI * r;
    const frage = wahl(["A", "A", "b"]);
    return {
      html: `<p>${g.s(kz(r, 1))} Berechne ${frage === "A" ? "den Flächeninhalt des Ausschnitts" : "die Länge des Kreisbogens"}. Runde auf eine Stelle nach dem Komma.</p>`,
      geschichte: "sektor-" + g.n + "-" + frage, bild: sektorBild(alpha, { r: kz(r, 1) + " " + g.e, bogen: frage === "b" }),
      felder: [frage === "A"
        ? fk("A", `Flächeninhalt in ${qe(g.e)}`, A, [{ wert: PI * r * r, text: `Das ist der ganze Kreis. Nimm noch den Anteil ${alpha} : 360 mal.` }, { wert: (alpha / 180) * PI * r * r, text: "Der Vollkreis hat 360°, nicht 180°." }, { wert: b, text: "Das ist der Bogen. Für die Fläche brauchst du π · r²." }, { wert: q * PI * 2 * r, text: "r wird quadriert." }])
        : fk("b", `Bogenlänge in ${g.e}`, b, [{ wert: 2 * PI * r, text: `Das ist der ganze Umfang. Nimm noch den Anteil ${alpha} : 360 mal.` }, { wert: q * PI * r, text: "Der Bogen kommt vom Umfang 2 · π · r. Die 2 fehlt." }, { wert: A, text: "Das ist die Fläche des Ausschnitts." }, { wert: (alpha / 180) * 2 * PI * r, text: "Der Vollkreis hat 360°, nicht 180°." }])],
      tipps: [`Anteil: ${alpha} : 360${Number.isInteger(360 / alpha) ? ` = 1/${360 / alpha}` : ""}.`, frage === "A" ? `A = ${alpha}/360 · π · ${kz(r, 1)}²` : `b = ${alpha}/360 · 2 · π · ${kz(r, 1)}`],
      loesung: frage === "A" ? `A = ${alpha}/360 · π · ${kz(r, 1)}² ≈ <b>${k1(A)} ${qe(g.e)}</b>` : `b = ${alpha}/360 · 2 · π · ${kz(r, 1)} ≈ <b>${k1(b)} ${g.e}</b>`,
      sok: { alpha, r, e: g.e, frage },
    };
  },
});

/* ---------- 4 · Zylinder ---------- */
STATIONEN.push({
  id: "k-zylinder", titel: "Zylinder", ziel: 4,
  vor: [
    { t: `Ein Zylinder hat zwei gleiche Kreise als Grund- und Deckfläche und die Höhe h dazwischen.`,
      v: () => zylinderBild() },
    { t: `Volumen wie bei jedem Prisma: Grundfläche mal Höhe. <span class="m">V = π · r² · h</span>.`,
      v: () => gross(`V = <span style="color:var(--teal)">π · r²</span> · h`),
      f: { q: "Eine Dose: r = 4 cm, h = 10 cm. Wie groß ist V ungefähr?", o: [
        { t: "503 cm³", ok: true, w: "π · 16 · 10 ≈ 502,7 cm³." },
        { t: "251 cm³", w: "Das wäre π · 4 · 2 · 10. Der Radius wird quadriert: π · 16 · 10." },
        { t: "2011 cm³", w: "Das wäre mit dem Durchmesser 8 cm gerechnet." }] } },
    { t: `Die Oberfläche: zwei Kreise und der <b>Mantel</b>. Abgerollt ist der Mantel ein Rechteck aus Umfang mal Höhe: <span class="m">M = 2 · π · r · h</span>.`,
      v: () => `<svg class="fig" viewBox="0 0 380 170" role="img" aria-label="Abgerollter Mantel"><rect x="60" y="40" width="260" height="90" class="fb" style="stroke:var(--teal);stroke-width:2"/><text x="190" y="30" text-anchor="middle" class="tb">u = 2 · π · r</text><text x="44" y="90" text-anchor="end" class="tc">h</text><text x="190" y="92" text-anchor="middle">M = 2 · π · r · h</text></svg>` },
    { t: `Zusammen: <span class="m">O = 2 · π · r² + 2 · π · r · h</span>. 1 dm³ = 1 Liter, also 1000 cm³ = 1 l.`,
      v: () => rechenweg([["2 Kreise: 2 · π · r²", ""], ["Mantel: 2 · π · r · h", ""], ["O = 2πr² + 2πrh", ""]]) },
  ],
  merke: `<b>V = π r² h</b>, <b>M = 2π r h</b>, <b>O = 2π r² + 2π r h</b>. 1000 cm³ = 1 l.`,
  stolper: `Bei der Oberfläche zählen <b>zwei</b> Kreise, außer der Zylinder ist oben offen (Glas, Becher).`,
  neu() {
    const g = wahl([
      { n: "dose", e: "cm", s: (r, h, d, dt) => `Eine Konservendose ist ${h} cm hoch und hat ${d ? `einen Durchmesser von ${dt}` : `einen Radius von ${r}`} cm.`, offen: false },
      { n: "glas", e: "cm", s: (r, h, d, dt) => `Ein zylindrisches Glas (oben offen) ist ${h} cm hoch, ${d ? `sein Durchmesser beträgt ${dt}` : `sein Radius beträgt ${r}`} cm.`, offen: true },
      { n: "tank", e: "m", s: (r, h, d, dt) => `Ein zylindrischer Wassertank ist ${h} m hoch und hat ${d ? `${dt} m Durchmesser` : `${r} m Radius`}.`, offen: false },
      { n: "litfass", e: "m", s: (r, h, d, dt) => `Eine Litfaßsäule ist ${h} m hoch und hat ${d ? `${dt} m Durchmesser` : `${r} m Radius`}. Beklebt wird nur der Mantel.`, offen: false, nurM: true },
    ]);
    const d = Math.random() < 0.4;
    let r = g.e === "m" ? (g.n === "litfass" ? zufall(5, 8) / 10 : zufall(5, 30) / 10) : zufall(2, 12) / (Math.random() < 0.3 ? 2 : 1), h = g.e === "m" ? (g.n === "litfass" ? zufall(25, 35) / 10 : zufall(10, 60) / 10) : zufall(5, 25);
    r = rd(r); h = rd(h);
    const V = PI * r * r * h, M = 2 * PI * r * h, Gk = PI * r * r;
    const art = g.nurM ? "M" : wahl(["V", "V", "O", "Liter"].filter((x) => x !== "Liter" || g.n !== "litfass"));
    const O = (g.offen ? 1 : 2) * Gk + M;
    let feld, weg, frage;
    if (art === "V" || art === "Liter") {
      const liter = art === "Liter";
      const fakt = liter ? (g.e === "m" ? 1000 : 1 / 1000) : 1;
      frage = liter ? "Wie viele Liter passen hinein?" : "Berechne das Volumen.";
      feld = fk("V", liter ? "Volumen in Litern" : `Volumen in ${ke(g.e)}`, V * fakt, [{ wert: 4 * V * fakt, text: "Mit dem Durchmesser statt dem Radius gerechnet." }, { wert: 2 * PI * r * h * fakt, text: "Der Radius wird quadriert: π · r² · h." }, { wert: V, text: g.e === "m" ? "1 m³ = 1000 Liter." : "1 Liter = 1000 cm³." }, { wert: (V * fakt) / 3, text: "Das Drittel gehört zum Kegel, nicht zum Zylinder." }]);
      weg = rechenweg([[`V = π · ${kz(r, 2)}² · ${kz(h, 2)} ≈ ${k1(V)} ${ke(g.e)}`, ""], ...(liter ? [[`= <b>${k1(V * fakt)} Liter</b>`, g.e === "m" ? "1 m³ = 1000 l" : "1000 cm³ = 1 l"]] : [])]);
    } else if (art === "M") {
      frage = "Wie groß ist die Werbefläche?";
      feld = fk("M", `Mantelfläche in ${qe(g.e)}`, M, [{ wert: PI * r * h, text: "Der Mantel ist Umfang mal Höhe, der Umfang ist 2 · π · r." }, { wert: M + 2 * Gk, text: "Beklebt wird nur der Mantel, nicht Boden und Deckel." }, { wert: 4 * PI * r * h, text: "Mit dem Durchmesser als Radius gerechnet." }]);
      weg = `M = 2 · π · ${kz(r, 2)} · ${kz(h, 2)} ≈ <b>${k1(M)} ${qe(g.e)}</b>`;
    } else {
      frage = g.offen ? "Wie viel Glas braucht man (Oberfläche ohne Deckel)?" : "Berechne die Oberfläche.";
      feld = fk("O", `Oberfläche in ${qe(g.e)}`, O, [{ wert: g.offen ? 2 * Gk + M : Gk + M, text: g.offen ? "Das Glas ist oben offen: nur ein Kreis." : "Es gibt zwei Kreise: Boden und Deckel." }, { wert: M, text: "Das ist nur der Mantel. Die Kreise fehlen." }, { wert: 2 * Gk + PI * r * h, text: "Der Mantel ist 2 · π · r · h." }]);
      weg = rechenweg([[`${g.offen ? "1 Kreis" : "2 Kreise"}: ${g.offen ? "" : "2 · "}π · ${kz(r, 2)}² ≈ ${k1((g.offen ? 1 : 2) * Gk)}`, ""], [`Mantel: 2 · π · ${kz(r, 2)} · ${kz(h, 2)} ≈ ${k1(M)}`, ""], [`O ≈ <b>${k1(O)} ${qe(g.e)}</b>`, ""]]);
    }
    return {
      html: `<p>${g.s(kz(r, 2), kz(h, 2), d, kz(2 * r, 2))} ${frage} Runde auf eine Stelle nach dem Komma.</p>`,
      geschichte: "zyl-" + g.n + "-" + art + (d ? "-d" : ""), bild: zylinderBild(d ? "r = d : 2" : kz(r, 2) + " " + g.e, kz(h, 2) + " " + g.e),
      felder: [feld],
      tipps: [d ? `Erst den Radius: r = ${kz(2 * r, 2)} : 2 = ${kz(r, 2)} ${g.e}.` : `r = ${kz(r, 2)} ${g.e}, h = ${kz(h, 2)} ${g.e}.`, art === "M" ? "M = 2 · π · r · h" : art === "O" ? "O = Kreis(e) + Mantel" : "V = π · r² · h"],
      loesung: weg,
      sok: { r, h, d, e: g.e, art, offen: !!g.offen, n: g.n },
    };
  },
});

/* ---------- 5 · Kegel ---------- */
STATIONEN.push({
  id: "k-kegel", titel: "Kegel", ziel: 4,
  vor: [
    { t: `Ein Kegel hat einen Kreis als Grundfläche und eine Spitze. Die <b>Höhe</b> h steht senkrecht, die <b>Mantellinie</b> s läuft schräg am Rand hinauf.`,
      v: () => kegelBild() },
    { t: `Ein Kegel fasst genau ein Drittel des Zylinders mit gleicher Grundfläche und Höhe: <span class="m">V = ⅓ · π · r² · h</span>.`,
      v: () => gross(`V = <b>⅓</b> · π · r² · h`),
      f: { q: "Eine Eiswaffel: r = 3 cm, h = 12 cm. Was rechnest du?", o: [
        { t: "⅓ · π · 9 · 12", ok: true, w: "≈ 113,1 cm³." },
        { t: "π · 9 · 12", w: "Das wäre ein Zylinder. Beim Kegel kommt ⅓ dazu." },
        { t: "⅓ · π · 3 · 12", w: "Der Radius wird quadriert: 3² = 9." }] } },
    { t: `Höhe, Radius und Mantellinie bilden ein rechtwinkliges Dreieck. Mit Pythagoras: <span class="m">s = √(r² + h²)</span>.`,
      v: () => `<svg class="fig" viewBox="0 0 380 190" role="img" aria-label="Steigungsdreieck im Kegel"><path d="M140,30 L140,160 L260,160 Z" class="fl" style="stroke:var(--text-leise);stroke-width:1.6"/><line class="c" x1="140" y1="30" x2="140" y2="160"/><line class="a" x1="140" y1="160" x2="260" y2="160"/><line class="b" x1="140" y1="30" x2="260" y2="160"/><path d="M140,148 h12 v12" class="l"/><text x="128" y="100" text-anchor="end" class="tc">h</text><text x="200" y="180" text-anchor="middle" class="ta">r</text><text x="212" y="88" class="tb">s</text></svg>` },
    { t: `Der Mantel: <span class="m">M = π · r · s</span>, mit der Mantellinie s, nicht mit h. Oberfläche: <span class="m">O = π · r² + π · r · s</span>.`,
      v: () => rechenweg([["s = √(r² + h²)", ""], ["M = π · r · s", ""], ["O = π · r² + π · r · s", ""]]),
      f: { q: "r = 6 cm, h = 8 cm. Wie lang ist s?", o: [
        { t: "10 cm", ok: true, w: "√(36 + 64) = √100 = 10." },
        { t: "14 cm", w: "Wurzeln darf man nicht einzeln ziehen: √(36 + 64) ist nicht 6 + 8." },
        { t: "√28 cm", w: "Bei der Mantellinie werden die Quadrate addiert, nicht subtrahiert." }] } },
  ],
  merke: `<b>V = ⅓ π r² h</b>, <b>s = √(r² + h²)</b>, <b>M = π r s</b>, <b>O = π r² + π r s</b>.`,
  stolper: `Zwei Klassiker: das Drittel beim Volumen vergessen und im Mantel h statt s einsetzen.`,
  neu() {
    const g = wahl([
      { n: "waffel", e: "cm", s: "Eine Eiswaffel" }, { n: "zelt", e: "m", s: "Ein kegelförmiges Zelt" },
      { n: "sand", e: "m", s: "Ein Sandhaufen (kegelförmig)" }, { n: "huetchen", e: "cm", s: "Ein Partyhütchen" },
      { n: "rein", e: "cm", s: "Ein Kegel" },
    ]);
    const tripel = wahl([[3, 4], [6, 8], [5, 12], [8, 6], [9, 12], [7, 24], [8, 15]]);
    let [r, h] = Math.random() < 0.5 ? tripel : [zufall(2, 12), zufall(4, 20)];
    if (g.e === "m") { r = r / (r > 6 ? 4 : 2); h = h / (h > 8 ? 4 : 2); }
    r = rd(r); h = rd(h);
    const s = Math.sqrt(r * r + h * h), V = (PI * r * r * h) / 3, M = PI * r * s, O = PI * r * r + M;
    const art = g.n === "huetchen" || g.n === "zelt" ? wahl(["M", "s"]) : g.n === "sand" || g.n === "waffel" ? wahl(["V", "V", "s"]) : wahl(["V", "s", "M", "O"]);
    const was = { V: "das Volumen", s: "die Länge der Mantellinie s", M: g.n === "zelt" ? "die Fläche der Zeltplane (Mantel)" : g.n === "huetchen" ? "die Pappfläche (Mantel)" : "die Mantelfläche", O: "die Oberfläche" }[art];
    let feld, weg;
    if (art === "V") { feld = fk("V", `Volumen in ${ke(g.e)}`, V, [{ wert: 3 * V, text: "Das ist der Zylinder. Beim Kegel kommt ⅓ dazu." }, { wert: (PI * r * h) / 3, text: "Der Radius wird quadriert." }, { wert: 4 * V, text: "Mit dem Durchmesser gerechnet." }]); weg = `V = ⅓ · π · ${kz(r, 2)}² · ${kz(h, 2)} ≈ <b>${k1(V)} ${ke(g.e)}</b>`; }
    else if (art === "s") { feld = fk("s", `Mantellinie in ${g.e}`, s, [{ wert: r + h, text: "Wurzeln darf man nicht einzeln ziehen: √(r² + h²) ist nicht r + h." }, { wert: Math.sqrt(Math.abs(h * h - r * r)), text: "Die Mantellinie ist die längste Seite: Die Quadrate werden addiert." }, { wert: r * r + h * h, text: "Das ist s². Zieh noch die Wurzel." }]); weg = `s = √(${kz(r, 2)}² + ${kz(h, 2)}²) = √${kz(r * r + h * h, 3)} ≈ <b>${k1(s)} ${g.e}</b>`; }
    else if (art === "M") { feld = fk("M", `Mantelfläche in ${qe(g.e)}`, M, [{ wert: PI * r * h, text: "Im Mantel steht die Mantellinie s, nicht die Höhe h." }, { wert: O, text: "Das ist die ganze Oberfläche, gefragt ist nur der Mantel." }, { wert: 2 * PI * r * s, text: "M = π · r · s, ohne die 2." }]); weg = rechenweg([[`s = √(${kz(r, 2)}² + ${kz(h, 2)}²) ≈ ${kz(s, 3)} ${g.e}`, ""], [`M = π · ${kz(r, 2)} · ${kz(s, 3)} ≈ <b>${k1(M)} ${qe(g.e)}</b>`, ""]]); }
    else { feld = fk("O", `Oberfläche in ${qe(g.e)}`, O, [{ wert: PI * r * r + PI * r * h, text: "Im Mantel steht die Mantellinie s, nicht die Höhe h." }, { wert: M, text: "Das ist nur der Mantel. Die Grundfläche fehlt." }]); weg = rechenweg([[`s ≈ ${kz(s, 3)} ${g.e}`, ""], [`O = π · ${kz(r, 2)}² + π · ${kz(r, 2)} · ${kz(s, 3)} ≈ <b>${k1(O)} ${qe(g.e)}</b>`, ""]]); }
    return {
      html: `<p>${g.s} hat den Radius ${kz(r, 2)} ${g.e} und die Höhe ${kz(h, 2)} ${g.e}. Berechne ${was}. Runde auf eine Stelle nach dem Komma.</p>`,
      geschichte: "kegel-" + g.n + "-" + art, bild: kegelBild(kz(r, 2), kz(h, 2), art === "s" ? "s = ?" : "s"),
      felder: [feld],
      tipps: [art === "V" ? "V = ⅓ · π · r² · h" : "Erst s mit Pythagoras: s = √(r² + h²).", art === "V" ? `⅓ · π · ${kz(r * r, 2)} · ${kz(h, 2)}` : art === "s" ? `s = √(${kz(r * r, 2)} + ${kz(h * h, 2)})` : art === "M" ? "Dann M = π · r · s." : "Dann O = π · r² + π · r · s."],
      loesung: weg,
      sok: { r, h, e: g.e, art, n: g.n },
    };
  },
});

/* ---------- 6 · Kugel ---------- */
STATIONEN.push({
  id: "k-kugel", titel: "Kugel", ziel: 4,
  vor: [
    { t: `Bei der Kugel genügt eine Angabe: der Radius r, gemessen vom Mittelpunkt zur Oberfläche.`,
      v: () => kugelBild() },
    { t: `Volumen: <span class="m">V = ⁴⁄₃ · π · r³</span>. Hier steht r <b>hoch drei</b>.`,
      v: () => gross(`V = ⁴⁄₃ · π · r<b>³</b>`),
      f: { q: "Wie wirkt es sich auf das Volumen aus, wenn der Radius doppelt so groß wird?", o: [
        { t: "8-mal so groß", ok: true, w: "2³ = 8." },
        { t: "doppelt so groß", w: "r steht hoch drei: 2 · 2 · 2 = 8." },
        { t: "4-mal so groß", w: "Das gilt für die Oberfläche (r²). Beim Volumen ist es 2³ = 8." }] } },
    { t: `Oberfläche: <span class="m">O = 4 · π · r²</span>, genau viermal so viel wie ein Kreis mit demselben Radius.`,
      v: () => gross(`O = 4 · π · r²`) },
    { t: `Beispiel Fußball, d = 22 cm, also r = 11 cm: <span class="m">V = ⁴⁄₃ · π · 11³ ≈ 5575,3 cm³</span> (gut 5,5 l), <span class="m">O = 4 · π · 11² ≈ 1520,5 cm²</span>.`,
      v: () => rechenweg([["r = 22 : 2 = 11 cm", ""], ["V = 4/3 · π · 1331 ≈ 5575,3 cm³", ""], ["O = 4 · π · 121 ≈ 1520,5 cm²", ""]]) },
  ],
  merke: `<b>V = ⁴⁄₃ π r³</b> und <b>O = 4 π r²</b>. Erst den Radius bestimmen.`,
  stolper: `Durchmesser statt Radius macht das Volumen achtmal zu groß.`,
  neu() {
    const g = wahl([
      { n: "ball", e: "cm", s: (w, d) => `Ein Ball hat einen ${d ? "Durchmesser" : "Radius"} von ${w} cm.` },
      { n: "murmel", e: "cm", s: (w, d) => `Eine Glasmurmel hat einen ${d ? "Durchmesser" : "Radius"} von ${w} cm.` },
      { n: "kuppel", e: "m", s: (w, d) => `Eine kugelförmige Wetterstation hat einen ${d ? "Durchmesser" : "Radius"} von ${w} m.` },
      { n: "kugel", e: "cm", s: (w, d) => `Eine Kugel hat den ${d ? "Durchmesser" : "Radius"} ${w} cm.` },
      { n: "orange", e: "cm", s: (w, d) => `Eine Orange ist ungefähr eine Kugel mit ${w} cm ${d ? "Durchmesser" : "Radius"}.` },
    ]);
    const d = Math.random() < 0.45;
    const r = g.n === "murmel" ? zufall(5, 15) / 10 : g.e === "m" ? zufall(10, 40) / 10 : g.n === "orange" ? zufall(30, 50) / 10 : mass(3, 15), w = d ? 2 * r : r;
    const V = (4 / 3) * PI * r ** 3, O = 4 * PI * r * r;
    const art = wahl(["V", "V", "O", g.e === "cm" && r >= 3 ? "Liter" : "O"]);
    let feld, weg;
    if (art === "O") { feld = fk("O", `Oberfläche in ${qe(g.e)}`, O, [{ wert: PI * r * r, text: "Das ist ein Kreis. Die Kugeloberfläche ist viermal so groß." }, { wert: 4 * PI * 4 * r * r, text: "Mit dem Durchmesser gerechnet. Erst halbieren." }, { wert: 4 * PI * r ** 3, text: "In der Oberfläche steht r², nicht r³." }]); weg = `O = 4 · π · ${kz(r, 2)}² ≈ <b>${k1(O)} ${qe(g.e)}</b>`; }
    else {
      const liter = art === "Liter", f = liter ? 1 / 1000 : 1;
      feld = fk("V", liter ? "Volumen in Litern" : `Volumen in ${ke(g.e)}`, V * f, [{ wert: 8 * V * f, text: "Mit dem Durchmesser gerechnet. Der Radius ist halb so groß." }, { wert: PI * r ** 3 * f, text: "Der Faktor ⁴⁄₃ fehlt." }, { wert: 4 * PI * r ** 3 * f, text: "Es heißt ⁴⁄₃ · π · r³, nicht 4 · π · r³." }, { wert: (4 / 3) * PI * r * r * f, text: "Im Volumen steht r³, nicht r²." }, { wert: V, text: "1 Liter = 1000 cm³." }]);
      weg = rechenweg([[`V = ⁴⁄₃ · π · ${kz(r, 2)}³ ≈ ${k1(V)} ${ke(g.e)}`, ""], ...(liter ? [[`≈ <b>${k1(V / 1000)} Liter</b>`, "1000 cm³ = 1 l"]] : [])]);
    }
    return {
      html: `<p>${g.s(kz(w, 2), d)} Berechne ${art === "O" ? "die Oberfläche" : art === "Liter" ? "das Volumen in Litern" : "das Volumen"}. Runde auf eine Stelle nach dem Komma.</p>`,
      geschichte: "kugel-" + g.n + "-" + art + (d ? "-d" : ""), bild: kugelBild(d ? "r = d : 2" : kz(r, 2) + " " + g.e),
      felder: [feld],
      tipps: [d ? `Erst den Radius: r = ${kz(w, 2)} : 2 = ${kz(r, 2)} ${g.e}.` : `r = ${kz(r, 2)} ${g.e}.`, art === "O" ? "O = 4 · π · r²" : "V = ⁴⁄₃ · π · r³"],
      loesung: weg,
      sok: { r, d, e: g.e, art, n: g.n },
    };
  },
});

/* ---------- 7 · Mix ---------- */
STATIONEN.push({
  id: "k-mix", titel: "Gemischte Aufgaben", ziel: 8,
  merke: `Erst klären: Welcher Körper? Was ist gegeben, Radius oder Durchmesser? Was ist gefragt, Volumen, Fläche oder Länge?`,
  stolper: `Die Einheit verrät die Formel: cm³ braucht drei Längen (r · r · h oder r³), cm² zwei.`,
  neu() {
    const quelle = wahl(STATIONEN.filter((s) => s.id !== "k-mix"));
    const a = quelle.neu();
    a.herkunft = quelle.id;
    return a;
  },
});
