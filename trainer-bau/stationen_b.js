/* ============================================================
   4. Die Stationen · Brüche (Klasse 6)
   Jede Station: id, titel, vor (Schritte, auf Wunsch mit Frage f),
   merke, stolper, neu() → Aufgabe, ziel (Serie richtig in Folge)
   Aufgabe: { html, bild?, geschichte, felder:[{id,label,wert,tol,art,fallen}],
              auswahl?, tipps:[html], loesung:html, sok }
   Ergebnisse als Feldart "z" mit winziger Toleranz: Eingabe als Bruch („5/6“),
   als gemischte Zahl („1 3/4“) oder als exakte Dezimalzahl.
   sok: die gewürfelten Größen für das Gespräch mit Sokrates
   (public/trainer/sokrates-brueche.js).
   ============================================================ */
const STATIONEN = [];

const rd = (x) => Math.round(x * 1e6) / 1e6;
const kgv = (a, b) => (a * b) / ggt(a, b);
/* Fallen, die zufällig die Lösung treffen oder keinen Text haben, fallen weg */
const sieb = (wert, fallen) => fallen.filter((f, i) => f.text && Number.isFinite(f.wert) && Math.abs(f.wert - wert) > 0.001
  && fallen.findIndex((g) => Math.abs(g.wert - f.wert) < 1e-9) === i).map((f) => ({ ...f, wert: rd(f.wert) }));
const F = (id, label, wert, fallen = []) => ({ id, label, wert: rd(wert), tol: 2e-6, art: "z", fallen: sieb(wert, fallen) });
/* teilerfremder Zähler zu n zwischen 1 und n − 1 */
const zaehlerZu = (n) => { let z; do z = zufall(1, n - 1); while (ggt(z, n) !== 1); return z; };
/* Bruch als HTML: gekürzt, als ganze Zahl oder gemischte Zahl, wo das hilft */
const BR = brRoh;
function brGek(z, n) {
  const g = ggt(z, n);
  return g > 1 ? `${BR(z, n)} = ${br(z, n)}` : BR(z, n);
}
function gemischt(z, n) {
  const g = ggt(z, n); z /= g; n /= g;
  if (n === 1) return String(z);
  if (z < n) return BR(z, n);
  const ganz = Math.floor(z / n), rest = z - ganz * n;
  return `${BR(z, n)} = ${ganz}${rest ? " " + BR(rest, n) : ""}`;
}
/* Ergebnis eines Bruchs ausgeschrieben: z/n, gekürzt, gemischt */
function ergebnis(z, n) {
  const g = ggt(z, n), zz = z / g, nn = n / g;
  let s = BR(z, n);
  if (g > 1) s += ` = ${nn === 1 ? zz : BR(zz, nn)}`;
  if (nn > 1 && zz > nn) s += ` = ${Math.floor(zz / nn)} ${BR(zz % nn, nn)}`;
  return s;
}
const TEL = { 2: "Halbe", 3: "Drittel", 4: "Viertel", 5: "Fünftel", 6: "Sechstel", 7: "Siebtel", 8: "Achtel", 9: "Neuntel", 10: "Zehntel", 11: "Elftel", 12: "Zwölftel" };
const tel = (n) => TEL[n] || `Teile mit dem Nenner ${n}`;
const gl = (html) => `<p class="gl">${html}</p>`;
const rechenweg = (zeilen) => `<div class="rweg">${zeilen.map(([g, r], i) => `<div class="rz${i === zeilen.length - 1 ? " neu" : ""}"><span>${g}</span>${r ? `<span class="rnr">${r}</span>` : ""}</div>`).join("")}</div>`;
const LABEL = "Ergebnis (als Bruch, z. B. 5/6)";

/* ---------- Zeichnungen ---------- */
/* Streifen untereinander: [{n, k, f:"fa"|"fb", t, ab}] · ab = erster gefärbter Teil */
function streifen(zeilen, o = {}) {
  const B = 380, L = o.links ?? 64, R = B - 10, H = 30, G = 14;
  const h = zeilen.length * (H + G) + 4;
  let s = `<svg class="fig" viewBox="0 0 ${B} ${h}" role="img" aria-label="Bruchstreifen">`;
  zeilen.forEach((z, i) => {
    const y = 4 + i * (H + G), w = (R - L) / z.n, ab = z.ab || 0;
    for (let j = 0; j < z.n; j++) s += `<rect x="${(L + j * w).toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="${H}" class="${j >= ab && j < ab + z.k ? z.f || "fa" : "fl"}" style="stroke:var(--text-leise);stroke-width:1.2"/>`;
    if (z.t) s += `<text x="${L - 10}" y="${y + H / 2 + 5}" text-anchor="end" class="${z.f === "fb" ? "tb" : "ta"}">${z.t}</text>`;
  });
  return s + `</svg>`;
}
/* Kreis in n gleiche Teile, die Teile in „voll“ gefärbt */
function kreisTeile(n, voll) {
  const cx = 190, cy = 92, r = 84;
  const P = (w) => [(cx + r * Math.cos((w * Math.PI) / 180)).toFixed(1), (cy + r * Math.sin((w * Math.PI) / 180)).toFixed(1)];
  let s = `<svg class="fig" viewBox="0 0 380 184" role="img" aria-label="Kreis in ${n} Teilen">`;
  for (let j = 0; j < n; j++) {
    const [x1, y1] = P(-90 + (360 * j) / n), [x2, y2] = P(-90 + (360 * (j + 1)) / n);
    s += `<path d="M${cx},${cy} L${x1},${y1} A${r},${r} 0 0 1 ${x2},${y2} Z" class="${voll.includes(j) ? "fa" : "fl"}" style="stroke:var(--text-leise);stroke-width:1.4"/>`;
  }
  return s + `</svg>`;
}
/* Rechteck aus zeilen × spalten Kästchen, die Kästchen in „voll“ gefärbt */
function raster(zeilen, spalten, voll) {
  const w = Math.min(44, 300 / spalten), x0 = 190 - (w * spalten) / 2, y0 = 6;
  let s = `<svg class="fig" viewBox="0 0 380 ${zeilen * w + 12}" role="img" aria-label="Rechteck aus ${zeilen * spalten} Kästchen">`;
  for (let r = 0; r < zeilen; r++) for (let c = 0; c < spalten; c++)
    s += `<rect x="${(x0 + c * w).toFixed(1)}" y="${(y0 + r * w).toFixed(1)}" width="${w.toFixed(1)}" height="${w.toFixed(1)}" class="${voll.includes(r * spalten + c) ? "fa" : "fl"}" style="stroke:var(--text-leise);stroke-width:1.3"/>`;
  return s + `</svg>`;
}
/* Flächenmodell für p/q · r/s: s Spalten (r blau), q Zeilen (p orange), doppelt = Produkt */
function flaechenModell(p, q, r, s) {
  const B = 220, x0 = 80, y0 = 8, cw = B / s, ch = B / q;
  let t = `<svg class="fig" viewBox="0 0 380 ${B + 30}" role="img" aria-label="Flächenmodell">`;
  for (let i = 0; i < q; i++) for (let j = 0; j < s; j++) {
    const x = x0 + j * cw, y = y0 + i * ch;
    t += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" class="fl" style="stroke:var(--text-leise);stroke-width:1"/>`;
    if (j < r) t += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" class="fb"/>`;
    if (i < p) t += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" class="fa"/>`;
  }
  t += `<rect x="${x0}" y="${y0}" width="${B}" height="${B}" class="l"/>`;
  t += `<text x="${x0 - 8}" y="${y0 + (p * ch) / 2 + 5}" text-anchor="end" class="ta">${p}/${q}</text>`;
  t += `<text x="${x0 + (r * cw) / 2}" y="${y0 + B + 20}" text-anchor="middle" class="tb">${r}/${s}</text>`;
  return t + `</svg>`;
}

