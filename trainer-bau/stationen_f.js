/* ============================================================
   4. Die Stationen · Umfang und Flächeninhalt (Klasse 5)
   Jede Station: id, titel, vor (Schritte, auf Wunsch mit Frage f),
   merke, stolper, neu() → Aufgabe, ziel (Serie richtig in Folge)
   Aufgabe: { html, bild?, geschichte, felder:[{id,label,wert,tol,art,fallen}],
              tipps:[html], loesung:html, sok:{…} für Sokrates }
   Klasse 5 kennt noch keine Dezimalzahlen: nur ganze Zahlen, dafür
   gemischte Angaben wie „3 m 45 cm“. Ergebnisse als Feldart "z".
   ============================================================ */
const STATIONEN = [];

/* große Zahlen ab 10 000 mit schmalem geschütztem Leerzeichen */
const zg = (n) => (Math.abs(n) >= 10000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ") : String(n));
/* Fallen, die die Lösung treffen, keinen Text haben oder doppelt sind, fallen weg */
const sieb = (wert, fallen) => {
  const gesehen = new Set();
  return fallen.filter((f) => {
    if (!f.text || !Number.isFinite(f.wert) || f.wert <= 0 || !Number.isInteger(Math.round(f.wert * 1e6) / 1e6) || Math.abs(f.wert - wert) < 1e-9) return false;
    const k = Math.round(f.wert * 1000);
    if (gesehen.has(k)) return false;
    gesehen.add(k);
    return true;
  }).map((f) => ({ ...f, wert: Math.round(f.wert * 1000) / 1000 }));
};
const Z = (id, label, wert, fallen = []) => ({ id, label, wert, tol: 1e-6, art: "z", fallen: sieb(wert, fallen) });
const rechenweg = (zeilen) => `<div class="rweg">${zeilen.map(([g, r], i) => `<div class="rz${i === zeilen.length - 1 ? " neu" : ""}"><span>${g}</span>${r ? `<span class="rnr">${r}</span>` : ""}</div>`).join("")}</div>`;
const gross = (html) => `<div class="gl" style="font-size:1.3em;text-align:center;padding:16px 0">${html}</div>`;
const q2 = (e) => (e === "a" || e === "ha" ? e : e + "²");          // Flächeneinheit zu einer Länge

/* ---------- Einheiten ---------- */
const LAENGE = [{ e: "km", w: 1e6 }, { e: "m", w: 1000 }, { e: "dm", w: 100 }, { e: "cm", w: 10 }, { e: "mm", w: 1 }];
const FLAECHE = [{ e: "km²", w: 1e12 }, { e: "ha", w: 1e10 }, { e: "a", w: 1e8 }, { e: "m²", w: 1e6 }, { e: "dm²", w: 1e4 }, { e: "cm²", w: 100 }, { e: "mm²", w: 1 }];
const faktor = (liste, g, k) => Math.round(liste.find((u) => u.e === g).w / liste.find((u) => u.e === k).w);

/* ---------- Zeichnungen ---------- */
/* Einheitentreppe als Reihe: unten „· f“ zur kleineren, oben „: f“ zur größeren Einheit.
   mark = [von, bis] (Indizes), runter = true: Pfeile unten hervorheben */
function treppeBild(liste, mark = null, runter = true) {
  const n = liste.length, w = n > 5 ? 44 : 54, sp = (370 - n * w) / (n - 1) + w, y = 64, h = 34;
  const x = (i) => 5 + i * sp;
  let s = `<svg class="fig" viewBox="0 0 380 170" role="img" aria-label="Einheiten mit Umrechnungszahlen">`;
  s += `<defs><marker id="spitze-f" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:context-stroke"/></marker></defs>`;
  const drin = (i) => mark && i >= Math.min(...mark) && i <= Math.max(...mark);
  for (let i = 0; i < n; i++) {
    s += `<rect x="${x(i)}" y="${y}" width="${w}" height="${h}" rx="6" class="${drin(i) ? "fa" : "fl"}" style="stroke:var(--text-leise);stroke-width:1.4"/>`;
    s += `<text x="${x(i) + w / 2}" y="${y + 22}" text-anchor="middle" class="${drin(i) ? "ta" : ""}">${liste[i].e}</text>`;
  }
  for (let i = 0; i < n - 1; i++) {
    const f = Math.round(liste[i].w / liste[i + 1].w), a = x(i) + w * 0.55, b = x(i + 1) + w * 0.45, m = (a + b) / 2;
    const aktiv = drin(i) && drin(i + 1);
    const ku = aktiv && runter ? "a" : "l", ko = aktiv && !runter ? "b" : "l";
    s += `<path class="${ku}" d="M${a},${y + h + 3} Q${m},${y + h + 28} ${b},${y + h + 3}" marker-end="url(#spitze-f)"/>`;
    s += `<text x="${m}" y="${y + h + 44}" text-anchor="middle" class="${aktiv && runter ? "ta" : "tl"}">· ${zg(f)}</text>`;
    s += `<path class="${ko}" d="M${b},${y - 3} Q${m},${y - 28} ${a},${y - 3}" marker-end="url(#spitze-f)"/>`;
    s += `<text x="${m}" y="${y - 32}" text-anchor="middle" class="${aktiv && !runter ? "tb" : "tl"}">: ${zg(f)}</text>`;
  }
  return s + `</svg>`;
}
/* 1 große Einheit als Quadrat aus 10 · 10 kleinen */
function gitterBild(gross, klein) {
  const x0 = 120, y0 = 18, L = 150, k = L / 10;
  let s = `<svg class="fig" viewBox="0 0 380 200" role="img" aria-label="Quadrat aus 100 kleinen Quadraten">`;
  s += `<rect x="${x0}" y="${y0}" width="${L}" height="${L}" class="fl"/>`;
  s += `<rect x="${x0}" y="${y0 + L - k}" width="${L}" height="${k}" class="fb"/>`;
  s += `<rect x="${x0}" y="${y0 + L - k}" width="${k}" height="${k}" class="fa" style="stroke:var(--akzent);stroke-width:2"/>`;
  let d = "";
  for (let i = 1; i < 10; i++) d += `M${x0 + i * k},${y0} v${L} M${x0},${y0 + i * k} h${L} `;
  s += `<path d="${d}" class="l" style="stroke-width:.7;opacity:.7"/>`;
  s += `<rect x="${x0}" y="${y0}" width="${L}" height="${L}" class="l" style="stroke-width:2"/>`;
  s += `<text x="${x0 + L / 2}" y="${y0 + L + 20}" text-anchor="middle" class="ta">10 ${klein.replace("²", "")} = 1 ${gross.replace("²", "")}</text>`;
  s += `<text x="${x0 + L + 10}" y="${y0 + L / 2 + 5}">1 ${gross}</text>`;
  s += `<text x="${x0 - 10}" y="${y0 + L - k / 2 + 5}" text-anchor="end" class="ta">1 ${klein}</text>`;
  s += `<text x="${x0 + L + 10}" y="${y0 + L - k / 2 + 5}" class="tb">10 ${klein}</text>`;
  return s + `</svg>`;
}
/* Rechteck maßstabsgerecht. o = {unten, rechts, oben, links (Texte), flaeche, umfang, gitter, reihe} */
function rechteckBild(a, b, o = {}) {
  const s = Math.min(250 / a, 140 / b), w = a * s, h = b * s, x0 = (350 - w) / 2, y0 = 22 + (140 - h) / 2;
  let t = `<svg class="fig" viewBox="0 0 380 200" role="img" aria-label="Rechteck">`;
  t += `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" class="${o.flaeche ? "fa" : "fl"}"/>`;
  if (o.reihe) t += `<rect x="${x0}" y="${y0 + h - s}" width="${w}" height="${s}" class="fb"/>`;
  if (o.gitter && a <= 20 && b <= 20) {
    let d = "";
    for (let i = 1; i < a; i++) d += `M${x0 + i * s},${y0} v${h} `;
    for (let j = 1; j < b; j++) d += `M${x0},${y0 + j * s} h${w} `;
    t += `<path d="${d}" class="l" style="stroke-width:.7;opacity:.7"/>`;
  }
  t += `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" class="${o.umfang ? "b" : "l"}"/>`;
  if (!o.umfang) t += `<line class="a" x1="${x0}" y1="${y0 + h}" x2="${x0 + w}" y2="${y0 + h}"/><line class="c" x1="${x0 + w}" y1="${y0}" x2="${x0 + w}" y2="${y0 + h}"/>`;
  if (o.unten) t += `<text x="${x0 + w / 2}" y="${y0 + h + 20}" text-anchor="middle" class="ta">${o.unten}</text>`;
  if (o.rechts) t += `<text x="${x0 + w + 8}" y="${y0 + h / 2 + 5}" class="tc">${o.rechts}</text>`;
  if (o.oben) t += `<text x="${x0 + w / 2}" y="${y0 - 8}" text-anchor="middle" class="tl">${o.oben}</text>`;
  if (o.links) t += `<text x="${x0 - 8}" y="${y0 + h / 2 + 5}" text-anchor="end" class="tl">${o.links}</text>`;
  return t + `</svg>`;
}
/* Figur aus einem Vieleck mit ganzzahligen Ecken (gegen den Uhrzeigersinn, y nach oben).
   mass = [{i, t}]: Beschriftung der Kante i (von Ecke i zu i+1);
   teile = [{x0,y0,x1,y1,k}]: getönte Rechtecke (k = "fa" | "fb"), luecke: gestricheltes Rechteck */
function figurBild(pts, mass, o = {}) {
  const W = Math.max(...pts.map((p) => p[0])), H = Math.max(...pts.map((p) => p[1]));
  const s = Math.min(250 / W, 140 / H), X0 = (350 - W * s) / 2, Y0 = 22 + (140 - H * s) / 2;
  const P = (x, y) => [X0 + x * s, Y0 + (H - y) * s];
  const r = (x0, y0, x1, y1) => { const [ax, ay] = P(Math.min(x0, x1), Math.max(y0, y1)); return `x="${ax}" y="${ay}" width="${Math.abs(x1 - x0) * s}" height="${Math.abs(y1 - y0) * s}"`; };
  let t = `<svg class="fig" viewBox="0 0 380 200" role="img" aria-label="Zusammengesetzte Figur">`;
  if (o.luecke) { const l = o.luecke; t += `<rect ${r(l.x0, l.y0, l.x1, l.y1)} class="fl"/><rect ${r(l.x0, l.y0, l.x1, l.y1)} class="d"/>`; }
  const pfad = pts.map((p, i) => `${i ? "L" : "M"}${P(...p).join(",")}`).join(" ") + " Z";
  t += `<path d="${pfad}" class="fl"/>`;
  for (const q of o.teile || []) t += `<rect ${r(q.x0, q.y0, q.x1, q.y1)} class="${q.k}" style="stroke:var(--text-leise);stroke-width:1;stroke-dasharray:4 3"/>`;
  t += `<path d="${pfad}" class="${o.umfang ? "b" : "l"}" style="stroke-width:2.2"/>`;
  for (const m of mass) {
    const A = pts[m.i], B = pts[(m.i + 1) % pts.length];
    const sg = m.innen ? -1 : 1;                                  // innen: Beschriftung in die Figur
    const dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy), nx = sg * dy / len, ny = sg * dx / len;   // Normale nach außen (SVG)
    const [mx, my] = P((A[0] + B[0]) / 2, (A[1] + B[1]) / 2);
    const anker = nx > 0.5 ? "start" : nx < -0.5 ? "end" : "middle";
    const yy = my + ny * 10 + (ny > 0.5 ? 10 : ny < -0.5 ? -2 : 5);
    t += `<text x="${mx + nx * 8}" y="${yy}" text-anchor="${anker}" class="${m.k || "ta"}">${m.t}</text>`;
  }
  return t + `</svg>`;
}

