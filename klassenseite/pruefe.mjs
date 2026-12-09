/* ============================================================
   Klassenseite · Prüfung

   Fährt kern.mjs gegen den Speicher im Arbeitsspeicher durch –
   ohne Netz, ohne Cloudflare, ohne Konto. Geprüft wird, was der
   Dienst verspricht:

     * Eine geprüfte Seite bekommt einen vierstelligen Code ohne
       verwechselbare Zeichen und einen Löschschlüssel.
     * Abrufen geht mit dem Code, auch klein geschrieben und mit
       Leerzeichen; der Schlüssel kommt dabei nie zurück.
     * Nach drei Tagen ist die Seite weg.
     * Löschen nur mit dem richtigen Schlüssel.
     * Fremde Felder, Adressen und freier Text fallen weg; nur
       Kennungen aus a–z, 0–9 und Bindestrich kommen durch.
     * Belegte Codes werden nicht überschrieben.
     * Die Notbremse greift.

   Aufruf:  node pruefe.mjs
   ============================================================ */
import { bearbeiteVorne, minutenBremse, pruefeSeite, istCode, ALPHABET, HALTBAR_MS } from "./kern.mjs";
import { lokaleSeiten } from "./lokal.mjs";

let fehler = 0;
let geprueft = 0;
const pruefe = (bedingung, text) => {
  geprueft++;
  if (!bedingung) { fehler++; console.log("  ✗ " + text); }
};

let jetzt = Date.UTC(2026, 11, 9, 8, 0);
const uhr = () => jetzt;
const seiten = lokaleSeiten(uhr);
const offen = { darf: async () => true };

const anfrage = (methode, pfad, koerper, kopf = {}) =>
  bearbeiteVorne(
    new Request("https://k.test" + pfad, {
      method: methode,
      headers: { "content-type": "application/json", ...kopf },
      body: koerper === undefined ? undefined : typeof koerper === "string" ? koerper : JSON.stringify(koerper),
    }),
    seiten,
    offen,
    jetzt,
  );

const gut = {
  thema: "bruchrechnung",
  kurzname: "7b",
  bausteine: [
    { art: "einstieg" },
    { art: "diagnose", kennung: "bruchaddition-typische-fehler" },
    { art: "aufgaben", kennung: "brueche-und-gemischte-zahlen", loesung: false },
    { art: "exit" },
  ],
};

console.log("Anlegen und Abrufen");
let r = await anfrage("POST", "/v1/seite", gut);
let a = await r.json();
pruefe(r.status === 201 && a.ok, "Anlegen gibt 201");
pruefe(istCode(a.code), `Code hat vier Zeichen aus dem Alphabet: ${a.code}`);
pruefe(![..."ILO01"].some((z) => a.code.includes(z)), "Kein I, L, O, 0 oder 1 im Code");
pruefe(typeof a.schluessel === "string" && a.schluessel.length >= 20, "Löschschlüssel kommt zurück");
pruefe(a.ablauf === jetzt + HALTBAR_MS, "Ablauf genau drei Tage später");
const { code, schluessel } = a;

r = await anfrage("GET", `/v1/seite/${code}`);
a = await r.json();
pruefe(r.status === 200 && a.seite.thema === "bruchrechnung", "Abrufen mit Code");
pruefe(a.seite.bausteine.length === 4 && a.seite.kurzname === "7b", "Bausteine und Kurzname bleiben");
pruefe(!JSON.stringify(a).includes(schluessel) && !("pruefwert" in a) && !JSON.stringify(a).includes("pruefwert"), "Schlüssel und Prüfwert verlassen den Dienst nicht");
r = await anfrage("GET", `/v1/seite/${code.toLowerCase().split("").join(" ")}`);
pruefe(r.status === 200, "Code klein und mit Leerzeichen getippt funktioniert");
r = await anfrage("GET", "/v1/seite/ABCD");
pruefe(r.status === 404, "Unbekannter Code: 404");
r = await anfrage("GET", "/v1/seite/AB1O");
pruefe(r.status === 404, "Code mit verbotenen Zeichen: 404");

console.log("Ablauf nach drei Tagen");
jetzt += HALTBAR_MS - 60_000;
r = await anfrage("GET", `/v1/seite/${code}`);
pruefe(r.status === 200, "Eine Minute vor Ablauf noch da");
jetzt += 120_000;
r = await anfrage("GET", `/v1/seite/${code}`);
pruefe(r.status === 404, "Nach drei Tagen weg");
pruefe(!seiten.daten.has(code), "Und auch aus dem Speicher gelöscht");