/* ---------- 1 · Anteile ---------- */
const MENGEN = [
  { g: "geld", teiler: [2, 3, 4, 5, 6, 8, 10], m: [2, 12], satz: (z, n, G) => `Mia bekommt ${G} € Taschengeld im Monat. ${BR(z, n)} davon spart sie. Wie viel Euro spart sie?`, label: "gespart (in €)" },
  { g: "klasse", teiler: [2, 3, 4, 5, 6], m: (n) => [Math.ceil(18 / n), Math.floor(32 / n)], satz: (z, n, G) => `In der Klasse 6b sind ${G} Kinder. ${BR(z, n)} der Kinder kommen mit dem Fahrrad. Wie viele Kinder sind das?`, label: "Kinder" },
  { g: "zeit", teiler: [2, 3, 4, 5, 6, 10, 12], fest: 60, satz: (z, n) => `Wie viele Minuten sind ${BR(z, n)} Stunde?`, label: "Minuten" },
  { g: "weg", teiler: [2, 3, 4, 5, 6, 8], m: [2, 6], satz: (z, n, G) => `Die Wanderung ist ${G} km lang. Bis zur Pause schafft die Gruppe ${BR(z, n)} der Strecke. Wie viele Kilometer sind das?`, label: "Kilometer bis zur Pause" },
  { g: "liter", teiler: [2, 4, 5, 8, 10], fest: 1000, satz: (z, n) => `Wie viele Milliliter sind ${BR(z, n)} Liter? (1 l = 1000 ml)`, label: "Milliliter" },
  { g: "karten", teiler: [3, 4, 5, 6, 8, 9], m: [3, 10], satz: (z, n, G) => `Ben hat ${G} Sammelkarten. ${BR(z, n)} davon sind Fußballkarten. Wie viele Fußballkarten hat er?`, label: "Fußballkarten" },
];
const RUECK = [
  { g: "buch", satz: (z, n, T) => `Lena hat ${BR(z, n)} ihres Buches gelesen. Das sind ${T} Seiten. Wie viele Seiten hat das ganze Buch?`, label: "Seiten im ganzen Buch" },
  { g: "strecke", satz: (z, n, T) => `Nach ${T} km hat Jonas ${BR(z, n)} seiner Radtour geschafft. Wie lang ist die ganze Tour?`, label: "ganze Tour (in km)" },
  { g: "klasse", satz: (z, n, T) => `${BR(z, n)} einer Klasse fahren mit ins Schullandheim. Das sind ${T} Kinder. Wie viele Kinder hat die Klasse?`, label: "Kinder in der Klasse" },
];
STATIONEN.push({
  id: "b-anteil", titel: "Anteile erkennen und berechnen", ziel: 5,
  vor: [
    { t: `Ein Ganzes ist in <b>8 gleich große</b> Teile zerlegt. 3 davon sind gefärbt. Das ist der Anteil <span class="m">${BR(3, 8)}</span>, gesprochen „drei Achtel“.`,
      v: () => kreisTeile(8, [0, 1, 2]) },
    { t: `Unter dem Bruchstrich steht der <b>Nenner</b>: in wie viele gleiche Teile zerlegt wurde. Darüber der <b>Zähler</b>: wie viele Teile genommen werden.`,
      v: () => streifen([{ n: 5, k: 2, t: "?" }]),
      f: { q: "Welcher Anteil des Streifens ist gefärbt?", o: [
        { t: "2/5", ok: true, w: "2 von 5 gleich großen Teilen." },
        { t: "2/3", w: "2 gefärbt, 3 nicht gefärbt. Im Nenner stehen aber <b>alle</b> Teile: 5." },
        { t: "5/2", w: "Vertauscht. Unten steht, in wie viele Teile das Ganze zerlegt ist." }] } },
    { t: `<span class="m">${BR(3, 4)}</span> von 20 €: Erst teilen, dann malnehmen. Ein Viertel ist <span class="m">20 € : 4 = 5 €</span>, drei Viertel sind <span class="m">3 · 5 € = 15 €</span>.`,
      v: () => streifen([{ n: 4, k: 3, t: "20 €" }]) },
    { t: `Erst durch den Nenner teilen, dann mit dem Zähler malnehmen.`,
      v: () => streifen([{ n: 3, k: 2, t: "24" }]),
      f: { q: `Wie viel sind ${BR(2, 3)} von 24 Kindern?`, o: [
        { t: "16 Kinder", ok: true, w: "24 : 3 = 8, und 2 · 8 = 16." },
        { t: "8 Kinder", w: "8 ist erst ein Drittel. Du brauchst zwei Drittel." },
        { t: "36 Kinder", w: "Ein Anteil von einem Ganzen ist kleiner als das Ganze. Teile durch den Nenner 3, nicht durch 2." }] } },
    { t: `Rückwärts: Sind <span class="m">${BR(3, 5)}</span> einer Strecke 12 km, dann ist ein Fünftel <span class="m">12 km : 3 = 4 km</span> und die ganze Strecke <span class="m">5 · 4 km = 20 km</span>.`,
      v: () => streifen([{ n: 5, k: 3, t: "12 km" }]) },
  ],
  merke: `Nenner: in wie viele gleiche Teile. Zähler: wie viele davon. <b>${BR(3, 4)} von 20 = 20 : 4 · 3 = 15.</b>`,
  stolper: `Im Nenner stehen <b>alle</b> Teile, nicht nur die übrigen. Und die Teile müssen gleich groß sein, sonst ist es kein Bruch.`,
  neu() {
    const g = wahl(["bild", "bild", "menge", "menge", "menge", "rueck"]);
    if (g === "bild") {
      const form = wahl(["kreis", "streifen", "raster", "raster"]);
      let n, zeilen = 0, spalten = 0, bild;
      if (form === "raster") { zeilen = zufall(2, 4); spalten = zufall(3, 6); n = zeilen * spalten; }
      else n = form === "kreis" ? zufall(3, 10) : zufall(3, 12);
      const k = zufall(1, n - 1);
      const voll = form === "raster" ? mischen([...Array(n).keys()]).slice(0, k) : [...Array(k).keys()];
      if (form === "kreis") bild = kreisTeile(n, voll);
      else if (form === "raster") bild = raster(zeilen, spalten, voll);
      else bild = streifen([{ n, k }], { links: 12 });
      return {
        html: `<p>Welcher Anteil der Figur ist gefärbt? Gib ihn als Bruch an.</p>`, bild, geschichte: "bild-" + form,
        felder: [F("anteil", "Gefärbter Anteil (als Bruch)", k / n, [
          { wert: (n - k) / n, text: "Das ist der Anteil, der <b>nicht</b> gefärbt ist." },
          { wert: k / (n - k), text: "Im Nenner stehen <b>alle</b> Teile, nicht nur die ungefärbten." },
          { wert: n / k, text: "Zähler und Nenner sind vertauscht. Unten steht, in wie viele Teile das Ganze zerlegt ist." }])],
        tipps: [`Zähle alle gleich großen Teile. Das ist der Nenner.`, `Zähle die gefärbten Teile. Das ist der Zähler.`],
        loesung: `${k} von ${n} gleich großen Teilen sind gefärbt: <b>${brGek(k, n)}</b>`,
        sok: { v: "bild", form, n, k, zeilen, spalten, voll },
      };
    }
    if (g === "menge") {
      const M = wahl(MENGEN), n = wahl(M.teiler), z = zaehlerZu(n);
      const mm = typeof M.m === "function" ? M.m(n) : M.m;
      const G = M.fest || n * zufall(mm[0], mm[1]), teil = G / n, w = teil * z;
      return {
        html: `<p>${M.satz(z, n, G)}</p>`, bild: streifen([{ n, k: z, t: String(G) }]), geschichte: "menge-" + M.g,
        felder: [F("wert", M.label, w, [
          { wert: teil, text: `Das ist erst ein Teil, also ${BR(1, n)}. Du brauchst ${z} solche Teile.` },
          { wert: (G / z) * n, text: "Vertauscht: Durch den <b>Nenner</b> teilen, mit dem <b>Zähler</b> malnehmen." },
          { wert: G - w, text: "Das ist der Rest, der übrig bleibt." },
          { wert: G * z, text: `Erst durch den Nenner ${n} teilen. Ein Anteil ist kleiner als das Ganze.` }])],
        tipps: [`Ein Teil, also ${BR(1, n)}: ${G} : ${n} = ?`, `${G} : ${n} = ${teil}. Davon brauchst du ${z === 1 ? "einen" : z}.`],
        loesung: rechenweg([[`${G} : ${n} = ${teil}`, `ein Teil`], [`${teil} · ${z} = <b>${w}</b>`, z === 1 ? "1 Teil" : `${z} Teile`]]),
        sok: { v: "menge", n, z, G, g: M.g },
      };
    }
    const R = wahl(RUECK), n = R.g === "klasse" ? wahl([3, 4, 5, 6]) : wahl([3, 4, 5, 6, 8]), z = zaehlerZu(n);
    const teil = R.g === "klasse" ? zufall(Math.ceil(18 / n), Math.floor(32 / n)) : zufall(4, 25);
    const T = teil * z, G = teil * n;
    return {
      html: `<p>${R.satz(z, n, T)}</p>`, bild: streifen([{ n, k: z, t: String(T) }]), geschichte: "rueck-" + R.g,
      felder: [F("ganz", R.label, G, [
        { wert: (T / n) * z, text: `So rechnest du ${BR(z, n)} <b>von</b> ${T}. Hier sind ${T} aber schon der Teil. Gesucht ist das Ganze.` },
        { wert: T * n, text: `Erst durch den Zähler ${z} teilen: ${T} gehören zu ${z} Teilen.` },
        { wert: teil, text: `Das ist ein Teil, also ${BR(1, n)}. Das Ganze hat ${n} solche Teile.` }])],
      tipps: [`${T} gehören zu ${z} Teilen. Wie viel ist ein Teil?`, `Ein Teil: ${T} : ${z} = ${teil}. Das Ganze hat ${n} Teile.`],
      loesung: rechenweg([[`${T} : ${z} = ${teil}`, `ein Teil (${BR(1, n)})`], [`${teil} · ${n} = <b>${G}</b>`, `das Ganze (${BR(n, n)})`]]),
      sok: { v: "rueck", n, z, T, g: R.g },
    };
  },
});

