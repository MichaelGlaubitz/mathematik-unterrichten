/**
 * Abgabe als Text: Der Schüler schickt seiner Lehrkraft einen Text – per Mail,
 * Schulmessenger oder Lernplattform. Oben steht lesbar, was er gemacht hat,
 * unten ein Code, den die Einleseseite (/k/abgaben/) versteht.
 *
 * Kein Server sieht die Abgabe. Der Code ist gepackt (deflate) und in Base64url
 * geschrieben, damit Zeilenumbrüche und Zitatzeichen beim Weiterleiten nichts
 * kaputt machen. Die Prüfzahl am Ende erkennt einen verstümmelten oder
 * veränderten Code; vor Absicht schützt sie nicht.
 */

/** r = richtig auf Anhieb, k = richtig nach Korrektur, u = übersprungen */
export type ZeilenStand = 'r' | 'k' | 'u';

export type AbgabeTeil =
  /** Einstieg: gewählte Antwort (Index wie in den Daten) */
  | { a: 'e'; w: number | null }
  /** Teste dich: je Frage die zuerst gewählte Option (Index wie in den Daten) */
  | { a: 'd'; k: string; f: (number | null)[] }
  /** Aufgabenfolge: je Aufgabennummer Stand und Einträge; dazu die geschriebenen Antworten */
  | { a: 'f'; k: string; z: Record<string, [ZeilenStand, ...string[]]>; t: Record<string, string> }
  /** Zum Schluss: je Frage die Antwort */
  | { a: 'x'; t: string[] };

export interface Abgabe {
  v: 1;
  /** Code der Klassenseite */
  c: string;
  /** Thema (Kennung der Daten) */
  th: string;
  /** Name, so wie der Schüler ihn eingetragen hat */
  n: string;
  /** Zeitpunkt in ms */
  z: number;
  p: AbgabeTeil[];
}

const GRENZE = { name: 80, text: 3000, teile: 20, zeilen: 200, eintrag: 60 };

/** FNV-1a, 32 Bit, als acht Hexziffern. */
export function pruefzahl(s: string): string {
  let h = 0x811c9dc5;
  for (const b of new TextEncoder().encode(s)) {
    h ^= b;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

const zuB64 = (b: Uint8Array) => {
  let s = '';
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const ausB64 = (s: string) => {
  const t = s.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(t + '='.repeat((4 - (t.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};

async function strom(daten: Uint8Array, s: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const aus = new Blob([daten]).stream().pipeThrough(s);
  return new Uint8Array(await new Response(aus).arrayBuffer());
}

const gepackt = () => typeof CompressionStream !== 'undefined' && typeof DecompressionStream !== 'undefined';

/** Der Code: MU1.<gepackt>.<prüfzahl>, ohne Packen MU0.<roh>.<prüfzahl>. */
export async function abgabeCode(abgabe: Abgabe): Promise<string> {
  const json = JSON.stringify(abgabe);
  const roh = new TextEncoder().encode(json);
  if (gepackt()) return `MU1.${zuB64(await strom(roh, new CompressionStream('deflate-raw')))}.${pruefzahl(json)}`;
  return `MU0.${zuB64(roh)}.${pruefzahl(json)}`;
}

/** Bricht den Code in Zeilen, damit Mailprogramme ihn nicht selbst umbrechen. */
export const codeZeilen = (code: string, breite = 64) => code.match(new RegExp(`.{1,${breite}}`, 'g'))!.join('\n');

export type Gelesen = { ok: true; abgabe: Abgabe; code: string } | { ok: false; grund: string };

/**
 * Findet alle Codes in einem eingefügten Text (auch mehrere Abgaben
 * hintereinander, umbrochen oder als Mailzitat mit „>“).
 */
export async function abgabenLesen(text: string): Promise<Gelesen[]> {
  const ergebnis: Gelesen[] = [];
  const muster = /MU([01])\.([A-Za-z0-9_\-\s>]+?)\.\s*([0-9a-f]{8})(?![0-9a-f])/g;
  for (const m of text.matchAll(muster)) {
    const koerper = m[2].replace(/[\s>]/g, '');
    const code = `MU${m[1]}.${koerper}.${m[3]}`;
    try {
      let roh = ausB64(koerper);
      if (m[1] === '1') roh = await strom(roh, new DecompressionStream('deflate-raw'));
      const json = new TextDecoder().decode(roh);
      if (pruefzahl(json) !== m[3]) { ergebnis.push({ ok: false, grund: 'Der Code wurde verändert oder ist unvollständig.' }); continue; }
      const abgabe = pruefen(JSON.parse(json));
      ergebnis.push(abgabe ? { ok: true, abgabe, code } : { ok: false, grund: 'Der Code ist keine gültige Abgabe.' });
    } catch {
      ergebnis.push({ ok: false, grund: 'Der Code ist unvollständig.' });
    }
  }
  return ergebnis;
}

const istText = (x: unknown, max: number): x is string => typeof x === 'string' && x.length <= max;
const istIndex = (x: unknown) => x === null || (Number.isInteger(x) && (x as number) >= 0 && (x as number) < 20);

/** Nimmt nur an, was genau die erwartete Form hat. */
export function pruefen(x: unknown): Abgabe | null {
  const o = x as Abgabe;
  if (!o || typeof o !== 'object' || o.v !== 1) return null;
  if (!istText(o.c, 8) || !/^[A-Z0-9]{4}$/.test(o.c)) return null;
  if (!istText(o.th, 80) || !/^[a-z0-9][a-z0-9-]*$/.test(o.th)) return null;
  if (!istText(o.n, GRENZE.name) || !Number.isFinite(o.z)) return null;
  if (!Array.isArray(o.p) || o.p.length > GRENZE.teile) return null;
  for (const t of o.p) {
    if (!t || typeof t !== 'object') return null;
    if (t.a === 'e') { if (!istIndex(t.w)) return null; }
    else if (t.a === 'd') { if (!istText(t.k, 120) || !Array.isArray(t.f) || t.f.length > 100 || !t.f.every(istIndex)) return null; }
    else if (t.a === 'x') { if (!Array.isArray(t.t) || t.t.length > 20 || !t.t.every((s) => istText(s, GRENZE.text))) return null; }
    else if (t.a === 'f') {
      if (!istText(t.k, 120) || !t.z || typeof t.z !== 'object' || !t.t || typeof t.t !== 'object') return null;
      const zeilen = Object.entries(t.z);
      if (zeilen.length > GRENZE.zeilen) return null;
      for (const [nr, w] of zeilen) {
        if (!/^\d{1,3}[a-z]?$/.test(nr) || !Array.isArray(w) || !['r', 'k', 'u'].includes(w[0]) || w.length > 6) return null;
        if (!w.slice(1).every((s) => istText(s, GRENZE.eintrag))) return null;
      }
      const texte = Object.entries(t.t);
      if (texte.length > 60 || !texte.every(([k, s]) => istText(k, 40) && istText(s, GRENZE.text))) return null;
    } else return null;
  }
  return o;
}

/** Schlüssel einer Antwort innerhalb der Folge: „3|1|2“ (Abschnitt|Teil|Satz) oder „n|0“ (Zum Nachdenken). */
export const antwortSchluessel = (key: string, kennung: string) => key.slice(kennung.length + 1).replace(/^nachdenken\|/, 'n|');