/* ---------- 1 · Längen umrechnen ---------- */
const DINGE_L = {
  "m|cm": [["Ein Regal ist", "hoch"], ["Die Tafel ist", "breit"], ["Ein Weitsprung ist", "weit"], ["Das Klassenzimmer ist", "lang"], ["Ein Sofa ist", "lang"]],
  "km|m": [["Der Schulweg ist", "lang"], ["Eine Radtour ist", "lang"], ["Der Weg um den See ist", "lang"], ["Die Strecke zum Schwimmbad ist", "lang"]],
  "dm|cm": [["Ein Lineal ist", "lang"], ["Eine Schuhschachtel ist", "breit"], ["Ein Brett ist", "breit"]],
  "cm|mm": [["Ein Käfer ist", "lang"], ["Ein Radiergummi ist", "lang"], ["Ein Bleistiftstummel ist", "lang"], ["Eine Schraube ist", "lang"]],
  "m|dm": [["Ein Fahnenmast ist", "hoch"], ["Ein Gartenschlauch ist", "lang"], ["Eine Leiter ist", "lang"]],
  "m|mm": [["Eine Holzlatte ist", "lang"], ["Ein Rohr ist", "lang"]],
  "dm|mm": [["Ein Buch ist", "hoch"], ["Ein Teller ist", "breit"]],
};
const BEREICH_L = { "m|cm": [1, 9], "km|m": [1, 12], "dm|cm": [1, 9], "cm|mm": [1, 15], "m|dm": [1, 20], "m|mm": [1, 5], "dm|mm": [1, 9] };