/* ---------- 2 · Kürzen und Erweitern ---------- */
STATIONEN.push({
  id: "b-kuerzen", titel: "Kürzen und Erweitern", ziel: 6,
  vor: [
    { t: `<span class="m">${BR(3, 4)}</span> und <span class="m">${BR(6, 8)}</span> sind gleich groß. Unten ist jeder Teil nur halbiert: doppelt so viele Teile, doppelt so viele gefärbt.`,
      v: () => streifen([{ n: 4, k: 3, t: "3/4" }, { n: 8, k: 6, t: "6/8", f: "fb" }]) },
    { t: `<b>Erweitern</b>: Zähler und Nenner mit derselben Zahl malnehmen. <span class="m">${BR(3, 4)} = ${BR("3 · 2", "4 · 2")} = ${BR(6, 8)}</span>. Der Wert bleibt gleich.`,
      v: () => streifen([{ n: 4, k: 3, t: "3/4" }, { n: 12, k: 9, t: "9/12", f: "fb" }]),
      f: { q: `${BR(3, 5)} = ?/20`, o: [
        { t: "12", ok: true, w: "5 · 4 = 20, also auch 3 · 4 = 12." },
        { t: "18", w: "Du hast 15 addiert. Erweitern heißt <b>malnehmen</b>: Der Nenner wurde mit 4 malgenommen." },
        { t: "4", w: "4 ist die Erweiterungszahl. Nimm den Zähler 3 damit mal." }] } },
    { t: `<b>Kürzen</b> ist das Umgekehrte: Zähler und Nenner durch dieselbe Zahl teilen. <span class="m">${BR(6, 8)} = ${BR("6 : 2", "8 : 2")} = ${BR(3, 4)}</span>. Die Teile werden gröber.`,
      v: () => streifen([{ n: 8, k: 6, t: "6/8", f: "fb" }, { n: 4, k: 3, t: "3/4" }]) },
    { t: `<b>Vollständig gekürzt</b> ist ein Bruch, wenn Zähler und Nenner keinen gemeinsamen Teiler mehr haben. Am schnellsten geht es mit dem größten gemeinsamen Teiler.`,
      v: () => streifen([{ n: 24, k: 18, t: "18/24", f: "fb" }, { n: 4, k: 3, t: "3/4" }]),
      f: { q: `Kürze ${BR(18, 24)} vollständig.`, o: [
        { t: "3/4", ok: true, w: "18 und 24 sind beide durch 6 teilbar: 18 : 6 = 3, 24 : 6 = 4." },
        { t: "9/12", w: "Richtig gekürzt, aber noch nicht fertig: 9 und 12 sind beide durch 3 teilbar." },
        { t: "6/8", w: "Auch das geht noch weiter: 6 und 8 sind beide gerade." }] } },
  ],
  merke: `Erweitern: oben und unten <b>mal</b> dieselbe Zahl. Kürzen: oben und unten <b>durch</b> dieselbe Zahl. Der Wert ändert sich nicht.`,
  stolper: `Nie etwas addieren oder abziehen: ${BR(3, 5)} und ${BR(4, 6)} sind <b>nicht</b> gleich groß.`,
  neu() {
    const g = wahl(["erw-z", "erw-z", "erw-n", "kuerzen", "kuerzen", "kuerzen", "gleich"]);
    if (g === "erw-z" || g === "erw-n") {
      const b = zufall(2, 10), a = zaehlerZu(b), f = zufall(2, 9), N = b * f, Z = a * f;
      const fehlt = g === "erw-z" ? "z" : "n";
      const links = BR(a, b), rechts = fehlt === "z" ? BR("?", N) : BR(Z, "?");
      const w = fehlt === "z" ? Z : N;
      const fallen = fehlt === "z"
        ? [{ wert: a + N - b, text: `Du hast addiert. Erweitern heißt malnehmen: ${b} · ${f} = ${N}, also auch den Zähler mal ${f}.` },
           { wert: f, text: `${f} ist die Erweiterungszahl. Nimm den Zähler ${a} damit mal.` }]
        : [{ wert: b + Z - a, text: `Du hast addiert. Erweitern heißt malnehmen: ${a} · ${f} = ${Z}, also auch den Nenner mal ${f}.` },
           { wert: f, text: `${f} ist die Erweiterungszahl. Nimm den Nenner ${b} damit mal.` }];
      return {
        html: `<p>Erweitere und ergänze die fehlende Zahl.</p>${gl(`${links} = ${rechts}`)}`, geschichte: "erweitern-" + fehlt,
        felder: [F("fehlt", fehlt === "z" ? "fehlender Zähler" : "fehlender Nenner", w, fallen)],
        tipps: [fehlt === "z" ? `Womit wurde der Nenner malgenommen? ${b} · ? = ${N}` : `Womit wurde der Zähler malgenommen? ${a} · ? = ${Z}`, `Mit ${f} erweitert: ${fehlt === "z" ? `${a} · ${f}` : `${b} · ${f}`} = ?`],
        loesung: `${BR(a, b)} = ${BR(`${a} · ${f}`, `${b} · ${f}`)} = ${BR(Z, N)}: Die fehlende Zahl ist <b>${w}</b>.`,
        sok: { v: "erweitern", fehlt, a, b, f },
      };
    }
    if (g === "kuerzen") {
      const q = zufall(2, 12), p = zaehlerZu(q) + (Math.random() < 0.15 ? q : 0);
      const t = wahl([2, 3, 4, 4, 5, 6, 6, 8, 9, 10, 12]);
      const Z = p * t, N = q * t;
      const echt = [...Array(t).keys()].filter((d) => d > 1 && d < t && t % d === 0);
      const d = echt.length ? wahl(echt) : 0;
      const halbZ = d ? Z / d : 0, halbN = d ? N / d : 0;
      const zuWenig = d ? `Da geht noch mehr: ${halbZ} und ${halbN} haben noch den gemeinsamen Teiler ${t / d}.` : "";
      return {
        html: `<p>Kürze vollständig.</p>${gl(BR(Z, N))}`, geschichte: "kuerzen-" + (d ? "zwei" : "eins"),
        felder: [
          { ...F("z", "Zähler", p, d ? [{ wert: halbZ, text: zuWenig }] : []), art: "n" },
          { ...F("n", "Nenner", q, d ? [{ wert: halbN, text: zuWenig }] : []), art: "n" }],
        tipps: [`Welche Zahl teilt ${Z} und ${N}? Probiere 2, 3, 5 …`, `Der größte gemeinsame Teiler von ${Z} und ${N} ist ${t}.`],
        loesung: `${BR(Z, N)} = ${BR(`${Z} : ${t}`, `${N} : ${t}`)} = <b>${BR(p, q)}</b>${d ? `<br><span class="klein leise">Auch in Schritten: erst durch ${d}, dann durch ${t / d}.</span>` : ""}`,
        sok: { v: "kuerzen", Z, N, t, p, q, d },
      };
    }
    const b = zufall(3, 9), a = zaehlerZu(b), f = zufall(2, 5);
    let f2; do f2 = zufall(2, 5); while (f2 === f);
    const kand = [
      { o: BR(a * f, b * f), ok: true },
      { o: BR(a + f, b + f), w: `Zu Zähler und Nenner dieselbe Zahl <b>addieren</b> verändert den Wert. Erweitern heißt malnehmen.` },
      { o: BR(a * f, b * f2), w: `Zähler und Nenner wurden mit <b>verschiedenen</b> Zahlen malgenommen: ${f} und ${f2}.` },
      { o: BR(b * f, a * f), w: `Zähler und Nenner sind vertauscht.` },
    ].filter((k, i, arr) => arr.findIndex((x) => x.o === k.o) === i);
    const opt = mischen(kand.slice());
    return {
      html: `<p>Welcher Bruch ist genauso groß wie ${BR(a, b)}?</p>`, geschichte: "gleich",
      felder: [],
      auswahl: { label: "Gleich groß ist", optionen: opt.map((k) => k.o), richtig: opt.findIndex((k) => k.ok), falsch: (i) => opt[i].w },
      tipps: [`Gleich groß heißt: erweitert oder gekürzt, oben und unten mit derselben Zahl.`, `Prüfe bei jedem Bruch: Wurden Zähler und Nenner mit derselben Zahl malgenommen?`],
      loesung: `${BR(a, b)} = ${BR(`${a} · ${f}`, `${b} · ${f}`)} = <b>${BR(a * f, b * f)}</b>`,
      sok: { v: "gleich", a, b, f, f2, opt: opt.map((k) => k.o), ok: opt.findIndex((k) => k.ok), w: opt.map((k) => k.w || "") },
    };
  },
});

