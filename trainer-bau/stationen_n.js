/* ============================================================
   4. Die Stationen · Natürliche Zahlen (Klasse 5)
   Jede Station: id, titel, vor (Schritte, auf Wunsch mit Frage f),
   merke, stolper, neu() → Aufgabe, ziel (Serie richtig in Folge)
   Aufgabe: { html, bild?, geschichte, felder:[{id,label,wert,tol,art,fallen}],
              auswahl?, tipps:[html], loesung:html, sok:{…} für Sokrates }
   Ergebnisse sind ganze Zahlen (Feldart "z", winzige Toleranz).
   Große Zahlen mit schmalem geschütztem Leerzeichen: 3 405 000.
   ============================================================ */
const STATIONEN = [];

const NB = " ";
const g3 = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NB);
const P = (k) => 10 ** k;
const ziffer = (n, k) => Math.floor(n / P(k)) % 10;
const laenge = (n) => String(n).length;
/* Fallen, die zufällig die Lösung treffen, doppelt sind oder keinen Text haben, fallen weg */
const sieb = (wert, fallen) => fallen
  .filter((f) => f.text && Number.isInteger(f.wert) && f.wert >= 0 && f.wert !== wert)
  .filter((f, i, alle) => alle.findIndex((g) => g.wert === f.wert) === i);
const Z = (id, label, wert, fallen = []) => ({ id, label, wert, tol: 1e-6, art: "z", fallen: sieb(wert, fallen) });
const rechenweg = (zeilen) => `<div class="rweg">${zeilen.map(([g, r], i) => `<div class="rz${i === zeilen.length - 1 ? " neu" : ""}"><span>${g}</span>${r ? `<span class="rnr">${r}</span>` : ""}</div>`).join("")}</div>`;

/* Namen der Stellen (Mehrzahl, wie „bei den Hunderttausendern“ ohne Dativ-n) */
const STELLE = ["Einer", "Zehner", "Hunderter", "Tausender", "Zehntausender", "Hunderttausender", "Millionen", "Zehnmillionen", "Hundertmillionen", "Milliarden"];
const DAT = ["Einern", "Zehnern", "Hundertern", "Tausendern", "Zehntausendern", "Hunderttausendern", "Millionen", "Zehnmillionen", "Hundertmillionen", "Milliarden"];
const KUERZEL = ["E", "Z", "H", "T", "ZT", "HT", "Mio", "ZMio", "HMio", "Mrd"];
const anzahlStelle = (d, k) => `${d} ${k === 6 ? (d === 1 ? "Million" : "Millionen") : k === 9 ? (d === 1 ? "Milliarde" : "Milliarden") : STELLE[k]}`;

/* Zahlwörter bis unter eine Billion */
const EINS = ["", "ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf", "dreizehn", "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn"];
const ZEHN = ["", "", "zwanzig", "dreißig", "vierzig", "fünfzig", "sechzig", "siebzig", "achtzig", "neunzig"];
function bis999(n) {
  const h = Math.floor(n / 100), r = n % 100;
  let s = h ? EINS[h] + "hundert" : "";
  if (r < 20) s += EINS[r]; else s += (r % 10 ? EINS[r % 10] + "und" : "") + ZEHN[Math.floor(r / 10)];
  return s;
}
function zahlwort(n) {
  const mrd = Math.floor(n / 1e9), mio = Math.floor(n / 1e6) % 1000, tsd = Math.floor(n / 1000) % 1000, rest = n % 1000;
  const teile = [];
  if (mrd) teile.push(mrd === 1 ? "eine Milliarde" : bis999(mrd) + " Milliarden");
  if (mio) teile.push(mio === 1 ? "eine Million" : bis999(mio) + " Millionen");
  let klein = (tsd ? bis999(tsd) + "tausend" : "") + (rest ? bis999(rest) : "");
  if (rest % 100 === 1) klein += "s";            // hunderteins, zweitausendeins
  if (klein) teile.push(klein);
  return teile.join(" ") || "null";
}

/* ---------- Zeichnungen ---------- */
function stellenTafel(n, o = {}) {
  const len = laenge(n), cols = Math.max(o.spalten || 7, len), w = Math.min(36, 360 / cols), x0 = 190 - (cols * w) / 2;
  let s = `<svg class="fig" viewBox="0 0 380 112" role="img" aria-label="Stellenwerttafel">`;
  for (let c = 0; c < cols; c++) {
    const k = cols - 1 - c, x = x0 + c * w;
    if (k === o.hervor) s += `<rect x="${x}" y="30" width="${w}" height="72" class="fa"/>`;
    s += `<text x="${x + w / 2}" y="50" text-anchor="middle" class="tl">${KUERZEL[k]}</text>`;
    if (k < len && !o.leer) s += `<text x="${x + w / 2}" y="89" text-anchor="middle" style="font-size:20px" class="${k === o.hervor ? "ta" : ""}">${ziffer(n, k)}</text>`;
  }
  s += `<rect x="${x0}" y="30" width="${cols * w}" height="72" class="l"/><line class="l" x1="${x0}" y1="58" x2="${x0 + cols * w}" y2="58"/>`;
  for (let c = 1; c < cols; c++) {
    const x = x0 + c * w, grenze = (cols - c) % 3 === 0;
    s += `<line class="l" x1="${x}" y1="30" x2="${x}" y2="102"${grenze ? ' style="stroke-width:3"' : ""}/>`;
  }
  const BLOCK = ["Einer", "Tausender", "Millionen", "Mrd."];
  for (let g = 0; 3 * g < cols; g++) {
    const kv = 3 * g, kb = Math.min(3 * g + 2, cols - 1), xa = x0 + (cols - 1 - kb) * w, xe = x0 + (cols - kv) * w;
    s += `<text x="${(xa + xe) / 2}" y="22" text-anchor="middle" class="tl">${BLOCK[g]}</text>`;
  }
  return s + `</svg>`;
}
/* Zahlenstrahl von „von“ bis „bis“ mit zehn Teilen; o.punkt, o.mitte, o.marken [{x,t,k}] */
function strahlBild(von, bis, o = {}) {
  const L = 30, R = 350, Y = 70, X = (x) => L + ((x - von) / (bis - von)) * (R - L);
  let s = `<svg class="fig" viewBox="0 0 380 112" role="img" aria-label="Zahlenstrahl">`;
  s += `<line class="l" x1="${L}" y1="${Y}" x2="${R}" y2="${Y}"/>`;
  for (let i = 0; i <= 10; i++) { const x = L + i * (R - L) / 10, gross = i === 0 || i === 10 || i === 5; s += `<line class="l" x1="${x}" y1="${Y - (gross ? 8 : 4)}" x2="${x}" y2="${Y + (gross ? 8 : 4)}"/>`; }
  s += `<text x="${L}" y="${Y + 28}" text-anchor="middle" class="tl">${g3(von)}</text><text x="${R}" y="${Y + 28}" text-anchor="middle" class="tl">${g3(bis)}</text>`;
  if (o.mitte) s += `<line class="d" x1="${(L + R) / 2}" y1="${Y - 30}" x2="${(L + R) / 2}" y2="${Y + 10}"/><text x="${(L + R) / 2}" y="${Y + 28}" text-anchor="middle" class="tl">${g3((von + bis) / 2)}</text>`;
  for (const m of o.marken || []) s += `<circle cx="${X(m.x)}" cy="${Y}" r="4.5" class="p${m.k || "b"}"/><text x="${X(m.x)}" y="${Y - 12}" text-anchor="middle" class="t${m.k || "b"}">${m.t ?? g3(m.x)}</text>`;
  if (o.punkt !== undefined) {
    const x = X(o.punkt);
    if (o.ziel !== undefined) { const xz = X(o.ziel); s += `<path class="b" d="M${x},${Y - 6} Q${(x + xz) / 2},${Y - 34} ${xz},${Y - 6}"/>`; }
    s += `<circle cx="${x}" cy="${Y}" r="5.5" class="pa"/><text x="${x}" y="${Y - 14}" text-anchor="middle" class="ta">${g3(o.punkt)}</text>`;
  }
  return s + `</svg>`;
}
function zeilenBild(zeilen, hervor = -1) {
  const h = 30 * zeilen.length + 16;
  let s = `<svg class="fig" viewBox="0 0 320 ${h}" role="img" aria-label="Rechenweg">`;
  zeilen.forEach((z, i) => {
    if (i === hervor) s += `<rect x="20" y="${8 + 30 * i}" width="280" height="28" rx="6" class="fa"/>`;
    s += `<text x="160" y="${28 + 30 * i}" text-anchor="middle" style="font-size:17px" class="${i === hervor ? "ta" : ""}">${z}</text>`;
  });
  return s + `</svg>`;
}
/* Schriftliches Malnehmen a · b (b zweistellig); stufe 0 … 3 deckt Zeile für Zeile auf */
function schriftBild(a, b, stufe = 3, hervor = -1) {
  const t = Math.floor(b / 10), u = b % 10, W = 26, RX = 300;
  const zelle = (txt, spalte, y, kl = "") => `<text x="${RX - spalte * W}" y="${y}" text-anchor="middle" style="font-size:19px" class="${kl}">${txt}</text>`;
  const reihe = (zahl, rechts, y, kl) => String(zahl).split("").reverse().map((c, i) => zelle(c, rechts + i, y, kl)).join("");
  let s = `<svg class="fig" viewBox="0 0 380 150" role="img" aria-label="Schriftliche Multiplikation">`;
  for (let c = 0; c <= 6; c++) s += `<line class="d" x1="${RX - c * W + W / 2}" y1="10" x2="${RX - c * W + W / 2}" y2="136" style="opacity:.35"/>`;
  if (hervor >= 0) s += `<rect x="${RX - 6 * W}" y="${[12, 42, 70, 0, 106][hervor]}" width="${7 * W}" height="26" rx="5" class="fa"/>`;
  s += reihe(b, 0, 32) + zelle("·", 2, 32) + reihe(a, 3, 32);
  if (stufe >= 1) s += reihe(a * t, 1, 62, "ta");
  if (stufe >= 2) s += reihe(a * u, 0, 90, "tb");
  if (stufe >= 3) s += `<line class="l" x1="${RX - 6 * W}" y1="100" x2="${RX + W / 2}" y2="100" style="stroke-width:2"/>` + reihe(a * b, 0, 126, "tc");
  return s + `</svg>`;
}

