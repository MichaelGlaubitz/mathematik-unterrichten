/* ============================================================
   4. Die Stationen · Dezimalzahlen (Klasse 6)
   Jede Station: id, titel, vor (Schritte, auf Wunsch mit Frage f),
   merke, stolper, neu() → Aufgabe, ziel (Serie richtig in Folge)
   Aufgabe: { html, bild?, geschichte, felder:[{id,label,wert,tol,art,fallen}],
              auswahl?, tipps:[html], loesung:html, sok:{…} }
   Ergebnisse sind abbrechende Dezimalzahlen: Feldart "z" mit winziger
   Toleranz. Alle Werte gehen durch r6(), damit kein 0,30000000004 entsteht.
   sok trägt die gewürfelten Größen für das Gespräch mit Sokrates
   (public/trainer/sokrates-dezimalzahlen.js).
   ============================================================ */
const STATIONEN = [];

const r6 = (x) => Math.round(x * 1e6) / 1e6;
const dk = (x) => kz(r6(x), 6);                                   // 0,375 · 12,5
const nks = (x) => (dk(x).split(",")[1] || "").length;           // Nachkommastellen
const mitNullen = (x, st) => r6(x).toFixed(st).replace(".", ",");  // 0,70
const eur = (x) => mitNullen(x, 2) + " €";
const ohneKomma = (x) => Number(dk(x).replace(",", ""));          // 2,35 → 235
const hoch = (k) => 10 ** k;
const sw = (n) => (n === 0 ? "keine Stelle" : n === 1 ? "eine Stelle" : `${n} Stellen`);
/* Fallen: ohne Text, mit dem Wert der Lösung oder doppelt fallen weg */
function sieb(wert, fallen) {
  const da = new Set();
  return fallen.filter((f) => {
    if (!f.text || !Number.isFinite(f.wert) || f.wert < 0 || Math.abs(f.wert - wert) < 1e-7) return false;
    const k = r6(f.wert);
    if (da.has(k)) return false;
    da.add(k); return true;
  }).map((f) => ({ ...f, wert: r6(f.wert) }));
}
const Fz = (id, label, wert, fallen = [], tol = 1e-6) => ({ id, label, wert: r6(wert), tol, art: "z", fallen: sieb(wert, fallen) });
const rechenweg = (zeilen) => `<div class="rweg">${zeilen.map(([g, r], i) => `<div class="rz${i === zeilen.length - 1 ? " neu" : ""}"><span>${g}</span>${r ? `<span class="rnr">${r}</span>` : ""}</div>`).join("")}</div>`;
const gross = (html) => `<p class="gl" style="font-size:1.3em;text-align:center;padding:10px 0">${html}</p>`;
const zehnerName = { 10: "Zehntel", 100: "Hundertstel", 1000: "Tausendstel" };
const STELLE = ["Zehntel", "Hundertstel", "Tausendstel"];

/* ---------- Zeichnungen ---------- */
/* Stellenwerttafel. zeilen: [{x, k?, nullen?}] · o.mark: Spaltenkürzel, das hervortritt */
function stellenTafel(zeilen, o = {}) {
  const ganzMax = Math.min(4, Math.max(o.ganz || 1, ...zeilen.map((z) => String(Math.floor(r6(z.x))).length)));
  const dezMax = Math.min(3, Math.max(o.dez || 1, ...zeilen.map((z) => Math.max(nks(z.x), z.nullen || 0))));
  const kopf = ["T", "H", "Z", "E"].slice(4 - ganzMax).concat(["z", "h", "t"].slice(0, dezMax));
  const W = 46, X0 = 190 - (kopf.length * W) / 2, H = 34, hoehe = 36 + H * zeilen.length + 26;
  let s = `<svg class="fig" viewBox="0 0 380 ${hoehe}" role="img" aria-label="Stellenwerttafel">`;
  kopf.forEach((k, c) => {
    const x = X0 + c * W;
    if (o.mark === k) s += `<rect x="${x}" y="4" width="${W}" height="${30 + H * zeilen.length}" class="fa"/>`;
    s += `<rect x="${x}" y="4" width="${W}" height="28" class="fl"/>`;
    s += `<text x="${x + W / 2}" y="24" text-anchor="middle" style="font-weight:700" class="${c >= ganzMax ? "tb" : ""}">${k}</text>`;
  });
  s += `<rect x="${X0}" y="4" width="${kopf.length * W}" height="${30 + H * zeilen.length}" class="l"/>`;
  for (let c = 1; c < kopf.length; c++) s += `<line class="${c === ganzMax ? "a" : "l"}" x1="${X0 + c * W}" y1="4" x2="${X0 + c * W}" y2="${34 + H * zeilen.length}"/>`;
  zeilen.forEach((z, r) => {
    const y = 34 + H * r, g = String(Math.floor(r6(z.x))), d = dk(z.x).split(",")[1] || "", dn = d.padEnd(z.nullen || 0, "0");
    s += `<line class="l" x1="${X0}" y1="${y}" x2="${X0 + kopf.length * W}" y2="${y}"/>`;
    g.split("").forEach((ch, i) => { const c = ganzMax - g.length + i; s += `<text x="${X0 + c * W + W / 2}" y="${y + 23}" text-anchor="middle" style="font-size:18px" class="${z.k || ""}">${ch}</text>`; });
    dn.split("").forEach((ch, i) => { const c = ganzMax + i; s += `<text x="${X0 + c * W + W / 2}" y="${y + 23}" text-anchor="middle" style="font-size:18px" class="${i >= d.length ? "tl" : z.k || ""}">${ch}</text>`; });
    s += `<circle cx="${X0 + ganzMax * W}" cy="${y + 25}" r="2.6" class="pa"/>`;
  });
  s += `<text x="190" y="${hoehe - 6}" text-anchor="middle" class="tl">z Zehntel · h Hundertstel · t Tausendstel</text>`;
  return s + `</svg>`;
}
/* Zahlenstrahl von … bis, Striche im Abstand schritt, beschriftet alle beschr; marken [{x, t, k}] */
function strahl(von, bis, schritt, beschr, marken = []) {
  const B = 380, L = 24, R = B - 26, Y = 62;
  const X = (x) => L + ((x - von) / (bis - von)) * (R - L);
  const n = Math.round((bis - von) / schritt), jede = Math.round(beschr / schritt);
  let s = `<svg class="fig" viewBox="0 0 ${B} 96" role="img" aria-label="Zahlenstrahl">`;
  s += `<line class="l" x1="${L - 10}" y1="${Y}" x2="${R + 12}" y2="${Y}"/><path class="pt" d="M${R + 18},${Y} l-10,-5 v10 z"/>`;
  for (let i = 0; i <= n; i++) {
    const x = r6(von + i * schritt), gr = i % jede === 0, mitte = !gr && jede % 2 === 0 && i % (jede / 2) === 0;
    s += `<line class="l" x1="${X(x)}" y1="${Y - (gr ? 8 : mitte ? 6 : 4)}" x2="${X(x)}" y2="${Y + (gr ? 8 : mitte ? 6 : 4)}"/>`;
    if (gr) s += `<text x="${X(x)}" y="${Y + 26}" text-anchor="middle" class="tl">${dk(x)}</text>`;
  }
  for (const m of marken) {
    s += `<circle cx="${X(m.x)}" cy="${Y}" r="5.5" class="p${m.k || "a"}"/>`;
    if (m.t !== "") s += `<text x="${X(m.x)}" y="${Y - 14}" text-anchor="middle" class="t${m.k || "a"}">${m.t ?? dk(m.x)}</text>`;
  }
  return s + `</svg>`;
}
/* Rechnung untereinander, Komma unter Komma. zeilen: [{t:"12,50", op?, k?, nullen?, strich?}] */
function kommaBild(zeilen, o = {}) {
  const teile = zeilen.map((z) => { const [g, d = ""] = z.t.split(","); return { ...z, g, d }; });
  const gM = Math.max(...teile.map((z) => z.g.length)), dM = Math.max(...teile.map((z) => z.d.length));
  const W = 20, breite = (gM + dM + 2) * W, X0 = 190 - breite / 2 + W, H = 32, hoehe = H * zeilen.length + 16;
  const xKomma = X0 + gM * W - W / 2 + 8;
  let s = `<svg class="fig" viewBox="0 0 380 ${hoehe}" role="img" aria-label="Rechnung untereinander">`;
  if (o.spalte !== false) s += `<rect x="${xKomma - 7}" y="2" width="14" height="${hoehe - 4}" class="fb"/>`;
  teile.forEach((z, r) => {
    const y = 26 + H * r;
    if (z.strich) s += `<line class="l" x1="${X0 - W * 1.2}" y1="${y - 22}" x2="${X0 + (gM + dM + 0.6) * W}" y2="${y - 22}" style="stroke-width:2"/>`;
    if (z.op) s += `<text x="${X0 - W}" y="${y}" text-anchor="middle" style="font-size:18px" class="tl">${z.op}</text>`;
    z.g.split("").forEach((ch, i) => { s += `<text x="${X0 + (gM - z.g.length + i) * W}" y="${y}" text-anchor="middle" style="font-size:18px" class="${z.k || ""}">${ch}</text>`; });
    if (z.d.length) s += `<text x="${xKomma}" y="${y}" text-anchor="middle" style="font-size:18px" class="${z.k || ""}">,</text>`;
    z.d.split("").forEach((ch, i) => { s += `<text x="${X0 + (gM + i) * W + 16}" y="${y}" text-anchor="middle" style="font-size:18px" class="${i >= z.d.length - (z.nullen || 0) ? "tl" : z.k || ""}">${ch}</text>`; });
  });
  return s + `</svg>`;
}
/* Hunderterfeld: k von 100 Kästchen gefärbt */
function hunderter(k, titel) {
  let s = `<svg class="fig" viewBox="0 0 380 ${titel ? 196 : 176}" role="img" aria-label="Hunderterfeld" style="max-width:300px">`;
  for (let i = 0; i < 100; i++) {
    const r = Math.floor(i / 10), c = i % 10;
    s += `<rect x="${110 + c * 16}" y="${8 + r * 16}" width="15" height="15" rx="2" class="${i < k ? "fa" : "fl"}" style="stroke:var(--text-leise);stroke-width:.6"/>`;
  }
  if (titel) s += `<text x="190" y="190" text-anchor="middle" class="tl">${titel}</text>`;
  return s + `</svg>`;
}
/* zwei Zahlen mit gleich vielen Stellen untereinander, Komma unter Komma */
const gleichLang = (liste) => { const st = Math.max(...liste.map(nks)); return liste.map((x) => mitNullen(x, st)); };