/* ---------- 3 · Vergleichen ---------- */
const KONTEXT_V = [
  { g: "pizza", satz: (A, B, x, y) => `${A} isst ${x} seiner Pizza, ${B} ${y} ihrer gleich großen Pizza. Wer hat mehr gegessen?`, namen: [["Tom", "Lea"], ["Ali", "Mia"], ["Jan", "Ida"]] },
  { g: "saft", satz: (A, B, x, y) => `In ${A}s Flasche sind noch ${x} Liter Saft, in ${B}s Flasche ${y} Liter. Wer hat mehr Saft?`, namen: [["Paul", "Emma"], ["Noah", "Lina"]] },
  { g: "weg", satz: (A, B, x, y) => `${A} wohnt ${x} km von der Schule entfernt, ${B} ${y} km. Wer hat den längeren Schulweg?`, namen: [["Finn", "Sara"], ["Luis", "Nele"]] },
];
STATIONEN.push({
  id: "b-vergleich", titel: "Brüche vergleichen", ziel: 5,
  vor: [
    { t: `Gleicher Nenner: Die Teile sind gleich groß. Mehr Teile heißt mehr. <span class="m">${BR(3, 7)} &lt; ${BR(5, 7)}</span>.`,
      v: () => streifen([{ n: 7, k: 3, t: "3/7" }, { n: 7, k: 5, t: "5/7", f: "fb" }]) },
    { t: `Gleicher Zähler: Gleich viele Teile, aber Fünftel sind kleiner als Viertel. <span class="m">${BR(3, 4)} &gt; ${BR(3, 5)}</span>.`,
      v: () => streifen([{ n: 4, k: 3, t: "3/4" }, { n: 5, k: 3, t: "3/5", f: "fb" }]),
      f: { q: `Was ist größer: ${BR(2, 9)} oder ${BR(2, 7)}?`, o: [
        { t: "2/7", ok: true, w: "Siebtel sind größer als Neuntel. Bei gleichem Zähler gewinnt der kleinere Nenner." },
        { t: "2/9", w: "Neun ist mehr als sieben, aber Neuntel sind <b>kleinere</b> Teile als Siebtel." },
        { t: "beide gleich", w: "Beide haben 2 Teile, aber verschieden große." }] } },
    { t: `Sonst: <b>gleichnamig machen</b>. Für <span class="m">${BR(2, 3)}</span> und <span class="m">${BR(3, 5)}</span> passt der Nenner 15: <span class="m">${BR(10, 15)}</span> und <span class="m">${BR(9, 15)}</span>. Also ist <span class="m">${BR(2, 3)}</span> größer.`,
      v: () => streifen([{ n: 15, k: 10, t: "2/3" }, { n: 15, k: 9, t: "3/5", f: "fb" }]) },
    { t: `Der kleinste gemeinsame Nenner ist das kleinste gemeinsame Vielfache der Nenner: Vielfache von 6 sind 6, 12, 18 …, von 4 sind 4, 8, 12 … Also 12.`,
      v: () => streifen([{ n: 12, k: 10, t: "5/6" }, { n: 12, k: 9, t: "3/4", f: "fb" }]),
      f: { q: `Was ist größer: ${BR(5, 6)} oder ${BR(3, 4)}?`, o: [
        { t: "5/6", ok: true, w: "Gleichnamig: 10/12 und 9/12." },
        { t: "3/4", w: "Mach beide zu Zwölfteln: 5/6 = 10/12, 3/4 = 9/12." },
        { t: "beide gleich", w: "Beiden fehlt ein Teil zum Ganzen, aber verschieden große Teile: 10/12 und 9/12." }] } },
  ],
  merke: `Erst gleichnamig machen, dann die Zähler vergleichen. Bei gleichem Zähler gilt: kleinerer Nenner, größerer Bruch.`,
  stolper: `Ein größerer Nenner heißt <b>kleinere</b> Teile. ${BR(1, 8)} ist weniger als ${BR(1, 5)}.`,
  neu() {
    const g = wahl(["anders", "anders", "anders", "nenner", "zaehler", "drei", "kontext", "kontext"]);
    let br2;
    if (g === "nenner") { const n = zufall(5, 12); let x, y; do { x = zufall(1, n - 1); y = zufall(1, n - 1); } while (x === y); br2 = [[x, n], [y, n]]; }
    else if (g === "zaehler") { const z = zufall(2, 7); let m, n; do { m = zufall(z + 1, 12); n = zufall(z + 1, 12); } while (m === n); br2 = [[z, m], [z, n]]; }
    else {
      const anz = g === "drei" ? 3 : 2;
      let ok = false;
      while (!ok) {
        br2 = [];
        for (let i = 0; i < anz; i++) { const n = zufall(2, 12); br2.push([zaehlerZu(n), n]); }
        const H = br2.reduce((h, [, n]) => kgv(h, n), 1);
        const werte = br2.map(([z, n]) => z / n);
        ok = H <= 60 && new Set(br2.map(([, n]) => n)).size === anz && new Set(werte.map((w) => w.toFixed(6))).size === anz;
      }
    }
    const H = br2.reduce((h, [, n]) => kgv(h, n), 1);
    const gn = br2.map(([z, n]) => [z * (H / n), H]);
    const werte = br2.map(([z, n]) => z / n);
    const gross = werte.indexOf(Math.max(...werte));
    const gnText = br2.map(([z, n], i) => `${BR(z, n)} = ${BR(gn[i][0], H)}`).join(", ");
    const felder = g === "anders" || g === "kontext" || g === "drei"
      ? [{ ...F("hn", "kleinster gemeinsamer Nenner", H, [
          { wert: br2.reduce((p, [, n]) => p * n, 1), text: `Das ist ein gemeinsamer Nenner, aber nicht der kleinste. Es geht schon mit ${H}.` },
          { wert: br2.reduce((p, [, n]) => p + n, 0), text: "Die Nenner zu addieren hilft nicht. Gesucht ist eine Zahl, in der beide Nenner aufgehen." }]), art: "n" }]
      : [];
    if (g === "drei") {
      const opt = br2.map(([z, n]) => BR(z, n));
      return {
        html: `<p>Welcher Bruch ist am größten?</p>${gl(opt.join(" &nbsp; "))}`, geschichte: "drei", felder,
        auswahl: { label: "Am größten ist", optionen: opt, richtig: gross, falsch: () => `Mach alle gleichnamig: ${gnText}. Dann vergleiche die Zähler.` },
        tipps: [`Ein Nenner, in dem ${br2.map(([, n]) => n).join(", ")} aufgehen: ${H}.`, gnText],
        loesung: `${gnText}. Am größten ist <b>${BR(...br2[gross])}</b>.`,
        sok: { v: "drei", br: br2, H },
      };
    }
    const [p, q] = br2[0], [r, s] = br2[1];
    let html, optionen, geschichte = g;
    if (g === "kontext") {
      const K = wahl(KONTEXT_V), [A, B] = wahl(K.namen);
      html = `<p>${K.satz(A, B, BR(p, q), BR(r, s))}</p>`; optionen = [A, B, "Beide gleich viel"]; geschichte = "kontext-" + K.g;
    } else {
      html = `<p>Vergleiche die beiden Brüche.</p>${gl(`${BR(p, q)} &nbsp; ? &nbsp; ${BR(r, s)}`)}`;
      optionen = [`${BR(p, q)} ist größer`, `${BR(r, s)} ist größer`, "Beide sind gleich groß"];
    }
    const falsch = (i) => {
      if (i === 2) return `Gleichnamig gemacht stehen dort ${BR(gn[0][0], H)} und ${BR(gn[1][0], H)}: verschiedene Zähler.`;
      if (g === "zaehler") return `Gleich viele Teile, aber ${q < s ? `${tel(q)} sind größer als ${tel(s)}` : `${tel(s)} sind größer als ${tel(q)}`}. Kleinerer Nenner, größere Teile.`;
      if (g === "nenner") return `Gleiche Nenner, gleich große Teile: Mehr Teile sind mehr. ${Math.max(p, r)} ist mehr als ${Math.min(p, r)}.`;
      return `Mach beide gleichnamig: ${gnText}. Jetzt vergleiche die Zähler.`;
    };
    return {
      html, geschichte, felder,
      auswahl: { label: g === "kontext" ? "Mehr hat" : "Vergleich", optionen, richtig: gross, falsch },
      tipps: g === "nenner" ? [`Gleicher Nenner: Die Teile sind gleich groß.`, `Vergleiche nur die Zähler.`]
        : g === "zaehler" ? [`Gleicher Zähler: Welche Teile sind größer, ${tel(q)} oder ${tel(s)}?`, `Je kleiner der Nenner, desto größer die Teile.`]
          : [`Suche einen Nenner, in dem ${q} und ${s} beide aufgehen: ${H}.`, gnText],
      loesung: g === "nenner" ? `Gleicher Nenner ${q}: ${Math.max(p, r)} Teile sind mehr als ${Math.min(p, r)} Teile. Also ist <b>${BR(...br2[gross])}</b> größer.`
        : g === "zaehler" ? `Je ${p} Teile, aber ${tel(Math.min(q, s))} sind größer als ${tel(Math.max(q, s))}. Also ist <b>${BR(...br2[gross])}</b> größer.`
          : `${gnText}. Also ist <b>${BR(...br2[gross])}</b> größer.`,
      sok: { v: g === "kontext" ? "anders" : g, br: br2, H, namen: g === "kontext" ? optionen.slice(0, 2) : null },
    };
  },
});