STATIONEN.push({
  id: "f-laengen", titel: "Längen umrechnen", ziel: 6,
  vor: [
    { t: `Längen misst man in <b>mm, cm, dm, m</b> und <b>km</b>. Von einer Einheit zur nächstkleineren ist die Umrechnungszahl meist <b>10</b>. Nur von km zu m ist sie <b>1000</b>.`,
      v: () => treppeBild(LAENGE) },
    { t: `Zur <b>kleineren</b> Einheit wird die Zahl größer: Du nimmst mal. Von m zu cm sind es zwei Stufen, also · 10 · 10 = · 100. <span class="m">3 m = 300 cm</span>.`,
      v: () => treppeBild(LAENGE, [1, 3]),
      f: { q: "Wie viele Zentimeter sind 4 m?", o: [
        { t: "400 cm", ok: true, w: "4 · 100 = 400." },
        { t: "40 cm", w: "Von m zu cm sind es zwei Stufen: · 10 · 10 = · 100." },
        { t: "4000 cm", w: "4000 wären Millimeter. Von m zu cm ist die Umrechnungszahl 100." }] } },
    { t: `Gemischte Angaben rechnest du in zwei Teilen: <span class="m">3 m 45 cm = 300 cm + 45 cm = 345 cm</span>. Vorsicht bei <span class="m">3 m 5 cm</span>: Das sind 305 cm, nicht 35 cm.`,
      v: () => rechenweg([["3 m = 300 cm", ""], ["300 cm + 45 cm = 345 cm", ""], ["3 m 5 cm = 300 cm + 5 cm = 305 cm", ""]]),
      f: { q: "Wie viele Meter sind 2 km 50 m?", o: [
        { t: "2050 m", ok: true, w: "2000 m + 50 m = 2050 m." },
        { t: "2500 m", w: "50 m bleiben 50 m. Die Null an der Hunderterstelle darf nicht fehlen." },
        { t: "250 m", w: "2 km sind 2000 m, nicht 200 m." }] } },
    { t: `Zur <b>größeren</b> Einheit wird die Zahl kleiner: Du teilst. <span class="m">6000 m = 6000 : 1000 km = 6 km</span>. Bleibt ein Rest, schreibst du zwei Einheiten: <span class="m">1250 m = 1 km 250 m</span>.`,
      v: () => treppeBild(LAENGE, [0, 1], false) },
  ],
  merke: `Zur kleineren Einheit: <b>mal</b> die Umrechnungszahl. Zur größeren: <b>geteilt</b>. Von km zu m 1000, sonst 10 je Stufe.`,
  stolper: `Bei 4 m 8 cm fehlt leicht die Null: Das sind 408 cm, nicht 48 cm.`,
  neu() {
    const paar = wahl(["m|cm", "m|cm", "km|m", "km|m", "dm|cm", "cm|mm", "cm|mm", "m|dm", "m|mm", "dm|mm"]);
    const [g, k] = paar.split("|"), f = faktor(LAENGE, g, k);
    const [satz, wort] = wahl(DINGE_L[paar]);
    const art = wahl(["runter", "gemischt", "gemischt", "gemischt", "rauf", "zerlegen"]);
    const [lo, hi] = BEREICH_L[paar];
    const n = zufall(lo, hi);
    const r = f === 10 ? zufall(1, 9) : Math.random() < 0.35 ? zufall(1, Math.min(9, f / 10 - 1)) : zufall(1, f - 1);
    const sok = { art, g, k, f, n, r, v: 0, satz, wort };
    const andere = [10, 100, 1000].filter((x) => x !== f);
    const kette = (x) => `1 ${g} = ${zg(f)} ${k}`;
    if (art === "runter") {
      const v = n * f; sok.v = v;
      return {
        html: `<p>${satz} ${n} ${g} ${wort}. Wie viele ${k} sind das?</p>`, geschichte: `l-runter-${paar}`, bild: treppeBild(LAENGE, [LAENGE.findIndex((u) => u.e === g), LAENGE.findIndex((u) => u.e === k)]),
        felder: [Z("x", `Länge in ${k}`, v, [...andere.map((x) => ({ wert: n * x, text: `Die Umrechnungszahl stimmt nicht. ${kette()}.` })), { wert: n, text: "Die Zahl muss größer werden: Eine kleine Einheit passt öfter hinein." }])],
        tipps: [`${kette()}.`, `${n} · ${zg(f)}`],
        loesung: rechenweg([[kette(), ""], [`${n} ${g} = ${n} · ${zg(f)} ${k} = <b>${zg(v)} ${k}</b>`, ""]]), sok,
      };
    }
    if (art === "gemischt") {
      const v = n * f + r; sok.v = v;
      const geklebt = Number(`${n}${r}`);
      return {
        html: `<p>${satz} ${n} ${g} ${r} ${k} ${wort}. Gib die Länge in ${k} an.</p>`, geschichte: `l-gemischt-${paar}`, bild: treppeBild(LAENGE, [LAENGE.findIndex((u) => u.e === g), LAENGE.findIndex((u) => u.e === k)]),
        felder: [Z("x", `Länge in ${k}`, v, [
          { wert: geklebt, text: `Die Zahlen nur nebeneinandergeschrieben? ${n} ${g} sind ${zg(n * f)} ${k}. Dazu kommen ${r} ${k}.` },
          { wert: n + r, text: `${n} und ${r} haben verschiedene Einheiten. Rechne zuerst ${n} ${g} in ${k} um.` },
          { wert: n * f, text: `Die ${r} ${k} fehlen noch.` },
          ...andere.map((x) => ({ wert: n * x + r, text: `Die Umrechnungszahl stimmt nicht. ${kette()}.` }))])],
        tipps: [`Erst ${n} ${g} in ${k} umrechnen: ${kette()}.`, `${zg(n * f)} ${k} + ${r} ${k}`],
        loesung: rechenweg([[`${n} ${g} = ${zg(n * f)} ${k}`, ""], [`${zg(n * f)} ${k} + ${r} ${k} = <b>${zg(v)} ${k}</b>`, ""]]), sok,
      };
    }
    if (art === "rauf") {
      const v = n * f; sok.v = v;
      return {
        html: `<p>${satz} ${zg(v)} ${k} ${wort}. Wie viele ${g} sind das?</p>`, geschichte: `l-rauf-${paar}`, bild: treppeBild(LAENGE, [LAENGE.findIndex((u) => u.e === g), LAENGE.findIndex((u) => u.e === k)], false),
        felder: [Z("x", `Länge in ${g}`, n, [{ wert: v * f, text: "Zur größeren Einheit wird die Zahl kleiner. Teile, statt malzunehmen." }, ...andere.filter((x) => v % x === 0).map((x) => ({ wert: v / x, text: `Die Umrechnungszahl stimmt nicht. ${kette()}.` }))])],
        tipps: [`${kette()}. Zur größeren Einheit teilst du.`, `${zg(v)} : ${zg(f)}`],
        loesung: rechenweg([[kette(), ""], [`${zg(v)} ${k} = ${zg(v)} : ${zg(f)} ${g} = <b>${n} ${g}</b>`, ""]]), sok,
      };
    }
    const v = n * f + r; sok.v = v;
    return {
      html: `<p>${satz} ${zg(v)} ${k} ${wort}. Schreibe die Länge mit zwei Einheiten: … ${g} … ${k}.</p>`, geschichte: `l-zerlegen-${paar}`, bild: treppeBild(LAENGE, [LAENGE.findIndex((u) => u.e === g), LAENGE.findIndex((u) => u.e === k)], false),
      felder: [
        Z("g", `ganze ${g}`, n, [{ wert: Math.floor(v / 10), text: `Wie viele ganze ${zg(f)} stecken in ${zg(v)}? ${kette()}.` }, { wert: Math.floor(v / 100), text: `Wie viele ganze ${zg(f)} stecken in ${zg(v)}? ${kette()}.` }, { wert: v, text: "Das ist die ganze Länge. Gefragt sind die ganzen großen Einheiten." }]),
        Z("k", `übrige ${k}`, r, [{ wert: v - n, text: `Zieh ${n} · ${zg(f)} = ${zg(n * f)} ${k} ab, nicht nur ${n}.` }, { wert: v % 10 === r ? -1 : v % 10, text: `${kette()}. Der Rest bleibt bei ${zg(n)} ganzen ${g} übrig.` }, { wert: v % 100 === r ? -1 : v % 100, text: `${kette()}. Der Rest bleibt bei ${zg(n)} ganzen ${g} übrig.` }])],
      tipps: [`${kette()}. Wie oft passen ${zg(f)} ${k} in ${zg(v)} ${k}?`, `${n} · ${zg(f)} = ${zg(n * f)}. Was bleibt übrig?`],
      loesung: rechenweg([[`${zg(v)} ${k} = ${zg(n * f)} ${k} + ${r} ${k}`, ""], [`= <b>${n} ${g} ${r} ${k}</b>`, ""]]), sok,
    };
  },
});

/* ---------- 2 · Flächeneinheiten ---------- */
const DINGE_F = {
  "m²|dm²": [["Ein Teppich ist", "groß"], ["Eine Bühne ist", "groß"], ["Der Boden eines Kinderzimmers ist", "groß"]],
  "dm²|cm²": [["Ein Bild ist", "groß"], ["Ein Schneidebrett ist", "groß"]],
  "cm²|mm²": [["Eine Briefmarke ist", "groß"], ["Ein Sticker ist", "groß"]],
  "a|m²": [["Ein Garten ist", "groß"], ["Ein Spielplatz ist", "groß"]],
  "ha|a": [["Ein Acker ist", "groß"], ["Ein Wald ist", "groß"]],
  "km²|ha": [["Ein See ist", "groß"], ["Ein Naturschutzgebiet ist", "groß"]],
  "m²|cm²": [["Ein Teppich ist", "groß"], ["Ein Plakat ist", "groß"]],
  "ha|m²": [["Ein Sportgelände ist", "groß"], ["Ein Schulgelände ist", "groß"]],
  "km²|a": [["Eine Insel ist", "groß"]],
};
/* größte Zahl in der großen Einheit, damit die Dinge glaubhaft bleiben */
const BEREICH_F = { "m²|dm²": 40, "dm²|cm²": 60, "cm²|mm²": 12, "a|m²": 60, "ha|a": 60, "km²|ha": 60, "m²|cm²": 9, "ha|m²": 9, "km²|a": 9 };