/* ---------- 1 · Stellenwerte ---------- */
STATIONEN.push({
  id: "n-stellen", titel: "Große Zahlen und Stellenwerte", ziel: 5,
  vor: [
    { t: `Große Zahlen liest du in <b>Dreierblöcken von rechts</b>: Einer, Tausender, Millionen, Milliarden. In der <b>Stellenwerttafel</b> hat jede Ziffer ihre eigene Spalte.`,
      v: () => stellenTafel(3405027) },
    { t: `Jede Stelle hat ihren <b>Wert</b>. Die 4 in 3${NB}405${NB}027 steht bei den Hunderttausendern. Ihr Wert ist 4 · 100${NB}000 = 400${NB}000.`,
      v: () => stellenTafel(3405027, { hervor: 5 }),
      f: { q: `Welchen Wert hat die 5 in 3${NB}405${NB}027?`, o: [
        { t: `5${NB}000`, ok: true, w: "Die 5 steht bei den Tausendern: 5 · 1 000." },
        { t: "500", w: "Zähle von rechts: Einer, Zehner, Hunderter, Tausender. Die 5 steht an der vierten Stelle." },
        { t: "5", w: "Das ist nur die Ziffer. Ihr Wert hängt von der Stelle ab." }] } },
    { t: `<b>Leere Stellen bekommen eine 0.</b> „Drei Millionen vierhundertfünftausendsiebenundzwanzig“ schreibst du 3${NB}405${NB}027: Jeder Block nach den Millionen hat genau drei Stellen.`,
      v: () => stellenTafel(3405027),
      f: { q: "Wie schreibt man „zwei Millionen dreitausend“?", o: [
        { t: `2${NB}003${NB}000`, ok: true, w: "Genau: Millionenblock 2, Tausenderblock 003, Einerblock 000." },
        { t: `23${NB}000`, w: "Nach den Millionen kommen immer noch sechs Stellen: drei für die Tausender, drei für die Einer." },
        { t: `2${NB}300${NB}000`, w: "Das wäre zwei Millionen dreihunderttausend. Dreitausend gehört rechts in den Tausenderblock: 003." }] } },
    { t: `<b>Um 1${NB}000 größer</b> heißt: Die Tausenderziffer wächst um 1. Steht dort eine 9, wird sie zur 0, und die Stelle links davon wächst um 1: 1${NB}289${NB}500 + 1${NB}000 = 1${NB}290${NB}500.`,
      v: () => stellenTafel(1290500, { hervor: 3 }) },
  ],
  merke: `Von rechts in Dreierblöcken lesen: Einer, Tausender, Millionen, Milliarden. Der <b>Wert</b> einer Ziffer ist Ziffer mal Stellenwert. Leere Stellen bekommen eine 0.`,
  stolper: `„Zwei Millionen dreitausend“ ist nicht 23 000. Jeder Block hat drei Stellen, auch wenn er leer ist: 2 003 000.`,
  neu() {
    const art = wahl(["wert", "wert", "wort", "wort", "zerlegt", "plus"]);
    if (art === "wert") {
      const g = wahl([
        { n: "einwohner", min: 6, max: 7, t: (z) => `Eine Großstadt hat ${z} Einwohner.` },
        { n: "klicks", min: 7, max: 10, t: (z) => `Ein Musikvideo wurde ${z}-mal angeklickt.` },
        { n: "fernsehen", min: 7, max: 8, t: (z) => `Ein Fußballspiel haben im Fernsehen ${z} Menschen gesehen.` },
        { n: "sonde", min: 6, max: 10, t: (z) => `Eine Raumsonde ist ${z} km von der Erde entfernt.` },
        { n: "rein", min: 6, max: 10, t: (z) => `Sieh dir die Zahl ${z} an.` },
      ]);
      let n, k, d;
      for (;;) {
        const len = zufall(g.min, g.max);
        n = zufall(P(len - 1), P(len) - 1);
        const ks = [];
        for (let j = 2; j < len; j++) { const dj = ziffer(n, j); if (dj && String(n).split(String(dj)).length === 2) ks.push(j); }
        if (ks.length) { k = wahl(ks); d = ziffer(n, k); break; }
      }
      return {
        html: `<p>${g.t(g3(n))}</p><p>Welchen <b>Wert</b> hat die Ziffer <b>${d}</b> in dieser Zahl?</p>`, geschichte: "wert-" + g.n,
        bild: stellenTafel(n),
        felder: [Z("x", `Wert der Ziffer ${d}`, d * P(k), [
          { wert: d, text: "Das ist nur die Ziffer. Ihr Wert hängt davon ab, an welcher Stelle sie steht." },
          { wert: d * P(k + 1), text: "Zähle die Stellen noch einmal von rechts ab: Einer, Zehner, Hunderter, Tausender, … Du bist eine Stelle zu weit links." },
          { wert: d * P(k - 1), text: "Zähle die Stellen noch einmal von rechts ab: Einer, Zehner, Hunderter, Tausender, … Du bist eine Stelle zu weit rechts." },
          { wert: n % P(k + 1), text: "Das ist die Zahl ab dieser Ziffer. Der Wert der Ziffer hat rechts davon nur Nullen." }])],
        tipps: ["Zähle von rechts: Einer, Zehner, Hunderter, Tausender, Zehntausender, Hunderttausender, Millionen, …", `Die ${d} steht bei den ${DAT[k]}.`, `Rechne ${d} · ${g3(P(k))}.`],
        loesung: `Die ${d} steht bei den <b>${DAT[k]}</b>. Ihr Wert: ${d} · ${g3(P(k))} = <b>${g3(d * P(k))}</b>.`,
        sok: { v: "wert", n, k, d },
      };
    }
    if (art === "wort") {
      const mrd = Math.random() < 0.2 ? zufall(1, 9) : 0;
      const mio = mrd && Math.random() < 0.3 ? 0 : wahl([zufall(1, 9), zufall(1, 9), zufall(10, 99), zufall(100, 999)]);
      let tsd, rest;
      do { tsd = wahl([0, zufall(1, 9), zufall(10, 99), zufall(100, 999)]); rest = wahl([0, zufall(1, 9), zufall(10, 99), zufall(100, 999)]); }
      while (tsd >= 100 && rest >= 100);
      const n = mrd * 1e9 + mio * 1e6 + tsd * 1000 + rest, W = zahlwort(n);
      const bloecke = [mrd, mio, tsd, rest], erst = bloecke.findIndex((b) => b > 0);
      const ohneNullen = Number(bloecke.slice(erst).map((b, i) => (i === 0 || b ? String(b) : "")).join(""));
      const ohneLeer = Number(bloecke.slice(erst).map((b, i) => (i === 0 ? String(b) : b ? String(b).padStart(3, "0") : "")).join(""));
      const g = wahl([
        { n: "park", t: `In einer Zeitung steht: „Im Freizeitpark waren letztes Jahr ${W} Besucher.“` },
        { n: "spiel", t: `In einer Zeitung steht: „Das neue Handyspiel haben ${W} Menschen heruntergeladen.“` },
        { n: "rein", t: `Die Zahl heißt: <b>„${W}“</b>.` },
      ]);
      return {
        html: `<p>${g.t}</p><p>Schreib die Zahl mit Ziffern.</p>`, geschichte: "wort-" + g.n,
        felder: [Z("x", "Zahl mit Ziffern", n, [
          { wert: ohneNullen, text: "Jeder Block hinter dem ersten hat genau drei Stellen. Fehlende Stellen füllst du mit Nullen auf." },
          { wert: ohneLeer, text: "Auch ein leerer Block bekommt drei Nullen, sonst rutschen die anderen Ziffern an falsche Stellen." }])],
        tipps: ["Schreib die Zahl in Blöcken: Milliarden, Millionen, Tausender, Einer.", "Jeder Block nach dem ersten hat drei Stellen. Fülle vorn mit Nullen auf.", `Der Tausenderblock heißt ${String(tsd).padStart(3, "0")}, der Einerblock ${String(rest).padStart(3, "0")}.`],
        loesung: `${mrd ? `Milliarden: ${mrd} · ` : ""}Millionen: ${mrd ? String(mio).padStart(3, "0") : mio} · Tausender: ${String(tsd).padStart(3, "0")} · Einer: ${String(rest).padStart(3, "0")}<br>Die Zahl heißt <b>${g3(n)}</b>.`,
        bild: stellenTafel(n, { leer: true, spalten: Math.max(7, laenge(n)) }),
        sok: { v: "wort", n, mrd, mio, tsd, rest, wort: W },
      };
    }
    if (art === "zerlegt") {
      const kmax = zufall(5, 9), ks = [kmax];
      const pool = mischen([...Array(kmax).keys()]);
      ks.push(...pool.slice(0, zufall(2, 3)));
      const teile = ks.sort((x, y) => y - x).map((k) => [k === 7 || k === 8 ? zufall(2, 9) : zufall(1, 9), k]);
      const n = teile.reduce((s, [d, k]) => s + d * P(k), 0);
      const liste = teile.map(([d, k]) => anzahlStelle(d, k));
      const plaettchen = Math.random() < 0.5;
      return {
        html: plaettchen
          ? `<p>Lea legt Plättchen in die Stellenwerttafel: ${teile.map(([d, k]) => `<b>${d} bei den ${DAT[k]}</b>`).join(", ")}. Alle anderen Spalten bleiben leer.</p><p>Welche Zahl hat sie gelegt?</p>`
          : `<p>Welche Zahl ist das?</p><p class="gl">${liste.join(" + ")}</p>`,
        geschichte: "zerlegt-" + (plaettchen ? "plaettchen" : "rein"),
        bild: stellenTafel(n, { leer: true }),
        felder: [Z("x", "Zahl", n, [
          { wert: Number(teile.map(([d]) => d).join("")), text: "Leere Stellen dazwischen bekommen eine 0. Sonst rutschen die Ziffern an falsche Stellen." }])],
        tipps: [`Die höchste Stelle sind die ${STELLE[kmax]}. Die Zahl hat also ${kmax + 1} Stellen.`, "Trag jede Ziffer in ihre Spalte ein. Alle anderen Spalten bekommen eine 0."],
        loesung: `${teile.map(([d, k]) => `${d} · ${g3(P(k))}`).join(" + ")} = <b>${g3(n)}</b>`,
        sok: { v: "zerlegt", n, teile },
      };
    }
    /* plus: um 10^p größer oder kleiner, oft mit Übertrag */
    const p = zufall(2, 5), len = zufall(Math.max(p + 2, 6), 8);
    const plus = Math.random() < 0.6, ueber = Math.random() < 0.6;
    let n = zufall(P(len - 1), P(len) - 1);
    const neueZiffer = ueber ? (plus ? 9 : 0) : zufall(1, 8);
    n += (neueZiffer - ziffer(n, p)) * P(p);
    if (!plus && ueber && ziffer(n, p + 1) === 0) n += P(p + 1);     // nur ein Übertrag beim Abziehen
    const e = plus ? n + P(p) : n - P(p);
    const g = wahl(plus ? [
      { n: "rein", t: `Welche Zahl ist um ${g3(P(p))} <b>größer</b> als ${g3(n)}?`, l: "Neue Zahl" },
      { n: "bus", t: `Der Kilometerzähler eines Reisebusses zeigt ${g3(n)} km. Auf der nächsten Reise fährt er ${g3(P(p))} km. Was zeigt der Zähler danach?`, l: "Kilometerstand in km" },
    ] : [
      { n: "rein", t: `Welche Zahl ist um ${g3(P(p))} <b>kleiner</b> als ${g3(n)}?`, l: "Neue Zahl" },
      { n: "video", t: `Ein Video hatte ${g3(n)} Aufrufe. ${g3(P(p))} davon waren doppelt gezählt und werden abgezogen. Wie viele Aufrufe bleiben?`, l: "Aufrufe" },
    ]);
    return {
      html: `<p>${g.t}</p>`, geschichte: "plus-" + g.n + (ueber ? "-u" : ""),
      bild: stellenTafel(n, { hervor: p, spalten: Math.max(7, len) }),
      felder: [Z("x", g.l, e, [
        { wert: plus ? n + P(p + 1) : n - P(p + 1), text: `Achte auf die Stelle: ${g3(P(p))} heißt eine 1 bei den ${DAT[p]}.` },
        { wert: plus ? n + P(p - 1) : n - P(p - 1), text: `Achte auf die Stelle: ${g3(P(p))} heißt eine 1 bei den ${DAT[p]}.` },
        { wert: ueber ? (plus ? n + P(p) - P(p + 1) : n - P(p) + P(p + 1)) : -1,
          text: plus ? "Aus der 9 wird eine 0. Dann bekommt die Stelle links davon eine 1 dazu." : "Von der 0 kannst du nicht 1 wegnehmen. Du borgst dir einen von der Stelle links: Aus der 0 wird eine 9, links wird es eine weniger." }])],
      tipps: [`${g3(P(p))} heißt: eine 1 bei den ${DAT[p]}.`, ueber ? (plus ? `Bei den ${STELLE[p]} steht eine 9. 9 + 1 = 10: Dort steht dann 0, und die Stelle links wächst um 1.` : `Bei den ${STELLE[p]} steht eine 0. Du musst bei der Stelle links borgen.`) : `Nur die Ziffer bei den ${DAT[p]} ändert sich.`],
      loesung: `${g3(n)} ${plus ? "+" : "−"} ${g3(P(p))} = <b>${g3(e)}</b>${ueber ? (plus ? " (Übertrag: aus der 9 wird 0, links kommt 1 dazu)" : " (aus der 0 wird 9, links wird es 1 weniger)") : ""}`,
      sok: { v: "plus", n, p, plus, ueber, e },
    };
  },
});