/* ---------- 4 · Plus und Minus ---------- */
const KONTEXT_P = [
  { g: "saft", plus: (x, y) => `In einem Krug sind ${x} Liter Saft. Du gießt ${y} Liter dazu. Wie viel Liter sind jetzt im Krug?`,
    minus: (x, y) => `In einem Krug sind ${x} Liter Saft. Du gießt ${y} Liter ins Glas. Wie viel Liter bleiben im Krug?`, label: "Liter (als Bruch)" },
  { g: "weg", plus: (x, y) => `Pia läuft ${x} km zum Bäcker und dann noch ${y} km zur Schule. Wie lang ist ihr Weg insgesamt?`,
    minus: (x, y) => `Der Weg zum Freibad ist ${x} km lang. ${y} km hat Pia schon geschafft. Wie weit ist es noch?`, label: "Kilometer (als Bruch)" },
  { g: "zeit", plus: (x, y) => `Tim liest ${x} Stunde und spielt danach ${y} Stunde Klavier. Wie lange ist das zusammen?`,
    minus: (x, y) => `Bis zum Film ist noch ${x} Stunde Zeit. ${y} Stunde braucht Tim für die Hausaufgaben. Wie viel Zeit bleibt dann?`, label: "Stunden (als Bruch)" },
];
STATIONEN.push({
  id: "b-plus", titel: "Addieren und subtrahieren", ziel: 6,
  vor: [
    { t: `Gleicher Nenner: Siebtel zählt man wie Äpfel. <span class="m">${BR(2, 7)} + ${BR(3, 7)} = ${BR(5, 7)}</span>. Der Nenner bleibt, denn die Teile bleiben Siebtel.`,
      v: () => streifen([{ n: 7, k: 2, t: "2/7" }, { n: 7, k: 3, ab: 2, t: "3/7", f: "fb" }]),
      f: { q: `${BR(2, 7)} + ${BR(3, 7)} = ?`, o: [
        { t: "5/7", ok: true, w: "Zwei Siebtel und drei Siebtel sind fünf Siebtel." },
        { t: "5/14", w: "Die Nenner werden nicht addiert. Aus Siebteln werden keine Vierzehntel." }] } },
    { t: `Verschiedene Nenner: erst <b>gleichnamig machen</b>. <span class="m">${BR(1, 2)} + ${BR(1, 3)} = ${BR(3, 6)} + ${BR(2, 6)} = ${BR(5, 6)}</span>.`,
      v: () => streifen([{ n: 6, k: 3, t: "1/2" }, { n: 6, k: 2, ab: 3, t: "1/3", f: "fb" }]) },
    { t: `Am Ende kürzen, wenn es geht: <span class="m">${BR(1, 4)} + ${BR(1, 12)} = ${BR(3, 12)} + ${BR(1, 12)} = ${BR(4, 12)} = ${BR(1, 3)}</span>.`,
      v: () => streifen([{ n: 12, k: 4, t: "4/12" }, { n: 3, k: 1, t: "1/3", f: "fb" }]) },
    { t: `Minus geht genauso: <span class="m">${BR(3, 4)} − ${BR(1, 6)} = ${BR(9, 12)} − ${BR(2, 12)} = ${BR(7, 12)}</span>.`,
      v: () => streifen([{ n: 12, k: 9, t: "3/4" }, { n: 12, k: 7, t: "7/12", f: "fb" }]),
      f: { q: `${BR(2, 3)} − ${BR(1, 4)} = ?`, o: [
        { t: "5/12", ok: true, w: "8/12 − 3/12 = 5/12." },
        { t: "1/1 = 1", w: "Zähler minus Zähler, Nenner minus Nenner geht nicht: 2 − 1 und 3 − 4 ergibt keinen Sinn. Erst gleichnamig machen." },
        { t: "1/12", w: "Beim Gleichnamigmachen muss der Zähler mitwachsen: 2/3 = 8/12, 1/4 = 3/12." }] } },
  ],
  merke: `Gleichnamig machen, dann nur die <b>Zähler</b> addieren oder subtrahieren. Der Nenner bleibt. Zum Schluss kürzen.`,
  stolper: `Nie die Nenner addieren: ${BR(1, 2)} + ${BR(1, 2)} ist ein Ganzes, nicht ${BR(2, 4)}.`,
  neu() {
    const g = wahl(["rein", "rein", "rein", "gleich", "eins", "kontext", "kontext"]);
    let p, q, r, s, op = Math.random() < 0.5 ? "+" : "−";
    if (g === "eins") { op = "−"; p = zufall(1, 3); q = 1; s = zufall(2, 12); r = zaehlerZu(s); }
    else {
      let ok = false;
      while (!ok) {
        q = zufall(2, 12); s = g === "gleich" ? q : zufall(2, 12);
        p = zaehlerZu(q); r = zaehlerZu(s);
        if (g === "gleich") { p = zufall(1, q - 1); r = zufall(1, q - 1); }
        const H = kgv(q, s);
        ok = H <= (g === "kontext" ? 24 : 48) && (g === "gleich" || q !== s) && (op === "+" || p / q > r / s) && (g !== "gleich" || p !== r);
      }
    }
    const H = kgv(q, s), pz = p * (H / q), rz = r * (H / s), ez = op === "+" ? pz + rz : pz - rz, w = ez / H;
    const A = q === 1 ? String(p) : BR(p, q), B = BR(r, s);
    let html, label = LABEL, geschichte = g;
    if (g === "kontext") {
      const K = wahl(KONTEXT_P);
      html = `<p>${op === "+" ? K.plus(A, B) : K.minus(A, B)}</p>`; label = K.label; geschichte = "kontext-" + K.g;
    } else html = `<p>Rechne aus und kürze, wenn es geht.</p>${gl(`${A} ${op} ${B}`)}`;
    const fallen = g === "eins"
      ? [{ wert: (p - r) / s, text: `Schreib ${p} als Bruch mit dem Nenner ${s}: ${p} = ${BR(p * s, s)}.` },
         { wert: (p * s + r) / s, text: "Achte auf das Rechenzeichen: Hier wird subtrahiert." }]
      : [{ wert: op === "+" ? (p + r) / (q + s) : (q - s > 0 ? (p - r) / (q - s) : NaN), text: "Die Nenner werden nicht addiert oder subtrahiert. Erst gleichnamig machen, dann nur die Zähler rechnen." },
         { wert: (op === "+" ? p + r : p - r) / H, text: `Beim Gleichnamigmachen muss der Zähler mitwachsen: ${A} = ${BR(pz, H)}, ${B} = ${BR(rz, H)}.` },
         { wert: op === "+" ? (pz - rz) / H : (pz + rz) / H, text: `Achte auf das Rechenzeichen: Hier wird ${op === "+" ? "addiert" : "subtrahiert"}.` }];
    const zeilen = [];
    if (H !== q || H !== s) zeilen.push([`${A} ${op} ${B} = ${BR(pz, H)} ${op} ${BR(rz, H)}`, q === 1 ? `${p} = ${BR(p * s, s)}` : `gemeinsamer Nenner ${H}`]);
    zeilen.push([`= <b>${ergebnis(ez, H)}</b>`, ggt(ez, H) > 1 ? "Zähler rechnen, kürzen" : "Zähler rechnen"]);
    return {
      html, geschichte,
      felder: [F("erg", label, w, fallen)],
      tipps: [H !== q || H !== s ? `Gemeinsamer Nenner: ${H}.` : `Die Nenner sind schon gleich.`, `${A} = ${BR(pz, H)}, ${B} = ${BR(rz, H)}. Jetzt die Zähler rechnen.`],
      loesung: rechenweg(zeilen),
      sok: { v: g === "eins" ? "eins" : "plus", p, q, r, s, op, H, kontext: g === "kontext" },
    };
  },
});

