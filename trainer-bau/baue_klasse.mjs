/* Baut die Trainer der Mittelstufe (Klasse 7 und 10) aus dem Gerüst von
   public/trainer/wahrscheinlichkeit.html und je einer Stationsdatei.

     node trainer-bau/baue_klasse.mjs            alle Kapitel aus kapitel.mjs
     node trainer-bau/baue_klasse.mjs kreis      nur eines (Dateiname ohne .html)

   Nie die erzeugten HTML-Dateien ändern: Stationen in stationen_<kürzel>.js,
   Titel, Spickzettel und Kurznamen in kapitel.mjs, Gemeinsames (Helfer,
   Anzeige, Gestaltung) in wahrscheinlichkeit.html, dann neu bauen.

   Gegenüber dem Gerüst:
   - keine KI-Rückmeldung (sie braucht einen Familiencode)
   - Sokrates nur, wenn kapitel.mjs eine Datei nennt (sokrates: "sokrates-<datei>.js"
     in public/trainer/, Baukästen BAU[id] wie in sokrates-trainer-u.js)
   - Fragen beim Zuschauen: Schritt mit  f  → Weiter erst nach der Antwort
   - Auswahl als Knöpfe; Eingabe mit voller Tastatur (Minus, Bruchstrich)
   - Feldart "z": Zahl mit Toleranz, nie als Prozent gelesen
   - Eingabe verzeiht Einheiten, Grad, „x =“ und das typografische Minus */
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { KAPITEL } from "./kapitel.mjs";

const hier = dirname(fileURLToPath(import.meta.url));
const ORDNER = join(hier, "..", "public", "trainer") + "/";
const GERUEST = readFileSync(ORDNER + "wahrscheinlichkeit.html", "utf8");
const nur = process.argv[2];

