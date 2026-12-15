/* ============================================================
   4. Die Stationen · Trigonometrie im rechtwinkligen Dreieck (Klasse 10)
   Jede Station: id, titel, vor (Schritte, auf Wunsch mit Frage f),
   merke, stolper, neu() → Aufgabe, ziel (Serie richtig in Folge)
   Winkel im Gradmaß. Längen auf eine Stelle, Winkel auf ein Zehntelgrad,
   Verhältnisse auf zwei Stellen; Brüche wie 3/5 gelten auch.
   sok: die gewürfelten Größen für das Gespräch mit Sokrates
   (public/trainer/sokrates-trigonometrie.js); t-mix setzt a.herkunft.
   ============================================================ */
const STATIONEN = [];

const GRAD = Math.PI / 180;
const sinG = (a) => Math.sin(a * GRAD), cosG = (a) => Math.cos(a * GRAD), tanG = (a) => Math.tan(a * GRAD);
const asinG = (x) => Math.asin(x) / GRAD, acosG = (x) => Math.acos(x) / GRAD, atanG = (x) => Math.atan(x) / GRAD;
const rd = (x) => Math.round(x * 10000) / 10000;
const k1 = (x) => kz(Math.round(x * 10) / 10, 1), k2 = (x) => kz(Math.round(x * 100) / 100, 2);
const feld = (id, label, wert, tol, fallen = []) => ({ id, label, wert: rd(wert), tol, art: "z",
  fallen: fallen.filter((f) => f.text && Number.isFinite(f.wert) && Math.abs(f.wert - wert) > 2 * tol + 1e-6).map((f) => ({ ...f, wert: rd(f.wert) })) });
const laenge = (id, label, wert, fallen) => feld(id, label, wert, Math.max(0.051, Math.abs(wert) * 0.002), fallen);
const winkelF = (id, label, wert, fallen) => feld(id, label, wert, 0.151, fallen);
const RAD = "Dein Rechner rechnet im Bogenmaß (RAD). Stell ihn auf Grad (DEG) um.";
const rechenweg = (zeilen) => `<div class="rweg">${zeilen.map(([g, r], i) => `<div class="rz${i === zeilen.length - 1 ? " neu" : ""}"><span>${g}</span>${r ? `<span class="rnr">${r}</span>` : ""}</div>`).join("")}</div>`;
const gross = (html) => `<div class="gl" style="font-size:1.3em;text-align:center;padding:16px 0">${html}</div>`;

/* ---------- Das Dreieck ----------
   Rechter Winkel bei der dritten Ecke. Seiten heißen nach der gegenüberliegenden Ecke.
   o: namen [3], k = Gegenkathete/Ankathete von α (Form), fx/fy spiegeln,
      seiten {a,b,c}: Beschriftung, farbe {a,b,c}: "a"|"b"|"c", winkel: 0 (α) | 1 (β) | -1, wtext */
const NAMEN = [["A", "B", "C"], ["P", "Q", "R"], ["D", "E", "F"], ["K", "L", "M"]];
function dreieck(o = {}) {
  const n = o.namen || NAMEN[0];
  let k = Math.min(2.2, Math.max(0.3, o.k || 0.65)), bw = 240, ah = bw * k;
  if (ah > 140) { ah = 140; bw = ah / k; }
  const x0 = 190 - bw / 2, yb = 108 + ah / 2;
  const fx = (x) => (o.fx ? 380 - x : x), fy = (y) => (o.fy ? 216 - y : y);
  const P = [[fx(x0 + bw), fy(yb)], [fx(x0), fy(yb - ah)], [fx(x0), fy(yb)]];   // Ecke 0 (α), 1 (β), 2 (rechter Winkel)
  const G = [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3];
  const weg = (p, d) => { const dx = p[0] - G[0], dy = p[1] - G[1], l = Math.hypot(dx, dy) || 1; return [p[0] + (dx / l) * d, p[1] + (dy / l) * d]; };
  const kl = (s) => (o.farbe && o.farbe[s]) || "l";
  const seite = { a: [1, 2], b: [0, 2], c: [0, 1] };   // a gegenüber Ecke 0 usw.
  let s = `<svg class="fig" viewBox="-30 0 440 216" role="img" aria-label="Rechtwinkliges Dreieck">`;
  s += `<path d="M${P[0]} L${P[1]} L${P[2]} Z" class="fl"/>`;
  for (const [name, [i, j]] of Object.entries(seite)) {
    s += `<line x1="${P[i][0]}" y1="${P[i][1]}" x2="${P[j][0]}" y2="${P[j][1]}" class="${kl(name)}" ${kl(name) === "l" ? 'style="stroke-width:2"' : ""}/>`;
    const t = o.seiten ? o.seiten[name] : n[{ a: 0, b: 1, c: 2 }[name]].toLowerCase();
    if (t) {
      // senkrecht zur Seite nach außen, weg von der gegenüberliegenden Ecke; waagerechter Text braucht seitlich mehr Platz
      const dx = P[j][0] - P[i][0], dy = P[j][1] - P[i][1], l = Math.hypot(dx, dy), g = P[3 - i - j];
      let nx = -dy / l, ny = dx / l;
      const mx = (P[i][0] + P[j][0]) / 2, my = (P[i][1] + P[j][1]) / 2;
      if ((g[0] - mx) * nx + (g[1] - my) * ny > 0) { nx = -nx; ny = -ny; }
      const steil = Math.abs(nx) > 0.85;   // fast senkrechte Seite: Text bündig daneben
      const ab = steil ? 8 : 10 + Math.abs(nx) * String(t).length * 3.7 + Math.abs(ny) * 8;
      const anker = steil ? (nx > 0 ? "start" : "end") : "middle";
      s += `<text x="${mx + nx * ab}" y="${my + ny * ab + 5}" text-anchor="${anker}" class="${kl(name) === "l" ? "" : "t" + kl(name)}">${t}</text>`;
    }
  }
  // rechter Winkel
  const u = (i, j, l) => { const dx = P[j][0] - P[i][0], dy = P[j][1] - P[i][1], d = Math.hypot(dx, dy); return [(dx / d) * l, (dy / d) * l]; };
  const e1 = u(2, 0, 13), e2 = u(2, 1, 13);
  s += `<path d="M${P[2][0] + e1[0]},${P[2][1] + e1[1]} l${e2[0]},${e2[1]} l${-e1[0]},${-e1[1]}" class="l"/>`;
  s += `<circle cx="${P[2][0] + (e1[0] + e2[0]) / 2.6}" cy="${P[2][1] + (e1[1] + e2[1]) / 2.6}" r="1.8" class="pt"/>`;
  // Winkelbogen
  if (o.winkel === 0 || o.winkel === 1) {
    const i = o.winkel, a = u(i, i === 0 ? 1 : 0, 30), b = u(i, 2, 30);
    const kreuz = a[0] * b[1] - a[1] * b[0];
    s += `<path d="M${P[i][0] + a[0]},${P[i][1] + a[1]} A30,30 0 0 ${kreuz > 0 ? 1 : 0} ${P[i][0] + b[0]},${P[i][1] + b[1]}" class="c"/>`;
    const h = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], hl = Math.hypot(h[0], h[1]);
    // spitzer Winkel: Beschriftung so weit hinaus, dass sie zwischen die Schenkel passt
    const wt = o.wtext || (i === 0 ? "α" : "β"), halb = Math.acos(Math.min(1, hl / 30));
    const ab = Math.min(105, Math.max(46, (7 + wt.length * 3.6) / Math.sin(Math.max(halb, 0.12))));
    s += `<text x="${P[i][0] + (h[0] / hl) * ab}" y="${P[i][1] + (h[1] / hl) * ab + 5}" text-anchor="middle" class="tc">${wt}</text>`;
  }
  if (!o.ohneNamen) n.forEach((name, i) => { const p = weg(P[i], 15); s += `<text x="${p[0]}" y="${p[1] + 5}" text-anchor="middle" class="tl" style="font-size:13px">${name}</text>`; });
  return s + `</svg>`;
}
/* Rollen zu einem Winkel: Gegenkathete, Ankathete, Hypotenuse als Seitennamen a/b/c */
const rollen = (w) => (w === 0 ? { gk: "a", ak: "b", h: "c" } : { gk: "b", ak: "a", h: "c" });
const zufallsDreieck = () => ({ namen: wahl(NAMEN), fx: Math.random() < 0.5, fy: Math.random() < 0.35 });