STATIONEN.push({
  id: "f-einheiten", titel: "Flächeneinheiten umrechnen", ziel: 6,
  vor: [
    { t: `Ein Quadrat mit 1 cm Seitenlänge hat den Flächeninhalt <b>1 cm²</b>. Ein Quadrat mit 1 dm = 10 cm Seitenlänge hat 10 Reihen mit je 10 solchen Kästchen.`,
      v: () => gitterBild("dm²", "cm²"),
      f: { q: "Wie viele cm² passen in 1 dm²?", o: [
        { t: "100 cm²", ok: true, w: "10 Reihen mit je 10 Kästchen: 10 · 10 = 100." },
        { t: "10 cm²", w: "Das ist nur eine Reihe. Es sind 10 Reihen." },
        { t: "1000 cm²", w: "Zähle die Reihen: 10 Reihen mit je 10 Kästchen." }] } },
    { t: `Darum ist bei Flächen die Umrechnungszahl <b>100</b>, von jeder Einheit zur nächsten. Dazwischen liegen <b>a</b> (Ar, ein Quadrat mit 10 m Seite) und <b>ha</b> (Hektar).`,
      v: () => treppeBild(FLAECHE) },
    { t: `Gemischte Angaben wieder in zwei Teilen: <span class="m">3 m² 5 dm² = 300 dm² + 5 dm² = 305 dm²</span>.`,
      v: () => rechenweg([["3 m² = 300 dm²", ""], ["300 dm² + 5 dm² = 305 dm²", ""]]) },
    { t: `Über zwei Stufen nimmst du zweimal 100: <span class="m">1 m² = 100 dm² = 10 000 cm²</span>. Zurück teilst du: <span class="m">40 000 cm² = 4 m²</span>.`,
      v: () => treppeBild(FLAECHE, [3, 5]),
      f: { q: "Wie viele m² sind 1 ha?", o: [
        { t: "10 000 m²", ok: true, w: "1 ha = 100 a und 1 a = 100 m², also 100 · 100 = 10 000 m²." },
        { t: "100 m²", w: "Das ist 1 a. Von ha zu m² sind es zwei Stufen." },
        { t: "1000 m²", w: "Bei Flächen ist jede Stufe 100. Zwei Stufen: 100 · 100." }] } },
  ],
  merke: `Bei Flächen ist die Umrechnungszahl <b>100</b>: mm², cm², dm², m², a, ha, km². Zur kleineren Einheit mal, zur größeren geteilt.`,
  stolper: `Die 10 gehört zu den Längen. Bei Flächen ist jede Stufe 100, weil die Länge <i>und</i> die Breite zehnmal so groß sind.`,
  neu() {
    const paar = wahl(["m²|dm²", "m²|dm²", "dm²|cm²", "cm²|mm²", "a|m²", "a|m²", "ha|a", "km²|ha", "m²|cm²", "ha|m²", "km²|a"]);
    const [g, k] = paar.split("|"), f = faktor(FLAECHE, g, k), stufen = f === 100 ? 1 : 2;
    const [satz, wort] = wahl(DINGE_F[paar]);
    const art = stufen === 2 ? wahl(["runter", "rauf"]) : wahl(["runter", "gemischt", "gemischt", "rauf"]);
    const n = stufen === 2 ? zufall(2, 9) : art === "rauf" ? zufall(2, BEREICH_F[paar]) : zufall(2, Math.min(9, BEREICH_F[paar]));
    const r = Math.random() < 0.35 ? zufall(1, 9) : zufall(11, 99);
    const iG = FLAECHE.findIndex((u) => u.e === g), iK = FLAECHE.findIndex((u) => u.e === k);
    const sok = { art, g, k, f, n, r, v: 0, stufen, satz, wort };
    const kette = stufen === 1 ? `1 ${g} = 100 ${k}` : `1 ${g} = 100 ${FLAECHE[iG + 1].e} = ${zg(f)} ${k}`;
    const laenge = (x) => ({ text: "Das ist eine Umrechnungszahl für Längen. Bei Flächen ist jede Stufe 100.", wert: x });
    if (art === "runter") {
      const v = n * f; sok.v = v;
      return {
        html: `<p>${satz} ${n} ${g} ${wort}. Wie viele ${k} sind das?</p>`, geschichte: `fl-runter-${paar}`, bild: treppeBild(FLAECHE, [iG, iK]),
        felder: [Z("x", `Fläche in ${k}`, v, [laenge(n * 10), laenge(n * 1000), ...(stufen === 2 ? [{ wert: n * 100, text: `Von ${g} zu ${k} sind es zwei Stufen: · 100 · 100.` }, laenge(n * 100 * 10)] : []), { wert: n, text: "Die Zahl muss größer werden: Eine kleine Einheit passt öfter hinein." }])],
        tipps: [`${kette}.`, `${n} · ${zg(f)}`],
        loesung: rechenweg([[kette, ""], [`${n} ${g} = ${n} · ${zg(f)} ${k} = <b>${zg(v)} ${k}</b>`, ""]]), sok,
      };
    }
    if (art === "gemischt") {
      const v = n * f + r; sok.v = v;
      return {
        html: `<p>${satz} ${n} ${g} ${r} ${k} ${wort}. Gib die Fläche in ${k} an.</p>`, geschichte: `fl-gemischt-${paar}`, bild: treppeBild(FLAECHE, [iG, iK]),
        felder: [Z("x", `Fläche in ${k}`, v, [
          { wert: Number(`${n}${r}`), text: `Die Zahlen nur nebeneinandergeschrieben? ${n} ${g} sind ${zg(n * f)} ${k}. Dazu kommen ${r} ${k}.` },
          laenge(n * 10 + r), { wert: n + r, text: `${n} und ${r} haben verschiedene Einheiten. Rechne zuerst ${n} ${g} in ${k} um.` },
          { wert: n * f, text: `Die ${r} ${k} fehlen noch.` }])],
        tipps: [`Erst ${n} ${g} umrechnen: ${kette}.`, `${zg(n * f)} ${k} + ${r} ${k}`],
        loesung: rechenweg([[`${n} ${g} = ${zg(n * f)} ${k}`, ""], [`${zg(n * f)} ${k} + ${r} ${k} = <b>${zg(v)} ${k}</b>`, ""]]), sok,
      };
    }
    const v = n * f; sok.v = v;
    return {
      html: `<p>${satz} ${zg(v)} ${k} ${wort}. Wie viele ${g} sind das?</p>`, geschichte: `fl-rauf-${paar}`, bild: treppeBild(FLAECHE, [iG, iK], false),
      felder: [Z("x", `Fläche in ${g}`, n, [{ wert: v * f, text: "Zur größeren Einheit wird die Zahl kleiner. Teile, statt malzunehmen." },
        ...(v % 10 === 0 ? [laenge(v / 10)] : []), ...(stufen === 2 ? [{ wert: v / 100, text: `Von ${k} zu ${g} sind es zwei Stufen: : 100 : 100.` }] : [])])],
      tipps: [`${kette}. Zur größeren Einheit teilst du.`, `${zg(v)} : ${zg(f)}`],
      loesung: rechenweg([[kette, ""], [`${zg(v)} ${k} = ${zg(v)} : ${zg(f)} ${g} = <b>${n} ${g}</b>`, ""]]), sok,
    };
  },
});

/* ---------- 3 · Rechteck und Quadrat ---------- */
const RECHTECKE = [
  { n: "zimmer", e: "m", a: [3, 6], b: [2, 5], s: (a, b) => `Der Boden eines Kinderzimmers ist ${a} m lang und ${b} m breit.`, f: ["A", "A", "u", "beide"] },
  { n: "poster", e: "cm", a: [40, 90], b: [30, 60], s: (a, b) => `Ein Poster ist ${a} cm breit und ${b} cm hoch.`, f: ["A", "u", "beide"] },
  { n: "beet", e: "m", a: [3, 9], b: [1, 4], s: (a, b) => `Ein Gemüsebeet ist ${a} m lang und ${b} m breit.`, f: ["A", "u", "beide"] },
  { n: "schulhof", e: "m", a: [30, 60], b: [20, 40], s: (a, b) => `Ein Schulhof ist ${a} m lang und ${b} m breit.`, f: ["A", "beide"] },
  { n: "fussball", e: "m", a: [95, 110], b: [60, 75], s: (a, b) => `Ein Fußballfeld ist ${a} m lang und ${b} m breit.`, f: ["A", "u"] },
  { n: "garten", e: "m", a: [12, 30], b: [8, 20], s: (a, b) => `Ein Garten ist ${a} m lang und ${b} m breit. Er bekommt rundherum einen Zaun.`, f: ["u", "u", "beide"] },
  { n: "marke", e: "mm", a: [20, 40], b: [20, 30], s: (a, b) => `Eine Briefmarke ist ${a} mm breit und ${b} mm hoch.`, f: ["A", "u"] },
  { n: "heft", e: "cm", a: [15, 21], b: [21, 30], s: (a, b) => `Eine Heftseite ist ${a} cm breit und ${b} cm hoch.`, f: ["A", "beide"] },
  { n: "fliese", e: "cm", q: true, a: [10, 30], s: (a) => `Eine quadratische Fliese hat die Seitenlänge ${a} cm.`, f: ["A", "u", "beide"] },
  { n: "sandkasten", e: "m", q: true, a: [2, 6], s: (a) => `Ein quadratischer Sandkasten hat die Seitenlänge ${a} m. Er bekommt einen Rand aus Holz.`, f: ["u", "A", "beide"] },
  { n: "kissen", e: "cm", q: true, a: [30, 50], s: (a) => `Ein quadratisches Kissen hat die Seitenlänge ${a} cm.`, f: ["A", "u"] },
  { n: "tisch", e: "cm", umr: true, a: [1, 2], b: [50, 95], s: (a, b) => `Eine Tischplatte ist ${a} m lang und ${b} cm breit. Rechne in cm.`, f: ["A", "u", "beide"] },
  { n: "brett", e: "cm", umr: true, a: [1, 3], b: [10, 40], s: (a, b) => `Ein Regalbrett ist ${a} m lang und ${b} cm breit. Rechne in cm.`, f: ["A", "u"] },
];