for (const k of KAPITEL) {
  if (nur && k.datei !== nur) continue;
  let s = GERUEST;
  const ersetze = (alt, neu, anzahl = 1) => {
    const n = typeof alt === "string" ? s.split(alt).length - 1 : (s.match(new RegExp(alt.source, alt.flags.includes("g") ? alt.flags : alt.flags + "g")) || []).length;
    if (n !== anzahl) throw new Error(`${k.datei}: erwartet ${anzahl} Treffer, gefunden ${n}: ${String(alt).slice(0, 70)}`);
    if (typeof alt === "string") s = s.split(alt).join(neu);
    else s = s.replace(new RegExp(alt.source, alt.flags.includes("g") ? alt.flags : alt.flags + "g"), () => neu);
  };
  const stationen = readFileSync(join(hier, k.stationen), "utf8");

  ersetze(/<title>[^<]*<\/title>/, `<title>${k.titel} – Trainer</title>`);
  ersetze(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${k.beschreibung}">`);
  ersetze(/<!--[\s\S]*?-->/, `<!--
  ===========================================================================
  ${k.titel} (Trainer, ${k.stufe})
  ---------------------------------------------------------------------------
  Gebaut mit trainer-bau/baue_klasse.mjs aus dem Gerüst von
  wahrscheinlichkeit.html und trainer-bau/${k.stationen}.
  Nicht hier ändern, sondern dort und neu bauen.

  BUCHFREI, OHNE LERNGRUPPE: keine Schulbuchaufgabe, kein Seitenverweis,
  kein Bezug auf eine Klasse oder Person.

  WAS DAS GERÄT VERLÄSST: nichts. Der Lernstand bleibt im Browser
  (localStorage), eine KI-Rückmeldung gibt es in diesem Trainer nicht.${k.sokrates ? `
  Das Gespräch mit Sokrates (${k.sokrates}) entsteht auf dieser Seite und
  geht nur über localStorage an sokrates.html, nicht ins Netz.` : ""}
  ===========================================================================
-->`);

  /* KI weg. Sokrates nur, wenn das Kapitel eigene Gespräche hat (k.sokrates = Datei
     in public/trainer/ mit den Baukästen BAU[id]); Helfer aus sokrates-trainer.js */
  /* Versionsmarke aus dem Inhalt: eine geänderte Datei wird nie aus einem alten Zwischenspeicher geladen */
  const marke = (datei) => createHash("md5").update(readFileSync(ORDNER + datei)).digest("hex").slice(0, 10);
  const sokSkripte = k.sokrates
    ? `<script src="sokrates-trainer.js?v=${marke("sokrates-trainer.js")}"></script>\n<script src="${k.sokrates}?v=${marke(k.sokrates)}"></script>\n`
    : "";
  ersetze(/<script src="sokrates-trainer\.js\?v=\d+"><\/script>\s*<script src="sokrates-trainer-u\.js\?v=\d+"><\/script>\s*/, sokSkripte);
  ersetze(/<details class="karte ki" id="kicode">[\s\S]*?<\/details>\s*/, "");
  ersetze(/\n\s*<section class="karte bereich ki-b ki" id="kiKarte" hidden>[\s\S]*?<\/section>/, "");
  ersetze('    $("#kiKarte").hidden = false;\n', "");
  ersetze('    kiBereichZeichnen();\n', "");
  const A6 = s.indexOf("/* ============================================================\n   6. KI-Rückmeldung");
  const A7 = s.indexOf("/* ============================================================\n   7. Start");
  if (A6 < 0 || A7 < A6) throw new Error("Abschnitt 6/7 nicht gefunden");
  s = s.slice(0, A6) + s.slice(A7);

  /* Kopf, Spickzettel, Lernstand */
  ersetze("<h1>Bedingte Wahrscheinlichkeit</h1>", `<p class="klein leise brotkrume"><a href="./">Trainer</a> ▸ ${k.stufe}</p>\n    <h1>${k.titel}</h1>`);
  ersetze(/<p class="leise wegweiser">[\s\S]*?<\/p>/, `<p class="leise wegweiser"><span class="c vor-b">zuschauen</span> ▸ <span class="c ueben-b">üben</span> ▸ <span class="c zettel-b">Spickzettel</span></p>`);
  /* Sokrates sichtbar machen: sokrates-sichtbar.js setzt „🏛 mit Sokrates“ in den Kopf
     und neben „direkt üben“ (vorher erschien der Knopf erst unten beim Üben). Das Gerüst
     bindet es selbst ein; Trainer ohne Sokrates bekommen es nicht. */
  ersetze(/<script src="sokrates-sichtbar\.js\?v=[0-9a-f]+"><\/script>\n/, k.sokrates ? `<script src="sokrates-sichtbar.js?v=${marke("sokrates-sichtbar.js")}"></script>\n` : "");
  ersetze(/<details class="karte bereich zettel-b zettel" id="zettel">\s*<summary>Spickzettel<\/summary>\s*<table>[\s\S]*?<\/table>/, `<details class="karte bereich zettel-b zettel" id="zettel">\n  <summary>Spickzettel</summary>\n  <table>\n${k.zettel.map(([a, b]) => `    <tr><td>${a}</td><td>${b}</td></tr>`).join("\n")}\n  </table>`);
  ersetze('const STAND_KEY = "mu-wahrscheinlichkeit-stand";', `const STAND_KEY = "mu-${k.datei}-stand";`);
  ersetze('"mu-wahrscheinlichkeit-zuletzt"', `"mu-${k.datei}-zuletzt"`, 2);
  ersetze('<footer>Ohne Anmeldung · Lernstand bleibt auf diesem Gerät · mathematik-unterrichten.de</footer>',
    '<footer>Ohne Anmeldung · Lernstand bleibt auf diesem Gerät · <a href="./">alle Trainer</a> · mathematik-unterrichten.de</footer>');

  /* Abschnitt 4 austauschen */
  const A4 = s.indexOf("/* ============================================================\n   4. Die Stationen");
  const A5 = s.indexOf("/* ============================================================\n   5. Anzeige einer Station");
  if (A4 < 0 || A5 < A4) throw new Error("Abschnittsmarken nicht gefunden");
  s = s.slice(0, A4) + stationen + "\n" + s.slice(A5);
  ersetze(/const KURZ = \{[\s\S]*?\};/, `const KURZ = ${JSON.stringify(k.kurz)};`);

  /* Eingabe lesen: Minus, „x =“, Einheiten und Grad verzeihen */
  ersetze('.replace(/\\s+/g, "").replace(/,/g, ".");',
    '.replace(/\\s+/g, "").replace(/[−–]/g, "-").replace(/^[a-zA-Zα-ωÄÖÜäöü]{1,3}=/, "").replace(/(°|€|[a-zA-Zäöü]+[²³]?)$/, "").replace(/,/g, ".");');
  /* Brüche: gemischte Zahl „1 3/4“ (vor dem Entfernen der Leerzeichen) */
  if (k.gemischteZahl) ersetze("function lies(roh) {\n",
    'function lies(roh) {\n  const gm = String(roh || "").trim().match(/^(\\d+)\\s+(\\d+)\\s*\\/\\s*(\\d+)$/);\n  if (gm && Number(gm[3])) return { wert: Number(gm[1]) + Number(gm[2]) / Number(gm[3]), prozent: false };\n');
  /* Klasse 5 (noch keine Dezimalzahlen): „3.405.000“ ist ein Tausenderpunkt */
  if (k.tausenderPunkt) ersetze('let s = String(roh || "").trim().replace(/\\s+/g, "")',
    'let s = String(roh || "").trim().replace(/\\s+/g, "").replace(/^(\\d{1,3})((?:\\.\\d{3})+)(?=$|[^\\d.])/, (_, a, b) => a + b.replace(/\\./g, ""))');
  ersetze('if (f.art !== "n" && !e.prozent && x > 1 && x <= 100) x = x / 100;', 'if (f.art !== "n" && f.art !== "z" && !e.prozent && x > 1 && x <= 100) x = x / 100;');
  ersetze('const hinweis = f.art !== "n" && !e.prozent && e.wert > 1', 'const hinweis = f.art !== "n" && f.art !== "z" && !e.prozent && e.wert > 1');
  ersetze('if (f.art !== "n" && f.tol < 0.005 && Math.abs(x - f.wert) <= 0.006)', 'if (f.art !== "n" && f.art !== "z" && f.tol < 0.005 && Math.abs(x - f.wert) <= 0.006)');

  /* Auswahl als Knöpfe; volle Tastatur */
  ersetze(/<div class="feld" data-feld="auswahl"><label for="f-auswahl">[\s\S]*?<\/select><\/div>`;/,
    '<div class="feld wahlfeld" data-feld="auswahl"><span class="wahl-label">${aufgabe.auswahl.label}</span><input type="hidden" id="f-auswahl" value=""><div class="wahlen">${aufgabe.auswahl.optionen.map((o, i) => `<button type="button" class="wahl" data-i="${i}">${o}</button>`).join("")}</div></div>`;');
  ersetze('<input id="f-${f.id}" inputmode="decimal" autocomplete="off">', '<input id="f-${f.id}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">');
  ersetze('  if ($("#sokrates")) $("#sokrates").onclick = sokratesOeffnen;', `${k.sokrates ? '  if ($("#sokrates")) $("#sokrates").onclick = sokratesOeffnen;\n' : ""}  for (const b of $("#uebung").querySelectorAll(".wahl")) b.onclick = () => {
    $("#f-auswahl").value = b.dataset.i;
    for (const x of $("#uebung").querySelectorAll(".wahl")) x.classList.toggle("an", x === b);
    b.closest(".feld").classList.remove("richtig", "falsch");
  };`);

  /* Fragen beim Zuschauen */
  ersetze('<div class="schritt" id="schritt" title="Klick: alles zeigen"></div>', '<div><div class="schritt" id="schritt" title="Klick: alles zeigen"></div><div id="vorFrage"></div></div>');
  ersetze(/function vorZeichnen\(\) \{[\s\S]*?\n\}\n/, `const VF_OK = new Set();     // beantwortete Fragen (Stationsschritt), gilt bis zum Neuladen
function vorZeichnen() {
  const v = aktiv.vor, sch = v[vorSchritt], letzter = vorSchritt === v.length - 1, schl = aktiv.id + ":" + vorSchritt;
  $("#bild").innerHTML = sch.v();
  $("#bild").firstElementChild && $("#bild").firstElementChild.classList.add("einblenden");
  $("#vorFrage").innerHTML = "";
  const offen = !!sch.f && !VF_OK.has(schl);
  aufschreiben($("#schritt"), sch.t, () => {
    if (sch.f) vorFrage(sch.f, schl, letzter);
    else if (letzter) zeigeKaesten();
  });
  $("#punkte").innerHTML = v.map((_, k) => \`<i class="\${k <= vorSchritt ? "an" : ""}"></i>\`).join("");
  $("#weiter").disabled = offen;
  $("#weiter").textContent = offen ? "Erst antworten" : letzter ? "Jetzt üben ▸" : "Weiter ▸";
  $("#zurueck").disabled = vorSchritt === 0;
}
function vorFrage(f, schl, letzter) {
  const box = $("#vorFrage");
  box.innerHTML = \`<div class="vfrage einblenden"><div class="vf-kopf">Frage an dich</div><div class="vf-frage">\${f.q}</div>
    <div class="vf-optionen">\${f.o.map((o, i) => \`<button type="button" class="vf-opt" data-i="\${i}">\${o.t}</button>\`).join("")}</div>
    <div id="vfAntwort"></div>
    <div class="leiste"><button type="button" class="klein" id="vfZeigen">Antwort zeigen</button></div></div>\`;
  const knoepfe = [...box.querySelectorAll(".vf-opt")], ri = f.o.findIndex((o) => o.ok);
  const geloest = (sofort) => {
    VF_OK.add(schl);
    knoepfe.forEach((b, j) => { b.disabled = true; b.classList.toggle("richtig", j === ri); });
    $("#vfZeigen").hidden = true;
    const html = \`<div class="vf-gut">\${f.o[ri].w || "Genau."}\${f.d ? " " + f.d : ""}</div>\`;
    if (sofort) $("#vfAntwort").innerHTML = html; else aufschreiben($("#vfAntwort"), html);
    $("#weiter").disabled = false;
    $("#weiter").textContent = letzter ? "Jetzt üben ▸" : "Weiter ▸";
    if (letzter) zeigeKaesten();
  };
  knoepfe.forEach((b, i) => (b.onclick = () => {
    if (i === ri) { geloest(false); return; }
    b.classList.add("falsch"); b.disabled = true;
    aufschreiben($("#vfAntwort"), \`<div class="vf-schlecht">\${f.o[i].w || "Noch nicht. Überlege noch einmal."}</div>\`);
  }));
  $("#vfZeigen").onclick = () => geloest(false);
  if (VF_OK.has(schl)) geloest(true);
}
`);

  /* Gestaltung */
  ersetze("</style>", `/* Trainer der Mittelstufe: Fragen beim Zuschauen, Knopfauswahl, Figuren */
.brotkrume{margin:0 0 .2em} .brotkrume a{color:inherit}
.vfrage{margin-top:14px;padding:12px 14px;background:var(--flaeche);border:1px solid var(--linie);border-left:4px solid var(--violett);border-radius:var(--radius-klein)}
.vf-kopf{font-size:.74rem;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:var(--violett)}
.vf-frage{font-weight:600;margin:.25em 0 .6em}
.vf-optionen,.wahlen{display:flex;flex-direction:column;gap:6px}
.vf-opt,.wahl{text-align:left;line-height:1.5}
.vf-opt:disabled{opacity:1;cursor:default}
.vf-opt.richtig{border-color:var(--gruen);background:var(--gruen-hell)}
.vf-opt.falsch{border-color:var(--rot);background:var(--rot-hell);opacity:.65}
.vf-gut,.vf-schlecht{margin-top:8px;padding:8px 10px;border-radius:6px}
.vf-gut{background:var(--gruen-hell);border:1px solid var(--gruen)}
.vf-schlecht{background:var(--rot-hell);border:1px solid var(--rot)}
.wahlfeld{flex-direction:column;align-items:stretch}
.wahl.an{border-color:var(--akzent);background:var(--akzent-hell)}
.feld.richtig .wahl.an{border-color:var(--gruen);background:var(--gruen-hell)}
.feld.falsch .wahl.an{border-color:var(--rot);background:var(--rot-hell)}
.rweg{display:flex;flex-direction:column;gap:4px;margin:8px 0}
.rz{display:flex;gap:10px;align-items:baseline;padding:5px 8px;border-radius:6px;font-variant-numeric:tabular-nums}
.rz.neu{background:var(--akzent-hell)}
.rnr{color:var(--text-schwach);min-width:5.5em;font-size:.86em}
.aufgabe .gl{font-size:1.12em;font-weight:600;letter-spacing:.01em;margin:.3em 0}
svg.fig{width:100%;max-width:380px;height:auto;overflow:visible}
svg.fig text{font-family:var(--schrift);font-size:14px;fill:var(--text)}
svg.fig .l{stroke:var(--text-leise);stroke-width:1.6;fill:none}
svg.fig .d{stroke:var(--text-leise);stroke-width:1.3;fill:none;stroke-dasharray:5 4}
svg.fig .a{stroke:var(--akzent);stroke-width:2.8;fill:none}
svg.fig .b{stroke:var(--teal);stroke-width:2.8;fill:none}
svg.fig .c{stroke:var(--violett);stroke-width:2.8;fill:none}
svg.fig .fa{fill:var(--akzent);fill-opacity:.16}
svg.fig .fb{fill:var(--teal);fill-opacity:.18}
svg.fig .fl{fill:var(--flaeche-2)}
svg.fig .ta{fill:var(--akzent);font-weight:700}
svg.fig .tb{fill:var(--teal);font-weight:700}
svg.fig .tc{fill:var(--violett);font-weight:700}
svg.fig .tl{fill:var(--text-leise);font-size:12px}
svg.fig .pt{fill:var(--text)}
svg.fig .pa{fill:var(--akzent)}
svg.fig .pb{fill:var(--teal)}
${k.css || ""}
</style>`);

  const ohneSok = s.replace(/function sokratesBereit[\s\S]*?\n}\nfunction sokratesOeffnen[\s\S]*?\n}\n/, "");
  if (/kiBereich|#kicode/.test(ohneSok)) throw new Error(`${k.datei}: Reste der KI-Rückmeldung`);
  if (!k.sokrates && /TrainerSokrates|#sokrates/.test(ohneSok)) throw new Error(`${k.datei}: Reste von Sokrates`);
  if (k.sokrates && !s.includes(`<script src="${k.sokrates}?v=`)) throw new Error(`${k.datei}: Sokrates nicht eingebunden`);
  writeFileSync(ORDNER + k.datei + ".html", s, "utf8");
  console.log(`${k.datei}.html: ${s.length} Zeichen, ${(stationen.match(/STATIONEN\.push/g) || []).length} Stationen`);
}
