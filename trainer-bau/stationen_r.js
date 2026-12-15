/* ============================================================
   4. Die Stationen · Rationale Zahlen (Klasse 7)
   Jede Station: id, titel, vor (Schritte, auf Wunsch mit Frage f),
   merke, stolper, neu() → Aufgabe, ziel (Serie richtig in Folge)
   Aufgabe: { html, bild?, geschichte, felder:[{id,label,wert,tol,art,fallen}],
              auswahl?, tipps:[html], loesung:html }
   Ergebnisse als Feldart "z" mit winziger Toleranz: nie als Prozent gelesen.
   ============================================================ */
const STATIONEN = [];

/* Zahlen mit echtem Minuszeichen und Komma; negative Zahlen in Klammern */
const zz = (x) => (x < -1e-12 ? "−" : "") + kz(Math.abs(x), 2);
const kl = (x) => (x < -1e-12 ? `(${zz(x)})` : zz(x));
const rd = (x) => Math.round(x * 1000) / 1000;
/* Fallen, die zufällig die Lösung treffen oder keinen Text haben, fallen weg */
const sieb = (wert, fallen) => fallen.filter((f) => f.text && Number.isFinite(f.wert) && Math.abs(f.wert - wert) > 1e-9).map((f) => ({ ...f, wert: rd(f.wert) }));
const Z = (wert, label, fallen = []) => ({ id: "x", label, wert: rd(wert), tol: 1e-6, art: "z", fallen: sieb(wert, fallen) });
const nichtNull = (a, b) => { let x; do x = zufall(a, b); while (x === 0); return x; };

/* Zahlengerade: von/bis, marken [{x,t,k}], pfeile [{von,bis,k,t,h}] */
function gerade(o) {
  const von = o.von, bis = o.bis, B = 380, L = 24, R = B - 26, Y = 70;
  const X = (x) => L + ((x - von) / (bis - von)) * (R - L);
  const schritt = o.schritt || 1, beschr = o.beschr || schritt;
  let s = `<svg class="fig" viewBox="0 0 ${B} 104" role="img" aria-label="Zahlengerade">`;
  s += `<line class="l" x1="${L - 10}" y1="${Y}" x2="${R + 12}" y2="${Y}"/><path class="pt" d="M${R + 18},${Y} l-10,-5 v10 z"/>`;
  for (let i = Math.ceil(von / schritt - 1e-9); i * schritt <= bis + 1e-9; i++) {
    const x = rd(i * schritt), gross = Math.abs(x / beschr - Math.round(x / beschr)) < 1e-9;
    s += `<line class="l" x1="${X(x)}" y1="${Y - (gross ? 6 : 3)}" x2="${X(x)}" y2="${Y + (gross ? 6 : 3)}"${x === 0 ? ' style="stroke-width:2.4"' : ""}/>`;
    if (gross) s += `<text x="${X(x)}" y="${Y + 23}" text-anchor="middle" class="${x === 0 ? "" : "tl"}">${zz(x)}</text>`;
  }
  for (const p of o.pfeile || []) {
    const x1 = X(p.von), x2 = X(p.bis), h = p.h || 30, m = (x1 + x2) / 2;
    s += `<path class="${p.k || "b"}" d="M${x1},${Y - 4} Q${m},${Y - 4 - 2 * h} ${x2},${Y - 4}"/>`;
    const r = x2 > x1 ? -1 : 1;
    s += `<path class="p${(p.k || "b") === "a" ? "a" : "b"}" d="M${x2},${Y - 4} l${r * 9},-7 l${r * 1},9 z"/>`;
    if (p.t) s += `<text x="${m}" y="${Y - 8 - h}" text-anchor="middle" class="t${p.k || "b"}">${p.t}</text>`;
  }
  for (const mk of o.marken || []) {
    s += `<circle cx="${X(mk.x)}" cy="${Y}" r="5" class="p${mk.k || "a"}"/>`;
    if (mk.t !== "") s += `<text x="${X(mk.x)}" y="${Y - 12}" text-anchor="middle" class="t${mk.k || "a"}">${mk.t ?? zz(mk.x)}</text>`;
  }
  return s + `</svg>`;
}

/* Zeilen als Bild (Rechenreihen, Regeln) */
function zeilenBild(zeilen, hervor = -1) {
  const h = 30 * zeilen.length + 16;
  let s = `<svg class="fig" viewBox="0 0 320 ${h}" role="img" aria-label="Rechenreihe">`;
  zeilen.forEach((z, i) => {
    if (i === hervor) s += `<rect x="20" y="${8 + 30 * i}" width="280" height="28" rx="6" class="fa"/>`;
    s += `<text x="160" y="${28 + 30 * i}" text-anchor="middle" style="font-size:17px" class="${i === hervor ? "ta" : ""}">${z}</text>`;
  });
  return s + `</svg>`;
}
function vzTafel(titel) {
  const z = [["", "+", "−"], ["+", "+", "−"], ["−", "−", "+"]];
  let s = `<svg class="fig" viewBox="0 0 240 150" role="img" aria-label="Vorzeichenregel" style="max-width:260px">`;
  s += `<text x="120" y="18" text-anchor="middle" class="tl">${titel}</text>`;
  z.forEach((zeile, r) => zeile.forEach((w, c) => {
    const x = 60 + c * 60, y = 30 + r * 38;
    if (r && c) s += `<rect x="${x - 26}" y="${y}" width="52" height="32" rx="6" class="${w === "+" ? "fb" : "fa"}"/>`;
    s += `<text x="${x}" y="${y + 23}" text-anchor="middle" style="font-size:20px;font-weight:700" class="${r && c ? (w === "+" ? "tb" : "ta") : "tl"}">${w}</text>`;
  }));
  return s + `</svg>`;
}