/* ---------- 2 · Runden ---------- */
const ORT = ["Einer", "Zehner", "Hunderter", "Tausender", "Zehntausender", "Hunderttausender"];
const rund = (n, p) => Math.round(n / P(p)) * P(p);
STATIONEN.push({
  id: "n-runden", titel: "Runden", ziel: 5,
  vor: [
    { t: `47${NB}386 liegt zwischen 47${NB}000 und 48${NB}000, näher an 47${NB}000. Auf Tausender gerundet: <b>47${NB}386 ≈ 47${NB}000</b>. Das Zeichen ≈ heißt „ungefähr gleich“.`,
      v: () => strahlBild(47000, 48000, { punkt: 47386, mitte: true, ziel: 47000 }) },
    { t: `Du musst nicht zeichnen: Die <b>Ziffer rechts neben der Rundungsstelle</b> entscheidet. Bei 0, 1, 2, 3, 4 rundest du ab, bei 5, 6, 7, 8, 9 rundest du auf.`,
      v: () => stellenTafel(47386, { hervor: 2, spalten: 6 }),
      f: { q: `Was ergibt 47${NB}386 auf Hunderter gerundet?`, o: [
        { t: `47${NB}400`, ok: true, w: "Rechts von der 3 steht eine 8, also aufrunden." },
        { t: `47${NB}300`, w: "Rechts von der Hunderterziffer 3 steht eine 8. Bei 8 rundest du auf." },
        { t: `47${NB}390`, w: "Das ist auf Zehner gerundet. Gefragt sind die Hunderter." }] } },
    { t: `Alle Stellen rechts von der Rundungsstelle werden zu 0. Die Stellen links davon bleiben, wie sie sind.`,
      v: () => zeilenBild([`47 386 ≈ 47 000 (Tausender)`, `47 386 ≈ 47 400 (Hunderter)`, `47 386 ≈ 47 390 (Zehner)`]) },
    { t: `Vorsicht bei der 9: 2${NB}396 auf Zehner. Rechts steht eine 6, also aufrunden. Aus 39 Zehnern werden 40 Zehner: <b>2${NB}396 ≈ 2${NB}400</b>.`,
      v: () => strahlBild(2390, 2400, { punkt: 2396, mitte: true, ziel: 2400 }),
      f: { q: `Was ergibt 8${NB}973 auf Hunderter gerundet?`, o: [
        { t: `9${NB}000`, ok: true, w: "Rechts von der 9 steht eine 7: aufrunden. Aus 89 Hundertern werden 90 Hunderter." },
        { t: `8${NB}900`, w: "Rechts von der Hunderterziffer steht eine 7. Bei 7 rundest du auf." },
        { t: `8${NB}970`, w: "Das ist auf Zehner gerundet." }] } },
  ],
  merke: `Rundungsstelle suchen, dann auf die <b>Ziffer rechts daneben</b> schauen: 0 bis 4 abrunden, 5 bis 9 aufrunden. Rechts davon wird alles 0. Man schreibt ≈.`,
  stolper: `Steht an der Rundungsstelle eine 9 und du rundest auf, wird sie zu 0 und die Stelle links wächst: 3 961 ≈ 4 000 (auf Hunderter).`,
  neu() {
    if (Math.random() < 0.25) {
      /* rückwärts: Welche Zahl ergibt gerundet T? */
      const p = zufall(1, 3), h = P(p) / 2, T = zufall(p === 3 ? 3 : 12, p === 3 ? 95 : 98) * P(p);
      const grenze = Math.random() < 0.35;
      let rich;
      do rich = grenze ? wahl([T - h, T + h - 1]) : zufall(T - h, T + h - 1); while (rich === T);
      const zuKlein = T - h - zufall(1, Math.max(1, h / 5)), zuGross = T + h + zufall(0, Math.max(0, h / 5 - 1));
      const werte = mischen([rich, zuKlein, zuGross]), r = werte.indexOf(rich);
      const g = wahl([
        { n: "fest", t: p >= 2 ? `In der Zeitung steht: „Rund ${g3(T)} Besucher kamen zum Stadtfest.“ Die Zahl ist auf ${ORT[p]} gerundet. Welche Besucherzahl kann stimmen?` : null },
        { n: "rein", t: `Welche Zahl ergibt auf <b>${ORT[p]}</b> gerundet <b>${g3(T)}</b>?` },
      ].filter((x) => x.t));
      return {
        html: `<p>${g.t}</p>`, geschichte: "rueck-" + g.n,
        bild: strahlBild(T - P(p), T + P(p), { marken: [{ x: T, k: "a" }] }),
        felder: [],
        auswahl: { label: "Diese Zahl passt:", optionen: werte.map(g3), richtig: r,
          falsch: (i) => `${g3(werte[i])} wird auf ${g3(rund(werte[i], p))} gerundet, nicht auf ${g3(T)}. Auf ${g3(T)} kommen alle Zahlen von ${g3(T - h)} bis ${g3(T + h - 1)}.` },
        tipps: [`Auf ${g3(T)} wird gerundet, was näher an ${g3(T)} liegt als an ${g3(T - P(p))} oder ${g3(T + P(p))}. Die Grenzen liegen genau in der Mitte.`,`Die kleinste passende Zahl ist ${g3(T - h)}, die größte ${g3(T + h - 1)}.`],
        loesung: `Auf ${g3(T)} werden alle Zahlen von ${g3(T - h)} bis ${g3(T + h - 1)} gerundet. Darum passt <b>${g3(rich)}</b>.`,
        sok: { v: "rueck", T, p, h, werte, r },
      };
    }
    const g = wahl([
      { n: "stadion", min: 4, max: 5, t: (z) => `Bei einem Fußballspiel waren ${z} Zuschauer im Stadion.` },
      { n: "stadt", min: 5, max: 7, t: (z) => `Die Stadt Neuhafen hat ${z} Einwohner.` },
      { n: "zoo", min: 6, max: 6, t: (z) => `Ein Zoo hatte im letzten Jahr ${z} Besucher.` },
      { n: "auto", min: 4, max: 5, t: (z) => `Ein Auto kostet ${z} €.` },
      { n: "fluss", min: 4, max: 4, t: (z) => `Ein Fluss ist ${z} km lang.` },
      { n: "rein", min: 4, max: 7, t: (z) => `Die Zahl heißt ${z}.` },
    ]);
    const len = zufall(g.min, g.max), p = zufall(1, Math.min(5, len - 1));
    let n;
    do {
      n = zufall(P(len - 1), P(len) - 1);
      if (Math.random() < 0.3) { n += (9 - ziffer(n, p)) * P(p); n += (zufall(5, 9) - ziffer(n, p - 1)) * P(p - 1); }
    } while (n % P(p) === 0);
    const r = rund(n, p), auf = r > n, unten = Math.floor(n / P(p)) * P(p), oben = unten + P(p), zr = ziffer(n, p - 1), zp = ziffer(n, p);
    const fallen = [
      { wert: auf ? unten : oben, text: auf ? `Rechts neben der Rundungsstelle steht eine ${zr}. Bei 5, 6, 7, 8 oder 9 rundest du auf.` : `Rechts neben der Rundungsstelle steht eine ${zr}. Bei 0, 1, 2, 3 oder 4 rundest du ab.` },
      { wert: rund(n, p - 1), text: p - 1 ? `Das ist auf ${ORT[p - 1]} gerundet. Gefragt sind die ${ORT[p]}.` : "" },
      { wert: rund(n, p + 1), text: `Das ist auf ${ORT[p + 1] || "die nächste Stelle"} gerundet. Gefragt sind die ${ORT[p]}.` },
    ];
    if (auf && zp === 9) fallen.push({ wert: Number(String(Math.floor(n / P(p + 1))) + "10" + "0".repeat(p)), text: "An einer Stelle steht nur eine Ziffer. Aus der 9 wird beim Aufrunden 0, und die Stelle links wächst um 1." });
    return {
      html: `<p>${g.t(g3(n))}</p><p>Runde auf <b>${ORT[p]}</b>.</p>`, geschichte: "runden-" + g.n + (auf && zp === 9 ? "-9" : ""),
      bild: stellenTafel(n, { hervor: p, spalten: Math.max(6, len) }),
      felder: [Z("x", `gerundet auf ${ORT[p]}`, r, fallen)],
      tipps: [`Die Rundungsstelle sind die ${ORT[p]}. Schau auf die Ziffer rechts daneben.`, `${g3(n)} liegt zwischen ${g3(unten)} und ${g3(oben)}.`, `Rechts daneben steht eine ${zr}: ${zr >= 5 ? "aufrunden" : "abrunden"}.`],
      loesung: `${g3(n)} liegt zwischen ${g3(unten)} und ${g3(oben)}. Rechts von der Rundungsstelle steht eine ${zr}, also ${auf ? "aufrunden" : "abrunden"}:<br>${g3(n)} ≈ <b>${g3(r)}</b>`,
      sok: { v: "runden", n, p, r, unten, oben, zr, zp },
    };
  },
});