STATIONEN.push({
  id: "f-rechteck", titel: "Umfang und Flächeninhalt", ziel: 6,
  vor: [
    { t: `Der <b>Umfang</b> ist der Weg einmal ganz um die Figur herum. Rechteck mit 5 cm und 3 cm: <span class="m">u = 5 + 3 + 5 + 3 = 16 cm</span>. Kürzer: <span class="m">u = 2 · 5 + 2 · 3</span>.`,
      v: () => rechteckBild(5, 3, { umfang: true, unten: "5 cm", rechts: "3 cm", oben: "5 cm", links: "3 cm" }) },
    { t: `Der <b>Flächeninhalt</b> zählt, wie viele Einheitsquadrate hineinpassen. Hier 3 Reihen mit je 5 Kästchen von 1 cm²: <span class="m">A = 5 · 3 = 15 cm²</span>.`,
      v: () => rechteckBild(5, 3, { flaeche: true, gitter: true, reihe: true, unten: "5 cm", rechts: "3 cm" }),
      f: { q: "Ein Rechteck ist 6 cm lang und 4 cm breit. Wie groß ist sein Flächeninhalt?", o: [
        { t: "24 cm²", ok: true, w: "4 Reihen mit je 6 Kästchen: 6 · 4 = 24." },
        { t: "20 cm", w: "Das ist der Umfang: 2 · 6 + 2 · 4." },
        { t: "10 cm²", w: "6 + 4 zählt nur zwei Seiten. Für die Fläche nimmst du mal." }] } },
    { t: `Beim <b>Quadrat</b> sind alle Seiten gleich lang: <span class="m">u = 4 · a</span> und <span class="m">A = a · a</span>. Quadrat mit 7 m: <span class="m">u = 28 m</span>, <span class="m">A = 49 m²</span>.`,
      v: () => rechteckBild(7, 7, { flaeche: true, gitter: true, unten: "7 m", rechts: "7 m" }) },
    { t: `Rechne immer in <b>einer</b> Einheit. Tischplatte 2 m lang, 80 cm breit: erst <span class="m">2 m = 200 cm</span>, dann <span class="m">A = 200 · 80 = 16 000 cm²</span>.`,
      v: () => rechteckBild(200, 80, { flaeche: true, unten: "2 m = 200 cm", rechts: "80 cm" }),
      f: { q: "Was ist der Umfang dieser Tischplatte?", o: [
        { t: "560 cm", ok: true, w: "2 · 200 + 2 · 80 = 400 + 160 = 560 cm." },
        { t: "164 cm", w: "Hier wurde mit 2 statt mit 200 gerechnet. Erst umrechnen." },
        { t: "280 cm", w: "200 + 80 sind nur zwei Seiten. Der Rand hat vier." }] } },
  ],
  merke: `Rechteck: <b>u = 2 · a + 2 · b</b>, <b>A = a · b</b>. Quadrat: <b>u = 4 · a</b>, <b>A = a · a</b>. Der Umfang ist eine Länge (cm), der Flächeninhalt eine Fläche (cm²).`,
  stolper: `Umfang und Flächeninhalt nicht verwechseln: Umfang heißt addieren (alle vier Seiten), Flächeninhalt heißt malnehmen.`,
  neu() {
    const g = wahl(RECHTECKE), frage = wahl(g.f), e = g.e;
    let a = zufall(...g.a), b = g.q ? a : zufall(...g.b);
    if (!g.q && !g.umr && a === b) a += 1;
    const an = a;                                            // a in der gegebenen Einheit (bei umr: Meter)
    if (g.umr) a = an * 100;
    const u = 2 * a + 2 * b, A = a * b;
    const felder = [];
    const misch = g.umr ? [{ wert: 2 * an + 2 * b, text: `Erst die Länge umrechnen: ${an} m = ${a} cm.` }] : [];
    const mischA = g.umr ? [{ wert: an * b, text: `Erst die Länge umrechnen: ${an} m = ${a} cm.` }] : [];
    if (frage !== "A") felder.push(Z("u", `Umfang in ${e}`, u, g.q
      ? [{ wert: 2 * a, text: "Ein Quadrat hat vier gleich lange Seiten: u = 4 · a." }, { wert: A, text: "Das ist der Flächeninhalt. Für den Umfang addierst du die vier Seiten." }, { wert: a, text: "Das ist nur eine Seite. Der Rand hat vier." }]
      : [{ wert: a + b, text: "Das sind nur zwei Seiten. Der Rand hat vier: 2 · a + 2 · b." }, { wert: A, text: "Das ist der Flächeninhalt. Für den Umfang addierst du die Seiten." }, { wert: 2 * a + b, text: "Eine Seite fehlt noch: Es gibt zwei Längen und zwei Breiten." }, { wert: a + 2 * b, text: "Eine Seite fehlt noch: Es gibt zwei Längen und zwei Breiten." }, ...misch]));
    if (frage !== "u") felder.push(Z("A", `Flächeninhalt in ${q2(e)}`, A, g.q
      ? [{ wert: 4 * a, text: "Das ist der Umfang. Die Fläche ist a · a." }, { wert: 2 * a, text: "a · a heißt nicht a · 2." }]
      : [{ wert: u, text: "Das ist der Umfang. Für den Flächeninhalt nimmst du Länge mal Breite." }, { wert: a + b, text: "Für die Fläche wird nicht addiert, sondern malgenommen." }, { wert: 2 * a * b, text: "Jedes Kästchen nur einmal zählen: A = a · b." }, ...mischA]));
    const was = frage === "u" ? "den Umfang" : frage === "A" ? "den Flächeninhalt" : "Umfang und Flächeninhalt";
    const zeilen = [];
    if (g.umr) zeilen.push([`${an} m = ${a} cm`, ""]);
    if (frage !== "A") zeilen.push([g.q ? `u = 4 · ${a} = <b>${zg(u)} ${e}</b>` : `u = 2 · ${a} + 2 · ${b} = ${2 * a} + ${2 * b} = <b>${zg(u)} ${e}</b>`, ""]);
    if (frage !== "u") zeilen.push([`A = ${a} · ${b} = <b>${zg(A)} ${q2(e)}</b>`, ""]);
    return {
      html: `<p>${g.s(an, b)} Berechne ${was}.</p>`, geschichte: `r-${g.n}-${frage}`,
      bild: rechteckBild(a, b, { unten: g.umr ? `${an} m` : `${a} ${e}`, rechts: `${b} ${e}`, umfang: frage === "u", flaeche: frage === "A", gitter: frage !== "u" }),
      felder,
      tipps: [...(g.umr ? [`Erst umrechnen: ${an} m = ${a} cm.`] : []), g.q ? "Quadrat: u = 4 · a, A = a · a." : "u = 2 · a + 2 · b, A = a · b.", frage === "u" ? "Umfang: einmal um alle vier Seiten herum." : "Flächeninhalt: Wie viele Kästchen passen in eine Reihe, wie viele Reihen gibt es?"],
      loesung: rechenweg(zeilen),
      sok: { form: g.q ? "quadrat" : "rechteck", a, b, an, e, frage, umr: !!g.umr, n: g.n, u, A },
    };
  },
});