/* ---------- 1 · Zahlengerade ---------- */
STATIONEN.push({
  id: "r-gerade", titel: "Zahlengerade, Betrag, Abstand", ziel: 4,
  vor: [
    { t: `Links von der Null liegen die <b>negativen Zahlen</b>. Je weiter links eine Zahl liegt, desto <b>kleiner</b> ist sie.`,
      v: () => gerade({ von: -6, bis: 6, marken: [{ x: -5 }, { x: -2 }, { x: 3, k: "b" }] }),
      f: { q: "Welche Zahl ist kleiner: −5 oder −2?", o: [
        { t: "−5", ok: true, w: "−5 liegt weiter links." },
        { t: "−2", w: "5 ist zwar mehr als 2, aber −5 liegt weiter links und ist darum kleiner." }] } },
    { t: `Der <b>Betrag</b> ist der Abstand zur Null: <span class="m">|−4| = 4</span> und <span class="m">|4| = 4</span>. Die Zahlen −4 und 4 heißen <b>Gegenzahlen</b>.`,
      v: () => gerade({ von: -6, bis: 6, marken: [{ x: -4 }, { x: 4 }], pfeile: [{ von: 0, bis: -4, k: "a", t: "4", h: 22 }, { von: 0, bis: 4, k: "a", t: "4", h: 22 }] }) },
    { t: `<b>Abstand</b> zweier Zahlen: Von −3 bis 5 sind es 3 Schritte bis zur Null und 5 weiter, zusammen 8. Liegen beide auf derselben Seite, zieht man ab: Von −7 bis −2 sind es 5.`,
      v: () => gerade({ von: -8, bis: 6, marken: [{ x: -3 }, { x: 5 }], pfeile: [{ von: -3, bis: 5, t: "8" }] }),
      f: { q: "Wie groß ist der Abstand von −6 bis 2?", o: [
        { t: "8", ok: true, w: "6 Schritte bis zur Null, dann noch 2." },
        { t: "4", w: "6 − 2 wäre richtig, wenn beide auf derselben Seite der Null lägen. Hier liegt die Null dazwischen: 6 + 2." },
        { t: "−8", w: "Ein Abstand ist nie negativ." }] } },
    { t: `Auch Kommazahlen haben ihren Platz: −2,5 liegt genau zwischen −3 und −2. Und −0,4 ist größer als −0,45, denn −0,45 liegt ein kleines Stück weiter links.`,
      v: () => gerade({ von: -3, bis: 1, schritt: 0.1, beschr: 1, marken: [{ x: -2.5 }, { x: -0.45, k: "b", t: "" }, { x: -0.4, k: "b", t: "" }] }) },
  ],
  merke: `Links ist kleiner. Der <b>Betrag</b> |x| ist der Abstand zur Null. Der <b>Abstand</b> zweier Zahlen: liegt die Null dazwischen, Beträge addieren, sonst subtrahieren.`,
  stolper: `−8 ist kleiner als −3, obwohl 8 größer als 3 ist. Bei negativen Zahlen dreht sich der Vergleich um.`,
  neu() {
    const art = wahl(["vergleich", "vergleich", "abstand", "abstand", "schritt", "betrag"]);
    if (art === "vergleich") {
      let a, b;
      const typ = wahl(["ganz", "komma", "komma2"]);
      do {
        if (typ === "ganz") { a = -zufall(2, 19); b = -zufall(2, 19); }
        else if (typ === "komma") { a = -zufall(10, 60) / 10; b = -zufall(10, 60) / 10; }
        else { const g = zufall(1, 6); a = -(g + zufall(1, 9) / 10); b = -(g + zufall(1, 9) / 100 + zufall(0, 9) / 10); b = rd(b); }
      } while (a === b);
      const groesser = a > b ? 0 : 1;
      return {
        html: `<p>Welche der beiden Zahlen ist <b>größer</b>?</p><p class="gl">${zz(a)} &nbsp; oder &nbsp; ${zz(b)}</p>`,
        geschichte: "vergleich-" + typ,
        bild: gerade({ von: Math.floor(Math.min(a, b)) - 1, bis: 1, schritt: typ === "ganz" ? 1 : 0.5, beschr: typ === "ganz" ? (Math.min(a, b) < -10 ? 5 : 1) : 1, marken: [] }),
        felder: [],
        auswahl: { label: "Größer ist …", optionen: [zz(a), zz(b)], richtig: groesser,
          falsch: () => "Größer ist die Zahl, die weiter rechts liegt. Bei zwei negativen Zahlen ist das die mit dem <b>kleineren</b> Betrag." },
        tipps: [`Stell dir beide Zahlen auf der Zahlengeraden vor. Welche liegt näher an der Null?`, typ === "komma2" ? `Schreib beide mit gleich vielen Nachkommastellen: ${zz(a).replace(/,(\d)$/, ",$10")} und ${zz(b)}.` : `Bei negativen Zahlen ist die mit dem kleineren Betrag die größere.`],
        loesung: `${zz(Math.max(a, b))} ist größer, denn ${zz(Math.max(a, b))} liegt näher an der Null, also weiter rechts: ${zz(Math.min(a, b))} &lt; ${zz(Math.max(a, b))}.`,
        sok: { art: "vergleich", typ, a, b },
      };
    }
    if (art === "abstand") {
      const g = wahl([
        { n: "temp", f: (a, b) => `Nachts zeigt das Thermometer ${zz(a)} °C, mittags ${zz(b)} °C. Um wie viel Grad ist es wärmer geworden?`, l: "Unterschied in °C" },
        { n: "hoehe", f: (a, b) => `Ein Taucher schwimmt in ${zz(-a)} m Tiefe, also bei ${zz(a)} m. Über ihm kreist eine Möwe in ${zz(b)} m Höhe. Wie weit sind beide voneinander entfernt (senkrecht)?`, l: "Abstand in m" },
        { n: "konto", f: (a, b) => `Ein Konto steht bei ${zz(a)} €. Nach einer Einzahlung steht es bei ${zz(b)} €. Wie viel wurde eingezahlt?`, l: "Einzahlung in €" },
        { n: "rein", f: (a, b) => `Wie groß ist der Abstand von ${zz(a)} bis ${zz(b)} auf der Zahlengeraden?`, l: "Abstand" },
      ]);
      const beideNeg = g.n === "rein" && Math.random() < 0.35;
      const a = -zufall(3, g.n === "hoehe" ? 30 : 15);
      const b = beideNeg ? -zufall(1, -a - 1) : zufall(g.n === "konto" ? 10 : 1, g.n === "hoehe" ? 40 : 18);
      const d = b - a;
      return {
        html: `<p>${g.f(a, b)}</p>`, geschichte: "abstand-" + g.n,
        bild: gerade({ von: Math.min(a, 0) - 2, bis: Math.max(b, 0) + 2, schritt: d > 25 ? 5 : 1, beschr: d > 25 ? 10 : (d > 12 ? 5 : 1), marken: [{ x: a }, { x: b, k: "b" }] }),
        felder: [Z(d, g.l, [
          { wert: Math.abs(Math.abs(b) - Math.abs(a)), text: beideNeg ? "" : "Die Null liegt dazwischen. Dann werden die Abstände zur Null <b>addiert</b>, nicht subtrahiert." },
          { wert: -d, text: "Ein Abstand oder Unterschied ist positiv." }])],
        tipps: [beideNeg ? `Beide Zahlen liegen links von der Null. Wie weit liegen sie von der Null weg?` : `Wie weit ist es von ${zz(a)} bis zur Null? Und von der Null bis ${zz(b)}?`, `Rechne ${zz(b)} − ${kl(a)}.`],
        loesung: beideNeg ? `${zz(b)} − ${kl(a)} = ${zz(b)} + ${zz(-a)} = ${zz(d)}. (${zz(-a)} − ${zz(-b)} = ${zz(d)})` : `Bis zur Null ${zz(-a)}, danach ${zz(b)}: ${zz(-a)} + ${zz(b)} = <b>${zz(d)}</b>.`,
        sok: { art: "abstand", n: g.n, a, b, beideNeg },
      };
    }
    if (art === "schritt") {
      const a = zufall(-9, 6), w = zufall(3, 12), links = Math.random() < 0.65, e = links ? a - w : a + w;
      return {
        html: `<p>Welche Zahl liegt <b>${w} ${links ? "links" : "rechts"}</b> von ${zz(a)}?</p>`, geschichte: "schritt-" + (links ? "l" : "r"),
        bild: gerade({ von: Math.min(a, e) - 1, bis: Math.max(a, e, 0) + 1, beschr: Math.max(a, e, 0) - Math.min(a, e) > 14 ? 5 : 1, marken: [{ x: a, t: zz(a) }] }),
        felder: [Z(e, "Zahl", [{ wert: -e, text: "Achte auf das Vorzeichen: Liegt die Zahl links oder rechts der Null?" }, { wert: links ? a + w : a - w, text: `${links ? "Links" : "Rechts"} heißt ${links ? "kleiner" : "größer"}. Du bist in die falsche Richtung gegangen.` }])],
        tipps: [`${links ? "Links" : "Rechts"} heißt: ${links ? "minus" : "plus"}.`, `Rechne ${zz(a)} ${links ? "−" : "+"} ${w}.`],
        loesung: `${zz(a)} ${links ? "−" : "+"} ${w} = <b>${zz(e)}</b>`,
        sok: { art: "schritt", a, w, links },
      };
    }
    const x = (Math.random() < 0.7 ? -1 : 1) * (Math.random() < 0.6 ? zufall(2, 40) : zufall(11, 99) / 10);
    return {
      html: `<p>Gib zur Zahl <b>${zz(x)}</b> die Gegenzahl und den Betrag an.</p>`, geschichte: "betrag",
      felder: [{ ...Z(-x, "Gegenzahl", [{ wert: x, text: "Die Gegenzahl liegt auf der anderen Seite der Null: Das Vorzeichen dreht sich um." }]), id: "g" },
        { ...Z(Math.abs(x), "Betrag", [{ wert: -Math.abs(x), text: "Ein Betrag ist ein Abstand und darum nie negativ." }]), id: "b" }],
      tipps: [`Die Gegenzahl hat denselben Abstand zur Null, liegt aber auf der anderen Seite.`, `Der Betrag ist der Abstand zur Null, ohne Vorzeichen.`],
      loesung: `Gegenzahl ${zz(-x)}, Betrag |${zz(x)}| = ${zz(Math.abs(x))}.`,
      sok: { art: "betrag", x },
    };
  },
});

