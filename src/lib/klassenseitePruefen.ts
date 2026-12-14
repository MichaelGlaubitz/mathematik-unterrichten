/**
 * Klassenseite, Aufgaben: Sätze trennen und Eingaben prüfen.
 *
 * Läuft an zwei Stellen: zur Bauzeit (/k/daten/<thema>.json bekommt je
 * Lösungsfeld einen Zahlenwert, falls die Lösung eine einzelne Zahl ist) und
 * auf dem Schülergerät (die Eingabe wird gelesen und verglichen). Lösungen,
 * die keine einzelne Zahl sind (Terme, Wertepaare, Sätze), prüft die Seite
 * nicht – dort vergleicht das Kind selbst.
 */

/** Abkürzungen, nach deren Punkt kein neuer Satz beginnt – auch jeder einzelne Buchstabe („z. B.“, „d. h.“). */
const ABKUERZUNG = /(?:^|\s)(?:\p{L}|bzw|vgl|ca|Nr|Abb|evtl|ggf|usw|etc|inkl|max|min)\.$/u;

/**
 * Teilt einen Absatz (Markdown mit $…$-Formeln) in Sätze. Getrennt wird nach
 * . ! ? mit folgendem Leerzeichen und einem Großbuchstaben oder
 * Anführungszeichen – nie innerhalb einer Formel, einer Hervorhebung oder
 * nach einer Abkürzung wie „z. B.“ oder „Nr.“. Absätze mit Etikett
 * („*Frage nach Nr. 12:* …“) bleiben ganz.
 */
export function saetzeTrennen(text: string): string[] {
  // „*Frage nach Nr. 12:* …“, „*Hinweis:* …“: Etikett und Inhalt gehören zusammen,
  // sonst steht die Beobachtung ohne die eigentliche Frage da.
  if (/^\s*\*[^*]{2,60}:\*/.test(text)) return [text.trim()];
  const saetze: string[] = [];
  let start = 0;
  let inFormel = false;
  let sterne = 0;
  for (let i = 0; i < text.length; i++) {
    const z = text[i];
    if (z === '\\') { i++; continue; }
    if (z === '$') { inFormel = !inFormel; continue; }
    if (inFormel) continue;
    if (z === '*') { sterne++; continue; }
    if (!'.!?'.includes(z)) continue;
    // Satzzeichen darf von schließenden Zeichen gefolgt sein: .“  .)  .*
    let j = i + 1;
    while (j < text.length && '“")*_'.includes(text[j])) { if (text[j] === '*') sterne++; j++; }
    if (sterne % 2 !== 0) continue;
    if (!/^\s+[A-ZÄÖÜ„"(]/.test(text.slice(j))) continue;
    const bisher = text.slice(start, j);
    if (ABKUERZUNG.test(bisher.slice(0, bisher.length - (j - i - 1)))) continue;
    saetze.push(bisher.trim());
    start = j;
    i = j - 1;
  }
  const rest = text.slice(start).trim();
  if (rest) saetze.push(rest);
  return saetze.length ? saetze : [text];
}

/** Ein Zahlenausdruck ohne Variablen: ganze Zahl, Dezimalzahl, Bruch, gemischte Zahl. */
function zahlAusdruck(s: string): number | null {
  const t = s.replace(/\s+/g, ' ').trim();
  const vz = /^-/.test(t) ? -1 : 1;
  const r = t.replace(/^[-+]\s*/, '');
  let m: RegExpMatchArray | null;
  if ((m = r.match(/^(\d+(?:\.\d+)?)$/))) return vz * Number(m[1]);
  if ((m = r.match(/^(\d+)\/(\d+)$/))) return Number(m[2]) ? vz * (Number(m[1]) / Number(m[2])) : null;
  if ((m = r.match(/^(\d+) (\d+)\/(\d+)$/))) return Number(m[3]) ? vz * (Number(m[1]) + Number(m[2]) / Number(m[3])) : null;
  return null;
}

/** Vereinheitlicht TeX und Getipptes: Minus, Komma, Brüche, Einheiten, „x =“. */
function vereinheitlicht(s: string): { kern: string; ungefaehr: boolean } {
  let t = s
    .replace(/\$/g, '')
    .replace(/\\[,;!:]|\\ /g, ' ')
    .replace(/[−–]/g, '-')
    .replace(/\\(?:d|t)?frac\{([^{}]+)\}\{([^{}]+)\}/g, '$1/$2')
    .replace(/\{,\}/g, ',')
    .replace(/\\%|%/g, ' ')
    .replace(/€|\\text\{[^}]*\}/g, ' ')
    .trim();
  const ungefaehr = /\\approx|≈/.test(t);
  t = t.replace(/\\approx|≈/g, '=');
  // Führendes „x =“, „b =“, „ZB' =“ und Ähnliches weg; bei „a = b ≈ c“ zählt das Letzte.
  const teile = t.split('=');
  t = teile[teile.length - 1];
  // Einheiten am Ende (cm, m², kg, …) weg – aber nur echte Einheitenwörter.
  t = t.replace(/\s*(?:mm|cm|dm|km|m|g|kg|l|ml|s|min|h)(?:\^\{?\d\}?|²|³)?\s*$/, '');
  t = t.replace(/(\d),(\d)/g, '$1.$2').trim();
  return { kern: t, ungefaehr };
}

export interface Pruefwert {
  /** Der Zahlenwert der Lösung. */
  w: number;
  /** Erlaubte Abweichung (bei gerundeten Lösungen eine halbe letzte Stelle). */
  d: number;
}

/** Zahlenwert einer Lösung aus dem Aufgabenblatt – oder null, wenn sie keine einzelne Zahl ist. */
export function loesungsWert(tex: string): Pruefwert | null {
  if (/,\s*[a-z]\s*=|oder|<|>|\\neq|\\cdot|\\sqrt|\(|\[|[a-zA-Z]{2,}\s*\(|\\log/.test(tex)) return null;
  const { kern, ungefaehr } = vereinheitlicht(tex);
  if (/[a-zA-Z\\{}]/.test(kern)) return null;
  const w = zahlAusdruck(kern);
  if (w === null || !Number.isFinite(w)) return null;
  const stellen = (kern.match(/\.(\d+)$/)?.[1].length) ?? 0;
  return { w, d: ungefaehr ? 0.5 * 10 ** -stellen + 1e-9 : 1e-9 };
}

/** Zahlenwert dessen, was ein Kind getippt hat – oder null, wenn es keine Zahl lesen kann. */
export function eingabeWert(text: string): number | null {
  const { kern } = vereinheitlicht(text.replace(/:/g, '/'));
  return zahlAusdruck(kern.replace(/\s*\/\s*/g, '/'));
}

/** Stimmt die Eingabe? null heißt: Die Eingabe ist keine lesbare Zahl. */
export function stimmt(eingabe: string, ziel: Pruefwert): boolean | null {
  const w = eingabeWert(eingabe);
  if (w === null) return null;
  return Math.abs(w - ziel.w) <= Math.max(ziel.d, 1e-9 * Math.abs(ziel.w));
}