/* ---------- 4 · Rückwärts: die fehlende Seite ---------- */
STATIONEN.push({
  id: "f-rueck", titel: "Die fehlende Seite", ziel: 5,
  vor: [
    { t: `Ist der Flächeninhalt bekannt und eine Seite, suchst du die Zahl, die mit der Seite malgenommen A ergibt. Aus <span class="m">A = a · b</span> wird <span class="m">b = A : a</span>.`,
      v: () => rechteckBild(6, 4, { flaeche: true, gitter: true, unten: "6 m", rechts: "b = ?" }),
      f: { q: "Ein Rechteck hat 35 cm² und ist 7 cm lang. Wie breit ist es?", o: [
        { t: "5 cm", ok: true, w: "35 : 7 = 5, denn 7 · 5 = 35." },
        { t: "28 cm", w: "35 − 7 hilft nicht. Gesucht ist die Zahl mit 7 · ? = 35." },
        { t: "245 cm", w: "Malnehmen macht die Zahl größer. Hier musst du teilen." }] } },
    { t: `Vom <b>Umfang</b> aus: Er besteht aus zwei Längen und zwei Breiten. <span class="m">u = 30 m</span>, <span class="m">a = 9 m</span>: Die Längen sind zusammen 18 m. Für beide Breiten bleiben 12 m, eine Breite ist <span class="m">12 : 2 = 6 m</span>.`,
      v: () => rechenweg([["2 · 9 = 18", "beide Längen"], ["30 − 18 = 12", "beide Breiten"], ["12 : 2 = 6", "eine Breite"]]) },
    { t: `Beim <b>Quadrat</b> aus der Fläche: Welche Zahl mal sich selbst ergibt A? Bei <span class="m">A = 64 cm²</span> ist es 8, denn 8 · 8 = 64. Aus dem Umfang: <span class="m">a = u : 4</span>.`,
      v: () => rechteckBild(8, 8, { flaeche: true, gitter: true, unten: "a = ?", rechts: "a = ?" }),
      f: { q: "Ein Quadrat hat 36 m² Flächeninhalt. Wie lang ist eine Seite?", o: [
        { t: "6 m", ok: true, w: "6 · 6 = 36." },
        { t: "9 m", w: "36 : 4 = 9 rechnet man beim Umfang. Hier ist die Fläche gegeben: a · a = 36." },
        { t: "18 m", w: "18 · 18 ist viel mehr als 36. Gesucht ist a mit a · a = 36." }] } },
    { t: `Mach die <b>Probe</b>: Setz die Seiten wieder ein. <span class="m">6 · 4 = 24</span> ✓ oder <span class="m">2 · 9 + 2 · 6 = 30</span> ✓.`,
      v: () => gross(`2 · 9 + 2 · 6 = 30 ✓`) },
  ],
  merke: `Aus der Fläche: <b>b = A : a</b>. Aus dem Umfang: <b>b = (u − 2 · a) : 2</b>. Quadrat: <b>a · a = A</b> oder <b>a = u : 4</b>.`,
  stolper: `Beim Umfang zuerst <i>beide</i> bekannten Seiten abziehen und den Rest halbieren.`,
  neu() {
    const art = wahl(["A", "A", "u", "u", "qA", "qu"]);
    if (art === "A") {
      const g = wahl([
        { n: "teppich", e: "m", a: [2, 6], b: [2, 5], s: (A, a) => `Ein Teppich ist ${A} m² groß und ${a} m lang. Wie breit ist er?` },
        { n: "poster", e: "cm", a: [2, 6], zehner: true, b: [10, 50], s: (A, a) => `Ein Poster hat einen Flächeninhalt von ${A} cm². Es ist ${a} cm breit. Wie hoch ist es?` },
        { n: "beet", e: "m", a: [3, 9], b: [2, 6], s: (A, a) => `Ein Beet ist ${A} m² groß und ${a} m lang. Wie breit ist es?` },
        { n: "spielfeld", e: "m", a: [2, 5], zehner: true, b: [10, 25], s: (A, a) => `Ein Spielfeld ist ${A} m² groß und ${a} m lang. Wie breit ist es?` },
      ]);
      const a = zufall(...g.a) * (g.zehner ? 10 : 1); let b = zufall(...g.b); if (b === a) b += 1;   // Divisor einstellig oder volle Zehner
      const A = a * b;
      return {
        html: `<p>${g.s(zg(A), a)}</p>`, geschichte: `rk-A-${g.n}`, bild: rechteckBild(a, b, { flaeche: true, unten: `${a} ${g.e}`, rechts: "?", oben: `A = ${zg(A)} ${q2(g.e)}` }),
        felder: [Z("x", `fehlende Seite in ${g.e}`, b, [{ wert: A - a, text: `Abziehen hilft nicht. Gesucht ist die Zahl mit ${a} · ? = ${zg(A)}.` }, { wert: A * a, text: "Malnehmen macht die Zahl größer. Hier musst du teilen." }, { wert: A / 2 - a, text: "So rechnet man beim Umfang. Hier ist der Flächeninhalt gegeben: A = a · b." }])],
        tipps: [`A = a · b, also ${a} · ? = ${zg(A)}.`, `${zg(A)} : ${a}`],
        loesung: rechenweg([[`${a} · b = ${zg(A)}`, ""], [`b = ${zg(A)} : ${a} = <b>${b} ${g.e}</b>`, ""], [`Probe: ${a} · ${b} = ${zg(A)} ✓`, ""]]),
        sok: { art, a, b, A, e: g.e, n: g.n },
      };
    }
    if (art === "u") {
      const g = wahl([
        { n: "zaun", e: "m", a: [5, 15], b: [2, 10], s: (u, a) => `Für ein rechteckiges Beet hast du ${u} m Zaun. Das Beet soll ${a} m lang werden. Wie breit wird es?` },
        { n: "rahmen", e: "cm", a: [20, 50], b: [15, 40], s: (u, a) => `Ein rechteckiger Bilderrahmen hat einen Umfang von ${u} cm. Er ist ${a} cm breit. Wie hoch ist er?` },
        { n: "band", e: "m", a: [20, 60], b: [10, 40], s: (u, a) => `Ein rechteckiges Spielfeld wird mit ${u} m Band abgesperrt. Es ist ${a} m lang. Wie breit ist es?` },
        { n: "kante", e: "cm", a: [30, 80], b: [20, 60], s: (u, a) => `Um eine rechteckige Tischdecke läuft eine Borte von ${u} cm. Die Decke ist ${a} cm lang. Wie breit ist sie?` },
      ]);
      const a = zufall(...g.a); let b = zufall(...g.b); if (b === a) b += 1;
      const u = 2 * a + 2 * b;
      return {
        html: `<p>${g.s(zg(u), a)}</p>`, geschichte: `rk-u-${g.n}`, bild: rechteckBild(a, b, { umfang: true, unten: `${a} ${g.e}`, oben: `${a} ${g.e}`, rechts: "?", links: "?" }),
        felder: [Z("x", `fehlende Seite in ${g.e}`, b, [{ wert: u - 2 * a, text: "Das sind beide Breiten zusammen. Eine Breite ist die Hälfte davon." }, { wert: u / 2, text: "u : 2 ist eine Länge plus eine Breite. Zieh noch die Länge ab." }, { wert: u - a, text: "Der Rand hat zwei Längen. Zieh beide ab." }, { wert: u / 4, text: "u : 4 gilt nur beim Quadrat." }, { wert: (u - a) / 2, text: "Zieh beide Längen ab, nicht nur eine." }])],
        tipps: [`Beide Längen zusammen: 2 · ${a} = ${2 * a} ${g.e}.`, `${zg(u)} − ${2 * a} = ${u - 2 * a} ${g.e} für beide Breiten.`, `Eine Breite: ${u - 2 * a} : 2`],
        loesung: rechenweg([[`2 · ${a} = ${2 * a}`, "beide Längen"], [`${zg(u)} − ${2 * a} = ${u - 2 * a}`, "beide Breiten"], [`${u - 2 * a} : 2 = <b>${b} ${g.e}</b>`, "eine Breite"], [`Probe: 2 · ${a} + 2 · ${b} = ${zg(u)} ✓`, ""]]),
        sok: { art, a, b, u, e: g.e, n: g.n },
      };
    }
    if (art === "qA") {
      const g = wahl([
        { n: "sandkasten", e: "m", a: [2, 9], s: (A) => `Ein quadratischer Sandkasten ist ${A} m² groß. Wie lang ist eine Seite?` },
        { n: "fliese", e: "cm", a: [10, 30], s: (A) => `Eine quadratische Fliese hat einen Flächeninhalt von ${A} cm². Wie lang ist eine Seite?` },
        { n: "zimmer", e: "m", a: [3, 9], s: (A) => `Ein quadratisches Zimmer hat ${A} m² Bodenfläche. Wie lang ist eine Wand?` },
      ]);
      const a = zufall(...g.a), A = a * a;
      return {
        html: `<p>${g.s(zg(A))}</p>`, geschichte: `rk-qA-${g.n}`, bild: rechteckBild(a, a, { flaeche: true, unten: "a = ?", rechts: "a = ?", oben: `A = ${zg(A)} ${q2(g.e)}` }),
        felder: [Z("x", `Seitenlänge in ${g.e}`, a, [{ wert: A / 4, text: "A : 4 rechnet man beim Umfang. Hier ist die Fläche gegeben: a · a = A." }, { wert: A / 2, text: "a · a heißt nicht a · 2. Gesucht ist die Zahl, die mit sich selbst malgenommen A ergibt." }])],
        tipps: [`Gesucht ist a mit a · a = ${zg(A)}.`, `Probiere: ${a - 1} · ${a - 1} = ${(a - 1) * (a - 1)}. Etwas größer?`],
        loesung: rechenweg([[`a · a = ${zg(A)}`, ""], [`${a} · ${a} = ${zg(A)}, also a = <b>${a} ${g.e}</b>`, ""]]),
        sok: { art, a, A, e: g.e, n: g.n },
      };
    }
    const g = wahl([
      { n: "bauplatz", e: "m", a: [10, 40], s: (u) => `Ein quadratischer Bauplatz hat einen Umfang von ${u} m. Wie lang ist eine Seite?` },
      { n: "kissen", e: "cm", a: [25, 60], s: (u) => `Um ein quadratisches Kissen läuft eine Borte von ${u} cm. Wie lang ist eine Seite?` },
      { n: "beet", e: "m", a: [2, 12], s: (u) => `Ein quadratisches Beet wird mit ${u} m Zaun umgeben. Wie lang ist eine Seite?` },
    ]);
    const a = zufall(...g.a), u = 4 * a;
    return {
      html: `<p>${g.s(u)}</p>`, geschichte: `rk-qu-${g.n}`, bild: rechteckBild(a, a, { umfang: true, unten: "a = ?", rechts: "a = ?" }),
      felder: [Z("x", `Seitenlänge in ${g.e}`, a, [{ wert: u / 2, text: "Das Quadrat hat vier gleich lange Seiten. Teile durch 4." }, { wert: u * 4, text: "Malnehmen macht die Zahl größer. Teile durch 4." }, { wert: u - 4, text: "Nicht abziehen: Vier gleiche Seiten ergeben zusammen den Umfang." }])],
      tipps: ["Ein Quadrat hat vier gleich lange Seiten.", `${u} : 4`],
      loesung: rechenweg([[`4 · a = ${u}`, ""], [`a = ${u} : 4 = <b>${a} ${g.e}</b>`, ""]]),
      sok: { art, a, u, e: g.e, n: g.n },
    };
  },
});