/* ---------- 2 · Plus und Minus ---------- */
STATIONEN.push({
  id: "r-plus", titel: "Addieren und Subtrahieren", ziel: 5,
  vor: [
    { t: `<b>Plus</b> heißt: nach rechts gehen. Bei <span class="m">−3 + 5</span> startest du bei −3 und gehst 5 nach rechts. Du landest bei <b>2</b>.`,
      v: () => gerade({ von: -6, bis: 6, marken: [{ x: -3 }, { x: 2, k: "b" }], pfeile: [{ von: -3, bis: 2, t: "+5" }] }) },
    { t: `<b>Minus</b> heißt: nach links gehen. Bei <span class="m">2 − 6</span> gehst du 6 nach links, über die Null hinweg: <b>−4</b>.`,
      v: () => gerade({ von: -6, bis: 6, marken: [{ x: 2 }, { x: -4, k: "b" }], pfeile: [{ von: 2, bis: -4, k: "a", t: "−6" }] }),
      f: { q: "−4 − 3 = ?", o: [
        { t: "−7", ok: true, w: "Von −4 noch 3 weiter nach links." },
        { t: "−1", w: "Minus heißt nach links. Von −4 aus nach links kommst du weiter ins Negative, nicht zurück zur Null." },
        { t: "7", w: "Beide Bewegungen gehen nach links, das Ergebnis liegt links der Null." }] } },
    { t: `Ohne Zahlengerade, wenn die Null dazwischen liegt: Rechne mit den Abständen. Bei <span class="m">−9 + 4</span> sind es 9 nach links und 4 zurück: 9 − 4 = 5. Die 9 ist größer, also bleibt das Ergebnis links: <b>−5</b>.`,
      v: () => gerade({ von: -10, bis: 2, marken: [{ x: -9 }, { x: -5, k: "b" }], pfeile: [{ von: -9, bis: -5, t: "+4", h: 22 }] }),
      f: { q: "−12 + 20 = ?", o: [
        { t: "8", ok: true, w: "20 − 12 = 8, und die 20 nach rechts ist größer: positiv." },
        { t: "−8", w: "Der Schritt nach rechts (20) ist größer als der Startabstand (12). Du landest rechts der Null." },
        { t: "−32", w: "Plus heißt nach rechts. Von −12 aus nach rechts wird die Zahl größer." }] } },
    { t: `Im Alltag: Es sind −6 °C, und die Temperatur steigt um 10 Grad: <span class="m">−6 + 10 = 4</span>. Danach fällt sie um 7 Grad: <span class="m">4 − 7 = −3</span>.`,
      v: () => gerade({ von: -8, bis: 6, marken: [{ x: -6 }, { x: 4, k: "b" }, { x: -3, k: "a" }], pfeile: [{ von: -6, bis: 4, t: "+10", h: 34 }, { von: 4, bis: -3, k: "a", t: "−7", h: 18 }] }) },
  ],
  merke: `+ eine positive Zahl: nach <b>rechts</b>. − eine positive Zahl: nach <b>links</b>. Liegt die Null dazwischen, rechne mit den Abständen: Der größere Abstand bestimmt das Vorzeichen.`,
  stolper: `−4 − 3 ist −7, nicht −1: Beide Bewegungen gehen nach links.`,
  neu() {
    const g = wahl([
      { n: "rein", f: (a, op, b) => `<p>Rechne aus.</p><p class="gl">${zz(a)} ${op} ${zz(b)}</p>`, l: "Ergebnis" },
      { n: "temp", f: (a, op, b) => `<p>Am Morgen sind es ${zz(a)} °C. Bis zum Abend ${op === "+" ? "steigt" : "fällt"} die Temperatur um ${zz(b)} Grad. Wie warm ist es am Abend?</p>`, l: "Temperatur in °C" },
      { n: "konto", f: (a, op, b) => `<p>Ein Konto steht bei ${zz(a)} €. Dann werden ${zz(b)} € ${op === "+" ? "eingezahlt" : "abgehoben"}. Wie steht das Konto jetzt?</p>`, l: "Kontostand in €" },
      { n: "aufzug", f: (a, op, b) => `<p>Ein Aufzug steht im Stockwerk ${zz(a)} (${a < 0 ? "Keller" : "über dem Erdgeschoss 0"}). Er fährt ${zz(b)} Stockwerke ${op === "+" ? "nach oben" : "nach unten"}. In welchem Stockwerk hält er?</p>`, l: "Stockwerk" },
    ]);
    const gross = g.n === "konto" ? 10 : 1, max = g.n === "aufzug" ? 6 : 20;
    let a, b, op;
    do {
      op = Math.random() < 0.5 ? "+" : "−";
      a = nichtNull(-max, Math.floor(max * 0.7)) * gross;
      b = zufall(2, max) * gross;
      if (op === "−" && a > 0 && b <= a) b = a + zufall(1, 5) * gross;      // über die Null
      if (op === "+" && a > 0) a = -a;                                         // Start im Negativen
    } while (g.n === "aufzug" && Math.abs(op === "+" ? a + b : a - b) > 8);
    const e = op === "+" ? a + b : a - b;
    const falsch = op === "+" ? a - b : a + b;
    return {
      html: g.f(a, op, b), geschichte: "plus-" + g.n,
      bild: gerade({ von: Math.min(a, e, 0) - gross, bis: Math.max(a, e, 0) + gross, schritt: gross, beschr: Math.abs(a - e) > 14 * gross ? 5 * gross : gross, marken: [{ x: a }] }),
      felder: [Z(e, g.l, [
        { wert: -e, text: "Das Vorzeichen stimmt nicht. Liegt das Ergebnis links oder rechts der Null?" },
        { wert: falsch, text: op === "+" ? "Plus heißt nach rechts, du bist nach links gegangen." : a < 0 ? "Minus heißt nach links. Von einer negativen Zahl aus nach links wird es noch negativer." : "Minus heißt nach links." }])],
      tipps: [`Start bei ${zz(a)}, dann ${zz(b)} nach ${op === "+" ? "rechts" : "links"}.`, a < 0 && op === "+" ? `Abstände: ${zz(-a)} links, ${zz(b)} nach rechts. Welcher ist größer?` : `Rechne ${zz(a)} ${op} ${zz(b)}.`],
      loesung: `${zz(a)} ${op} ${zz(b)} = <b>${zz(e)}</b>`,
      sok: { art: "plus", n: g.n, a, op, b },
    };
  },
});

