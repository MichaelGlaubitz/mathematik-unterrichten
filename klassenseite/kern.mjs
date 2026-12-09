/* ============================================================
   Klassenseite · Kern
   ------------------------------------------------------------
   Eine Lehrkraft stellt auf der Startseite eine Seite für ihre
   Klasse zusammen (Thema + Bausteine); die Schüler öffnen sie
   über einen QR-Code oder einen vierstelligen Code.

   Die ganze Logik steht GENAU EINMAL hier und läuft unverändert
   an zwei Orten:

     worker.mjs   Cloudflare Worker (das, was im Netz steht)
     lokal.mjs    Node-Zwilling zum Prüfen (pruefe.mjs) und zum
                  Ausprobieren ohne Cloudflare-Konto

   Was gespeichert wird
   --------------------
   Je Seite nur, WELCHE Bausteine zu WELCHEM Thema darauf liegen,
   dazu ein frei gewählter Kurzname (z. B. „7b“) und ein Prüfwert
   des Löschschlüssels. Keine Namen, keine Antworten, keine
   Anmeldung, keine IP-Adressen. Die Schüler schicken nichts.
   Nach drei Tagen löscht sich eine Seite selbst.

   Warum die Seite nur Kennungen speichert
   ---------------------------------------
   Der Dienst nimmt keine Adressen und keinen freien Text außer
   dem Kurznamen an. Die Schülerseite baut jeden Link selbst aus
   einer geprüften Kennung (nur a–z, 0–9, Bindestrich) und einem
   festen Pfad auf mathematik-unterrichten.de. So kann niemand
   den Dienst als Linkverkürzer oder für fremde Inhalte benutzen.
   ============================================================ */

export const HALTBAR_MS = 3 * 24 * 60 * 60 * 1000;   // drei Tage
export const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // ohne I, L, O, 0, 1
export const CODE_LAENGE = 4;
const MAX_KOERPER = 4000;                             // Bytes; eine Seite braucht ~300
const MAX_BAUSTEINE = 8;
const KENNUNG = /^[a-z0-9][a-z0-9-]{0,79}$/;
export const ARTEN = ["einstieg", "diagnose", "aufgaben", "uebung", "exit"];

const json = (daten, status = 200) =>
  new Response(JSON.stringify(daten), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...corsKopf() },
  });

/* Keine Kekse, keine Anmeldung: Jede Herkunft darf fragen. Geschützt
   ist nur das Löschen, und zwar durch den Schlüssel, den allein die
   anlegende Lehrkraft bekommt. */
export const corsKopf = () => ({
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "content-type, x-schluessel",
  "access-control-allow-methods": "GET, POST, PUT, DELETE, OPTIONS",
  "access-control-max-age": "86400",
});

export const istCode = (c) =>
  typeof c === "string" && c.length === CODE_LAENGE && [...c].every((z) => ALPHABET.includes(z));

/** Groß schreiben, Leer- und Satzzeichen weg. I, L, O, 0 und 1 kommen in Codes nie vor. */
export const codeLesen = (roh) => String(roh ?? "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, CODE_LAENGE);

export function neuerCode(zufall = zufallsZahl) {
  let c = "";
  for (let i = 0; i < CODE_LAENGE; i++) c += ALPHABET[zufall(ALPHABET.length)];
  return c;
}

export function neuerSchluessel(zufall = zufallsZahl) {
  const z = "abcdefghijkmnpqrstuvwxyz23456789";
  let s = "";
  for (let i = 0; i < 24; i++) s += z[zufall(z.length)];
  return s;
}

function zufallsZahl(grenze) {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0] % grenze;
}