/* ---------- 5 · Zusammengesetzte Figuren ---------- */
/* L: großes Rechteck W · H, oben rechts fehlt ein Stück. Kanten: unten W, rechts r, Stufe, Stufe, oben t, links H
   U: W · H mit Lücke n · d oben (links Pfosten p, rechts q)
   T: Balken W · h1 oben auf einem Steg s · h2 (Steg ab c) */
function lForm() {
  const W = zufall(6, 14), H = zufall(5, 11), t = zufall(2, W - 2), r = zufall(2, H - 2);
  const pts = [[0, 0], [W, 0], [W, r], [t, r], [t, H], [0, H]];
  return { form: "L", W, H, t, r, pts, A: t * H + (W - t) * r, u: 2 * W + 2 * H,
    mass: [{ i: 0, t: W }, { i: 1, t: r }, { i: 4, t: t }, { i: 5, t: H }] };
}
function uForm() {
  const p = zufall(2, 4), q = zufall(2, 4), n = zufall(2, 6), W = p + n + q, H = zufall(5, 10), d = zufall(2, H - 2);
  const pts = [[0, 0], [W, 0], [W, H], [W - q, H], [W - q, H - d], [p, H - d], [p, H], [0, H]];
  return { form: "U", W, H, p, q, n, d, pts, A: W * H - n * d, u: 2 * W + 2 * H + 2 * d,
    mass: [{ i: 0, t: W }, { i: 3, t: d }, { i: 4, t: n, innen: true }, { i: 7, t: H }] };
}
function tForm() {
  const W = zufall(8, 14), h1 = zufall(2, 4), s = zufall(2, W - 4), h2 = zufall(3, 8), c = zufall(1, W - s - 1);
  const pts = [[c, 0], [c + s, 0], [c + s, h2], [W, h2], [W, h2 + h1], [0, h2 + h1], [0, h2], [c, h2]];
  return { form: "T", W, h1, s, h2, c, pts, A: W * h1 + s * h2, u: 2 * W + 2 * h1 + 2 * h2,
    mass: [{ i: 0, t: s }, { i: 1, t: h2 }, { i: 3, t: h1 }, { i: 4, t: W }] };
}
const FIGUREN = [
  { n: "zimmer", e: "m", f: "L", s: "Ein Zimmer hat die Form eines L." },
  { n: "terrasse", e: "m", f: "L", s: "Eine Terrasse hat die Form eines L." },
  { n: "garten", e: "m", f: "L", s: "Ein Garten hat einen Knick." },
  { n: "schulhof", e: "m", f: "U", s: "Ein Schulhof umschließt einen Innenhof von drei Seiten." },
  { n: "sofa", e: "dm", f: "U", s: "Eine Sitzecke hat von oben die Form eines U." },
  { n: "beet", e: "m", f: "T", s: "Ein Beet hat die Form eines T." },
  { n: "pappe", e: "cm", f: "T", s: "Aus Pappe wird ein T ausgeschnitten." },
  { n: "pappe", e: "cm", f: "L", s: "Aus Pappe wird ein L ausgeschnitten." },
  { n: "spielplatz", e: "m", f: "U", s: "Ein Spielplatz ist ein Rechteck, aus dem oben ein Stück für den Sandkasten fehlt." },
];