/* ---------- 3 · Rechenreihenfolge ---------- */
/* Jedes Muster: Term (html, tex), Zeilen des Rechenwegs, Rechenschritte, falscher Weg */
function reihenfolgeMuster() {
  const t = wahl(["plusmal", "minusmal", "klammer", "malminusmal", "teilplusmal", "links", "linksteil", "klammerinnen", "klammerteil"]);
  const H = (s) => s.replace(/\*/g, "·").replace(/-/g, "−");
  const T = (s) => s.replace(/\*/g, "\\cdot ").replace(/-/g, "-");
  /* z: Zeilen als "Kurzschrift" mit * und -, ops: [Rechnung, Wert] */
  let z, ops, falsch = null, falschText = "", erstFalsch, hinweis, regel, geschichte = null;
  if (t === "plusmal") {
    const a = zufall(2, 60), b = zufall(2, 12), c = zufall(2, 12);
    z = [`${a} + ${b} * ${c}`, `${a} + ${b * c}`, `${a + b * c}`]; ops = [[`${b} * ${c}`, b * c], [`${a} + ${b * c}`, a + b * c]];
    falsch = (a + b) * c; falschText = `Du hast von links gerechnet. Punkt vor Strich: zuerst ${b} · ${c}.`;
    erstFalsch = `${a} + ${b}`; regel = "punkt";
    if (Math.random() < 0.4) geschichte = { n: "ausflug", t: `Für den Ausflug zahlt die Klasse ${a} € für den Bus. Dazu kauft sie ${b} Eintrittskarten zu je ${c} €.` };
  } else if (t === "minusmal") {
    const b = zufall(2, 9), c = zufall(2, 9), a = b * c + zufall(1, 40);
    z = [`${a} - ${b} * ${c}`, `${a} - ${b * c}`, `${a - b * c}`]; ops = [[`${b} * ${c}`, b * c], [`${a} - ${b * c}`, a - b * c]];
    falsch = (a - b) * c; falschText = `Du hast von links gerechnet. Punkt vor Strich: zuerst ${b} · ${c}.`;
    erstFalsch = `${a} - ${b}`; regel = "punkt";
  } else if (t === "klammer") {
    const a = zufall(2, 30), b = zufall(2, 30), c = zufall(2, 9);
    z = [`(${a} + ${b}) * ${c}`, `${a + b} * ${c}`, `${(a + b) * c}`]; ops = [[`${a} + ${b}`, a + b], [`${a + b} * ${c}`, (a + b) * c]];
    falsch = a + b * c; falschText = `Die Klammer kommt zuerst: erst ${a} + ${b}, dann mal ${c}.`;
    erstFalsch = `${b} * ${c}`; regel = "klammer";
    if (Math.random() < 0.4) geschichte = { n: "karten", t: `${a} Mädchen und ${b} Jungen bekommen je ${c} Sammelkarten.` };
  } else if (t === "malminusmal") {
    let a, b, c, d;
    do { a = zufall(3, 12); b = zufall(3, 12); c = zufall(2, 9); d = zufall(2, 9); } while (a * b <= c * d || c >= a);
    z = [`${a} * ${b} - ${c} * ${d}`, `${a * b} - ${c} * ${d}`, `${a * b} - ${c * d}`, `${a * b - c * d}`];
    ops = [[`${a} * ${b}`, a * b], [`${c} * ${d}`, c * d], [`${a * b} - ${c * d}`, a * b - c * d]];
    falsch = a * b > c ? (a * b - c) * d : null; falschText = "Du hast von links gerechnet. Erst kommen beide Malaufgaben, dann das Minus.";
    erstFalsch = `${b} - ${c}`; regel = "punkt";
    if (Math.random() < 0.4) geschichte = { n: "paeckchen", t: `Tom hat ${a} Päckchen mit je ${b} Sammelkarten. Lea hat ${c} Päckchen mit je ${d} Karten. Wie viele Karten hat Tom mehr?` };
  } else if (t === "teilplusmal") {
    const b = zufall(2, 9), q = zufall(2, 12), a = b * q, c = zufall(2, 9), d = zufall(2, 9);
    z = [`${a} : ${b} + ${c} * ${d}`, `${q} + ${c} * ${d}`, `${q} + ${c * d}`, `${q + c * d}`];
    ops = [[`${a} : ${b}`, q], [`${c} * ${d}`, c * d], [`${q} + ${c * d}`, q + c * d]];
    falsch = (q + c) * d; falschText = `Punkt vor Strich: ${c} · ${d} kommt vor dem Plus.`;
    erstFalsch = `${b} + ${c}`; regel = "punkt";
  } else if (t === "links") {
    const a = zufall(30, 95), b = zufall(5, Math.floor(a / 2)), c = zufall(2, a - b - 1);
    z = [`${a} - ${b} + ${c}`, `${a - b} + ${c}`, `${a - b + c}`]; ops = [[`${a} - ${b}`, a - b], [`${a - b} + ${c}`, a - b + c]];
    falsch = a - (b + c); falschText = `Ohne Klammer und ohne Punktrechnung rechnest du von links nach rechts: erst ${a} − ${b}.`;
    erstFalsch = `${b} + ${c}`; regel = "links";
  } else if (t === "linksteil") {
    const b = zufall(2, 6), c = zufall(2, 6), r = zufall(2, 9), a = b * c * r;
    z = [`${a} : ${b} * ${c}`, `${c * r} * ${c}`, `${c * r * c}`]; ops = [[`${a} : ${b}`, c * r], [`${c * r} * ${c}`, c * r * c]];
    falsch = r; falschText = `Mal und geteilt sind gleichrangig. Dann rechnest du von links nach rechts: erst ${a} : ${b}.`;
    erstFalsch = `${b} * ${c}`; regel = "links";
  } else if (t === "klammerinnen") {
    const c = zufall(5, 20), d = zufall(1, c - 1), e = c - d, b = zufall(2, 9), a = zufall(2, 40);
    z = [`${a} + ${b} * (${c} - ${d})`, `${a} + ${b} * ${e}`, `${a} + ${b * e}`, `${a + b * e}`];
    ops = [[`${c} - ${d}`, e], [`${b} * ${e}`, b * e], [`${a} + ${b * e}`, a + b * e]];
    falsch = (a + b) * e; falschText = `Nach der Klammer gilt Punkt vor Strich: erst ${b} · ${e}, dann plus ${a}.`;
    erstFalsch = `${a} + ${b}`; regel = "klammer";
  } else {
    const c = zufall(2, 9), q = zufall(2, 12), b = Math.random() < 0.6 ? c * zufall(1, 6) : zufall(2, 30), a = q * c + b;
    z = [`(${a} - ${b}) : ${c}`, `${q * c} : ${c}`, `${q}`]; ops = [[`${a} - ${b}`, q * c], [`${q * c} : ${c}`, q]];
    falsch = b % c === 0 ? a - b / c : null; falschText = `Die Klammer kommt zuerst: erst ${a} − ${b}, dann geteilt durch ${c}.`;
    erstFalsch = `${b} : ${c}`; regel = "klammer";
  }
  hinweis = { punkt: "Punkt vor Strich: Mal und geteilt kommen vor Plus und Minus.", klammer: "Klammern kommen immer zuerst, sogar vor Punkt vor Strich.", links: "Kommen nur Plus und Minus vor (oder nur Mal und geteilt), rechnest du von links nach rechts." }[regel];
  return { t, z, ops, falsch, falschText, erstFalsch, hinweis, regel, geschichte, H, T };
}
STATIONEN.push({
  id: "n-reihenfolge", titel: "Klammer und Punkt vor Strich", ziel: 5,
  vor: [
    { t: `<b>Klammern zuerst.</b> In (8 + 4) · 3 rechnest du erst 8 + 4 = 12, dann 12 · 3 = 36.`,
      v: () => zeilenBild(["(8 + 4) · 3", "= 12 · 3", "= 36"], 0) },
    { t: `<b>Punkt vor Strich:</b> Mal und geteilt kommen vor Plus und Minus. 5 + 4 · 3 = 5 + 12 = 17.`,
      v: () => zeilenBild(["5 + 4 · 3", "= 5 + 12", "= 17"], 0),
      f: { q: "Was ergibt 20 − 3 · 4?", o: [
        { t: "8", ok: true, w: "Erst 3 · 4 = 12, dann 20 − 12 = 8." },
        { t: "68", w: "So hast du von links gerechnet: 17 · 4. Punkt vor Strich: erst 3 · 4 = 12." },
        { t: "12", w: "12 ist nur das Zwischenergebnis 3 · 4. Danach kommt noch 20 − 12." }] } },
    { t: `Sonst rechnest du <b>von links nach rechts</b>: 20 − 8 + 3 = 12 + 3 = 15 und 24 : 4 · 2 = 6 · 2 = 12.`,
      v: () => zeilenBild(["20 − 8 + 3 = 12 + 3 = 15", "24 : 4 · 2 = 6 · 2 = 12"]),
      f: { q: "Was ergibt 24 : 4 · 2?", o: [
        { t: "12", ok: true, w: "Von links: 24 : 4 = 6, dann 6 · 2 = 12." },
        { t: "3", w: "So wäre es mit Klammer: 24 : (4 · 2). Ohne Klammer rechnest du von links." },
        { t: "6", w: "6 ist nur das Zwischenergebnis. Danach kommt noch · 2." }] } },
    { t: `Alles zusammen: erst die Klammer, dann Punkt vor Strich. Schreib nach jedem Schritt die ganze Zeile neu.`,
      v: () => zeilenBild(["3 · (7 − 2) + 10 : 5", "= 3 · 5 + 10 : 5", "= 15 + 2", "= 17"], 0) },
  ],
  merke: `<b>Klammern</b> zuerst, dann <b>Punkt vor Strich</b> (· und : vor + und −), sonst <b>von links nach rechts</b>. Nach jedem Schritt die ganze Zeile neu schreiben.`,
  stolper: `24 : 4 · 2 ist 12, nicht 3: Mal und geteilt sind gleichrangig, also von links. Und 20 − 8 + 3 ist 15, nicht 9.`,
  neu() {
    const m = reihenfolgeMuster(), { z, ops, H, T } = m, wert = ops[ops.length - 1][1];
    return {
      html: (m.geschichte ? `<p>${m.geschichte.t}</p><p>Dazu passt der Term unten. Berechne ihn.</p>` : `<p>Berechne.</p>`) + `<p class="gl">${H(z[0])}</p>`,
      geschichte: "reihe-" + m.t + (m.geschichte ? "-" + m.geschichte.n : ""),
      felder: [Z("x", "Ergebnis", wert, [{ wert: m.falsch, text: m.falschText }])],
      tipps: [m.hinweis, `Rechne zuerst ${H(ops[0][0])}.`, `Danach heißt die Zeile ${H(z[1])}.`],
      loesung: rechenweg(z.map((zeile, i) => [(i ? "= " : "") + H(zeile), i < ops.length ? `${i ? "dann" : "zuerst"} ${H(ops[i][0])}` : ""])),
      sok: { term: T(z[0]), zeilen: z.map(T), ops: ops.map(([o, w]) => ({ tex: T(o), wert: w })), wert, falsch: m.falsch, falschText: m.falschText, erstFalsch: T(m.erstFalsch), hinweis: m.hinweis, regel: m.regel },
    };
  },
});