/* ---------- 3 · Zwei Zeichen ---------- */
STATIONEN.push({
  id: "r-zeichen", titel: "Zwei Zeichen hintereinander", ziel: 5,
  vor: [
    { t: `Was heißt <span class="m">5 + (−3)</span>? Du bekommst 3 € Schulden dazu. Danach hast du 3 € weniger: <span class="m">5 + (−3) = 5 − 3 = 2</span>.`,
      v: () => gerade({ von: -2, bis: 9, marken: [{ x: 5 }, { x: 2, k: "b" }], pfeile: [{ von: 5, bis: 2, k: "a", t: "+(−3)" }] }) },
    { t: `Und <span class="m">5 − (−3)</span>? Dir werden 3 € Schulden <b>weggenommen</b>. Du bist danach 3 € reicher: <span class="m">5 − (−3) = 5 + 3 = 8</span>.`,
      v: () => gerade({ von: -2, bis: 9, marken: [{ x: 5 }, { x: 8, k: "b" }], pfeile: [{ von: 5, bis: 8, t: "−(−3)" }] }),
      f: { q: "−2 − (−6) = ?", o: [
        { t: "4", ok: true, w: "− (−6) wird zu + 6: −2 + 6 = 4." },
        { t: "−8", w: "Das wäre −2 − 6. Hier wird aber eine <b>negative</b> Zahl abgezogen: − (−6) = + 6." },
        { t: "−4", w: "Die −2 behält ihr Minus: −2 + 6, nicht −(2 + 6) und nicht 2 − 6." }] } },
    { t: `Die Regel: Zwei <b>gleiche</b> Zeichen werden zu Plus, zwei <b>verschiedene</b> zu Minus.`,
      v: () => zeilenBild(["+ (+3)  →  + 3", "− (−3)  →  + 3", "+ (−3)  →  − 3", "− (+3)  →  − 3"], 1) },
    { t: `Erst die beiden Zeichen zu einem machen, dann an der Zahlengeraden rechnen: <span class="m">−7 + (−4) = −7 − 4 = −11</span>.`,
      v: () => gerade({ von: -12, bis: 1, marken: [{ x: -7 }, { x: -11, k: "b" }], pfeile: [{ von: -7, bis: -11, k: "a", t: "−4" }] }),
      f: { q: "8 + (−11) = ?", o: [
        { t: "−3", ok: true, w: "8 − 11 = −3." },
        { t: "19", w: "+ (−11) wird zu − 11, nicht zu + 11." },
        { t: "3", w: "8 − 11: Die 11 nach links ist größer als 8, also landest du links der Null." }] } },
  ],
  merke: `<b>+ (−a) = − a</b> und <b>− (−a) = + a</b>. Erst die beiden Zeichen zu einem machen, dann rechnen.`,
  stolper: `„Minus minus gibt plus“ gilt nur für zwei Zeichen direkt hintereinander, also − (−5). Bei −3 − 5 stehen nicht zwei Zeichen hintereinander: Das bleibt −8.`,
  neu() {
    const g = wahl(["rein", "rein", "rein", "temp", "hoehe"]);
    if (g === "temp" || g === "hoehe") {
      const a = g === "temp" ? zufall(2, 18) : zufall(200, 3000), b = g === "temp" ? zufall(2, 15) : zufall(10, 420);
      const satz = g === "temp"
        ? `Mittags waren es ${zz(a)} °C, in der Nacht ${zz(-b)} °C. Um wie viel Grad war es mittags wärmer? Rechne ${zz(a)} − (${zz(-b)}).`
        : `Ein Berggipfel liegt ${zz(a)} m über dem Meeresspiegel, das Ufer eines Salzsees ${zz(b)} m darunter, also bei ${zz(-b)} m. Wie groß ist der Höhenunterschied? Rechne ${zz(a)} − (${zz(-b)}).`;
      return {
        html: `<p>${satz}</p>`, geschichte: "zeichen-" + g,
        felder: [Z(a + b, g === "temp" ? "Unterschied in °C" : "Unterschied in m", [{ wert: a - b, text: "− (−" + zz(b) + ") wird zu + " + zz(b) + ". Eine negative Zahl abziehen heißt addieren." }, { wert: -(a + b), text: "Ein Unterschied ist positiv." }])],
        tipps: [`Zwei Minuszeichen hintereinander werden zu Plus.`, `${zz(a)} − (${zz(-b)}) = ${zz(a)} + ${zz(b)}`],
        loesung: `${zz(a)} − (${zz(-b)}) = ${zz(a)} + ${zz(b)} = <b>${zz(a + b)}</b>`,
        sok: { art: "kontext", n: g, a, b },
      };
    }
    const halbe = Math.random() < 0.25;
    const a = halbe ? nichtNull(-30, 30) / 2 : nichtNull(-15, 15);
    const b = halbe ? zufall(2, 25) / 2 : zufall(2, 15);
    const form = wahl(["+-", "--", "--", "+-", "-+"]);
    const ausdruck = { "+-": `${zz(a)} + (${zz(-b)})`, "--": `${zz(a)} − (${zz(-b)})`, "-+": `${zz(a)} − (+${zz(b)})` }[form];
    const e = form === "--" ? a + b : a - b;
    const ohne = { "+-": `${zz(a)} − ${zz(b)}`, "--": `${zz(a)} + ${zz(b)}`, "-+": `${zz(a)} − ${zz(b)}` }[form];
    return {
      html: `<p>Rechne aus.</p><p class="gl">${ausdruck}</p>`, geschichte: "zeichen-" + form + (halbe ? "h" : ""),
      felder: [Z(e, "Ergebnis", [
        { wert: form === "--" ? a - b : a + b, text: form === "--" ? "− (− …) wird zu +. Eine negative Zahl abziehen heißt addieren." : "+ (− …) und − (+ …) werden zu Minus." },
        { wert: -e, text: "Das Vorzeichen des Ergebnisses stimmt nicht. Rechne nach dem Zusammenziehen an der Zahlengeraden." }])],
      tipps: [`Mach aus den beiden Zeichen eines: ${form === "--" ? "gleiche Zeichen → +" : "verschiedene Zeichen → −"}.`, `${ausdruck} = ${ohne}`],
      loesung: `${ausdruck} = ${ohne} = <b>${zz(e)}</b>`,
      sok: { art: "zwei", form, a, b, halbe },
    };
  },
});