console.log("Löschen");
jetzt = Date.UTC(2026, 11, 10, 8, 0);
a = await (await anfrage("POST", "/v1/seite", gut)).json();
r = await anfrage("DELETE", `/v1/seite/${a.code}`, undefined, { "x-schluessel": "falsch-falsch-falsch-xx" });
pruefe(r.status === 403, "Falscher Schlüssel: 403");
r = await anfrage("DELETE", `/v1/seite/${a.code}`);
pruefe(r.status === 403, "Ohne Schlüssel: 403");
pruefe((await anfrage("GET", `/v1/seite/${a.code}`)).status === 200, "Seite noch da nach Fehlversuchen");
r = await anfrage("DELETE", `/v1/seite/${a.code}`, undefined, { "x-schluessel": a.schluessel });
pruefe(r.status === 200, "Richtiger Schlüssel löscht");
pruefe((await anfrage("GET", `/v1/seite/${a.code}`)).status === 404, "Danach weg");

console.log("Prüfen der Eingabe");
const p1 = pruefeSeite({ ...gut, url: "https://boese.example", bausteine: [{ art: "aufgaben", kennung: "x", loesung: true, href: "https://boese.example" }] });
pruefe(p1.ok && !JSON.stringify(p1.seite).includes("boese"), "Fremde Felder und Adressen fallen weg");
pruefe(!pruefeSeite({ ...gut, thema: "../admin" }).ok, "Thema mit Pfadzeichen abgewiesen");
pruefe(!pruefeSeite({ ...gut, thema: "https://x.de" }).ok, "Thema als Adresse abgewiesen");
pruefe(!pruefeSeite({ ...gut, bausteine: [{ art: "aufgaben", kennung: "javascript:alert(1)" }] }).ok, "Kennung mit Doppelpunkt abgewiesen");
pruefe(!pruefeSeite({ ...gut, bausteine: [{ art: "video" }] }).ok, "Unbekannte Bausteinart abgewiesen");
pruefe(!pruefeSeite({ ...gut, bausteine: [] }).ok, "Seite ohne Baustein abgewiesen");
pruefe(!pruefeSeite({ ...gut, bausteine: Array(9).fill({ art: "exit" }) }).ok, "Mehr als acht Bausteine abgewiesen");
pruefe(pruefeSeite({ ...gut, kurzname: '<script>alert("x")</script> 7b' }).seite.kurzname.indexOf("<") === -1, "Kurzname ohne spitze Klammern");
pruefe(pruefeSeite({ ...gut, kurzname: "Mathe-Kurs Q1 der Klasse" }).seite.kurzname.length <= 16, "Kurzname höchstens 16 Zeichen");
r = await anfrage("POST", "/v1/seite", "{kaputt");
pruefe(r.status === 400, "Kaputtes JSON: 400");
r = await anfrage("POST", "/v1/seite", JSON.stringify({ ...gut, kurzname: "x".repeat(5000) }));
pruefe(r.status === 413, "Zu großer Körper: 413");
r = await anfrage("PUT", `/v1/seite/${code}`, gut);
pruefe(r.status === 405, "Von außen kann niemand eine Seite direkt schreiben");

console.log("Belegte Codes");
const fest = () => 0; // erzeugt immer AAAA
const belegt = lokaleSeiten(uhr);
const mit = (seitenObj, z) =>
  bearbeiteVorne(new Request("https://k.test/v1/seite", { method: "POST", body: JSON.stringify(gut) }), seitenObj, offen, jetzt, z);
a = await (await mit(belegt, fest)).json();
pruefe(a.code === "AAAA", "Erster Code AAAA");
r = await mit(belegt, fest);
pruefe(r.status === 503, "Belegter Code wird nicht überschrieben (503 statt Überschreiben)");
let zaehler = 0;
a = await (await mit(belegt, () => (zaehler++ < 4 ? 0 : 1))).json();
pruefe(a.ok && a.code !== "AAAA", `Bei Kollision neuer Versuch: ${a.code}`);

console.log("Notbremse");
const bremse = minutenBremse(3, uhr);
const mitBremse = () => bearbeiteVorne(new Request("https://k.test/v1/seite", { method: "POST", body: JSON.stringify(gut) }), seiten, bremse, jetzt);
const stati = [];
for (let i = 0; i < 4; i++) stati.push((await mitBremse()).status);
pruefe(stati.join() === "201,201,201,429", `Vierte Seite in derselben Minute gebremst: ${stati}`);
jetzt += 61_000;
pruefe((await mitBremse()).status === 201, "In der nächsten Minute wieder frei");

console.log("Kleinkram");
pruefe(ALPHABET.length === 31, "Alphabet mit 31 Zeichen");
r = await anfrage("GET", "/v1/ping");
pruefe((await r.json()).dienst === "klassenseite", "Ping antwortet");
r = await anfrage("OPTIONS", "/v1/seite");
pruefe(r.status === 204 && r.headers.get("access-control-allow-origin") === "*", "CORS-Vorabfrage");

console.log(fehler ? `\n${fehler} von ${geprueft} Prüfungen fehlgeschlagen.` : `\nAlle ${geprueft} Prüfungen bestanden.`);
process.exit(fehler ? 1 : 0);