/* ---------- 5 · Mal und Geteilt ---------- */
const KONTEXT_M = [
  { g: "saft", satz: (x, y) => `In einer Flasche sind ${y} Liter Saft. ${x} davon trinkst du. Wie viel Liter sind das?`, label: "Liter (als Bruch)" },
  { g: "garten", satz: (x, y) => `${y} des Gartens sind Rasen. Auf ${x} des Rasens spielen die Kinder. Welcher Anteil des Gartens ist das?`, label: "Anteil am Garten (als Bruch)" },
  { g: "kuchen", satz: (x, y) => `Vom Kuchen ist noch ${y} übrig. Ben isst ${x} davon. Welchen Anteil des ganzen Kuchens isst Ben?`, label: "Anteil am Kuchen (als Bruch)" },
];
STATIONEN.push({
  id: "b-mal", titel: "Multiplizieren und dividieren", ziel: 6,
  vor: [
    { t: `Bruch mal Zahl: <span class="m">3 · ${BR(2, 7)}</span> sind dreimal zwei Siebtel, also <span class="m">${BR(6, 7)}</span>. Nur der Zähler wird malgenommen.`,
      v: () => streifen([{ n: 7, k: 2, t: "2/7" }, { n: 7, k: 6, t: "3 · 2/7", f: "fb" }], { links: 80 }) },
    { t: `Bruch mal Bruch: <b>Zähler mal Zähler, Nenner mal Nenner</b>. <span class="m">${BR(2, 3)} · ${BR(4, 5)} = ${BR("2 · 4", "3 · 5")} = ${BR(8, 15)}</span>. Im Bild: 8 von 15 Kästchen sind doppelt gefärbt.`,
      v: () => flaechenModell(2, 3, 4, 5),
      f: { q: `${BR(3, 4)} · ${BR(2, 5)} = ?`, o: [
        { t: "3/10", ok: true, w: "3 · 2 = 6, 4 · 5 = 20, und 6/20 = 3/10." },
        { t: "5/9", w: "Das ist addiert, Zähler plus Zähler und Nenner plus Nenner. Beim Malnehmen gilt: mal und mal." },
        { t: "6/5", w: "Auch der Nenner wird malgenommen: 4 · 5 = 20." }] } },
    { t: `„von“ heißt mal: <span class="m">${BR(3, 4)}</span> von <span class="m">${BR(2, 3)}</span> Liter sind <span class="m">${BR(3, 4)} · ${BR(2, 3)} = ${BR(6, 12)} = ${BR(1, 2)}</span> Liter. Vorher kürzen spart Arbeit.`,
      v: () => flaechenModell(3, 4, 2, 3) },
    { t: `Geteilt durch einen Bruch: mit dem <b>Kehrbruch</b> malnehmen. Der Kehrbruch von <span class="m">${BR(4, 5)}</span> ist <span class="m">${BR(5, 4)}</span>. <span class="m">${BR(2, 3)} : ${BR(4, 5)} = ${BR(2, 3)} · ${BR(5, 4)} = ${BR(10, 12)} = ${BR(5, 6)}</span>.`,
      v: () => streifen([{ n: 12, k: 8, t: "2/3" }, { n: 15, k: 12, t: "4/5", f: "fb" }]),
      f: { q: `${BR(3, 4)} : ${BR(1, 2)} = ?`, o: [
        { t: "3/2", ok: true, w: "3/4 · 2/1 = 6/4 = 3/2. Ein Halbes passt anderthalbmal in drei Viertel." },
        { t: "3/8", w: "Das ist mal gerechnet. Beim Teilen mit dem <b>Kehrbruch</b> malnehmen." },
        { t: "2/3", w: "Umgedreht wird der Bruch, <b>durch</b> den du teilst, also 1/2 → 2/1." }] } },
  ],
  merke: `Mal: Zähler · Zähler, Nenner · Nenner. Geteilt: mit dem Kehrbruch malnehmen. Vorher kürzen, wenn es geht.`,
  stolper: `Bei Zahl mal Bruch nur den Zähler malnehmen: 3 · ${BR(2, 7)} = ${BR(6, 7)}, nicht ${BR(6, 21)}.`,
  neu() {
    const g = wahl(["zahl", "bruch", "bruch", "geteilt", "geteilt", "durchzahl", "von"]);
    const bruch = (max) => { const n = zufall(2, max); return [zaehlerZu(n), n]; };
    if (g === "zahl" || g === "durchzahl") {
      const [p, q] = bruch(9), n = zufall(2, 9);
      const w = g === "zahl" ? (n * p) / q : p / (q * n);
      const html = g === "zahl" ? `${n} · ${BR(p, q)}` : `${BR(p, q)} : ${n}`;
      const fallen = g === "zahl"
        ? [{ wert: p / q, text: `Du hast Zähler und Nenner mit ${n} malgenommen. Das ist Erweitern, der Wert bleibt gleich. Nur der Zähler wird mal ${n} genommen.` },
           { wert: p / (q * n), text: `Nenner mal ${n} macht den Bruch kleiner. Das wäre geteilt durch ${n}.` }]
        : [{ wert: (p * n) / q, text: `Das ist mal ${n}. Teilen durch ${n} macht den Bruch kleiner: Nenner mal ${n}.` },
           { wert: p / q, text: `Du hast Zähler und Nenner mit ${n} malgenommen. Das ist nur Erweitern.` }];
      return {
        html: `<p>Rechne aus und kürze, wenn es geht.</p>${gl(html)}`, geschichte: g,
        felder: [F("erg", LABEL, w, fallen)],
        tipps: g === "zahl" ? [`${n} · ${BR(p, q)} heißt: ${n}-mal ${BR(p, q)}.`, `Nur den Zähler malnehmen: ${BR(`${n} · ${p}`, q)}.`]
          : [`Jeder Teil wird noch einmal in ${n} Stücke zerlegt.`, `Den Nenner mit ${n} malnehmen: ${BR(p, `${q} · ${n}`)}.`],
        loesung: rechenweg([[g === "zahl" ? `${n} · ${BR(p, q)} = ${BR(`${n} · ${p}`, q)}` : `${BR(p, q)} : ${n} = ${BR(p, `${q} · ${n}`)}`, ""],
          [`= <b>${g === "zahl" ? ergebnis(n * p, q) : ergebnis(p, q * n)}</b>`, ""]]),
        sok: { v: g, p, q, n },
      };
    }
    const [p, q] = bruch(9);
    let [r, s] = bruch(9);
    while (p * s === r * q) [r, s] = bruch(9);
    const geteilt = g === "geteilt";
    const ez = geteilt ? p * s : p * r, en = geteilt ? q * r : q * s, w = ez / en;
    const fallen = geteilt
      ? [{ wert: (p * r) / (q * s), text: `Das ist mal gerechnet. Beim Teilen mit dem <b>Kehrbruch</b> von ${BR(r, s)} malnehmen, also mit ${BR(s, r)}.` },
         { wert: (q * r) / (p * s), text: `Umgedreht wird der Bruch, <b>durch</b> den du teilst: ${BR(r, s)} wird zu ${BR(s, r)}. ${BR(p, q)} bleibt.` }]
      : [{ wert: (p + r) / (q + s), text: "Das ist addiert. Beim Malnehmen gilt: Zähler mal Zähler, Nenner mal Nenner." },
         { wert: (p * s + r * q) / (q * s), text: "Das ist die Summe der beiden Brüche. Gefragt ist das Produkt." },
         { wert: (p * r) / q, text: `Auch der Nenner wird malgenommen: ${q} · ${s}.` }];
    let html, label = LABEL, geschichte = g;
    if (g === "von") {
      const K = wahl(KONTEXT_M);
      html = `<p>${K.satz(BR(p, q), BR(r, s))}</p>`; label = K.label; geschichte = "von-" + K.g;
    } else html = `<p>Rechne aus und kürze, wenn es geht.</p>${gl(`${BR(p, q)} ${geteilt ? ":" : "·"} ${BR(r, s)}`)}`;
    const zeilen = geteilt
      ? [[`${BR(p, q)} : ${BR(r, s)} = ${BR(p, q)} · ${BR(s, r)}`, "Kehrbruch"], [`= ${BR(`${p} · ${s}`, `${q} · ${r}`)}`, ""], [`= <b>${ergebnis(ez, en)}</b>`, ""]]
      : [[`${BR(p, q)} · ${BR(r, s)} = ${BR(`${p} · ${r}`, `${q} · ${s}`)}`, g === "von" ? "„von“ heißt mal" : ""], [`= <b>${ergebnis(ez, en)}</b>`, ""]];
    return {
      html, geschichte, felder: [F("erg", label, w, fallen)],
      bild: g === "von" || (g === "bruch" && q * s <= 48) ? flaechenModell(p, q, r, s) : undefined,
      tipps: geteilt ? [`Teilen durch ${BR(r, s)} heißt malnehmen mit dem Kehrbruch ${BR(s, r)}.`, `${BR(p, q)} · ${BR(s, r)} = ${BR(`${p} · ${s}`, `${q} · ${r}`)}`]
        : [g === "von" ? `„von“ heißt mal: ${BR(p, q)} · ${BR(r, s)}.` : `Zähler mal Zähler, Nenner mal Nenner.`, `${BR(`${p} · ${r}`, `${q} · ${s}`)} = ?`],
      loesung: rechenweg(zeilen),
      sok: { v: geteilt ? "geteilt" : "mal", p, q, r, s, von: g === "von" },
    };
  },
});

/* ---------- 6 · Mix ---------- */
STATIONEN.push({
  id: "b-mix", titel: "Gemischte Aufgaben", ziel: 8,
  merke: `Erst klären, was gefragt ist: ein Anteil, ein Vergleich, eine Rechnung? Bei Plus und Minus gleichnamig machen, bei Mal und Geteilt nicht.`,
  stolper: `Plus braucht gleiche Nenner, Mal nicht. Wer bei ${BR(1, 2)} · ${BR(1, 3)} erst gleichnamig macht, rechnet nur mehr.`,
  neu() {
    const quelle = wahl(["b-anteil", "b-kuerzen", "b-vergleich", "b-plus", "b-plus", "b-mal", "b-mal"]);
    const a = STATIONEN.find((s) => s.id === quelle).neu();
    a.herkunft = quelle;
    return a;
  },
});