/* ---------- 4 · Geschickt rechnen ---------- */
STATIONEN.push({
  id: "n-vorteil", titel: "Geschickt rechnen", ziel: 5,
  vor: [
    { t: `Beim <b>Plus</b> darfst du tauschen und anders zusammenfassen. Such Paare, die eine runde Zahl ergeben: 37 + 48 + 63 = (37 + 63) + 48 = 100 + 48 = 148.`,
      v: () => zeilenBild(["37 + 48 + 63", "= (37 + 63) + 48", "= 100 + 48", "= 148"], 1) },
    { t: `Beim <b>Mal</b> ebenso: 25 · 7 · 4 = (25 · 4) · 7 = 100 · 7 = 700.`,
      v: () => zeilenBild(["25 · 7 · 4", "= (25 · 4) · 7", "= 100 · 7", "= 700"], 1),
      f: { q: "Welches Paar fasst du bei 4 · 13 · 25 zuerst zusammen?", o: [
        { t: "4 · 25", ok: true, w: "4 · 25 = 100, dann 100 · 13 = 1 300." },
        { t: "4 · 13", w: "Das geht auch, aber 52 · 25 ist mühsam. 4 · 25 = 100 ist viel bequemer." },
        { t: "13 · 25", w: "13 · 25 ist schwer im Kopf. 4 · 25 = 100 ist bequemer." }] } },
    { t: `<b>Verteilen:</b> 7 · 98 ist 7 · 100 minus 7 · 2. Also 700 − 14 = 686.`,
      v: () => zeilenBild(["7 · 98", "= 7 · 100 − 7 · 2", "= 700 − 14", "= 686"], 1),
      f: { q: "Was ergibt 6 · 99?", o: [
        { t: "594", ok: true, w: "6 · 100 − 6 · 1 = 600 − 6." },
        { t: "599", w: "Du hast nur 1 abgezogen. Es ist aber 6-mal 1 zu viel: 600 − 6." },
        { t: "600", w: "6 · 100 ist zu viel. Es sind 6 · 99, also noch 6 weniger." }] } },
    { t: `<b>Ausklammern:</b> Steht in beiden Produkten derselbe Faktor, fasst du zusammen: 12 · 15 + 12 · 5 = 12 · (15 + 5) = 12 · 20 = 240.`,
      v: () => zeilenBild(["12 · 15 + 12 · 5", "= 12 · (15 + 5)", "= 12 · 20", "= 240"], 1) },
  ],
  merke: `Bei Plus und bei Mal darfst du <b>tauschen</b> und <b>anders klammern</b>. <b>Verteilen:</b> 7 · 98 = 7 · 100 − 7 · 2. <b>Ausklammern:</b> 12 · 15 + 12 · 5 = 12 · 20.`,
  stolper: `8 · 99 ist nicht 800 − 1. Es ist 8-mal 1 zu viel: 800 − 8 = 792. Beim Minus darfst du nicht tauschen: 10 − 3 ist nicht 3 − 10.`,
  neu() {
    const v = wahl(["paar", "paar", "mal", "mal", "fast", "fast", "aus"]);
    if (v === "paar") {
      let a, b, c, k;
      do {
        k = wahl([100, 100, 200]);
        a = k === 100 ? zufall(11, 89) : zufall(111, 189); c = k - a; b = zufall(12, 99);
      } while (a % 10 === 0 || b % 10 === 0 || (a + b) % 10 === 0 || (b + c) % 10 === 0 || b === a || b === c);
      const geschichte = Math.random() < 0.4;
      const optionen = mischen([`${a} + ${c}`, `${a} + ${b}`, `${b} + ${c}`]), ri = optionen.indexOf(`${a} + ${c}`);
      return {
        html: (geschichte ? `<p>Lena sammelt Muscheln: am Montag ${a}, am Dienstag ${b}, am Mittwoch ${c}. Wie viele sind es zusammen?</p>` : `<p>Rechne geschickt.</p>`) + `<p class="gl">${a} + ${b} + ${c}</p>`,
        geschichte: "paar" + (geschichte ? "-muscheln" : ""),
        felder: [Z("x", "Ergebnis", a + b + c, [{ wert: a + b + c - 10, text: "Fast. Prüfe den Übertrag beim Addieren." }, { wert: a + b + c + 10, text: "Fast. Prüfe den Übertrag beim Addieren." }])],
        auswahl: { label: "Dieses Paar fasse ich zuerst zusammen:", optionen, richtig: ri,
          falsch: (i) => { const [x, y] = optionen[i].split(" + ").map(Number); return `${x} + ${y} = ${x + y}. Das ist keine runde Zahl. Such das Paar, das ${k} ergibt.`; } },
        tipps: [`Welche zwei Zahlen ergeben zusammen ${k}? Schau auf die Einer: Sie müssen zusammen 10 ergeben.`, `${a} + ${c} = ${k}.`, `Rechne ${k} + ${b}.`],
        loesung: rechenweg([[`${a} + ${b} + ${c}`, ""], [`= (${a} + ${c}) + ${b}`, "tauschen"], [`= ${k} + ${b}`, ""], [`= <b>${a + b + c}</b>`, ""]]),
        sok: { v: "paar", a, b, c, k },
      };
    }
    if (v === "mal") {
      const [p, q] = wahl([[25, 4], [25, 4], [50, 2], [20, 5], [125, 8], [250, 4]]);
      let k; do k = zufall(3, 19); while (k % 10 === 0 || k === p || k === q);
      const vorn = Math.random() < 0.5, term = vorn ? `${p} · ${k} · ${q}` : `${q} · ${k} · ${p}`;
      const paare = [`${p} · ${q}`, `${p} · ${k}`, `${k} · ${q}`];
      const optionen = mischen([...paare]), ri = optionen.indexOf(paare[0]);
      return {
        html: `<p>Rechne geschickt.</p><p class="gl">${term}</p>`, geschichte: "mal-" + p,
        felder: [Z("x", "Ergebnis", p * q * k, [{ wert: p * q + k, text: `Alle drei Zahlen werden malgenommen: ${p * q} · ${k}, nicht ${p * q} + ${k}.` }])],
        auswahl: { label: "Dieses Paar fasse ich zuerst zusammen:", optionen, richtig: ri,
          falsch: (i) => `${optionen[i]} geht auch, ist aber mühsam. ${p} · ${q} = ${g3(p * q)} ist viel bequemer.` },
        tipps: [`Welche zwei Zahlen ergeben malgenommen eine runde Zahl?`, `${p} · ${q} = ${g3(p * q)}.`, `Rechne ${g3(p * q)} · ${k}.`],
        loesung: rechenweg([[term, ""], [`= (${p} · ${q}) · ${k}`, "tauschen"], [`= ${g3(p * q)} · ${k}`, ""], [`= <b>${g3(p * q * k)}</b>`, ""]]),
        sok: { v: "mal", p, q, k, vorn },
      };
    }
    if (v === "fast") {
      const [m, basis] = wahl([[99, 100], [98, 100], [101, 100], [102, 100], [999, 1000], [1001, 1000], [49, 50], [51, 50], [199, 200]]);
      const j = Math.abs(m - basis), minus = m < basis;
      let k; do k = zufall(3, 19); while (k % 10 === 0);
      const geschichte = m === 99 && Math.random() < 0.5;
      const opt = [`${g3(basis)} ${minus ? "−" : "+"} ${j}`, `${g3(basis)} ${minus ? "+" : "−"} ${j}`, `${basis - 10} ${minus ? "−" : "+"} ${j}`];
      const werteOpt = [m, minus ? basis + j : basis - j, minus ? basis - 10 - j : basis - 10 + j];
      const reihenf = mischen([0, 1, 2]), optionen = reihenf.map((i) => opt[i]), ri = reihenf.indexOf(0);
      return {
        html: (geschichte ? `<p>Ein Heft kostet 99 Cent. Wie viel Cent kosten ${k} Hefte?</p>` : `<p>Rechne geschickt.</p>`) + `<p class="gl">${k} · ${g3(m)}</p>`,
        geschichte: "fast-" + m + (geschichte ? "-hefte" : ""),
        felder: [Z("x", geschichte ? "Preis in Cent" : "Ergebnis", k * m, [
          { wert: minus ? k * basis - j : k * basis + j, text: `Du hast nur einmal ${j} ${minus ? "abgezogen" : "dazugezählt"}. Es sind aber ${k}-mal ${j}: ${k} · ${j} = ${k * j}.` },
          { wert: minus ? k * basis + k * j : k * basis - k * j, text: `Falsche Richtung: ${g3(m)} ist ${minus ? "kleiner" : "größer"} als ${g3(basis)}, also ${minus ? "abziehen" : "dazuzählen"}.` },
          { wert: k * basis, text: `${k} · ${g3(basis)} ist nur der erste Schritt. Es fehlt noch ${minus ? "minus" : "plus"} ${k} · ${j}.` }])],
        auswahl: { label: `So zerlege ich ${g3(m)}:`, optionen, richtig: ri,
          falsch: (i) => `${optionen[i]} ergibt ${g3(werteOpt[reihenf[i]])}, nicht ${g3(m)}.` },
        tipps: [`${g3(m)} liegt nah bei ${g3(basis)}: ${g3(m)} = ${opt[0]}.`, `Rechne ${k} · ${g3(basis)} ${minus ? "−" : "+"} ${k} · ${j}.`],
        loesung: rechenweg([[`${k} · ${g3(m)}`, ""], [`= ${k} · ${g3(basis)} ${minus ? "−" : "+"} ${k} · ${j}`, "verteilen"], [`= ${g3(k * basis)} ${minus ? "−" : "+"} ${k * j}`, ""], [`= <b>${g3(k * m)}</b>`, ""]]),
        sok: { v: "fast", m, basis, j, minus, k },
      };
    }
    /* aus: ausklammern */
    const minus = Math.random() < 0.3, s = wahl([10, 20, 50, 100]);
    let a, b, c;
    do {
      a = zufall(3, 19);
      if (minus) { c = zufall(2, 40); b = s + c; } else { b = zufall(2, s - 2); c = s - b; }
    } while (a === b || a === c || b === c || a % 10 === 0);
    const geschichte = !minus && s <= 50 && Math.random() < 0.4;
    const opt = mischen([a, b, c]), ri = opt.indexOf(a);
    return {
      html: (geschichte ? `<p>Am Freitag kaufen ${a} Kinder ein Eis zu je ${b} Cent, am Samstag kaufen ${a} Kinder eines zu je ${c} Cent. Wie viele Cent sind das zusammen?</p>` : `<p>Rechne geschickt.</p>`) + `<p class="gl">${a} · ${b} ${minus ? "−" : "+"} ${a} · ${c}</p>`,
      geschichte: "aus" + (minus ? "-minus" : "") + (geschichte ? "-eis" : ""),
      felder: [Z("x", geschichte ? "Cent zusammen" : "Ergebnis", a * s, [
        { wert: minus ? a - s : a + s, text: `Ausgeklammert wird mit Mal: ${a} · (${b} ${minus ? "−" : "+"} ${c}) = ${a} · ${s}.` },
        { wert: a * b, text: `Das ist nur das erste Produkt. Es fehlt noch ${minus ? "minus" : "plus"} ${a} · ${c}.` }])],
      auswahl: { label: "Dieser Faktor steht in beiden Produkten:", optionen: opt.map(String), richtig: ri,
        falsch: (i) => `${opt[i]} steht nur in einem der beiden Produkte. In beiden steht die ${a}.` },
      tipps: [`Die ${a} steht in beiden Produkten. Klammere sie aus.`, `${a} · (${b} ${minus ? "−" : "+"} ${c}) = ${a} · ${s}.`],
      loesung: rechenweg([[`${a} · ${b} ${minus ? "−" : "+"} ${a} · ${c}`, ""], [`= ${a} · (${b} ${minus ? "−" : "+"} ${c})`, "ausklammern"], [`= ${a} · ${s}`, ""], [`= <b>${g3(a * s)}</b>`, ""]]),
      sok: { v: "aus", a, b, c, s, minus },
    };
  },
});