/* ---------- 4 · Mal und Geteilt ---------- */
STATIONEN.push({
  id: "r-mal", titel: "Multiplizieren und Dividieren", ziel: 5,
  vor: [
    { t: `Mal heißt wiederholtes Addieren: <span class="m">3 · (−2) = (−2) + (−2) + (−2) = −6</span>.`,
      v: () => gerade({ von: -7, bis: 2, marken: [{ x: -6, k: "b" }], pfeile: [{ von: 0, bis: -2, k: "a", h: 16 }, { von: -2, bis: -4, k: "a", h: 16 }, { von: -4, bis: -6, k: "a", h: 16 }] }) },
    { t: `Eine Reihe zeigt, wie es weitergeht. Mit jedem Schritt wird das Ergebnis um 2 <b>größer</b>. Also ist <span class="m">(−1) · (−2) = 2</span>.`,
      v: () => zeilenBild(["3 · (−2) = −6", "2 · (−2) = −4", "1 · (−2) = −2", "0 · (−2) = 0", "(−1) · (−2) = 2"], 4),
      f: { q: "Wie geht die Reihe weiter: (−2) · (−2) = ?", o: [
        { t: "4", ok: true, w: "Wieder 2 mehr: 2, dann 4." },
        { t: "−4", w: "Die Ergebnisse wachsen in der Reihe immer um 2: −6, −4, −2, 0, 2, …" },
        { t: "0", w: "0 kam schon bei 0 · (−2). Die Reihe wächst weiter." }] } },
    { t: `Die Regel: <b>gleiche</b> Vorzeichen ergeben Plus, <b>verschiedene</b> ergeben Minus. Beim Teilen genauso: <span class="m">(−12) : 3 = −4</span> und <span class="m">(−12) : (−3) = 4</span>.`,
      v: () => vzTafel("Vorzeichen bei · und :") },
    { t: `Bei mehreren Faktoren zählst du die Minuszeichen: eine <b>gerade</b> Anzahl ergibt Plus, eine <b>ungerade</b> Minus. <span class="m">(−2) · (−3) · (−1) = −6</span>: drei Minuszeichen.`,
      v: () => zeilenBild(["(−2) · (−3) = 6", "6 · (−1) = −6"], 1),
      f: { q: "Welches Vorzeichen hat (−1) · (−1) · (−1) · (−1)?", o: [
        { t: "Plus", ok: true, w: "Vier Minuszeichen, eine gerade Anzahl: Je zwei heben sich auf." },
        { t: "Minus", w: "Zähle: vier Minuszeichen. Je zwei ergeben Plus." }] } },
  ],
  merke: `Erst das Vorzeichen bestimmen, dann mit den Beträgen rechnen. Gleiche Vorzeichen: <b>positiv</b>. Verschiedene Vorzeichen: <b>negativ</b>.`,
  stolper: `(−3) · (−4) ist +12, aber (−3) + (−4) ist −7. Die Vorzeichenregel gilt nur für Mal und Geteilt.`,
  neu() {
    const art = wahl(["mal", "mal", "geteilt", "geteilt", "drei", "komma", "konto"]);
    let ausdruck, e, plus, satz = "", lbl = "Ergebnis", sok;
    if (art === "mal") { const a = nichtNull(-12, 12), b = nichtNull(-12, 12) * (Math.random() < 0.7 ? -Math.sign(a) || 1 : 1); ausdruck = `${kl(a)} · ${kl(b)}`; e = a * b; plus = a + b; sok = { art, a, b }; }
    else if (art === "geteilt") { const q = nichtNull(-12, 12), b = nichtNull(-9, 9), a = q * b; ausdruck = `${kl(a)} : ${kl(b)}`; e = q; plus = a - b; sok = { art, a, b, q }; }
    else if (art === "drei") { const a = nichtNull(-6, 6), b = nichtNull(-5, 5), c = -zufall(1, 5); ausdruck = `${kl(a)} · ${kl(b)} · ${kl(c)}`; e = a * b * c; plus = a + b + c; sok = { art, a, b, c }; }
    else if (art === "komma") { const a = -zufall(1, 9) / 2, b = wahl([4, 6, 8, -4, -6, -10]); ausdruck = `${kl(a)} · ${kl(b)}`; e = a * b; plus = a + b; sok = { art, a, b }; }
    else { const m = zufall(3, 12), r = zufall(5, 40); satz = `Jemand zahlt ${m} Monate lang jeden Monat ${r} € für ein Fahrrad ab. Um wie viel Euro ändert sich der Kontostand insgesamt? Gib die Änderung mit Vorzeichen an.`; ausdruck = `${m} · (${zz(-r)})`; e = -m * r; plus = m - r; lbl = "Änderung in €"; sok = { art, m, r }; }
    const minus = (ausdruck.match(/−/g) || []).length;
    return {
      html: satz ? `<p>${satz}</p>` : `<p>Rechne aus.</p><p class="gl">${ausdruck}</p>`, geschichte: "mal-" + art,
      felder: [Z(e, lbl, [
        { wert: -e, text: `Das Vorzeichen stimmt nicht. Zähle die Minuszeichen: ${art === "konto" ? "ein Minuszeichen" : minus + (minus === 1 ? " Minuszeichen" : " Minuszeichen")}, also ${e > 0 ? "positiv" : "negativ"}.` },
        { wert: plus, text: "Hier ist mal oder geteilt gefragt, nicht plus oder minus." }])],
      tipps: [`Erst das Vorzeichen: Wie viele Minuszeichen stehen bei den Zahlen?`, `Dann ohne Vorzeichen rechnen und das Vorzeichen davorsetzen.`],
      loesung: `${ausdruck} = <b>${zz(e)}</b> (${e > 0 ? "gerade Anzahl Minuszeichen: positiv" : "ungerade Anzahl Minuszeichen: negativ"})`,
      sok,
    };
  },
});