/* ---------- 1 · Seiten benennen ---------- */
STATIONEN.push({
  id: "t-seiten", titel: "Gegenkathete, Ankathete, Hypotenuse", ziel: 5,
  vor: [
    { t: `Im rechtwinkligen Dreieck liegt die <b>Hypotenuse</b> dem rechten Winkel gegenüber. Sie ist die längste Seite.`,
      v: () => dreieck({ farbe: { c: "b" }, seiten: { a: "", b: "", c: "Hypotenuse" } }) },
    { t: `Die beiden anderen Seiten sind die <b>Katheten</b>. Welche wie heißt, hängt vom Winkel ab: Die <b>Gegenkathete</b> liegt dem Winkel α gegenüber, die <b>Ankathete</b> liegt an ihm an.`,
      v: () => dreieck({ winkel: 0, farbe: { a: "a", b: "c", c: "b" }, seiten: { a: "Gegenkathete", b: "Ankathete", c: "Hypotenuse" } }) },
    { t: `Für den anderen Winkel β tauschen die Katheten ihre Rollen. Die Hypotenuse bleibt.`,
      v: () => dreieck({ winkel: 1, farbe: { a: "c", b: "a", c: "b" }, seiten: { a: "Ankathete", b: "Gegenkathete", c: "Hypotenuse" } }),
      f: { q: "Im Dreieck ABC (rechter Winkel bei C) ist a die Gegenkathete von α. Was ist a für β?", o: [
        { t: "die Ankathete", ok: true, w: "a liegt am Winkel β an." },
        { t: "auch die Gegenkathete", w: "Gegenkathete heißt: gegenüber. a liegt aber direkt an β." },
        { t: "die Hypotenuse", w: "Die Hypotenuse liegt dem rechten Winkel gegenüber, hier c." }] } },
    { t: `Ein sicherer Weg: Erst die Hypotenuse suchen (gegenüber dem rechten Winkel). Dann vom Winkel aus schauen: Die Seite, die ihn nicht berührt, ist die Gegenkathete.`,
      v: () => dreieck({ namen: ["P", "Q", "R"], fx: true, fy: true, winkel: 0, farbe: { a: "a", b: "c", c: "b" } }) },
  ],
  merke: `<b>Hypotenuse</b>: gegenüber dem rechten Winkel. <b>Gegenkathete</b>: gegenüber dem betrachteten Winkel. <b>Ankathete</b>: die Kathete am Winkel.`,
  stolper: `Gegenkathete und Ankathete gibt es nur zu einem bestimmten Winkel. Immer zuerst fragen: zu welchem?`,
  neu() {
    const d = zufallsDreieck(), w = Math.random() < 0.5 ? 0 : 1, R = rollen(w);
    const sn = { a: d.namen[0].toLowerCase(), b: d.namen[1].toLowerCase(), c: d.namen[2].toLowerCase() };
    const wn = w === 0 ? "α" : "β", ecke = d.namen[w];
    const kf = zufall(4, 16) / 10, bild = dreieck({ ...d, k: kf, winkel: w });
    const sokD = { w, namen: d.namen, fx: d.fx, fy: d.fy, k: kf };
    if (Math.random() < 0.6) {
      const was = wahl(["gk", "ak", "h", "gk", "ak"]);
      const wort = { gk: "Gegenkathete", ak: "Ankathete", h: "Hypotenuse" }[was];
      const opt = ["a", "b", "c"].map((x) => sn[x]);
      const richtig = ["a", "b", "c"].indexOf(R[was]);
      return {
        html: `<p>Im Dreieck ${d.namen.join("")} liegt der rechte Winkel bei ${d.namen[2]}. Der Winkel bei ${ecke} heißt ${wn}.</p><p>Welche Seite ist die <b>${wort}</b>${was === "h" ? "" : ` von ${wn}`}?</p>`,
        geschichte: "seiten-" + was, bild, felder: [],
        auswahl: { label: `${wort}${was === "h" ? "" : " von " + wn}`, optionen: opt, richtig,
          falsch: (i) => { const s = ["a", "b", "c"][i]; return s === R.h ? "Das ist die Hypotenuse: Sie liegt dem rechten Winkel gegenüber." : s === R.gk ? `Diese Seite liegt ${wn} gegenüber: die Gegenkathete.` : `Diese Seite berührt ${wn}: die Ankathete.`; } },
        tipps: [`Die Hypotenuse liegt dem rechten Winkel bei ${d.namen[2]} gegenüber.`, `Welche Kathete berührt die Ecke ${ecke} nicht?`],
        loesung: `Hypotenuse ${sn[R.h]}, Gegenkathete von ${wn}: ${sn[R.gk]}, Ankathete von ${wn}: ${sn[R.ak]}. Gesucht war die ${wort}: <b>${sn[R[was]]}</b>.`,
        sok: { v: "seite", was, ...sokD },
      };
    }
    const fn = wahl(["sin", "cos", "tan"]);
    const paare = { sin: [R.gk, R.h], cos: [R.ak, R.h], tan: [R.gk, R.ak] };
    const alle = [[R.gk, R.h], [R.ak, R.h], [R.gk, R.ak], [R.ak, R.gk]];
    const opt = alle.map(([z, n]) => `${sn[z]} / ${sn[n]}`);
    const richtig = alle.findIndex(([z, n]) => z === paare[fn][0] && n === paare[fn][1]);
    const namen = ["sin " + wn, "cos " + wn, "tan " + wn, "1 / tan " + wn];
    return {
      html: `<p>Im Dreieck ${d.namen.join("")} liegt der rechte Winkel bei ${d.namen[2]}. Der Winkel bei ${ecke} heißt ${wn}.</p><p>Welcher Bruch ist <b>${fn} ${wn}</b>?</p>`,
      geschichte: "seiten-" + fn, bild, felder: [],
      auswahl: { label: `${fn} ${wn} =`, optionen: opt, richtig, falsch: (i) => `Dieser Bruch ist ${namen[i]}. ${fn === "sin" ? "Sinus: Gegenkathete durch Hypotenuse." : fn === "cos" ? "Kosinus: Ankathete durch Hypotenuse." : "Tangens: Gegenkathete durch Ankathete."}` },
      tipps: [`Gegenkathete von ${wn}: ${sn[R.gk]}, Ankathete: ${sn[R.ak]}, Hypotenuse: ${sn[R.h]}.`, fn === "sin" ? "sin = Gegenkathete / Hypotenuse" : fn === "cos" ? "cos = Ankathete / Hypotenuse" : "tan = Gegenkathete / Ankathete"],
      loesung: `${fn} ${wn} = <b>${opt[richtig]}</b>`,
      sok: { v: "bruch", fn, ...sokD },
    };
  },
});