/* ---------- 5 · Schriftlich multiplizieren ---------- */
/* Teilprodukt mit vergessenen Überträgen: jede Stelle nur die Einerziffer */
const ohneUebertrag = (a, d) => String(a).split("").reverse().reduce((s, c, i) => s + ((Number(c) * d) % 10) * P(i), 0);
const ueberschlag = (a, b) => rund(a, 2) * rund(b, 1);
STATIONEN.push({
  id: "n-schriftlich", titel: "Schriftlich multiplizieren", ziel: 4,
  vor: [
    { t: `Zuerst ein <b>Überschlag</b>: 412 · 38 ≈ 400 · 40 = 16${NB}000. So weißt du, wie groß das Ergebnis ungefähr wird.`,
      v: () => schriftBild(412, 38, 0, 0) },
    { t: `Nun mit der <b>Zehnerziffer</b> 3: 412 · 3 = 1${NB}236. Diese Zeile endet unter der 3, also eine Stelle weiter links. Sie zählt ja Zehner.`,
      v: () => schriftBild(412, 38, 1, 1),
      f: { q: "Warum rückt die erste Zeile eine Stelle nach links?", o: [
        { t: "Die 3 steht für 30, also zählt die Zeile Zehner", ok: true, w: "Genau: 412 · 30 = 12 360. Das Rücken ersetzt die Null." },
        { t: "Damit es ordentlicher aussieht", w: "Es hat einen Grund: Die 3 in 38 bedeutet 30. Die Zeile zählt Zehner." },
        { t: "Weil 1 236 vier Stellen hat", w: "Die Länge spielt keine Rolle. Die 3 in 38 bedeutet 30, darum zählt die Zeile Zehner." }] } },
    { t: `Dann mit der <b>Einerziffer</b> 8: 412 · 8 = 3${NB}296, rechtsbündig unter der 8. Von rechts: 8 · 2 = 16, schreibe 6, merke 1.`,
      v: () => schriftBild(412, 38, 2, 2),
      f: { q: "8 · 2 = 16. Was schreibst du in die Einerspalte?", o: [
        { t: "6, und die 1 merke ich mir", ok: true, w: "Ja. Die 1 kommt bei der nächsten Stelle dazu: 8 · 1 + 1 = 9." },
        { t: "16", w: "In jede Spalte passt nur eine Ziffer. Schreib 6 und merke dir die 1." },
        { t: "1, und die 6 merke ich mir", w: "Andersherum: Die Einer (6) schreibst du hin, die Zehner (1) merkst du dir." }] } },
    { t: `Zum Schluss beide Zeilen <b>addieren</b>: 15${NB}656. Das passt gut zum Überschlag 16${NB}000.`,
      v: () => schriftBild(412, 38, 3, 4) },
  ],
  merke: `Überschlag, dann mit jeder Ziffer der zweiten Zahl einzeln malnehmen. Die <b>Zehnerzeile</b> rückt eine Stelle nach links. Überträge merken und dazuzählen. Zum Schluss addieren und mit dem Überschlag vergleichen.`,
  stolper: `Rückt die Zehnerzeile nicht nach links, ist das Ergebnis viel zu klein. Der Überschlag verrät es.`,
  neu() {
    let a, t, u;
    do { a = zufall(112, 989); t = zufall(1, 9); u = zufall(2, 9); } while (a % 10 === 0 || ohneUebertrag(a, t) === a * t && ohneUebertrag(a, u) === a * u);
    const b = 10 * t + u, erg = a * b, mitUe = Math.random() < 0.6, ue = ueberschlag(a, b);
    const g = wahl([
      { n: "rein", t: `Rechne schriftlich.` },
      { n: "bus", t: `Ein Reisebus fährt an ${b} Tagen jeweils ${a} km. Wie viele Kilometer sind das zusammen?` },
      { n: "karten", t: `In eine Kiste passen ${a} Sammelkarten. Wie viele Karten sind in ${b} Kisten?` },
      { n: "stadion", t: `Ein Stadion hat ${b} Blöcke mit je ${a} Plätzen. Wie viele Plätze sind das?` },
      { n: "seiten", t: `Eine Druckerei druckt ${b} Bücher mit je ${a} Seiten. Wie viele Seiten sind das?` },
    ]);
    const felder = [];
    if (mitUe) felder.push(Z("ue", `Überschlag (${a} auf Hunderter, ${b} auf Zehner)`, ue, [{ wert: erg, text: "Das ist schon das genaue Ergebnis. Beim Überschlag rundest du zuerst und rechnest dann im Kopf." }]));
    felder.push(Z("t1", `erste Zeile: ${a} · ${t}`, a * t, [
      { wert: ohneUebertrag(a, t), text: "Du hast die Überträge vergessen. Was du dir merkst, zählst du bei der nächsten Stelle dazu." },
      { wert: a * t * 10, text: `In die Zeile schreibst du nur ${a} · ${t}. Dass sie eine Stelle nach links rückt, ersetzt die Null.` }]));
    felder.push(Z("t2", `zweite Zeile: ${a} · ${u}`, a * u, [
      { wert: ohneUebertrag(a, u), text: "Du hast die Überträge vergessen. Was du dir merkst, zählst du bei der nächsten Stelle dazu." }]));
    felder.push(Z("erg", "Ergebnis", erg, [
      { wert: a * t + a * u, text: "Die erste Zeile muss eine Stelle weiter links stehen, denn sie zählt Zehner. So ist das Ergebnis viel zu klein." },
      { wert: ohneUebertrag(a, t) * 10 + a * u, text: "Prüfe die Überträge in der ersten Zeile." },
      { wert: a * t * 10 + ohneUebertrag(a, u), text: "Prüfe die Überträge in der zweiten Zeile." }]));
    return {
      html: `<p>${g.t}</p><p class="gl">${a} · ${b}</p>`, geschichte: "schriftlich-" + g.n,
      bild: schriftBild(a, b, 0),
      felder,
      tipps: [`Überschlag: ${rund(a, 2)} · ${rund(b, 1)} = ${g3(ue)}.`, `Erste Zeile ${a} · ${t}, eine Stelle nach links gerückt. Zweite Zeile ${a} · ${u}.`, `${g3(a * t * 10)} + ${g3(a * u)}`],
      loesung: `${schriftBild(a, b, 3)}<p>Überschlag: ${rund(a, 2)} · ${rund(b, 1)} = ${g3(ue)}<br>${a} · ${t} = ${g3(a * t)} (eine Stelle nach links) · ${a} · ${u} = ${g3(a * u)}<br>${g3(a * t * 10)} + ${g3(a * u)} = <b>${g3(erg)}</b></p>`,
      sok: { a, b, t, u, ue, erg, mitUe },
    };
  },
});

/* ---------- 6 · gemischt ---------- */
STATIONEN.push({
  id: "n-mix", titel: "Gemischte Aufgaben", ziel: 8, vor: null,
  merke: `Erst lesen: Stellenwert, Runden, Reihenfolge, geschickt rechnen oder schriftlich? Dann Schritt für Schritt.`,
  stolper: `Bei jeder Aufgabe neu fragen: Klammer? Punkt vor Strich? Welche Stelle ist gemeint?`,
  neu() {
    const quelle = wahl(["n-stellen", "n-runden", "n-reihenfolge", "n-vorteil", "n-schriftlich"]);
    const a = STATIONEN.find((s) => s.id === quelle).neu();
    a.herkunft = quelle;
    return a;
  },
});