export async function pruefwert(schluessel) {
  const daten = new TextEncoder().encode("klassenseite:" + schluessel);
  const h = await crypto.subtle.digest("SHA-256", daten);
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Prüft, was die Lehrkraft schickt, und gibt nur die bekannten Felder
 * zurück. Alles andere fällt weg.
 */
export function pruefeSeite(eingabe) {
  if (!eingabe || typeof eingabe !== "object") return { ok: false, grund: "Keine Seite übergeben." };
  const thema = String(eingabe.thema ?? "");
  if (!KENNUNG.test(thema)) return { ok: false, grund: "Unbekanntes Thema." };
  const kurzname = String(eingabe.kurzname ?? "")
    .normalize("NFC")
    .replace(/[^\p{L}\p{N} ./-]/gu, "")
    .trim()
    .slice(0, 16);
  if (!Array.isArray(eingabe.bausteine) || !eingabe.bausteine.length)
    return { ok: false, grund: "Mindestens ein Baustein muss auf die Seite." };
  if (eingabe.bausteine.length > MAX_BAUSTEINE) return { ok: false, grund: "Zu viele Bausteine." };
  const bausteine = [];
  for (const b of eingabe.bausteine) {
    const art = String(b?.art ?? "");
    if (!ARTEN.includes(art)) return { ok: false, grund: `Unbekannter Baustein „${art.slice(0, 20)}“.` };
    const sauber = { art };
    if (art === "diagnose" || art === "aufgaben") {
      const kennung = String(b.kennung ?? "");
      if (!KENNUNG.test(kennung)) return { ok: false, grund: "Ungültige Kennung." };
      sauber.kennung = kennung;
    }
    if (art === "aufgaben") sauber.loesung = b.loesung === true;
    bausteine.push(sauber);
  }
  return { ok: true, seite: { thema, kurzname, bausteine } };
}

/* ------------------------------------------------------------
   Eine Seite (ein Durable Object je Code)
   speicher: { lies(), schreib(daten), loesche(), wecker(zeitpunkt) }
   ------------------------------------------------------------ */
export async function bearbeiteSeite(req, speicher, jetzt = Date.now()) {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsKopf() });
  const gespeichert = await speicher.lies();
  const lebt = gespeichert && gespeichert.ablauf > jetzt;
  if (gespeichert && !lebt) await speicher.loesche();

  if (req.method === "PUT") {
    // Nur der Eingang (vorne) legt an; er hat geprüft und den Code gewählt.
    if (lebt) return json({ ok: false, grund: "belegt" }, 409);
    const daten = await req.json();
    await speicher.schreib(daten);
    await speicher.wecker(daten.ablauf);
    return json({ ok: true });
  }
  if (req.method === "GET") {
    if (!lebt) return json({ ok: false, grund: "Diese Seite gibt es nicht oder nicht mehr." }, 404);
    return json({ ok: true, seite: gespeichert.seite, ablauf: gespeichert.ablauf });
  }
  if (req.method === "DELETE") {
    if (!lebt) return json({ ok: true, schonWeg: true });
    const schluessel = req.headers.get("x-schluessel") || "";
    if (!schluessel || (await pruefwert(schluessel)) !== gespeichert.pruefwert)
      return json({ ok: false, grund: "Falscher Schlüssel." }, 403);
    await speicher.loesche();
    return json({ ok: true });
  }
  return json({ ok: false, grund: "Methode nicht erlaubt." }, 405);
}

/* Notbremse ohne Personenbezug: höchstens so viele neue Seiten je
   Minute, über alle zusammen. Gegen Skripte, nicht gegen Klassen. */
export const MAX_NEU_JE_MINUTE = 60;

/* ------------------------------------------------------------
   Eingang: legt Seiten an und leitet Abrufe an die Seite weiter.
   seiten: { anlegen(code, daten) -> bool, weiter(code, req) -> Response }
   bremse: { darf() -> bool }
   ------------------------------------------------------------ */
export async function bearbeiteVorne(req, seiten, bremse, jetzt = Date.now(), zufall = zufallsZahl) {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsKopf() });
  const url = new URL(req.url);
  const teile = url.pathname.split("/").filter(Boolean);
  if (teile[0] !== "v1") return json({ ok: false, grund: "unbekannt" }, 404);
  if (teile[1] === "ping") return json({ ok: true, dienst: "klassenseite" });
  if (teile[1] !== "seite") return json({ ok: false, grund: "unbekannt" }, 404);

  if (!teile[2]) {
    if (req.method !== "POST") return json({ ok: false, grund: "Methode nicht erlaubt." }, 405);
    const text = await req.text();
    if (text.length > MAX_KOERPER) return json({ ok: false, grund: "Zu groß." }, 413);
    let eingabe;
    try { eingabe = JSON.parse(text); } catch { return json({ ok: false, grund: "Kein gültiges JSON." }, 400); }
    const p = pruefeSeite(eingabe);
    if (!p.ok) return json(p, 400);
    if (!(await bremse.darf())) return json({ ok: false, grund: "Gerade zu viele neue Seiten. Bitte gleich noch einmal." }, 429);
    const schluessel = neuerSchluessel(zufall);
    const daten = { seite: p.seite, angelegt: jetzt, ablauf: jetzt + HALTBAR_MS, pruefwert: await pruefwert(schluessel) };
    for (let versuch = 0; versuch < 8; versuch++) {
      const code = neuerCode(zufall);
      if (await seiten.anlegen(code, daten)) return json({ ok: true, code, schluessel, ablauf: daten.ablauf }, 201);
    }
    return json({ ok: false, grund: "Kein freier Code gefunden. Bitte noch einmal." }, 503);
  }

  let roh = teile[2];
  try { roh = decodeURIComponent(roh); } catch { /* bleibt roh */ }
  const code = codeLesen(roh);
  if (!istCode(code)) return json({ ok: false, grund: "Diese Seite gibt es nicht oder nicht mehr." }, 404);
  if (req.method !== "GET" && req.method !== "DELETE") return json({ ok: false, grund: "Methode nicht erlaubt." }, 405);
  return seiten.weiter(code, req);
}

/** Bremse für einen Prozess: zählt Anlagen je Minute im Arbeitsspeicher. */
export function minutenBremse(grenze = MAX_NEU_JE_MINUTE, uhr = () => Date.now()) {
  let minute = -1;
  let anzahl = 0;
  return {
    darf: async () => {
      const m = Math.floor(uhr() / 60000);
      if (m !== minute) { minute = m; anzahl = 0; }
      anzahl++;
      return anzahl <= grenze;
    },
  };
}