/* ---------- 5 · Reihenfolge ---------- */
const hoch = (n) => ({ 2: "²", 3: "³", 4: "⁴", 5: "⁵" }[n]);
STATIONEN.push({
  id: "r-reihenfolge", titel: "Punkt vor Strich und Potenzen", ziel: 5,
  vor: [
    { t: `Auch mit negativen Zahlen gilt <b>Punkt vor Strich</b>: <span class="m">−3 + 4 · (−2) = −3 + (−8) = −11</span>.`,
      v: () => zeilenBild(["−3 + 4 · (−2)", "= −3 + (−8)", "= −11"], 1),
      f: { q: "5 − 2 · (−3) = ?", o: [
        { t: "11", ok: true, w: "Erst 2 · (−3) = −6, dann 5 − (−6) = 11." },
        { t: "−9", w: "Von links gerechnet: 5 − 2 = 3 und 3 · (−3) = −9. Aber Punkt vor Strich." },
        { t: "−1", w: "Du hast 2 · 3 = 6 gerechnet. Das Produkt ist 2 · (−3) = −6, und − (−6) wird zu + 6." }] } },
    { t: `<b>Klammern zuerst</b>: <span class="m">(−3 + 4) · (−2) = 1 · (−2) = −2</span>.`,
      v: () => zeilenBild(["(−3 + 4) · (−2)", "= 1 · (−2)", "= −2"], 1) },
    { t: `<b>Potenzen vor Punkt</b>: <span class="m">(−2)² = (−2) · (−2) = 4</span>. Aber <span class="m">−2² = −(2 · 2) = −4</span>, denn ohne Klammer gilt das Quadrat nur für die 2.`,
      v: () => zeilenBild(["(−2)² = (−2) · (−2) = 4", "−2² = −(2 · 2) = −4"], 1),
      f: { q: "−3² = ?", o: [
        { t: "−9", ok: true, w: "Erst 3² = 9, dann das Minus davor." },
        { t: "9", w: "Das wäre (−3)². Ohne Klammer gehört das Minus nicht zur Basis." },
        { t: "−6", w: "Quadrieren heißt mit sich selbst malnehmen, nicht verdoppeln." }] } },
    { t: `Negative Basis mit Klammer: Bei <b>gerader</b> Hochzahl wird das Ergebnis positiv, bei <b>ungerader</b> negativ. <span class="m">(−2)³ = −8</span>, <span class="m">(−2)⁴ = 16</span>.`,
      v: () => zeilenBild(["(−2)³ = (−2)·(−2)·(−2) = −8", "(−2)⁴ = (−2)·(−2)·(−2)·(−2) = 16"]) },
  ],
  merke: `Reihenfolge: <b>Klammern</b>, dann <b>Potenzen</b>, dann <b>Punkt vor Strich</b>, dann von links nach rechts. (−a)² ist positiv, −a² ist negativ.`,
  stolper: `−2² ist −4, nicht 4. Nur mit Klammer, (−2)², wird das Minus mitquadriert.`,
  neu() {
    const art = wahl(["punkt", "punkt", "klammer", "quadrat", "potenz", "geteilt"]);
    let aus, e, fallen = [], tipp, weg, sok;
    if (art === "punkt") {
      const a = nichtNull(-10, 10), op = Math.random() < 0.5 ? "+" : "−", b = zufall(2, 9), c = -zufall(2, 9);
      aus = `${zz(a)} ${op} ${b} · ${kl(c)}`; const p = b * c; e = op === "+" ? a + p : a - p; sok = { art, a, op, b, c };
      fallen = [{ wert: (op === "+" ? a + b : a - b) * c, text: "Von links gerechnet. Punkt vor Strich: Erst das Produkt." },
        { wert: op === "+" ? a - p : a + p, text: `${b} · ${kl(c)} = ${zz(p)}. Achte beim Verrechnen auf beide Zeichen.` }];
      tipp = `Erst ${b} · ${kl(c)} = ${zz(p)}.`; weg = `${aus} = ${zz(a)} ${op} ${kl(p)} = <b>${zz(e)}</b>`;
    } else if (art === "klammer") {
      const a = -zufall(2, 9), b = zufall(1, 12), c = nichtNull(-6, 6);
      aus = `(${zz(a)} + ${b}) · ${kl(c)}`; e = (a + b) * c; sok = { art, a, b, c };
      fallen = [{ wert: a + b * c, text: "Die Klammer kommt zuerst." }, { wert: -e, text: `Prüfe das Vorzeichen: ${zz(a)} + ${b} = ${zz(a + b)}.` }];
      tipp = `Erst die Klammer: ${zz(a)} + ${b} = ${zz(a + b)}.`; weg = `${aus} = ${kl(a + b)} · ${kl(c)} = <b>${zz(e)}</b>`;
    } else if (art === "quadrat") {
      const a = zufall(2, 9), b = nichtNull(-10, 10), mitK = Math.random() < 0.5, opb = b < 0 ? "−" : "+";
      aus = `${mitK ? `(−${a})²` : `−${a}²`} ${opb} ${Math.abs(b)}`; e = (mitK ? a * a : -a * a) + b; sok = { art, a, b, mitK };
      fallen = [{ wert: (mitK ? -a * a : a * a) + b, text: mitK ? "Mit Klammer wird das Minus mitquadriert: (−a)² ist positiv." : "Ohne Klammer gilt das Quadrat nur für die Zahl. Das Minus bleibt stehen." },
        { wert: (mitK ? 2 * a : -2 * a) + b, text: "Quadrieren heißt mit sich selbst malnehmen, nicht verdoppeln." }];
      tipp = mitK ? `(−${a})² = (−${a}) · (−${a})` : `−${a}² = −(${a} · ${a})`; weg = `${aus} = ${zz(mitK ? a * a : -a * a)} ${opb} ${Math.abs(b)} = <b>${zz(e)}</b>`;
    } else if (art === "potenz") {
      const a = wahl([1, 2, 2, 3]), n = a === 1 ? zufall(3, 5) + (Math.random() < 0.5 ? 0 : 0) : a === 2 ? zufall(3, 5) : zufall(2, 3);
      const k = wahl([1, 2, 3, -1]);
      aus = `${k === 1 ? "" : kl(k) + " · "}(−${a})${hoch(n)}`; const p = (-a) ** n; e = k * p; sok = { art, a, n, k };
      fallen = [{ wert: -e, text: `${n} ist ${n % 2 ? "ungerade" : "gerade"}: (−${a})${hoch(n)} ist ${p > 0 ? "positiv" : "negativ"}.` }, { wert: k * -a * n, text: "Potenzieren heißt wiederholt malnehmen, nicht mal die Hochzahl." }];
      tipp = `${n} Faktoren (−${a}): ${n % 2 ? "ungerade Anzahl, negativ" : "gerade Anzahl, positiv"}.`; weg = `(−${a})${hoch(n)} = ${zz(p)}${k === 1 ? "" : `, mal ${kl(k)}`}: <b>${zz(e)}</b>`;
    } else {
      const c = nichtNull(-6, 6), q = nichtNull(-8, 8), b = q * c, a = nichtNull(-12, 12);
      aus = `${zz(a)} − ${kl(b)} : ${kl(c)}`; e = a - q; sok = { art, a, b, c, q };
      fallen = [{ wert: (a - b) / c, text: "Punkt vor Strich: Erst teilen." }, { wert: a + q, text: `${kl(b)} : ${kl(c)} = ${zz(q)}. Achte auf das Minus davor.` }];
      tipp = `Erst ${kl(b)} : ${kl(c)} = ${zz(q)}.`; weg = `${aus} = ${zz(a)} − ${kl(q)} = <b>${zz(e)}</b>`;
    }
    return {
      html: `<p>Rechne aus. Achte auf die Reihenfolge.</p><p class="gl">${aus}</p>`, geschichte: "reihe-" + art,
      felder: [Z(e, "Ergebnis", fallen)],
      tipps: [`Klammern, Potenzen, Punkt vor Strich.`, tipp], loesung: weg, sok,
    };
  },
});

/* ---------- 6 · Mix ---------- */
STATIONEN.push({
  id: "r-mix", titel: "Gemischte Aufgaben", ziel: 8,
  merke: `Erst überlegen, was gefragt ist: vergleichen, plus und minus, zwei Zeichen, mal und geteilt oder eine Reihenfolge. Dann wie in der Station rechnen.`,
  stolper: `Die häufigsten Fehler: das Vorzeichen am Ende vergessen und Punkt vor Strich übersehen.`,
  neu() {
    const quelle = wahl(STATIONEN.filter((s) => s.id !== "r-mix"));
    const a = quelle.neu();
    a.herkunft = quelle.id;
    return a;
  },
});