/* ---------- 2 · Die drei Verhältnisse ---------- */
STATIONEN.push({
  id: "t-verhaeltnis", titel: "Sinus, Kosinus, Tangens", ziel: 4,
  vor: [
    { t: `Alle rechtwinkligen Dreiecke mit demselben Winkel α sind ähnlich. Darum hängt das <b>Verhältnis</b> zweier Seiten nur von α ab.`,
      v: () => `<svg class="fig" viewBox="0 0 380 190" role="img" aria-label="Ähnliche Dreiecke"><path d="M40,170 L340,170 L340,40 Z" class="fl" style="stroke:var(--text-leise);stroke-width:1.6"/><line class="d" x1="220" y1="170" x2="220" y2="92"/><line class="d" x1="130" y1="170" x2="130" y2="131"/><path d="M76,170 A36,36 0 0 0 73,156" class="c"/><text x="92" y="162" class="tc">α</text><text x="190" y="186" text-anchor="middle" class="tl">gleicher Winkel ▸ gleiche Verhältnisse</text></svg>` },
    { t: `Die drei Verhältnisse haben Namen:<br><span class="m">sin α = Gegenkathete : Hypotenuse</span><br><span class="m">cos α = Ankathete : Hypotenuse</span><br><span class="m">tan α = Gegenkathete : Ankathete</span>`,
      v: () => dreieck({ winkel: 0, farbe: { a: "a", b: "c", c: "b" }, seiten: { a: "GK", b: "AK", c: "H" } }) },
    { t: `Beispiel mit den Seiten 3, 4 und 5: Für den Winkel α gegenüber der 3 ist <span class="m">sin α = 3/5 = 0,6</span>, <span class="m">cos α = 4/5 = 0,8</span>, <span class="m">tan α = 3/4 = 0,75</span>.`,
      v: () => dreieck({ k: 0.75, winkel: 0, farbe: { a: "a", b: "c", c: "b" }, seiten: { a: "3", b: "4", c: "5" }, ohneNamen: true }),
      f: { q: "Wie groß ist tan β im selben Dreieck (β gegenüber der 4)?", o: [
        { t: "4/3", ok: true, w: "Für β ist 4 die Gegenkathete und 3 die Ankathete." },
        { t: "3/4", w: "Das ist tan α. Für β tauschen die Katheten ihre Rollen." },
        { t: "4/5", w: "Das ist sin β. Der Tangens hat keine Hypotenuse." }] } },
    { t: `Sinus und Kosinus sind immer kleiner als 1, weil die Hypotenuse die längste Seite ist. Der Tangens kann größer als 1 werden.`,
      v: () => gross(`0 &lt; sin α &lt; 1 · 0 &lt; cos α &lt; 1`) },
  ],
  merke: `<b>sin = GK : H</b>, <b>cos = AK : H</b>, <b>tan = GK : AK</b>. Merkhilfe: „GHAHGA“.`,
  stolper: `Ein Sinus über 1 ist immer falsch: Dann steht die Hypotenuse im Zähler.`,
  neu() {
    const t = wahl([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]]);
    const f = wahl([1, 1, 2, 3, 0.5]);
    let [p, q, h] = t.map((x) => x * f);
    if (Math.random() < 0.5) [p, q] = [q, p];
    const d = zufallsDreieck(), w = Math.random() < 0.5 ? 0 : 1, R = rollen(w);
    const len = { a: p, b: q, c: h }, wn = w === 0 ? "α" : "β";
    const GK = len[R.gk], AK = len[R.ak];
    const fn = wahl(["sin", "cos", "tan"]);
    const wert = { sin: GK / h, cos: AK / h, tan: GK / AK }[fn];
    const seiten = { a: kz(p, 1), b: kz(q, 1), c: kz(h, 1) };
    return {
      html: `<p>Im Dreieck ${d.namen.join("")} (rechter Winkel bei ${d.namen[2]}) sind die Seiten bekannt: ${d.namen[0].toLowerCase()} = ${seiten.a}, ${d.namen[1].toLowerCase()} = ${seiten.b}, ${d.namen[2].toLowerCase()} = ${seiten.c}. Berechne <b>${fn} ${wn}</b> auf zwei Stellen nach dem Komma.</p>`,
      geschichte: "verh-" + fn + "-" + w, bild: dreieck({ ...d, k: p / q, winkel: w, seiten: { a: d.namen[0].toLowerCase() + " = " + seiten.a, b: d.namen[1].toLowerCase() + " = " + seiten.b, c: d.namen[2].toLowerCase() + " = " + seiten.c } }),
      felder: [feld("x", `${fn} ${wn}`, wert, 0.0051, [
        { wert: GK / h, text: "Das ist der Sinus: Gegenkathete durch Hypotenuse." }, { wert: AK / h, text: "Das ist der Kosinus: Ankathete durch Hypotenuse." },
        { wert: GK / AK, text: "Das ist der Tangens: Gegenkathete durch Ankathete." }, { wert: 1 / wert, text: "Zähler und Nenner sind vertauscht." },
        { wert: AK / GK, text: `Für ${wn} ist ${d.namen[{ a: 0, b: 1 }[R.gk]].toLowerCase()} die Gegenkathete. Du hast die Katheten vertauscht.` }])],
      tipps: [`Zu ${wn}: Gegenkathete ${d.namen[{ a: 0, b: 1 }[R.gk]].toLowerCase()}, Ankathete ${d.namen[{ a: 0, b: 1 }[R.ak]].toLowerCase()}, Hypotenuse ${d.namen[2].toLowerCase()}.`, fn === "sin" ? "sin = GK : H" : fn === "cos" ? "cos = AK : H" : "tan = GK : AK"],
      loesung: `${fn} ${wn} = ${kz(fn === "cos" ? AK : GK, 1)} : ${kz(fn === "tan" ? AK : h, 1)} ≈ <b>${k2(wert)}</b>`,
      sok: { p, q, h, w, fn, namen: d.namen, fx: d.fx, fy: d.fy },
    };
  },
});