/* ---------- 1 · Bruch ↔ Dezimalzahl ---------- */
const NENNER = [2, 4, 5, 8, 10, 20, 25, 50];
function zehnerFaktor(n) { for (const z of [10, 100, 1000]) if (z % n === 0) return z / n; return 0; }

STATIONEN.push({
  id: "d-umwandeln", titel: "Brüche und Dezimalzahlen", ziel: 5,
  vor: [
    { t: `In der <b>Stellenwerttafel</b> geht es nach dem Komma weiter: erst die <b>Zehntel</b>, dann die <b>Hundertstel</b>, dann die <b>Tausendstel</b>. 0,375 heißt: 3 Zehntel, 7 Hundertstel, 5 Tausendstel.`,
      v: () => stellenTafel([{ x: 0.375 }], { mark: "h" }),
      f: { q: "Welchen Wert hat die 7 in 0,375?", o: [
        { t: "7 Hundertstel", ok: true, w: "Genau: die zweite Stelle nach dem Komma." },
        { t: "7 Zehntel", w: "Die Zehntel stehen direkt nach dem Komma. Dort steht die 3." },
        { t: "7 Tausendstel", w: "Die Tausendstel sind die dritte Stelle nach dem Komma. Dort steht die 5." }] } },
    { t: `Ein Bruch mit Nenner 10, 100 oder 1000 lässt sich sofort als Dezimalzahl schreiben: <span class="m">${brRoh(75, 100)} = 0,75</span>. Andere Brüche <b>erweitert</b> man vorher: <span class="m">${brRoh(3, 4)} = ${brRoh(75, 100)} = 0,75</span>.`,
      v: () => hunderter(75, "75 von 100 Kästchen: 0,75"),
      f: { q: `Wie schreibt man ${brRoh(2, 5)} als Dezimalzahl?`, o: [
        { t: "0,4", ok: true, w: `Mit 2 erweitert: ${brRoh(2, 5)} = ${brRoh(4, 10)} = 0,4.` },
        { t: "0,25", w: "Zähler und Nenner sind nicht die Ziffern nach dem Komma. Erweitere auf Zehntel." },
        { t: "2,5", w: "2,5 wäre mehr als 2 Ganze. Zwei Fünftel sind aber weniger als ein Ganzes." }] } },
    { t: `Geht das Erweitern schwer, teilst du einfach: Ein Bruch ist <b>Zähler : Nenner</b>. <span class="m">${brRoh(3, 8)} = 3 : 8 = 0,375</span>.`,
      v: () => kommaBild([{ t: "3,000" }, { t: "0,375", k: "ta", strich: true }], { spalte: false }) },
    { t: `Rückwärts liest du die Stellen ab und <b>kürzt</b>: 0,45 sind 45 Hundertstel. <span class="m">0,45 = ${brRoh(45, 100)} = ${brRoh(9, 20)}</span> (durch 5 gekürzt).`,
      v: () => stellenTafel([{ x: 0.45 }], { mark: "h" }) },
  ],
  merke: `Zwei Stellen nach dem Komma sind Hundertstel: 0,45 = ${brRoh(45, 100)}. Einen Bruch erweiterst du auf 10, 100 oder 1000, oder du rechnest Zähler : Nenner.`,
  stolper: `${brRoh(3, 4)} ist nicht 0,34 und nicht 0,3. Zähler und Nenner sind keine Ziffern nach dem Komma.`,
  neu() {
    const art = wahl(["zuDezimal", "zuDezimal", "zuBruch", "zuBruch", "stelle"]);
    if (art === "zuDezimal") {
      const n = wahl(NENNER);
      let z;
      do z = zufall(1, n - 1); while (ggt(z, n) !== 1);
      if (n <= 5 && Math.random() < 0.3) z += n * zufall(1, 3);      // unechter Bruch
      const f = zehnerFaktor(n), w = r6(z / n), N = n * f;
      const K = wahl([
        { n: "rein", h: () => `<p>Schreibe als Dezimalzahl:</p>${gross(brRoh(z, n))}`, l: "Dezimalzahl" },
        { n: "milch", h: () => `<p>Ein Rezept verlangt ${brRoh(z, n)} Liter Milch. Der Messbecher zeigt Liter mit Komma. Welche Zahl suchst du?</p>`, l: "Liter" },
        { n: "weg", h: () => `<p>Paulas Schulweg ist ${brRoh(z, n)} km lang. Gib die Länge als Dezimalzahl an.</p>`, l: "km" },
        { n: "pizza", h: () => `<p>Ein Kuchen wiegt 1 kg. Davon ist noch ${brRoh(z, n)} übrig. Wie viel Kilogramm sind das als Dezimalzahl?</p>`, l: "kg", nurEcht: true },
        { n: "klasse", h: () => `<p>${brRoh(z, n)} der Klasse fährt mit dem Rad. Schreibe den Anteil als Dezimalzahl.</p>`, l: "Anteil", nurEcht: true },
      ].filter((k) => !(k.nurEcht && z > n)));
      return {
        html: K.h(), geschichte: "zuDezimal-" + K.n,
        bild: N === 100 && z < n ? hunderter(0) : "",
        felder: [Fz("w", K.l, w, [
          { wert: Number("0." + z + "" + n), text: `Zähler und Nenner sind nicht die Ziffern nach dem Komma. ${brRoh(z, n)} heißt ${z} : ${n}.` },
          { wert: Number("0." + z), text: `Der Zähler allein ergibt nicht die Dezimalzahl. Erweitere auf ${N}: ${brRoh(z, n)} = ${brRoh(z * f, N)}.` },
          { wert: n / z, text: `Du hast Nenner durch Zähler gerechnet. Ein Bruch heißt Zähler : Nenner, also ${z} : ${n}.` },
          { wert: z * f, text: `${z * f} ist der neue Zähler. Es sind ${z * f} ${zehnerName[N]}, also ${dk(w)}.` },
        ])],
        tipps: [`Erweitere mit ${f}: Der Nenner soll ${N} werden.`, `${brRoh(z, n)} = ${brRoh(z * f, N)}. Das sind ${z * f} ${zehnerName[N]}.`, `Oder rechne ${z} : ${n}.`],
        loesung: rechenweg([[`${brRoh(z, n)} = ${brRoh(z * f, N)}`, `mit ${f} erweitert`], [`${z * f} ${zehnerName[N]} = <b>${dk(w)}</b>`, ""]]),
        sok: { art, z, n, f, N, w, kontext: K.n },
      };
    }
    if (art === "zuBruch") {
      const st = wahl([1, 2, 2, 3]), N = hoch(st);
      let zz;
      do zz = zufall(1, N - 1); while (zz % 10 === 0 || (Math.random() < 0.7 && ggt(zz, N) === 1));
      const x = r6(zz / N), g = ggt(zz, N), Z = zz / g, Nn = N / g;
      const teil = [];
      for (const p of [2, 5]) if (g % p === 0 && g / p > 1) teil.push({ z: zz / p, n: N / p, p });
      const K = wahl([
        { n: "rein", h: () => `<p>Schreibe als <b>vollständig gekürzten</b> Bruch:</p>${gross(dk(x))}` },
        { n: "glas", h: () => `<p>Ein Glas fasst ${dk(x)} Liter. Welcher Bruchteil eines Liters ist das? Kürze vollständig.</p>` },
        { n: "mehl", h: () => `<p>Von 1 kg Mehl wurden ${dk(x)} kg verbraucht. Welcher Bruchteil ist das? Kürze vollständig.</p>` },
        { n: "strecke", h: () => `<p>Ein Waldweg ist ${dk(x)} km lang. Welcher Bruchteil eines Kilometers ist das? Kürze vollständig.</p>` },
      ]);
      const nochKuerzen = "Richtig abgelesen, aber noch nicht vollständig gekürzt. Teile Zähler und Nenner durch dieselbe Zahl, bis es nicht mehr geht.";
      return {
        html: K.h(), geschichte: "zuBruch-" + K.n + "-" + st,
        bild: stellenTafel([{ x }]),
        felder: [
          Fz("z", "Zähler", Z, [{ wert: zz, text: nochKuerzen }, ...teil.map((t) => ({ wert: t.z, text: nochKuerzen }))]),
          Fz("n", "Nenner", Nn, [
            { wert: N, text: nochKuerzen }, ...teil.map((t) => ({ wert: t.n, text: nochKuerzen })),
            ...(st > 1 ? [{ wert: N / 10, text: `Zähle die Stellen nach dem Komma: ${st} Stellen heißen ${STELLE[st - 1]}, also Nenner ${N} vor dem Kürzen.` }] : []),
            { wert: N * 10, text: `Zähle die Stellen nach dem Komma: ${st} ${st === 1 ? "Stelle heißt Zehntel" : `Stellen heißen ${STELLE[st - 1]}`}, also Nenner ${N}.` },
          ]),
        ],
        tipps: [`${dk(x)} hat ${st} Stelle${st > 1 ? "n" : ""} nach dem Komma. Das sind ${STELLE[st - 1]}: ${brRoh(zz, N)}.`, g > 1 ? `Zähler und Nenner lassen sich durch ${g} teilen.` : `${zz} und ${N} haben keinen gemeinsamen Teiler mehr.`],
        loesung: rechenweg([[`${dk(x)} = ${brRoh(zz, N)}`, `${zz} ${STELLE[st - 1]}`], g > 1 ? [`= <b>${brRoh(Z, Nn)}</b>`, `durch ${g} gekürzt`] : [`<b>${brRoh(Z, Nn)}</b> ist schon gekürzt`, ""]]),
        sok: { art, x, st, zz, N, g, Z, Nn, kontext: K.n },
      };
    }
    /* stelle: Welchen Wert hat die Ziffer? */
    const ganzSt = wahl([1, 1, 2]), ziffern = mischen([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, ganzSt + 3);
    const ganz = Number(ziffern.slice(0, ganzSt).join("")), dez = ziffern.slice(ganzSt).join("");
    const x = r6(ganz + Number("0." + dez));
    const namen = (ganzSt === 2 ? ["Zehner"] : []).concat(["Einer", "Zehntel", "Hundertstel", "Tausendstel"]);
    const pos = zufall(Math.max(0, namen.length - 4), namen.length - 1), d = ziffern[pos];
    const optionen = namen.slice(-4).map((nm) => `${d} ${nm}`);
    const richtig = optionen.indexOf(`${d} ${namen[pos]}`);
    const nachKomma = pos - ganzSt + 1;          // 1 = Zehntel …, ≤ 0 vor dem Komma
    const wo = nachKomma >= 1 ? `der ${nachKomma}. Stelle nach dem Komma` : nachKomma === 0 ? "der letzten Stelle vor dem Komma" : "der vorletzten Stelle vor dem Komma";
    return {
      html: `<p>Welchen Wert hat die Ziffer <b>${d}</b> in der Zahl ${dk(x)}?</p>`, geschichte: "stelle-" + namen[pos],
      felder: [],
      auswahl: { label: `Die ${d} bedeutet …`, optionen, richtig,
        falsch: () => `Zähle vom Komma aus. Direkt nach dem Komma stehen die Zehntel, dann die Hundertstel, dann die Tausendstel. Die ${d} steht an ${wo}.` },
      tipps: [`Trage ${dk(x)} in eine Stellenwerttafel ein.`, `Die erste Stelle nach dem Komma sind die Zehntel.`],
      loesung: `${stellenTafel([{ x }], { mark: ["Z", "E", "z", "h", "t"][namen.length === 5 ? pos : pos + 1] })}<p>Die ${d} steht an ${wo}: <b>${d} ${namen[pos]}</b>.</p>`,
      sok: { art, x, d, pos, namen, ganzSt },
    };
  },
});

/* ---------- 2 · Ordnen und runden ---------- */
const NAMEN = ["Mia", "Ben", "Lea", "Tom", "Ela", "Jan", "Sara", "Noah", "Ida", "Emil"];
STATIONEN.push({
  id: "d-runden", titel: "Ordnen und runden", ziel: 5,
  vor: [
    { t: `Welche Zahl ist größer: 0,7 oder 0,68? Hänge eine <b>Null</b> an, dann haben beide gleich viele Stellen: <span class="m">0,70 &gt; 0,68</span>. 70 Hundertstel sind mehr als 68 Hundertstel.`,
      v: () => strahl(0.6, 0.8, 0.01, 0.1, [{ x: 0.68, k: "b" }, { x: 0.7 }]),
      f: { q: "Welche Zahl ist größer: 0,7 oder 0,68?", o: [
        { t: "0,7", ok: true, w: "0,7 = 0,70, und 70 Hundertstel sind mehr als 68 Hundertstel." },
        { t: "0,68", w: "68 ist zwar mehr als 7, aber die Stellen gehören nicht zusammen. 0,7 = 0,70 > 0,68." }] } },
    { t: `Beim Ordnen vergleichst du <b>Stelle für Stelle von links</b>: zuerst die Einer, dann die Zehntel, dann die Hundertstel. <span class="m">2,054 &lt; 2,45 &lt; 2,5</span>.`,
      v: () => stellenTafel([{ x: 2.5, nullen: 3 }, { x: 2.45, nullen: 3 }, { x: 2.054 }], { mark: "z" }) },
    { t: `<b>Runden</b> auf Zehntel: Schau auf die Ziffer <b>rechts daneben</b>, die Hundertstel. Bei 0 bis 4 rundest du ab, bei 5 bis 9 auf. <span class="m">3,47 ≈ 3,5</span>, denn die 7 ist größer als 4.`,
      v: () => strahl(3.4, 3.5, 0.01, 0.1, [{ x: 3.47 }]) },
    { t: `Vorsicht beim <b>Übertrag</b>: 2,96 auf Zehntel. Die 6 sagt: aufrunden. 9 Zehntel und 1 Zehntel sind 10 Zehntel, also ein ganzer Einer mehr: <span class="m">2,96 ≈ 3,0</span>. Die Null bleibt stehen, sie zeigt: auf Zehntel gerundet.`,
      v: () => strahl(2.9, 3.0, 0.01, 0.1, [{ x: 2.96 }]),
      f: { q: "Was ergibt 2,96 auf Zehntel gerundet?", o: [
        { t: "3,0", ok: true, w: "Genau. Aus 9 Zehnteln werden 10 Zehntel, das ist ein Einer." },
        { t: "2,10", w: "9 + 1 = 10 Zehntel sind ein ganzer Einer. Aus 2 Einern werden 3." },
        { t: "2,9", w: "Die Hundertstelziffer ist 6, also wird aufgerundet." }] } },
  ],
  merke: `Zum Vergleichen gleich viele Stellen machen (Nullen anhängen) und von links Stelle für Stelle vergleichen. Beim Runden entscheidet die Ziffer rechts neben der Rundungsstelle: 0–4 ab, 5–9 auf.`,
  stolper: `Mehr Ziffern heißt nicht größer: 0,7 ist größer als 0,68 und als 0,695.`,
  neu() {
    const art = wahl(["vergleich", "vergleich", "runden", "runden", "runden", "ablesen"]);
    if (art === "vergleich") {
      const K = wahl([
        { n: "rein", g: zufall(0, 9), e: "", frage: (gr) => `Welche Zahl ist die <b>${gr ? "größte" : "kleinste"}</b>?`, gr: Math.random() < 0.5, label: (gr) => (gr ? "Die größte Zahl ist …" : "Die kleinste Zahl ist …") },
        { n: "weitsprung", g: zufall(2, 4), e: " m", frage: () => "Beim Weitsprung wurden diese Weiten gemessen. Wer ist am <b>weitesten</b> gesprungen?", gr: true, label: () => "Am weitesten sprang …" },
        { n: "schwimmen", g: zufall(28, 45), e: " s", frage: () => "Beim Schwimmen über 50 m wurden diese Zeiten gestoppt. Wer war am <b>schnellsten</b>?", gr: false, label: () => "Am schnellsten war …" },
        { n: "paket", g: zufall(1, 5), e: " kg", frage: () => "Vier Pakete werden gewogen. Welches ist am <b>leichtesten</b>?", gr: false, label: () => "Am leichtesten ist …" },
      ]);
      const g = K.g;
      let zahlen;
      do {
        const d1 = zufall(2, 8);
        zahlen = [...new Set(mischen([
          d1 / 10, (d1 - 1) / 10 + zufall(1, 9) / 100, d1 / 10 + zufall(1, 9) / 1000, zufall(1, 9) / 100, d1 / 10 + zufall(1, 9) / 100, (d1 - 1) / 10 + zufall(1, 9) / 1000 + zufall(1, 9) / 100,
        ].map((v) => r6(g + v))))].slice(0, 4);
      } while (zahlen.length < 4);
      const ziel = K.gr ? Math.max(...zahlen) : Math.min(...zahlen), richtig = zahlen.indexOf(ziel);
      const wer = K.n === "rein" ? null : mischen(NAMEN.slice()).slice(0, 4);
      const optionen = zahlen.map((v, i) => (wer ? `${wer[i]}: ${dk(v)}${K.e}` : dk(v)));
      const lang = gleichLang(zahlen);
      return {
        html: `<p>${K.frage(K.gr)}</p><p class="gl">${zahlen.map((v, i) => (wer ? `${wer[i]} ${dk(v)}${K.e}` : dk(v))).join(" &nbsp;·&nbsp; ")}</p>`, geschichte: "vergleich-" + K.n,
        felder: [],
        auswahl: { label: K.label(K.gr), optionen, richtig,
          falsch: (i) => `${nks(zahlen[i]) > nks(ziel) && (K.gr ? zahlen[i] < ziel : zahlen[i] > ziel) ? "Mehr Ziffern heißt nicht " + (K.gr ? "größer" : "kleiner") + ". " : ""}Hänge Nullen an, bis alle gleich viele Stellen haben: ${lang.join("; ")}. Dann vergleiche Stelle für Stelle von links.` },
        tipps: [`Schreibe alle Zahlen mit gleich vielen Stellen nach dem Komma.`, `${lang.join("; ")}`],
        loesung: `<p>Mit gleich vielen Stellen: ${lang.join("; ")}.</p><p>${K.gr ? "Am größten" : "Am kleinsten"} ist <b>${dk(ziel)}${K.e}</b>${wer ? ` (${wer[richtig]})` : ""}.</p>`,
        sok: { art, zahlen, wer, e: K.e.trim(), gr: K.gr, richtig, kontext: K.n },
      };
    }
    if (art === "runden") {
      const ziele = [{ u: 1000, name: "ganze Zahl", st: 0 }, { u: 100, name: "Zehntel", st: 1 }, { u: 10, name: "Hundertstel", st: 2 }];
      const K = wahl([
        { n: "rein", z: [0, 1, 2], g: () => zufall(0, 30), text: (x, zl) => `Runde ${dk(x)} auf ${zl.st === 0 ? "eine ganze Zahl" : zl.name}.`, e: "" },
        { n: "weitsprung", z: [0, 1, 2], g: () => zufall(2, 5), text: (x, zl) => `Ein Weitsprung wird mit ${dk(x)} m gemessen. Runde auf ${["ganze Meter", "Dezimeter (Zehntel)", "Zentimeter (Hundertstel)"][zl.st]}.`, e: " m" },
        { n: "preis", z: [0, 2], g: () => zufall(1, 3), text: (x, zl) => `Ein Liter Benzin kostet ${dk(x)} €. Runde auf ${zl.st === 0 ? "ganze Euro" : "Cent (Hundertstel)"}.`, e: " €", dez: 3 },
        { n: "zeit", z: [1], g: () => zufall(10, 16), text: (x) => `Eine Läuferin braucht für 100 m ${dk(x)} s. Runde auf Zehntelsekunden.`, e: " s", dez: 2 },
        { n: "gewicht", z: [0, 1], g: () => zufall(1, 9), text: (x, zl) => `Eine Packung Kartoffeln wiegt ${dk(x)} kg. Runde auf ${zl.st === 0 ? "ganze Kilogramm" : "Zehntel Kilogramm"}.`, e: " kg" },
      ]);
      const zl = ziele[wahl(K.z)];
      const dez = K.dez || Math.max(zl.st + 1, wahl([2, 3, 3]));
      const uebertrag = zl.st > 0 && Math.random() < 0.35;
      let ziff = [zufall(0, 9), zufall(0, 9), zufall(1, 9)].slice(0, dez);
      ziff[dez - 1] = zufall(1, 9);
      if (uebertrag) { ziff[zl.st - 1] = 9; ziff[zl.st] = zufall(5, 9); }
      const g = K.g(), n = g * 1000 + Number(ziff.join("").padEnd(3, "0"));   // in Tausendsteln
      const x = r6(n / 1000), r = r6((Math.round(n / zl.u) * zl.u) / 1000);
      const ab = r6((Math.floor(n / zl.u) * zl.u) / 1000), auf = r6((Math.ceil(n / zl.u) * zl.u) / 1000);
      const entsch = zl.st === 0 ? ziff[0] : ziff[zl.st], aufgerundet = r > ab + 1e-9;
      const andere = ziele.filter((v) => v !== zl && v.st < dez).map((v) => r6((Math.round(n / v.u) * v.u) / 1000));
      const fallen = [
        aufgerundet ? { wert: ab, text: `Die Ziffer rechts von der Rundungsstelle ist ${entsch}. Bei 5 bis 9 wird <b>auf</b>gerundet.` } : { wert: auf, text: `Die Ziffer rechts von der Rundungsstelle ist ${entsch}. Bei 0 bis 4 wird <b>ab</b>gerundet: Die Rundungsstelle bleibt.` },
        ...andere.map((w) => ({ wert: w, text: `Achte auf die Stelle: ${zl.st === 0 ? "auf eine ganze Zahl heißt: keine Stelle nach dem Komma" : `${zl.name} heißt ${zl.st} Stelle${zl.st > 1 ? "n" : ""} nach dem Komma`}.` })),
      ];
      if (uebertrag) {
        const kopf = mitNullen(ab, zl.st), falsch = Number((kopf.slice(0, -1) + "10").replace(",", "."));
        fallen.push({ wert: falsch, text: `9 und 1 ergibt 10. An dieser Stelle gibt es einen <b>Übertrag</b>: Aus 10 ${zl.st === 1 ? "Zehnteln" : "Hundertsteln"} wird ${zl.st === 1 ? "ein Einer" : "ein Zehntel"} mehr.` });
      }
      const rTxt = mitNullen(r, zl.st);
      const sp = zl.u / 1000;
      return {
        html: `<p>${K.text(x, zl)}</p>`, geschichte: "runden-" + K.n + "-" + zl.st + (uebertrag ? "-u" : ""),
        bild: strahl(ab, r6(ab + sp), sp / 10, sp, [{ x }]),
        felder: [Fz("r", "Gerundet" + (K.e ? ` (in${K.e})` : ""), r, fallen)],
        tipps: [`Die Rundungsstelle ist ${zl.st === 0 ? "der Einer" : `die ${zl.st}. Stelle nach dem Komma`}. Welche Ziffer steht rechts daneben?`, `Rechts daneben steht ${entsch}: ${entsch >= 5 ? "aufrunden" : "abrunden"}.`],
        loesung: `<p>Die Ziffer rechts von der Rundungsstelle ist ${entsch}, also ${aufgerundet ? "aufrunden" : "abrunden"}${uebertrag ? " (mit Übertrag)" : ""}: <span class="m">${dk(x)} ≈ <b>${rTxt}</b>${K.e}</span>.</p>${zl.st > 0 && /0$/.test(rTxt) ? `<p>Die Null am Ende bleibt stehen: Sie zeigt, dass auf ${zl.name} gerundet ist.</p>` : ""}`,
        sok: { art, x, n, u: zl.u, st: zl.st, ziel: zl.name, r, ab, auf, entsch, uebertrag, e: K.e.trim(), kontext: K.n, dez },
      };
    }
    /* ablesen am Zahlenstrahl */
    const fein = Math.random() < 0.6;
    const sp = fein ? 0.01 : 0.1, von = fein ? r6(zufall(0, 39) / 10) : zufall(0, 6);
    const k = zufall(1, 9), x = r6(von + k * sp);
    return {
      html: `<p>Welche Zahl gehört zum markierten Punkt?</p>`, geschichte: "ablesen-" + (fein ? "h" : "z"),
      bild: strahl(von, r6(von + 10 * sp), sp, r6(10 * sp), [{ x, t: "?" }]),
      felder: [Fz("x", "Zahl", x, [
        { wert: r6(von + k * sp * 10), text: `Zähle, in wie viele Teile der Abschnitt von ${dk(von)} bis ${dk(von + 10 * sp)} geteilt ist. Ein kleiner Strich ist hier ${fein ? "ein Hundertstel" : "ein Zehntel"}.` },
        { wert: r6(von + k * sp / 10), text: `Ein kleiner Strich ist hier ${fein ? "ein Hundertstel" : "ein Zehntel"}, nicht weniger.` },
        { wert: r6(von + (10 - k) * sp), text: "Zähle von links, vom kleineren Wert aus." },
      ])],
      tipps: [`Von ${dk(von)} bis ${dk(von + 10 * sp)} sind es 10 kleine Schritte. Ein Schritt ist ${dk(sp)}.`, `Der Punkt liegt ${k} Schritte rechts von ${dk(von)}.`],
      loesung: `<p>Ein Schritt ist ${dk(sp)}. ${k} Schritte nach ${dk(von)}: <span class="m">${dk(von)} + ${k} · ${dk(sp)} = <b>${dk(x)}</b></span>.</p>`,
      sok: { art, von, sp, k, x, fein },
    };
  },
});

/* ---------- 3 · Addieren und subtrahieren ---------- */
const WAREN = [["Brot", 2.49], ["Milch", 1.19], ["Käse", 3.85], ["Äpfel", 2.7], ["ein Heft", 0.95], ["Buntstifte", 4.5], ["Saft", 1.79], ["Butter", 2.29], ["Joghurt", 0.65], ["Müsli", 3.4], ["Bananen", 1.6], ["einen Radiergummi", 0.8]];
/* Rechnung untereinander als Bild: a ± b = c, mit aufgefüllten Nullen */
function untereinander(zahlen, op, c) {
  const st = Math.max(...zahlen.map(nks), nks(c));
  return kommaBild([...zahlen.map((v, i) => ({ t: mitNullen(v, st), op: i ? op : "", nullen: st - nks(v) })), { t: mitNullen(c, st), k: "ta", strich: true, nullen: 0 }]);
}
/* „rechtsbündig“: Komma ignoriert, Ziffern rechtsbündig verrechnet */
function rechtsbuendig(a, b, op) {
  const st = Math.max(nks(a), nks(b)), A = ohneKomma(a), B = ohneKomma(b);
  return r6((op === "+" ? A + B : A - B) / hoch(st));
}
STATIONEN.push({
  id: "d-plus", titel: "Addieren und subtrahieren", ziel: 5,
  vor: [
    { t: `Beim schriftlichen Rechnen steht <b>Komma unter Komma</b>. Dann stehen auch Einer unter Einern, Zehntel unter Zehnteln und Hundertstel unter Hundertsteln.`,
      v: () => kommaBild([{ t: "12,50", nullen: 1 }, { t: "3,75", op: "+" }, { t: "16,25", k: "ta", strich: true }]),
      f: { q: "Was ergibt 4,5 + 2,35?", o: [
        { t: "6,85", ok: true, w: "Komma unter Komma: 4,50 + 2,35 = 6,85." },
        { t: "2,80", w: "Du hast die Zahlen rechtsbündig gerechnet (45 + 235). Komma unter Komma: 4,50 + 2,35." },
        { t: "6,40", w: "5 Zehntel und 35 Hundertstel kann man nicht einfach zusammenzählen. Schreibe 4,50 + 2,35." }] } },
    { t: `Fehlende Stellen füllst du mit <b>Nullen</b> auf. Das ändert den Wert nicht: 5 = 5,00. So geht auch <span class="m">5 − 2,38 = 5,00 − 2,38 = 2,62</span>.`,
      v: () => kommaBild([{ t: "5,00", nullen: 2 }, { t: "2,38", op: "−" }, { t: "2,62", k: "ta", strich: true }]) },
    { t: `Beim Einkaufen: Du kaufst Brot für 2,49 € und Käse für 3,85 €. Zusammen sind das 6,34 €. Du zahlst mit 10 €. Zurück bekommst du <span class="m">10,00 € − 6,34 € = 3,66 €</span>.`,
      v: () => kommaBild([{ t: "10,00", nullen: 2 }, { t: "6,34", op: "−" }, { t: "3,66", k: "ta", strich: true }]),
      f: { q: "Du zahlst 7,35 € mit einem 20-€-Schein. Was bekommst du zurück?", o: [
        { t: "12,65 €", ok: true, w: "20,00 − 7,35 = 12,65." },
        { t: "13,35 €", w: "Du hast nur die Euro abgezogen und die Cent übernommen. Rechne 20,00 − 7,35." },
        { t: "13,65 €", w: "Beim Entbündeln ist etwas schiefgegangen. Mach die Probe: 13,65 + 7,35 = 21,00, nicht 20,00." }] } },
  ],
  merke: `Komma unter Komma, fehlende Stellen mit Nullen auffüllen, dann rechnen wie mit natürlichen Zahlen. Das Komma im Ergebnis steht wieder unter den Kommas.`,
  stolper: `Nicht rechtsbündig schreiben: 4,5 + 2,35 ist nicht 2,80. Und 5 − 2,38 ist nicht 3,38.`,
  neu() {
    const art = wahl(["rein", "rein", "geld", "sport", "wandern"]);
    if (art === "rein") {
      const op = wahl(["+", "−"]);
      let a, b;
      do {
        const sa = wahl([0, 1, 2, 3]), sb = wahl([1, 2, 2, 3]);
        a = r6(zufall(1, 60) + (sa ? zufall(1, hoch(sa) - 1) / hoch(sa) : 0));
        b = r6(zufall(0, 25) + zufall(1, hoch(sb) - 1) / hoch(sb));
      } while (nks(a) === nks(b) || (op === "−" && b >= a) || b === 0);
      const c = r6(op === "+" ? a + b : a - b);
      const fallen = [{ wert: rechtsbuendig(a, b, op), text: "Du hast die Zahlen rechtsbündig untereinandergeschrieben. <b>Komma unter Komma</b>, fehlende Stellen mit Nullen auffüllen." }];
      if (op === "−" && nks(a) === 0) fallen.push({ wert: r6(a - Math.floor(b) + (b - Math.floor(b))), text: `Bei ${dk(a)} fehlen Stellen nach dem Komma. Schreibe ${mitNullen(a, nks(b))} − ${dk(b)} und rechne dann Stelle für Stelle.` });
      if (op === "−") fallen.push({ wert: r6(a + b), text: "Hier wird subtrahiert, nicht addiert." });
      return {
        html: `<p>Berechne schriftlich.</p>${gross(`${dk(a)} ${op} ${dk(b)}`)}`, geschichte: "rein-" + op,
        felder: [Fz("c", "Ergebnis", c, fallen)],
        tipps: [`Schreibe untereinander, Komma unter Komma: ${gleichLang([a, b]).join(` ${op} `)}.`, "Rechne von rechts nach links wie mit natürlichen Zahlen."],
        loesung: untereinander([a, b], op, c) + `<p><span class="m">${dk(a)} ${op} ${dk(b)} = <b>${dk(c)}</b></span></p>`,
        sok: { art, a, b, op, c },
      };
    }
    if (art === "geld") {
      const k = zufall(2, 3), teile = mischen(WAREN.slice()).slice(0, k);
      const summe = r6(teile.reduce((s, t) => s + t[1], 0)), schein = [5, 10, 20, 50].find((s) => s >= summe + 0.5);
      const rueck = r6(schein - summe);
      return {
        html: `<p>Du kaufst ${teile.map((t) => `${t[0]} für ${eur(t[1])}`).join(", ").replace(/, ([^,]*)$/, " und $1")}. Du bezahlst mit einem ${schein}-€-Schein.</p>`, geschichte: "geld-" + k,
        felder: [
          Fz("s", "Zusammen (in €)", summe, [{ wert: rechtsbuendig(teile[0][1], teile[1][1], "+") + (k === 3 ? teile[2][1] : 0), text: "Komma unter Komma: Euro unter Euro, Cent unter Cent." }]),
          Fz("r", "Rückgeld (in €)", rueck, [
            { wert: r6(schein - Math.floor(summe) + (summe - Math.floor(summe))), text: `Du hast nur die Euro abgezogen und die Cent übernommen. Rechne ${schein},00 − ${mitNullen(summe, 2)}.` },
            { wert: summe, text: "Das ist der Einkaufsbetrag. Gefragt ist, was du zurückbekommst." },
            { wert: r6(schein - teile[0][1]), text: "Ziehe den ganzen Einkaufsbetrag ab, nicht nur eine Ware." },
          ]),
        ],
        tipps: [`Erst addieren: ${teile.map((t) => mitNullen(t[1], 2)).join(" + ")}.`, `Dann ${schein},00 − ${mitNullen(summe, 2)}. Schreibe beim Schein die Nullen dazu.`],
        loesung: rechenweg([[`${teile.map((t) => mitNullen(t[1], 2)).join(" + ")} = ${mitNullen(summe, 2)}`, "Einkauf in €"], [`${schein},00 − ${mitNullen(summe, 2)} = <b>${mitNullen(rueck, 2)}</b>`, "Rückgeld in €"]]),
        sok: { art, teile, summe, schein, rueck },
      };
    }
    if (art === "sport") {
      const weit = Math.random() < 0.5;
      if (weit) {
        const [n1, n2] = mischen(NAMEN.slice());
        let a, b;
        do { a = r6(zufall(30, 48) / 10 + (Math.random() < 0.6 ? zufall(1, 9) / 100 : 0)); b = r6(zufall(28, 45) / 10 + (Math.random() < 0.5 ? zufall(1, 9) / 100 : 0)); } while (a <= b || nks(a) === nks(b));
        const c = r6(a - b);
        return {
          html: `<p>Beim Weitsprung schafft ${n1} ${dk(a)} m, ${n2} ${dk(b)} m. Wie viel weiter springt ${n1}?</p>`, geschichte: "sport-weit",
          felder: [Fz("c", "Unterschied (in m)", c, [{ wert: rechtsbuendig(a, b, "−"), text: `Komma unter Komma: ${gleichLang([a, b]).join(" − ")}.` }, { wert: r6(a + b), text: "Gefragt ist der Unterschied. Rechne minus." }])],
          tipps: [`Rechne ${dk(a)} − ${dk(b)}.`, `Mit gleich vielen Stellen: ${gleichLang([a, b]).join(" − ")}.`],
          loesung: untereinander([a, b], "−", c) + `<p>${n1} springt <b>${dk(c)} m</b> weiter.</p>`,
          sok: { art: "rein", a, b, op: "−", c, kontext: "weit", namen: [n1, n2] },
        };
      }
      const zeiten = [];
      while (zeiten.length < 3) { const t = r6(zufall(29, 38) + zufall(1, 99) / 100 * (Math.random() < 0.7 ? 1 : 0)); if (!zeiten.includes(t)) zeiten.push(t); }
      if (zeiten.every((t) => nks(t) === 2)) zeiten[1] = r6(Math.floor(zeiten[1]) + zufall(1, 9) / 10);
      const c = r6(zeiten.reduce((s, t) => s + t, 0));
      return {
        html: `<p>Eine Staffel schwimmt 3 × 50 m. Die Zeiten: ${zeiten.map((t) => dk(t) + " s").join(", ")}. Wie lange braucht die Staffel zusammen?</p>`, geschichte: "sport-staffel",
        felder: [Fz("c", "Gesamtzeit (in s)", c, [{ wert: r6(rechtsbuendig(zeiten[0], zeiten[1], "+") + zeiten[2]), text: "Komma unter Komma, auch bei der Zeit mit nur einer Stelle nach dem Komma." }])],
        tipps: ["Schreibe alle drei Zeiten untereinander, Komma unter Komma.", `${gleichLang(zeiten).join(" + ")}`],
        loesung: untereinander(zeiten, "+", c) + `<p>Zusammen: <b>${dk(c)} s</b>.</p>`,
        sok: { art: "staffel", zeiten, c },
      };
    }
    /* wandern: zwei Etappen und der Rest bis zum Ziel */
    const e1 = r6(zufall(15, 45) / 10 + (Math.random() < 0.6 ? zufall(1, 9) / 100 : 0)), e2 = r6(zufall(10, 35) / 10 + zufall(0, 9) / 100);
    const bisher = r6(e1 + e2), ziel = Math.ceil(bisher) + zufall(1, 4), rest = r6(ziel - bisher);
    return {
      html: `<p>Ein Wanderweg ist ${ziel} km lang. Am Vormittag geht Familie Kaya ${dk(e1)} km, am Mittag noch ${dk(e2)} km.</p>`, geschichte: "wandern",
      felder: [
        Fz("b", "bisher gegangen (in km)", bisher, [{ wert: rechtsbuendig(e1, e2, "+"), text: "Komma unter Komma: Kilometer unter Kilometern." }]),
        Fz("r", "noch bis zum Ziel (in km)", rest, [
          { wert: r6(ziel - Math.floor(bisher) + (bisher - Math.floor(bisher))), text: `Schreibe ${ziel} als ${mitNullen(ziel, nks(bisher))} und rechne dann.` },
          { wert: r6(ziel - e1), text: "Ziehe beide Etappen ab." }]),
      ],
      tipps: [`Erst ${dk(e1)} + ${dk(e2)}.`, `Dann ${mitNullen(ziel, nks(bisher))} − ${dk(bisher)}.`],
      loesung: rechenweg([[`${dk(e1)} + ${dk(e2)} = ${dk(bisher)}`, "bisher, in km"], [`${mitNullen(ziel, nks(bisher))} − ${dk(bisher)} = <b>${dk(rest)}</b>`, "noch, in km"]]),
      sok: { art, e1, e2, bisher, ziel, rest },
    };
  },
});

/* ---------- 4 · Multiplizieren ---------- */
STATIONEN.push({
  id: "d-mal", titel: "Multiplizieren", ziel: 5,
  vor: [
    { t: `<b>Mal 10, 100, 1000</b>: Jede Ziffer rückt in der Stellenwerttafel um 1, 2 oder 3 Stellen nach links. Das Komma wandert also nach <b>rechts</b>: <span class="m">3,45 · 100 = 345</span>.`,
      v: () => stellenTafel([{ x: 3.45, k: "tl" }, { x: 345, k: "ta" }], { ganz: 3 }),
      f: { q: "Was ergibt 0,07 · 10?", o: [
        { t: "0,7", ok: true, w: "Das Komma wandert eine Stelle nach rechts." },
        { t: "0,070", w: "Eine Null hinten anhängen ändert eine Dezimalzahl nicht. Das Komma muss wandern." },
        { t: "0,007", w: "Mal 10 macht die Zahl größer. Das Komma wandert nach rechts." }] } },
    { t: `Dezimalzahl mal natürliche Zahl: Rechne erst <b>ohne Komma</b>, dann setze das Komma. <span class="m">2,35 · 3</span>: 235 · 3 = 705. 2,35 hat 2 Stellen nach dem Komma, also auch das Ergebnis: <span class="m">7,05</span>.`,
      v: () => kommaBild([{ t: "2,35" }, { t: "3", op: "·" }, { t: "7,05", k: "ta", strich: true }], { spalte: false }) },
    { t: `Zwei Dezimalzahlen: Rechne ohne Komma und <b>zähle die Stellen nach dem Komma in beiden Faktoren</b> zusammen. <span class="m">1,2 · 0,3</span>: 12 · 3 = 36, 1 + 1 = 2 Stellen, also <span class="m">0,36</span>.`,
      v: () => kommaBild([{ t: "1,2" }, { t: "0,3", op: "·" }, { t: "0,36", k: "ta", strich: true }], { spalte: false }),
      f: { q: "Was ergibt 0,4 · 0,2?", o: [
        { t: "0,08", ok: true, w: "4 · 2 = 8, dazu 1 + 1 = 2 Stellen nach dem Komma: 0,08." },
        { t: "0,8", w: "Zähle die Stellen beider Faktoren zusammen: 1 + 1 = 2. Also 0,08." },
        { t: "8", w: "Das Komma fehlt. 0,4 · 0,2 ist kleiner als 1." }] } },
    { t: `Ein <b>Überschlag</b> schützt vor Kommafehlern: <span class="m">4,9 · 3,1 ≈ 5 · 3 = 15</span>. Das genaue Ergebnis 15,19 passt dazu, 1,519 oder 151,9 nicht.`,
      v: () => kommaBild([{ t: "4,9" }, { t: "3,1", op: "·" }, { t: "15,19", k: "ta", strich: true }], { spalte: false }) },
  ],
  merke: `Ohne Komma multiplizieren. Das Ergebnis bekommt so viele Stellen nach dem Komma wie beide Faktoren zusammen. Mal 10, 100, 1000: Komma 1, 2, 3 Stellen nach rechts.`,
  stolper: `Beim Malnehmen steht nicht Komma unter Komma. Und 0,4 · 0,2 ist 0,08, nicht 0,8.`,
  neu() {
    const art = wahl(["zehner", "nat", "dez", "dez", "sach"]);
    if (art === "zehner") {
      const f = wahl([10, 100, 1000]), k = String(f).length - 1;
      let x;
      const K = wahl([
        { n: "rein", x: () => r6(zufall(1, 999) / hoch(wahl([1, 2, 3]))), h: () => gross(`${dk(x)} · ${f}`), l: "Ergebnis" },
        { n: "rein", x: () => r6(zufall(1, 999) / hoch(wahl([1, 2, 3]))), h: () => gross(`${dk(x)} · ${f}`), l: "Ergebnis" },
        { n: "heft", x: () => r6(zufall(45, 295) / 100), h: () => `<p>Ein Heft kostet ${eur(x)}. Was kosten ${f} Hefte?</p>`, l: "Preis (in €)" },
        { n: "blatt", x: () => r6(zufall(5, 15) / 100), h: () => `<p>Ein Blatt Papier ist ${dk(x)} mm dick. Wie dick ist ein Stapel aus ${f} Blättern?</p>`, l: "Dicke (in mm)" },
        { n: "schritt", x: () => r6(zufall(52, 85) / 100), h: () => `<p>Ein Schritt von Ole ist ${dk(x)} m lang. Wie weit kommt er mit ${f} Schritten?</p>`, l: "Strecke (in m)" },
      ]);
      do x = K.x(); while (nks(x) === 0 || x >= (f === 1000 ? 10 : 100));
      const r = r6(x * f);
      return {
        html: K.h(), geschichte: "zehner-" + K.n + "-" + f,
        felder: [Fz("r", K.l, r, [
          { wert: x, text: `Eine Null hinten anhängen ändert eine Dezimalzahl nicht. Das Komma muss ${sw(k)} nach rechts wandern.` },
          { wert: r6(x / f), text: `Mal ${f} macht die Zahl größer. Das Komma wandert nach <b>rechts</b>.` },
          { wert: r6(x * f * 10), text: `${f} hat ${k} Null${k > 1 ? "en" : ""}: Das Komma wandert genau ${k} Stelle${k > 1 ? "n" : ""} nach rechts.` },
          { wert: r6(x * f / 10), text: `${f} hat ${k} Null${k > 1 ? "en" : ""}: Das Komma wandert genau ${k} Stelle${k > 1 ? "n" : ""} nach rechts.` },
        ])],
        tipps: [`${f} hat ${k} Null${k > 1 ? "en" : ""}. Um so viele Stellen wandert das Komma nach rechts.`, `Fehlen Stellen, hängst du Nullen an: ${mitNullen(x, Math.max(nks(x), k))}.`],
        loesung: `${stellenTafel([{ x, k: "tl" }, { x: r, k: "ta" }], { ganz: String(Math.floor(r)).length })}<p><span class="m">${dk(x)} · ${f} = <b>${dk(r)}</b></span>: Das Komma wandert ${k} Stelle${k > 1 ? "n" : ""} nach rechts.</p>`,
        sok: { art, x, f, k, r, kontext: K.n },
      };
    }
    let a, b, K = { n: "rein" };
    if (art === "nat") {
      a = r6(zufall(11, 999) / hoch(wahl([1, 2, 2])));
      if (nks(a) === 0) a = r6(a + 0.5);
      b = wahl([2, 3, 4, 5, 6, 7, 8, 9, 12, 15]);
    } else if (art === "dez") {
      do {
        a = r6(zufall(2, 99) / hoch(wahl([1, 1, 2])));
        b = r6(zufall(2, 39) / hoch(wahl([1, 1, 2])));
      } while (nks(a) === 0 || nks(b) === 0 || nks(a) + nks(b) > 3);
    } else {
      const P = wahl([
        { n: "stoff", w: "Stoff", e: "m", pe: "Meter", ein: "Ein Meter Stoff", m: [0.5, 1.5, 2.5, 1.2, 2.4, 0.75], p: () => zufall(30, 150) / 10 },
        { n: "kaese", w: "Käse", e: "kg", pe: "Kilogramm", ein: "Ein Kilogramm Käse", m: [0.25, 0.5, 0.75, 1.5, 0.2, 0.4], p: () => zufall(80, 240) / 10 },
        { n: "aepfel", w: "Äpfel", e: "kg", pe: "Kilogramm", ein: "Ein Kilogramm Äpfel", m: [1.5, 2.5, 0.5, 3.5, 1.2], p: () => zufall(12, 39) / 10 },
        { n: "saft", w: "Saft", e: "l", pe: "Liter", ein: "Ein Liter Saft", m: [1.5, 0.5, 2.5, 0.75], p: () => zufall(8, 32) / 10 },
      ]);
      do { a = wahl(P.m); b = r6(P.p()); } while (Math.abs(r6(a * b * 100) - Math.round(a * b * 100)) > 1e-6);
      K = P;
    }
    const r = r6(a * b), A = ohneKomma(a), B = ohneKomma(b), sa = nks(a), sb = nks(b), s = sa + sb;
    /* Überschlag: jede Zahl auf ihre erste Ziffer gerundet (0,3 bleibt 0,3; 4,8 wird 5; 23 wird 20) */
    const grob = (x) => { const p = 10 ** Math.floor(Math.log10(x)); return r6(Math.round(x / p) * p); };
    const ueberA = grob(a), ueberB = grob(b), ueberP = r6(ueberA * ueberB);
    const fallen = [
      { wert: A * B, text: `Das Komma fehlt. ${dk(a)} hat ${sw(sa)}, ${dk(b)} hat ${sw(sb)} nach dem Komma, zusammen ${s}.` },
      { wert: r6(r * 10), text: `Zähle die Stellen nach dem Komma in <b>beiden</b> Faktoren: ${sa} + ${sb} = ${s}.` },
      { wert: r6(r / 10), text: `Zähle die Stellen nach dem Komma noch einmal: ${sa} + ${sb} = ${s}, nicht mehr.` },
    ];
    const html = K.n === "rein" ? `<p>Berechne.</p>${gross(`${dk(a)} · ${dk(b)}`)}` : `<p>${K.ein} kostet ${eur(b)}. Du kaufst ${dk(a)} ${K.e}. Wie viel musst du bezahlen?</p>`;
    return {
      html, geschichte: art + "-" + K.n,
      felder: [Fz("r", K.n === "rein" ? "Ergebnis" : "Preis (in €)", r, fallen)],
      tipps: [`Überschlag: ${dk(ueberA)} · ${dk(ueberB)} ≈ ${dk(ueberP)}. Das Ergebnis muss ungefähr so groß sein.`, `Ohne Komma: ${A} · ${B} = ${A * B}. Wie viele Stellen nach dem Komma braucht das Ergebnis?`],
      loesung: rechenweg([[`${A} · ${B} = ${A * B}`, "ohne Komma"], [`${sa} + ${sb} = ${s} Stelle${s === 1 ? "" : "n"} nach dem Komma`, ""], [`${dk(a)} · ${dk(b)} = <b>${dk(r)}</b>${K.n === "rein" ? "" : " (€)"}`, `Überschlag ${dk(ueberP)}`]]),
      sok: { art: art === "zehner" ? art : "faktor", a, b, r, A, B, sa, sb, s, ueberA, ueberB, kontext: K.n, ware: K.w || "", ein: K.ein || "", e: K.e || "", pe: K.pe || "" },
    };
  },
});

/* ---------- 5 · Dividieren ---------- */
STATIONEN.push({
  id: "d-geteilt", titel: "Dividieren", ziel: 5,
  vor: [
    { t: `<b>Durch 10, 100, 1000</b>: Das Komma wandert 1, 2 oder 3 Stellen nach <b>links</b>. Fehlen Stellen, schreibst du Nullen davor: <span class="m">34,5 : 100 = 0,345</span>.`,
      v: () => stellenTafel([{ x: 34.5, k: "tl" }, { x: 0.345, k: "ta" }], { ganz: 2 }),
      f: { q: "Was ergibt 2,5 : 100?", o: [
        { t: "0,025", ok: true, w: "Zwei Stellen nach links: 2,5 → 0,25 → 0,025." },
        { t: "250", w: "Geteilt durch 100 macht die Zahl kleiner. Das Komma wandert nach links." },
        { t: "0,25", w: "Das ist nur eine Stelle. 100 hat zwei Nullen: zwei Stellen nach links." }] } },
    { t: `Durch eine natürliche Zahl teilst du wie gewohnt. Wenn du beim Teilen über das Komma kommst, setzt du auch im Ergebnis das Komma: <span class="m">7,2 : 3 = 2,4</span>. Geht es nicht auf, hängst du Nullen an: <span class="m">3 : 4 = 3,00 : 4 = 0,75</span>.`,
      v: () => kommaBild([{ t: "7,2" }, { t: "2,4", k: "ta", strich: true }]) },
    { t: `Durch eine <b>Dezimalzahl</b>: Verschiebe bei <b>beiden</b> Zahlen das Komma gleich weit nach rechts, bis der Teiler eine natürliche Zahl ist. Das Ergebnis bleibt gleich: <span class="m">4,8 : 0,6 = 48 : 6 = 8</span>.`,
      v: () => kommaBild([{ t: "4,8 : 0,6" }, { t: "48 : 6", k: "ta" }], { spalte: false }),
      f: { q: "Was ergibt 1,5 : 0,03?", o: [
        { t: "50", ok: true, w: "Beide Kommas zwei Stellen nach rechts: 150 : 3 = 50." },
        { t: "5", w: "Bei 0,03 wandert das Komma zwei Stellen, also auch bei 1,5: 150 : 3." },
        { t: "0,5", w: "Durch eine Zahl kleiner als 1 teilen macht das Ergebnis größer: 150 : 3." }] } },
    { t: `Im Alltag: Vier Freunde teilen eine Rechnung von 38,40 €. <span class="m">38,40 : 4 = 9,60</span>. Jeder zahlt 9,60 €.`,
      v: () => kommaBild([{ t: "38,40" }, { t: "9,60", k: "ta", strich: true }]) },
  ],
  merke: `Durch 10, 100, 1000: Komma nach links. Durch eine natürliche Zahl: Komma im Ergebnis setzen, wenn du das Komma überschreitest. Durch eine Dezimalzahl: bei beiden das Komma gleich weit nach rechts.`,
  stolper: `Das Komma nur beim Teiler zu verschieben ändert die Aufgabe. 1,5 : 0,03 ist nicht 1,5 : 3.`,
  neu() {
    const art = wahl(["zehner", "nat", "nat", "dez", "dez", "sach"]);
    if (art === "zehner") {
      const f = wahl([10, 100, 1000]), k = String(f).length - 1;
      const x = r6(zufall(1, 9999) / hoch(wahl([0, 1, 2])));
      const r = r6(x / f);
      return {
        html: `<p>Berechne.</p>${gross(`${dk(x)} : ${f}`)}`, geschichte: "zehner-" + f,
        felder: [Fz("r", "Ergebnis", r, [
          { wert: x, text: `Du hast das Komma nicht verschoben. Geteilt durch ${f}: ${sw(k)} nach links.` },
          { wert: r6(x * f), text: `Geteilt durch ${f} macht die Zahl kleiner. Das Komma wandert nach <b>links</b>.` },
          { wert: r6(r * 10), text: `${f} hat ${k} Null${k > 1 ? "en" : ""}: genau ${k} Stelle${k > 1 ? "n" : ""} nach links.` },
          { wert: r6(r / 10), text: `${f} hat ${k} Null${k > 1 ? "en" : ""}: genau ${k} Stelle${k > 1 ? "n" : ""} nach links, nicht mehr.` },
        ])],
        tipps: [`Das Komma wandert ${k} Stelle${k > 1 ? "n" : ""} nach links.`, `Fehlen Stellen vorn, schreibe Nullen davor.`],
        loesung: `<p><span class="m">${dk(x)} : ${f} = <b>${dk(r)}</b></span>: Das Komma wandert ${k} Stelle${k > 1 ? "n" : ""} nach links.</p>`,
        sok: { art, x, f, k, r },
      };
    }
    let a, b, q, K = { n: "rein" };
    const natWeg = art === "nat" || (art === "sach" && Math.random() < 0.5);
    if (art === "sach") {
      /* erst die Geschichte, dann passende Zahlen */
      K = wahl(natWeg ? [
        { n: "rechnung", h: () => `<p>${b} Freunde teilen sich eine Rechnung von ${eur(a)}. Wie viel zahlt jeder?</p>`, l: "pro Person (in €)", geld: true,
          z: () => { b = zufall(2, 6); q = r6(zufall(450, 2500) / 100); } },
        { n: "rezept", h: () => `<p>Ein Rezept für ${b} Personen braucht ${dk(a)} kg Mehl. Wie viel Mehl ist das für eine Person?</p>`, l: "Mehl (in kg)",
          z: () => { b = wahl([2, 4, 5, 8]); q = r6(zufall(5, Math.floor(300 / b)) / 100); } },
        { n: "band", h: () => `<p>Ein Band ist ${dk(a)} m lang. Es wird in ${b} gleich lange Stücke geschnitten. Wie lang ist ein Stück?</p>`, l: "Stück (in m)",
          z: () => { b = zufall(2, 8); q = r6(zufall(11, 99) / 10); } },
      ] : [
        { n: "stuecke", h: () => `<p>Ein Band ist ${dk(a)} m lang. Wie viele Stücke von ${dk(b)} m kann man davon abschneiden?</p>`, l: "Anzahl Stücke",
          z: () => { b = r6(wahl([zufall(2, 9) / 10, zufall(5, 45) / 100])); q = zufall(3, 30); } },
        { n: "glaeser", h: () => `<p>Eine Flasche enthält ${dk(a)} Liter Saft. Wie viele Gläser zu ${dk(b)} Liter kann man damit füllen?</p>`, l: "Anzahl Gläser",
          z: () => { b = wahl([0.2, 0.25, 0.3, 0.4, 0.5]); q = zufall(2, Math.floor(3 / b)); } },
        { n: "kilo", h: () => `<p>${dk(b)} kg Kirschen kosten ${eur(a)}. Wie viel kostet ein Kilogramm?</p>`, l: "Preis pro kg (in €)", geld: true,
          z: () => { b = r6(zufall(2, 9) / 10); q = r6(zufall(20, 150) / 10); } },
      ]);
      K.z();
      a = r6(q * b);
    } else if (natWeg) {
      b = wahl([2, 3, 4, 5, 6, 8]);
      if (Math.random() < 0.25) { b = wahl([2, 4, 5, 8]); do a = zufall(1, 30); while (a % b === 0); q = r6(a / b); }
      else { q = r6(zufall(11, 499) / hoch(wahl([1, 2]))); a = r6(q * b); }
    } else {
      b = r6(wahl([zufall(2, 9) / 10, zufall(2, 9) / 10, zufall(2, 25) / 100, zufall(12, 45) / 10]));
      if (nks(b) === 0) b = 0.5;
      q = wahl([zufall(2, 40), zufall(2, 40), r6(zufall(11, 99) / 10)]);
      a = r6(q * b);
      if (nks(a) > 3) { q = zufall(2, 40); a = r6(q * b); }
    }
    const istDez = nks(b) > 0, k = nks(b), A2 = r6(a * hoch(k)), B2 = r6(b * hoch(k));
    const fallen = istDez
      ? [{ wert: r6(a / B2), text: `Du hast das Komma nur beim Teiler verschoben. Verschiebe es bei <b>beiden</b> Zahlen um ${k} Stelle${k > 1 ? "n" : ""}: ${dk(A2)} : ${dk(B2)}.` },
         { wert: r6(q * 10), text: `Prüfe das Komma: ${dk(a)} : ${dk(b)} = ${dk(A2)} : ${dk(B2)}.` },
         { wert: r6(q / 10), text: `Prüfe das Komma: ${dk(a)} : ${dk(b)} = ${dk(A2)} : ${dk(B2)}. Teilen durch eine Zahl kleiner als 1 macht größer.` }]
      : [{ wert: r6(q * 10), text: "Das Komma steht an der falschen Stelle. Setze es im Ergebnis, sobald du beim Teilen über das Komma kommst." },
         { wert: r6(q / 10), text: "Das Komma steht an der falschen Stelle. Überschlag: Ist das Ergebnis mal " + b + " wieder ungefähr " + dk(a) + "?" }];
    const fm = K.geld ? (v) => mitNullen(v, 2) : dk;
    const ueber = `${fm(q)} · ${dk(b)} = ${fm(a)}`;
    const html = K.n === "rein" ? `<p>Berechne.</p>${gross(`${dk(a)} : ${dk(b)}`)}` : K.h();
    return {
      html, geschichte: (istDez ? "dez" : "nat") + "-" + K.n,
      felder: [Fz("q", K.l || "Ergebnis", q, fallen)],
      tipps: istDez
        ? [`Verschiebe bei beiden Zahlen das Komma um ${k} Stelle${k > 1 ? "n" : ""} nach rechts.`, `${dk(a)} : ${dk(b)} = ${dk(A2)} : ${dk(B2)}`]
        : [`Teile schriftlich. Setze das Komma im Ergebnis, wenn du über das Komma kommst.`, nks(a) === 0 && !Number.isInteger(q) ? `Hänge Nullen an: ${mitNullen(a, nks(q))} : ${b}.` : `Probe: Ergebnis · ${b} muss ${dk(a)} ergeben.`],
      loesung: rechenweg([...(istDez ? [[`${dk(a)} : ${dk(b)} = ${dk(A2)} : ${dk(B2)}`, `beide Kommas ${k} Stelle${k > 1 ? "n" : ""} nach rechts`]] : []), [`${istDez ? dk(A2) : fm(a)} : ${dk(istDez ? B2 : b)} = <b>${fm(q)}</b>`, ""], [`Probe: ${ueber}`, ""]]),
      sok: { art: istDez ? "dez" : "nat", a, b, q, k, A2, B2, kontext: K.n, geld: !!K.geld },
    };
  },
});

/* ---------- 6 · gemischt ---------- */
STATIONEN.push({
  id: "d-mix", titel: "Gemischte Aufgaben", ziel: 8, vor: null,
  merke: `Erst fragen: Plus, minus, mal oder geteilt? Beim Plus und Minus Komma unter Komma, beim Malnehmen Stellen zählen, beim Teilen durch eine Dezimalzahl beide Kommas verschieben.`,
  stolper: `Ein Überschlag vorher verrät fast jeden Kommafehler.`,
  neu() {
    const quelle = wahl(["d-umwandeln", "d-runden", "d-plus", "d-mal", "d-geteilt"]);
    const a = STATIONEN.find((s) => s.id === quelle).neu();
    a.herkunft = quelle;
    return a;
  },
});