STATIONEN.push({
  id: "f-zusammen", titel: "Zusammengesetzte Figuren", ziel: 4,
  vor: [
    { t: `Viele Flächen sind aus Rechtecken zusammengesetzt, etwa diese L-Form. Für Rechtecke kennst du die Formel. Also zerlegst du die Figur.`,
      v: () => figurBild([[0, 0], [8, 0], [8, 2], [3, 2], [3, 6], [0, 6]], [{ i: 0, t: "8 m" }, { i: 1, t: "2 m" }, { i: 4, t: "3 m" }, { i: 5, t: "6 m" }]) },
    { t: `<b>Zerlegen</b>: Ein Schnitt teilt die Figur in zwei Rechtecke. Links <span class="m">3 · 6 = 18 m²</span>, rechts <span class="m">5 · 2 = 10 m²</span>. Zusammen <span class="m">28 m²</span>.`,
      v: () => figurBild([[0, 0], [8, 0], [8, 2], [3, 2], [3, 6], [0, 6]], [{ i: 0, t: "8 m" }, { i: 1, t: "2 m" }, { i: 4, t: "3 m" }, { i: 5, t: "6 m" }], { teile: [{ x0: 0, y0: 0, x1: 3, y1: 6, k: "fa" }, { x0: 3, y0: 0, x1: 8, y1: 2, k: "fb" }] }),
      f: { q: "Wie breit ist das rechte Rechteck?", o: [
        { t: "5 m", ok: true, w: "Unten sind es 8 m, davon gehören 3 m zum linken Teil: 8 − 3 = 5." },
        { t: "8 m", w: "8 m ist die ganze Figur. Das linke Stück ist schon 3 m breit." },
        { t: "2 m", w: "2 m ist die Höhe des rechten Rechtecks." }] } },
    { t: `<b>Ergänzen</b>: Nimm das große Rechteck und zieh ab, was fehlt. U-Form 10 m · 6 m mit einer Lücke von 4 m · 3 m: <span class="m">60 − 12 = 48 m²</span>.`,
      v: () => figurBild([[0, 0], [10, 0], [10, 6], [7, 6], [7, 3], [3, 3], [3, 6], [0, 6]], [{ i: 0, t: "10 m" }, { i: 3, t: "3 m" }, { i: 4, t: "4 m", innen: true }, { i: 7, t: "6 m" }], { luecke: { x0: 3, y0: 3, x1: 7, y1: 6 } }) },
    { t: `Für den <b>Umfang</b> läufst du um die ganze Figur und addierst alle Kanten. Bei der L-Form sind die Stufen zusammen so lang wie die gegenüberliegenden Seiten: <span class="m">u = 2 · 8 + 2 · 6 = 28 m</span>.`,
      v: () => figurBild([[0, 0], [8, 0], [8, 2], [3, 2], [3, 6], [0, 6]], [{ i: 0, t: "8 m" }, { i: 1, t: "2 m" }, { i: 2, t: "5 m", k: "tb" }, { i: 3, t: "4 m", k: "tb" }, { i: 4, t: "3 m" }, { i: 5, t: "6 m" }], { umfang: true }) },
  ],
  merke: `Zerlegen in Rechtecke und addieren, oder ein großes Rechteck nehmen und die Lücke abziehen. Fehlende Kanten aus den gegebenen berechnen.`,
  stolper: `Beim Zerlegen kein Stück doppelt zählen. Beim Umfang die Kanten innen an Stufen und Lücken nicht vergessen.`,
  neu() {
    const g = wahl(FIGUREN), e = g.e;
    const F = g.f === "L" ? lForm() : g.f === "U" ? uForm() : tForm();
    const mitU = Math.random() < 0.4;
    const mass = F.mass.map((m) => ({ ...m, t: `${m.t} ${e}` }));
    const E2 = q2(e);
    let fallenA, zeilen, tipps;
    if (F.form === "L") {
      fallenA = [{ wert: F.W * F.H, text: "Das ist das ganze große Rechteck. Oben rechts fehlt ein Stück." }, { wert: F.t * F.H + F.W * F.r, text: `Ein Stück ist doppelt gezählt. Das rechte Rechteck ist nur ${F.W} − ${F.t} = ${F.W - F.t} ${e} breit.` }, { wert: F.u, text: "Das ist der Umfang." }, { wert: F.W * F.H - F.t * F.r, text: `Abgezogen wird das fehlende Stück oben rechts: ${F.W - F.t} · ${F.H - F.r}.` }];
      zeilen = [[`links: ${F.t} · ${F.H} = ${F.t * F.H} ${E2}`, ""], [`rechts: (${F.W} − ${F.t}) · ${F.r} = ${F.W - F.t} · ${F.r} = ${(F.W - F.t) * F.r} ${E2}`, ""], [`A = ${F.t * F.H} + ${(F.W - F.t) * F.r} = <b>${F.A} ${E2}</b>`, ""]];
      tipps = [`Zerlege senkrecht: ein Rechteck ${F.t} ${e} breit und ${F.H} ${e} hoch.`, `Das zweite ist ${F.W} − ${F.t} = ${F.W - F.t} ${e} breit und ${F.r} ${e} hoch.`];
    } else if (F.form === "U") {
      fallenA = [{ wert: F.W * F.H, text: "Das ist das ganze Rechteck. Die Lücke muss noch weg." }, { wert: F.W * F.H - F.n - F.d, text: `Die Lücke ist eine Fläche: ${F.n} · ${F.d}.` }, { wert: F.n * F.d, text: "Das ist nur die Lücke." }, { wert: F.u, text: "Das ist der Umfang." }];
      zeilen = [[`großes Rechteck: ${F.W} · ${F.H} = ${F.W * F.H} ${E2}`, ""], [`Lücke: ${F.n} · ${F.d} = ${F.n * F.d} ${E2}`, ""], [`A = ${F.W * F.H} − ${F.n * F.d} = <b>${F.A} ${E2}</b>`, ""]];
      tipps = [`Ergänze zum großen Rechteck ${F.W} ${e} · ${F.H} ${e}.`, `Zieh die Lücke ${F.n} ${e} · ${F.d} ${e} ab.`];
    } else {
      fallenA = [{ wert: F.W * (F.h1 + F.h2), text: `Das ist das ganze Rechteck um das T. Links und rechts unter dem Balken ist nichts.` }, { wert: F.W * F.h1, text: "Das ist nur der Balken. Der Steg kommt dazu." }, { wert: F.W * F.h1 + F.W * F.h2, text: `Der Steg ist nur ${F.s} ${e} breit.` }, { wert: F.u, text: "Das ist der Umfang." }];
      zeilen = [[`Balken: ${F.W} · ${F.h1} = ${F.W * F.h1} ${E2}`, ""], [`Steg: ${F.s} · ${F.h2} = ${F.s * F.h2} ${E2}`, ""], [`A = ${F.W * F.h1} + ${F.s * F.h2} = <b>${F.A} ${E2}</b>`, ""]];
      tipps = [`Zerlege in den Balken oben (${F.W} ${e} · ${F.h1} ${e}) und den Steg.`, `Steg: ${F.s} ${e} · ${F.h2} ${e}.`];
    }
    const felder = [Z("A", `Flächeninhalt in ${E2}`, F.A, fallenA)];
    if (mitU) {
      const nurGegeben = F.mass.reduce((s, m) => s + m.t, 0);
      const fu = [{ wert: nurGegeben, text: "Das sind nur die beschrifteten Kanten. Der Rand hat noch mehr Stücke." }, { wert: F.A, text: "Das ist der Flächeninhalt." }];
      if (F.form === "U") fu.push({ wert: 2 * F.W + 2 * F.H, text: `Die beiden Seiten der Lücke (je ${F.d} ${e}) gehören auch zum Rand.` });
      felder.push(Z("u", `Umfang in ${e}`, F.u, fu));
      if (F.form === "L") zeilen.push([`u = ${F.W} + ${F.r} + ${F.W - F.t} + ${F.H - F.r} + ${F.t} + ${F.H} = <b>${F.u} ${e}</b>`, ""]);
      else if (F.form === "U") zeilen.push([`u = ${F.W} + ${F.H} + ${F.q} + ${F.d} + ${F.n} + ${F.d} + ${F.p} + ${F.H} = <b>${F.u} ${e}</b>`, ""]);
      else zeilen.push([`u = ${F.s} + ${F.h2} + ${F.W - F.c - F.s} + ${F.h1} + ${F.W} + ${F.h1} + ${F.c} + ${F.h2} = <b>${F.u} ${e}</b>`, ""]);
      tipps.push("Umfang: Lauf einmal ganz herum und addiere jede Kante.");
    }
    const sok = { ...F, e, mitU, ort: g.n };
    delete sok.pts; delete sok.mass;
    return {
      html: `<p>${g.s} Die Maße stehen in der Zeichnung. Berechne den Flächeninhalt${mitU ? " und den Umfang" : ""}.</p>`
        + (F.form === "U" ? `<p class="klein leise">Die beiden Pfosten oben sind ${F.p} ${e} und ${F.q} ${e} breit.</p>` : F.form === "T" ? `<p class="klein leise">Der Steg steht ${F.c} ${e} vom linken Rand entfernt.</p>` : ""),
      geschichte: `z-${g.n}-${F.form}`, bild: figurBild(F.pts, mass, mitU ? { umfang: true } : {}),
      felder, tipps, loesung: rechenweg(zeilen), sok,
    };
  },
});

/* ---------- 6 · Mix ---------- */
STATIONEN.push({
  id: "f-mix", titel: "Gemischte Aufgaben", ziel: 8,
  merke: `Erst klären: Ist eine Länge gefragt (Umfang, Seite) oder eine Fläche? Stimmen alle Einheiten überein?`,
  stolper: `Die Einheit verrät die Rechnung: cm für Umfang und Seiten, cm² für den Flächeninhalt.`,
  neu() {
    const quelle = wahl(["f-laengen", "f-einheiten", "f-rechteck", "f-rechteck", "f-rueck", "f-zusammen"]);
    const a = STATIONEN.find((s) => s.id === quelle).neu();
    a.herkunft = quelle;
    return a;
  },
});