/* ---------- 3 · Seiten berechnen ---------- */
STATIONEN.push({
  id: "t-seite", titel: "Seiten berechnen", ziel: 4,
  vor: [
    { t: `Ist ein Winkel und eine Seite bekannt, suchst du die Formel, in der genau diese beiden und die gesuchte Seite vorkommen.`,
      v: () => dreieck({ k: tanG(35), winkel: 0, wtext: "35°", farbe: { a: "a", c: "b" }, seiten: { a: "x", b: "", c: "8 cm" }, ohneNamen: true }) },
    { t: `Gegeben die Hypotenuse 8 cm und α = 35°, gesucht die Gegenkathete x. GK und H gehören zum Sinus: <span class="m">sin 35° = x : 8</span>, also <span class="m">x = 8 · sin 35° ≈ 4,6 cm</span>.`,
      v: () => rechenweg([["sin 35° = x : 8", "| · 8"], ["x = 8 · sin 35°", ""], ["x ≈ 4,6 cm", ""]]) },
    { t: `Steht die gesuchte Seite im <b>Nenner</b>, wird geteilt. Gegeben GK = 5 cm, α = 40°, gesucht die Hypotenuse: <span class="m">sin 40° = 5 : x</span>, also <span class="m">x = 5 : sin 40° ≈ 7,8 cm</span>.`,
      v: () => rechenweg([["sin 40° = 5 : x", "| · x"], ["x · sin 40° = 5", "| : sin 40°"], ["x = 5 : sin 40° ≈ 7,8 cm", ""]]),
      f: { q: "α = 30°, Ankathete 6 cm. Gesucht: Gegenkathete. Welche Rechnung?", o: [
        { t: "6 · tan 30°", ok: true, w: "tan = GK : AK, also GK = AK · tan α ≈ 3,5 cm." },
        { t: "6 : tan 30°", w: "Die Gegenkathete steht im Zähler von tan: GK = AK · tan α." },
        { t: "6 · sin 30°", w: "Im Sinus steht die Hypotenuse, die ist hier nicht gegeben." }] } },
    { t: `Wichtig: Der Taschenrechner muss auf <b>Grad (DEG)</b> stehen. Probe: sin 30° = 0,5. Zeigt er −0,988, steht er auf RAD.`,
      v: () => gross(`sin 30° = 0,5 ✓`) },
  ],
  merke: `1. Rollen der Seiten zum Winkel bestimmen. 2. Die Funktion wählen, die gegebene und gesuchte Seite verbindet. 3. Gleichung aufstellen und nach x umstellen.`,
  stolper: `Bei x im Nenner wird geteilt, nicht malgenommen. Und: Rechner auf DEG.`,
  neu() {
    const alpha = zufall(15, 75), d = zufallsDreieck(), w = Math.random() < 0.5 ? 0 : 1, R = rollen(w), wn = w === 0 ? "α" : "β";
    const fall = wahl(["gk-h", "ak-h", "gk-ak", "h-gk", "h-ak", "ak-gk"]);   // gesucht-gegeben
    const [ges, geg] = fall.split("-");
    const g = Math.round(zufall(20, 150)) / 10;
    // Seitenlängen aus dem Winkel
    let H, GK, AK;
    if (geg === "h") { H = g; GK = H * sinG(alpha); AK = H * cosG(alpha); }
    else if (geg === "gk") { GK = g; H = GK / sinG(alpha); AK = GK / tanG(alpha); }
    else { AK = g; H = AK / cosG(alpha); GK = AK * tanG(alpha); }
    const L = { gk: GK, ak: AK, h: H }, wort = { gk: "Gegenkathete", ak: "Ankathete", h: "Hypotenuse" };
    const x = L[ges];
    const fn = (ges === "h" || geg === "h") ? (ges === "gk" || geg === "gk" ? "sin" : "cos") : "tan";
    const f = { sin: sinG, cos: cosG, tan: tanG }[fn], fr = { sin: Math.sin, cos: Math.cos, tan: Math.tan }[fn];
    const imNenner = (fn === "tan" && ges === "ak") || ges === "h";
    const anders = imNenner ? g * f(alpha) : g / f(alpha);
    const andereFn = fn === "sin" ? cosG : fn === "cos" ? sinG : (a) => 1 / tanG(a);
    const sname = (r) => d.namen[{ a: 0, b: 1, c: 2 }[R[r]]].toLowerCase();
    const label = { gk: sname("gk"), ak: sname("ak"), h: sname("h") };
    const seiten = { a: "", b: "", c: "" };
    seiten[R[geg]] = `${label[geg]} = ${kz(g, 1)} cm`; seiten[R[ges]] = `${label[ges]} = ?`;
    const farbe = {}; farbe[R[geg]] = "b"; farbe[R[ges]] = "a";
    const gl = fn === "tan" ? `tan ${alpha}° = ${ges === "gk" ? "x" : kz(g, 1)} : ${ges === "ak" ? "x" : kz(g, 1)}` : `${fn} ${alpha}° = ${ges === "h" ? kz(g, 1) : "x"} : ${ges === "h" ? "x" : kz(g, 1)}`;
    return {
      html: `<p>Im Dreieck ${d.namen.join("")} (rechter Winkel bei ${d.namen[2]}) ist ${wn} = ${alpha}° und ${label[geg]} = ${kz(g, 1)} cm. Berechne die Seite <b>${label[ges]}</b>. Runde auf eine Stelle nach dem Komma.</p>`,
      geschichte: "seite-" + fall, bild: dreieck({ ...d, k: w === 0 ? tanG(alpha) : 1 / tanG(alpha), winkel: w, wtext: alpha + "°", seiten, farbe }),
      felder: [laenge("x", `${label[ges]} in cm`, x, [
        { wert: anders, text: imNenner ? "Die gesuchte Seite steht im Nenner: Hier wird geteilt, nicht malgenommen." : "Die gesuchte Seite steht im Zähler: Hier wird malgenommen, nicht geteilt." },
        { wert: imNenner ? g / andereFn(alpha) : g * andereFn(alpha), text: `Prüfe die Rollen: ${label[geg]} ist für ${wn} die ${wort[geg]}, gesucht ist die ${wort[ges]}.` },
        { wert: imNenner ? g / fr(alpha) : g * fr(alpha), text: RAD },
        { wert: Math.sqrt(Math.abs(g * g - (anders * anders))), text: "Mit Pythagoras geht es erst, wenn zwei Seiten bekannt sind." }])],
      tipps: [`Zu ${wn}: ${label[geg]} ist die ${wort[geg]}, gesucht ist die ${wort[ges]}. Welche Funktion verbindet beide?`, `${gl}`],
      loesung: rechenweg([[gl, ""], [imNenner ? `x = ${kz(g, 1)} : ${fn} ${alpha}°` : `x = ${kz(g, 1)} · ${fn} ${alpha}°`, ""], [`x ≈ <b>${k1(x)} cm</b>`, ""]]),
      sok: { alpha, w, fall, g, namen: d.namen, fx: d.fx, fy: d.fy },
    };
  },
});

/* ---------- 4 · Winkel berechnen ---------- */
STATIONEN.push({
  id: "t-winkel", titel: "Winkel berechnen", ziel: 4,
  vor: [
    { t: `Sind zwei Seiten bekannt, liefert ihr Verhältnis den Winkel. Mit der <b>Umkehrfunktion</b> (sin⁻¹, cos⁻¹, tan⁻¹, oft über SHIFT) wird aus dem Verhältnis der Winkel.`,
      v: () => gross(`sin α = 0,5 &nbsp;▸&nbsp; α = sin⁻¹(0,5) = 30°`) },
    { t: `Beispiel: Gegenkathete 4 cm, Ankathete 7 cm. Zum Tangens: <span class="m">tan α = 4 : 7 ≈ 0,571</span>, also <span class="m">α = tan⁻¹(4 : 7) ≈ 29,7°</span>.`,
      v: () => dreieck({ k: 4 / 7, winkel: 0, wtext: "α = ?", farbe: { a: "a", b: "b" }, seiten: { a: "4 cm", b: "7 cm", c: "" }, ohneNamen: true }),
      f: { q: "Ankathete 5 cm, Hypotenuse 13 cm. Welche Taste?", o: [
        { t: "cos⁻¹(5 : 13)", ok: true, w: "AK und H gehören zum Kosinus: α ≈ 67,4°." },
        { t: "sin⁻¹(5 : 13)", w: "Im Sinus steht die Gegenkathete. 5 cm ist hier die Ankathete." },
        { t: "tan⁻¹(5 : 13)", w: "Im Tangens steht keine Hypotenuse." }] } },
    { t: `Am besten das Verhältnis gar nicht runden, sondern direkt eingeben: <span class="m">tan⁻¹(4 : 7)</span>. Gerundet wird erst der Winkel.`,
      v: () => rechenweg([["tan α = 4 : 7", ""], ["α = tan⁻¹(4 : 7)", "SHIFT tan"], ["α ≈ 29,7°", ""]]) },
    { t: `Der zweite spitze Winkel folgt aus der Winkelsumme: <span class="m">β = 90° − α</span>.`,
      v: () => gross(`β = 90° − 29,7° = 60,3°`) },
  ],
  merke: `Verhältnis aus den zwei bekannten Seiten bilden, dann <b>sin⁻¹</b>, <b>cos⁻¹</b> oder <b>tan⁻¹</b>. Zum Schluss runden. β = 90° − α.`,
  stolper: `Ein Ergebnis wie 0,52 ist kein Winkel in Grad, sondern im Bogenmaß: Rechner auf DEG stellen.`,
  neu() {
    const d = zufallsDreieck(), w = Math.random() < 0.5 ? 0 : 1, R = rollen(w), wn = w === 0 ? "α" : "β";
    const fall = wahl(["gk-h", "ak-h", "gk-ak", "gk-ak"]);
    const [s1, s2] = fall.split("-");
    let v1 = zufall(20, 120) / 10, v2 = zufall(20, 120) / 10;
    if (s2 === "h") { if (v2 <= v1 + 0.5) v2 = rd(v1 + zufall(5, 60) / 10); }
    const fn = s2 === "h" ? (s1 === "gk" ? "sin" : "cos") : "tan";
    const ratio = v1 / v2, a = { sin: asinG, cos: acosG, tan: atanG }[fn](ratio);
    const sname = (r) => d.namen[{ a: 0, b: 1, c: 2 }[R[r]]].toLowerCase();
    const seiten = { a: "", b: "", c: "" }, farbe = {};
    seiten[R[s1]] = `${sname(s1)} = ${kz(v1, 1)} cm`; seiten[R[s2]] = `${sname(s2)} = ${kz(v2, 1)} cm`; farbe[R[s1]] = "a"; farbe[R[s2]] = "b";
    const zweiter = Math.random() < 0.25;
    const ziel = zweiter ? 90 - a : a, zn = zweiter ? (w === 0 ? "β" : "α") : wn;
    const fallen = [
      { wert: (zweiter ? 90 : 0) + (zweiter ? -1 : 1) * { sin: Math.asin, cos: Math.acos, tan: Math.atan }[fn](ratio), text: RAD },
      { wert: ratio, text: "Das ist das Verhältnis. Mit der Umkehrfunktion wird daraus der Winkel." },
      { wert: 90 - ziel, text: zweiter ? `Das ist ${wn}. Gesucht ist der andere Winkel: 90° − ${wn}.` : `Das ist der andere spitze Winkel. Prüfe die Rollen der Seiten zu ${wn}.` },
      { wert: (zweiter ? 90 - 1 : 0) + atanG(v2 / v1) * (zweiter ? -1 : 1), text: "Zähler und Nenner vertauscht." },
    ];
    if (fn !== "tan" && ratio <= 1) fallen.push({ wert: zweiter ? 90 - (fn === "sin" ? acosG(ratio) : asinG(ratio)) : fn === "sin" ? acosG(ratio) : asinG(ratio), text: fn === "sin" ? "Gegenkathete und Hypotenuse gehören zum Sinus." : "Ankathete und Hypotenuse gehören zum Kosinus." });
    if (fn === "tan") fallen.push({ wert: zweiter ? 90 - asinG(Math.min(1, ratio)) : asinG(Math.min(1, ratio)), text: "Ohne Hypotenuse hilft nur der Tangens." });
    return {
      html: `<p>Im Dreieck ${d.namen.join("")} (rechter Winkel bei ${d.namen[2]}) gilt ${sname(s1)} = ${kz(v1, 1)} cm und ${sname(s2)} = ${kz(v2, 1)} cm. Berechne den Winkel <b>${zn}</b> bei ${d.namen[zn === "α" ? 0 : 1]} auf ein Zehntelgrad.</p>`,
      geschichte: "winkel-" + fall + (zweiter ? "-z" : ""), bild: dreieck({ ...d, k: (() => { const L = { gk: 0, ak: 0, h: 0 }; L[s1] = v1; L[s2] = v2; const gk = L.gk || Math.sqrt(L.h ** 2 - L.ak ** 2), ak = L.ak || Math.sqrt(L.h ** 2 - L.gk ** 2); return w === 0 ? gk / ak : ak / gk; })(), winkel: w, wtext: zweiter ? wn : wn + " = ?", seiten, farbe }),
      felder: [winkelF("x", `${zn} in Grad`, ziel, fallen)],
      tipps: [`Zu ${wn}: ${sname(s1)} ist die ${{ gk: "Gegenkathete", ak: "Ankathete" }[s1]}, ${sname(s2)} die ${{ h: "Hypotenuse", ak: "Ankathete" }[s2]}. Also ${fn}.`, `${wn} = ${fn}⁻¹(${kz(v1, 1)} : ${kz(v2, 1)})${zweiter ? `, dann ${zn} = 90° − ${wn}` : ""}`],
      loesung: rechenweg([[`${fn} ${wn} = ${kz(v1, 1)} : ${kz(v2, 1)}`, ""], [`${wn} = ${fn}⁻¹(${kz(v1, 1)} : ${kz(v2, 1)}) ≈ ${k1(a)}°`, ""], ...(zweiter ? [[`${zn} = 90° − ${k1(a)}° ≈ <b>${k1(90 - a)}°</b>`, ""]] : [[`${wn} ≈ <b>${k1(a)}°</b>`, ""]])]),
      sok: { w, fall, v1, v2, zweiter, namen: d.namen, fx: d.fx, fy: d.fy },
    };
  },
});

/* ---------- 5 · Anwendungen ---------- */
STATIONEN.push({
  id: "t-anwendung", titel: "Anwendungen", ziel: 4,
  vor: [
    { t: `In Sachaufgaben steckt das rechtwinklige Dreieck oft versteckt: Leiter, Wand und Boden; Rampe und Höhe; Baum, Schatten und Sonnenstrahl. Erst eine Skizze machen.`,
      v: () => dreieck({ k: tanG(70), winkel: 0, wtext: "70°", seiten: { a: "Höhe h", b: "Boden", c: "Leiter 4 m" }, farbe: { a: "a", c: "b" }, ohneNamen: true }) },
    { t: `Leiter 4 m, Anstellwinkel 70°: Die Höhe liegt dem Winkel gegenüber, die Leiter ist die Hypotenuse. <span class="m">h = 4 · sin 70° ≈ 3,8 m</span>.`,
      v: () => rechenweg([["sin 70° = h : 4", ""], ["h = 4 · sin 70° ≈ 3,8 m", ""]]) },
    { t: `<b>Steigung in Prozent</b>: 12 % heißt 12 m Höhe auf 100 m waagerecht. Also <span class="m">tan α = 12 : 100</span> und <span class="m">α = tan⁻¹(0,12) ≈ 6,8°</span>.`,
      v: () => dreieck({ k: 0.32, winkel: 0, wtext: "α", seiten: { a: "12 m", b: "100 m", c: "" }, farbe: { a: "a", b: "b" }, ohneNamen: true }),
      f: { q: "Ist eine Straße mit 100 % Steigung senkrecht?", o: [
        { t: "Nein, sie steigt mit 45°.", ok: true, w: "100 % heißt Höhe = Weg waagerecht, also tan α = 1 und α = 45°." },
        { t: "Ja, 100 % sind 90°.", w: "100 % heißt: 100 m hoch auf 100 m waagerecht. tan α = 1, also α = 45°." }] } },
    { t: `<b>Höhenwinkel</b>: Du stehst 20 m vor einem Baum und siehst die Spitze unter 35°. Deine Augen sind 1,6 m hoch. <span class="m">h = 20 · tan 35° + 1,6 ≈ 15,6 m</span>.`,
      v: () => `<svg class="fig" viewBox="0 0 380 200" role="img" aria-label="Höhenwinkel"><line class="l" x1="20" y1="180" x2="360" y2="180"/><line class="b" x1="70" y1="150" x2="300" y2="150"/><line class="a" x1="300" y1="150" x2="300" y2="35"/><line class="c" x1="70" y1="150" x2="300" y2="35"/><line class="l" x1="70" y1="150" x2="70" y2="180"/><line class="l" x1="300" y1="150" x2="300" y2="180"/><circle cx="70" cy="146" r="5" class="pt"/><path d="M110,150 A40,40 0 0 0 106,132" class="c"/><text x="124" y="144" class="tc">35°</text><text x="185" y="168" text-anchor="middle" class="tb">20 m</text><text x="312" y="95" class="ta">x</text><text x="56" y="170" text-anchor="end" class="tl">1,6 m</text></svg>` },
  ],
  merke: `Skizze ▸ rechten Winkel finden ▸ gegebene und gesuchte Größe als GK, AK oder H benennen ▸ Funktion wählen ▸ rechnen ▸ Antwortsatz.`,
  stolper: `Bei Höhenwinkeln die Augenhöhe nicht vergessen. Und Prozent-Steigung ist ein Tangens, kein Winkel.`,
  neu() {
    const art = wahl(["leiter-h", "leiter-a", "leiter-w", "rampe-w", "rampe-p", "baum", "drachen", "schatten"]);
    if (art.startsWith("leiter")) {
      const L = zufall(30, 80) / 10, a = zufall(65, 78);
      if (art === "leiter-w") {
        const h = Math.round(L * sinG(a) * 10) / 10, w = asinG(h / L);
        return { html: `<p>Eine ${kz(L, 1)} m lange Leiter lehnt an einer Wand und reicht ${kz(h, 1)} m hoch. Unter welchem Winkel steht sie zum Boden? Auf ein Zehntelgrad.</p>`, geschichte: art,
          bild: dreieck({ k: tanG(w), winkel: 0, wtext: "α = ?", seiten: { a: kz(h, 1) + " m", b: "", c: "Leiter " + kz(L, 1) + " m" }, farbe: { a: "a", c: "b" }, ohneNamen: true }),
          felder: [winkelF("x", "Winkel in Grad", w, [{ wert: acosG(h / L), text: "Die Höhe liegt dem Winkel am Boden gegenüber: Gegenkathete und Hypotenuse, also Sinus." }, { wert: atanG(h / L), text: "Die Leiter ist die Hypotenuse. Mit ihr gehört der Sinus." }, { wert: Math.asin(h / L), text: RAD }])],
          tipps: ["Höhe = Gegenkathete, Leiter = Hypotenuse.", `α = sin⁻¹(${kz(h, 1)} : ${kz(L, 1)})`], loesung: `α = sin⁻¹(${kz(h, 1)} : ${kz(L, 1)}) ≈ <b>${k1(w)}°</b>`,
          sok: { v: art, L, h } };
      }
      const hoch = art === "leiter-h", x = hoch ? L * sinG(a) : L * cosG(a);
      return { html: `<p>Eine ${kz(L, 1)} m lange Leiter lehnt unter ${a}° zum Boden an einer Wand. ${hoch ? "Wie hoch reicht sie?" : "Wie weit steht ihr Fuß von der Wand weg?"} Runde auf eine Stelle nach dem Komma.</p>`, geschichte: art,
        bild: dreieck({ k: tanG(a), winkel: 0, wtext: a + "°", seiten: { a: hoch ? "h = ?" : "", b: hoch ? "" : "x = ?", c: "Leiter " + kz(L, 1) + " m" }, farbe: hoch ? { a: "a", c: "b" } : { b: "a", c: "b" }, ohneNamen: true }),
        felder: [laenge("x", hoch ? "Höhe in m" : "Abstand in m", x, [{ wert: hoch ? L * cosG(a) : L * sinG(a), text: hoch ? "Die Höhe liegt dem Winkel gegenüber: Sinus." : "Der Abstand liegt am Winkel an: Kosinus." }, { wert: hoch ? L / sinG(a) : L / cosG(a), text: "Die Leiter ist die Hypotenuse. Hier wird malgenommen." }, { wert: L * (hoch ? Math.sin(a) : Math.cos(a)), text: RAD }])],
        tipps: [hoch ? "Höhe = Gegenkathete, Leiter = Hypotenuse." : "Abstand = Ankathete, Leiter = Hypotenuse.", hoch ? `h = ${kz(L, 1)} · sin ${a}°` : `x = ${kz(L, 1)} · cos ${a}°`], loesung: `${hoch ? `h = ${kz(L, 1)} · sin ${a}°` : `x = ${kz(L, 1)} · cos ${a}°`} ≈ <b>${k1(x)} m</b>`,
        sok: { v: art, L, a } };
    }
    if (art === "rampe-w") {
      const p = wahl([6, 8, 10, 12, 15, 18, 20, 25]), w = atanG(p / 100);
      const was = p <= 8 ? "Eine Rollstuhlrampe" : p >= 18 ? "Eine steile Bergstraße" : "Eine Straße";
      return { html: `<p>${was} hat eine Steigung von ${p} %. Wie groß ist der Steigungswinkel? Auf ein Zehntelgrad.</p>`, geschichte: art,
        bild: dreieck({ k: Math.max(0.3, p / 100 * 2.5), winkel: 0, wtext: "α = ?", seiten: { a: p + " m", b: "100 m", c: "" }, farbe: { a: "a", b: "b" }, ohneNamen: true }),
        felder: [winkelF("x", "Winkel in Grad", w, [{ wert: p, text: "Prozent sind kein Winkel: tan α = Höhe : waagerechter Weg." }, { wert: asinG(p / 100), text: "Die 100 m sind waagerecht gemessen, also die Ankathete: Tangens." }, { wert: (p / 100) * 90, text: "100 % sind nicht 90°. Rechne mit tan⁻¹." }, { wert: Math.atan(p / 100), text: RAD }])],
        tipps: [`${p} % heißt: ${p} m hoch auf 100 m waagerecht.`, `α = tan⁻¹(${p} : 100)`], loesung: `α = tan⁻¹(${kz(p / 100, 2)}) ≈ <b>${k1(w)}°</b>`,
        sok: { v: art, p, was } };
    }
    if (art === "rampe-p") {
      const a = zufall(2, 14), p = tanG(a) * 100;
      return { html: `<p>Ein Weg steigt unter ${a}° an. Wie viel Prozent Steigung sind das? Runde auf eine Stelle nach dem Komma.</p>`, geschichte: art,
        bild: dreieck({ k: Math.max(0.3, tanG(a) * 2.5), winkel: 0, wtext: a + "°", seiten: { a: "Höhe", b: "100 m", c: "" }, farbe: { a: "a", b: "b" }, ohneNamen: true }),
        felder: [laenge("x", "Steigung in %", p, [{ wert: sinG(a) * 100, text: "Steigung bezieht sich auf den waagerechten Weg: Tangens, nicht Sinus." }, { wert: tanG(a), text: "Das ist tan α. Mal 100 ergibt Prozent." }, { wert: (a / 90) * 100, text: "Winkel und Prozent sind nicht proportional. Rechne mit tan." }])],
        tipps: ["Steigung = Höhe : waagerechter Weg = tan α.", `tan ${a}° · 100`], loesung: `tan ${a}° ≈ ${kz(tanG(a), 4)}, also <b>${k1(p)} %</b>`,
        sok: { v: art, a } };
    }
    if (art === "baum") {
      const e = zufall(12, 40), a = zufall(20, 55), aug = wahl([1.5, 1.6, 1.7]), h = e * tanG(a) + aug;
      const ding = wahl([["einem Baum", "der Baum", "die Spitze"], ["einem Kirchturm", "der Kirchturm", "die Spitze"], ["einem Funkmast", "der Funkmast", "die Spitze"], ["der Schule", "die Schule", "die Dachkante"]]);
      return { html: `<p>Du stehst ${e} m vor ${ding[0]} und siehst ${ding[2]} unter einem Höhenwinkel von ${a}°. Deine Augen sind ${kz(aug, 1)} m über dem Boden. Wie hoch ist ${ding[1]}? Auf eine Stelle nach dem Komma.</p>`, geschichte: art + "-" + ding[1].split(" ")[1],
        bild: `<svg class="fig" viewBox="0 0 380 200" role="img" aria-label="Höhenwinkel"><line class="l" x1="20" y1="180" x2="360" y2="180"/><line class="b" x1="70" y1="150" x2="300" y2="150"/><line class="a" x1="300" y1="150" x2="300" y2="35"/><line class="c" x1="70" y1="150" x2="300" y2="35"/><line class="l" x1="70" y1="150" x2="70" y2="180"/><line class="l" x1="300" y1="150" x2="300" y2="180"/><circle cx="70" cy="146" r="5" class="pt"/><path d="M110,150 A40,40 0 0 0 106,132" class="c"/><text x="124" y="144" class="tc">${a}°</text><text x="185" y="168" text-anchor="middle" class="tb">${e} m</text><text x="312" y="95" class="ta">?</text><text x="56" y="170" text-anchor="end" class="tl">${kz(aug, 1)} m</text></svg>`,
        felder: [laenge("x", "Höhe in m", h, [{ wert: e * tanG(a), text: "Das ist nur der Teil über Augenhöhe. Die Augenhöhe kommt dazu." }, { wert: e * sinG(a) + aug, text: "Der Abstand ist waagerecht, also die Ankathete: Tangens." }, { wert: e / tanG(a) + aug, text: "Gegenkathete = Ankathete · tan α, hier wird malgenommen." }, { wert: e * Math.tan(a) + aug, text: RAD }])],
        tipps: ["Über Augenhöhe: Gegenkathete zum Höhenwinkel, der Abstand ist die Ankathete.", `x = ${e} · tan ${a}°, dann + ${kz(aug, 1)} m`], loesung: rechenweg([[`x = ${e} · tan ${a}° ≈ ${kz(e * tanG(a), 2)} m`, ""], [`h = x + ${kz(aug, 1)} ≈ <b>${k1(h)} m</b>`, ""]]),
        sok: { v: art, e, a, aug, ding } };
    }
    if (art === "drachen") {
      const L = zufall(30, 120), a = zufall(30, 65), h = L * sinG(a);
      return { html: `<p>Ein Drachen hängt an einer straff gespannten, ${L} m langen Schnur. Die Schnur bildet mit dem Boden einen Winkel von ${a}°. In welcher Höhe fliegt der Drachen (von der Hand aus gemessen)? Auf eine Stelle nach dem Komma.</p>`, geschichte: art,
        bild: dreieck({ k: tanG(a), winkel: 0, wtext: a + "°", seiten: { a: "h = ?", b: "", c: "Schnur " + L + " m" }, farbe: { a: "a", c: "b" }, ohneNamen: true }),
        felder: [laenge("x", "Höhe in m", h, [{ wert: L * cosG(a), text: "Die Höhe liegt dem Winkel gegenüber: Sinus." }, { wert: L * tanG(a), text: "Die Schnur ist die Hypotenuse: Sinus, nicht Tangens." }, { wert: L * Math.sin(a), text: RAD }])],
        tipps: ["Schnur = Hypotenuse, Höhe = Gegenkathete.", `h = ${L} · sin ${a}°`], loesung: `h = ${L} · sin ${a}° ≈ <b>${k1(h)} m</b>`,
        sok: { v: art, L, a } };
    }
    const hT = zufall(8, 60), sch = zufall(5, 70), a = atanG(hT / sch);
    return { html: `<p>Ein ${hT} m hoher Turm wirft einen ${sch} m langen Schatten auf ebenen Boden. Unter welchem Winkel fallen die Sonnenstrahlen ein? Auf ein Zehntelgrad.</p>`, geschichte: art,
      bild: dreieck({ k: hT / sch, winkel: 0, wtext: "α = ?", seiten: { a: hT + " m", b: "Schatten " + sch + " m", c: "" }, farbe: { a: "a", b: "b" }, ohneNamen: true }),
      felder: [winkelF("x", "Winkel in Grad", a, [{ wert: atanG(sch / hT), text: "Turm und Schatten vertauscht: Die Turmhöhe liegt dem Winkel am Boden gegenüber." }, { wert: hT / sch, text: "Das ist tan α. Mit tan⁻¹ wird daraus der Winkel." }, { wert: Math.atan(hT / sch), text: RAD }])],
      tipps: ["Turmhöhe = Gegenkathete, Schatten = Ankathete.", `α = tan⁻¹(${hT} : ${sch})`], loesung: `α = tan⁻¹(${hT} : ${sch}) ≈ <b>${k1(a)}°</b>`,
      sok: { v: art, hT, sch } };
  },
});

/* ---------- 6 · Mix ---------- */
STATIONEN.push({
  id: "t-mix", titel: "Gemischte Aufgaben", ziel: 8,
  merke: `Immer gleich: rechten Winkel finden, Seiten zum Winkel benennen, Funktion wählen. Für Winkel die Umkehrfunktion.`,
  stolper: `Rechner auf DEG, und bei Seiten im Nenner teilen.`,
  neu() {
    const quelle = wahl(STATIONEN.filter((s) => s.id !== "t-mix"));
    const a = quelle.neu();
    a.herkunft = quelle.id;
    return a;
  },
});
