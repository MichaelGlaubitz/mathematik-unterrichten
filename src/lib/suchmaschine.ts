/**
 * Suchmaschine für die Startseite mit Suchschlitz.
 *
 * Läuft im Browser auf dem statischen Index (`/suchindex.json`), ohne
 * Abhängigkeit auf `astro:content`. Gegenüber der einfachen Wortsuche auf
 * /suche versteht sie, wie Lehrkräfte tatsächlich fragen:
 *
 * - Klassenstufen („Klasse 7“, „7b“, „Kl. 9/10“, „Oberstufe“) filtern,
 *   statt als Suchwort im Text gesucht zu werden.
 * - Absichtswörter („Stunde“, „Einstieg“, „Aufgaben“, „Test“, „Fehler“,
 *   „Werkzeug“) heben einen Bereich nach vorn, sind aber nicht Pflicht.
 * - Synonyme aus dem Schulalltag („Parabel“, „pq-Formel“, „Dreisatz“,
 *   „Zufall“) führen zum Fachbegriff, unter dem der Inhalt steht.
 * - Umlaute werden gefaltet („Bruch“ findet „Brüche“), Endungen gekürzt,
 *   einzelne Tippfehler korrigiert.
 * - Bei null Treffern gibt es eine Antwort statt einer leeren Seite.
 */

export type Klassen = number[];

export interface Eintrag {
  t: string;
  u: string;
  b: string;
  s: string;
  k?: string;
  /** Klassenstufen als Zahlen, falls der Eintrag einer Stufe zugeordnet ist. */
  kl?: Klassen;
}

export interface Treffer {
  e: Eintrag;
  punkte: number;
}

export interface Ergebnis {
  treffer: Treffer[];
  /** Erkannte Klassenstufen, z. B. [7] für „Klasse 7“. */
  klassen: Klassen;
  /** Erkannte Absicht (Bereich), z. B. „Stundenverlauf“. */
  absicht: string | null;
  /** Wörter, die als Tippfehler korrigiert wurden: [eingegeben, korrigiert]. */
  korrigiert: [string, string][];
  /** Hinweis, wenn ein bekanntes, hier noch fehlendes Gebiet gesucht wurde. */
  luecke: string | null;
  /** streng = alle Wörter gefunden, locker = nur ein Teil, leer = nichts. */
  modus: 'streng' | 'locker' | 'leer' | 'ohne-anfrage';
}

/** Kleinschreibung, Umlaute auf den Grundvokal falten, Zeichen säubern. */
export function falten(s: string): string {
  return s
    .toLowerCase()
    .replace(/ä/g, 'a')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/ß/g, 'ss')
    .replace(/(\d),(\d)/g, '$1§$2') // Dezimalkomma retten
    .replace(/[^a-z0-9§\s]/g, ' ')
    .replace(/§/g, ',')
    .replace(/\s+/g, ' ')
    .trim();
}

const FUELLWOERTER = new Set(
  (
    'der die das den dem des ein eine einen einer eines und oder in im ins mit zu zum zur von vom fur ' +
    'auf an am als bei wie was warum wieso weshalb ist sind wird werden ich wir meine meiner mein unsere ' +
    'man es sich nicht kein keine gibt gut gute guter suche brauche brauchen morgen heute fuer so noch ' +
    'mal bitte etwas hilfe zu thema schuler schulern schulerin schulerinnen kinder kind lernende klasse ' +
    'dabei immer wieder oft haufig richtig erklaren erklare erklart verstehen versteht verstanden'
  ).split(' '),
);

/** Absichtswörter → Bereich, der nach vorn rückt. */
const ABSICHTEN: [RegExp, string][] = [
  [/^(stunde|stunden|stundenverlauf|stundenverlaufe|unterrichtsstunde|doppelstunde|einstieg|einstiege|ideen?|stundenidee|stundenideen|verlauf|verlaufsplan)$/, 'Stundenverlauf'],
  [/^(aufgabe|aufgaben|aufgabenfolge|aufgabenfolgen|ubung|ubungen|uben|arbeitsblatt|arbeitsblatter|ab)$/, 'Aufgabe'],
  [/^(test|tests|diagnose|diagnosefrage|diagnosefragen|quiz|quizze|quizzes|abfrage|lernstand|lernstandserhebung|hinge)$/, 'Diagnosefrage'],
  [/^(fehler|fehlvorstellung|fehlvorstellungen|fehlkonzept|missverstandnis|missverstandnisse|denkfehler|stolperstein|stolpersteine)$/, 'Fehlvorstellung'],
  [/^(werkzeug|werkzeuge|tool|tools|app|apps|programm)$/, 'Werkzeug'],
  [/^(methode|methoden)$/, 'Methode'],
  [/^(prompt|prompts|chatgpt|ki)$/, 'KI-Prompt'],
];

/** Wörter des Schulalltags → Begriffe, unter denen die Inhalte stehen. */
const SYNONYME: Record<string, string[]> = {
  parabel: ['quadratisch', 'parabel', 'scheitel'],
  parabeln: ['quadratisch', 'parabel', 'scheitel'],
  pq: ['quadratisch'],
  pqformel: ['quadratisch'],
  mitternachtsformel: ['quadratisch'],
  abcformel: ['quadratisch'],
  gerade: ['linear', 'gerade'],
  geraden: ['linear', 'gerade'],
  dreisatz: ['proportional', 'dreisatz', 'zuordnung'],
  proportionalitat: ['proportional'],
  zufall: ['stochastik', 'zufall', 'wahrscheinlich'],
  wurfel: ['stochastik', 'wurfel'],
  munze: ['stochastik', 'munz'],
  baumdiagramm: ['stochastik', 'baumdiagramm'],
  wahrscheinlichkeit: ['wahrscheinlich', 'stochastik'],
  wahrscheinlichkeiten: ['wahrscheinlich', 'stochastik'],
  sinus: ['trigonometrie', 'sinus'],
  kosinus: ['trigonometrie', 'kosinus', 'cosinus'],
  cosinus: ['trigonometrie', 'kosinus', 'cosinus'],
  tangens: ['trigonometrie', 'tangens'],
  sin: ['trigonometrie', 'sinus'],
  cos: ['trigonometrie', 'kosinus'],
  tan: ['trigonometrie', 'tangens'],
  kathete: ['pythagoras', 'kathete', 'trigonometrie'],
  katheten: ['pythagoras', 'kathete', 'trigonometrie'],
  wachstum: ['exponential', 'wachstum'],
  zerfall: ['exponential', 'zerfall'],
  zinseszins: ['exponential', 'zins'],
  zins: ['prozent', 'zins'],
  zinsen: ['prozent', 'zins'],
  rabatt: ['prozent', 'rabatt'],
  mehrwertsteuer: ['prozent'],
  prozente: ['prozent'],
  pi: ['kreis', 'pi'],
  kreisumfang: ['kreis', 'umfang'],
  kreisflache: ['kreis', 'flache'],
  variable: ['variable', 'algebra', 'term'],
  variablen: ['variable', 'algebra', 'term'],
  buchstabenrechnen: ['algebra', 'term', 'variable'],
  ausmultiplizieren: ['klammer', 'termumformung', 'binomisch'],
  ausklammern: ['klammer', 'termumformung', 'faktor'],
  klammern: ['klammer'],
  binom: ['binomisch'],
  binome: ['binomisch'],
  minus: ['negativ', 'minus'],
  minuszahlen: ['negativ'],
  ganze: ['negativ', 'ganz'],
  komma: ['dezimal', 'komma'],
  kommazahl: ['dezimal'],
  kommazahlen: ['dezimal'],
  quadratwurzel: ['wurzel'],
  potenzen: ['potenz', 'exponent'],
  hoch: ['potenz', 'exponent'],
  log: ['logarithm'],
  lgs: ['gleichungssystem'],
  einsetzungsverfahren: ['gleichungssystem', 'einsetz'],
  gleichsetzungsverfahren: ['gleichungssystem', 'gleichsetz'],
  additionsverfahren: ['gleichungssystem', 'additionsverfahren'],
  ahnlichkeit: ['strahlensatz', 'ahnlich'],
  streckung: ['strahlensatz', 'streckung'],
  schaubild: ['graph'],
  diagramm: ['graph', 'diagramm'],
  diagramme: ['graph', 'diagramm'],
  stoppuhr: ['timer'],
  uhr: ['timer', 'uhr'],
  gruppeneinteilung: ['gruppe'],
  vertretung: ['vertretung', 'schnellstart'],
  vertretungsstunde: ['vertretung', 'schnellstart'],
  lehrprobe: ['lehrprobe', 'prufung'],
  unterrichtsbesuch: ['unterrichtsbesuch', 'lehrprobe'],
};

/** Gebiete, nach denen gefragt wird, die es hier aber (noch) nicht gibt. */
const LUECKEN: [RegExp, string][] = [
  [/^(ableitung|ableitungen|ableiten|differential|differenzial|differentialrechnung|differenzialrechnung|kurvendiskussion|extremstelle|extremstellen|wendepunkt|wendepunkte|integral|integrale|integralrechnung|stammfunktion|analysis|grenzwert|grenzwerte)$/,
    'Analysis (Ableitung, Integral, Kurvendiskussion) ist hier noch nicht ausgearbeitet. Bis Klasse 10 und für einige Funktionsklassen der Oberstufe gibt es Material.'],
  [/^(vektor|vektoren|matrix|matrizen|ebene|ebenen|skalarprodukt|kreuzprodukt|lineare algebra|analytische)$/,
    'Vektoren und analytische Geometrie sind hier noch nicht ausgearbeitet.'],
  [/^(normalverteilung|binomialverteilung|hypothesentest|signifikanz|erwartungswert|standardabweichung|varianz)$/,
    'Die Stochastik der Oberstufe ist hier noch nicht ausgearbeitet. Die Grundlagen bis Klasse 10 gibt es.'],
  [/^(volumen|korper|prisma|zylinder|kegel|kugel|pyramide|oberflache|oberflacheninhalt|schragbild|netz|netze)$/,
    'Körper und Volumen sind hier noch nicht als eigenes Thema ausgearbeitet.'],
];

const KLASSEN_WORTE: Record<string, Klassen> = {
  unterstufe: [5, 6],
  orientierungsstufe: [5, 6],
  mittelstufe: [7, 8, 9, 10],
  oberstufe: [11, 12, 13],
  sek2: [11, 12, 13],
  abitur: [11, 12, 13],
  abi: [11, 12, 13],
};

/** Feste Wendungen, die als ein Begriff gemeint sind. */
const WENDUNGEN: [RegExp, string][] = [
  [/ satz (?:des|von) pythagoras /g, ' pythagoras '],
  [/ satz (?:des|von) thales /g, ' thales '],
  [/ satz (?:des|von) vieta /g, ' vieta '],
  [/ p ?q ?formel /g, ' pqformel '],
  [/ a ?b ?c ?formel /g, ' abcformel '],
  [/ exit tickets? /g, ' exit ticket '],
];

/** Liest Klassenstufen aus der Anfrage und gibt den Rest zurück. */
export function klassenLesen(roh: string): { klassen: Klassen; rest: string } {
  let s = ' ' + falten(roh) + ' ';
  for (const [muster, ersatz] of WENDUNGEN) s = s.replace(muster, ersatz);
  const gefunden = new Set<number>();
  const bereich = (a: number, b?: number) => {
    const von = Math.min(a, b ?? a);
    const bis = Math.max(a, b ?? a);
    if (von < 1 || bis > 13 || bis - von > 4) return;
    for (let k = von; k <= bis; k++) gefunden.add(k);
  };
  // „Klasse 7“, „Kl 9 10“, „Jahrgang 8“, „Jg 5“, „Stufe 6“
  s = s.replace(/ (?:klasse|klassen|kl|jahrgang|jahrgangsstufe|jg|stufe) (\d{1,2})(?: (?:bis |und )?(\d{1,2}))?(?= )/g, (_, a, b) => {
    bereich(Number(a), b ? Number(b) : undefined);
    return ' ';
  });
  // „7 klasse“, „7er“, „siebte klasse“ (nur Ziffern)
  s = s.replace(/ (\d{1,2}) (?:klasse|klassen)(?= )/g, (_, a) => {
    bereich(Number(a));
    return ' ';
  });
  // „7b“, „10a“
  s = s.replace(/ (\d{1,2})([a-f])(?= )/g, (ganz, a) => {
    const n = Number(a);
    if (n >= 5 && n <= 13) {
      bereich(n);
      return ' ';
    }
    return ganz;
  });
  s = s.replace(/ ([a-z0-9]+)(?= )/g, (ganz, w) => {
    const k = KLASSEN_WORTE[w];
    if (!k) return ganz;
    k.forEach((n) => gefunden.add(n));
    return ' ';
  });
  return { klassen: [...gefunden].sort((a, b) => a - b), rest: s.replace(/\s+/g, ' ').trim() };
}

/** Grobe Stammbildung: typische Endungen kappen, damit „Gleichungen“ auch „Gleichung“ trifft. */
export function stamm(w: string): string {
  if (w.length < 6 || /\d/.test(w)) return w;
  for (const endung of ['ungen', 'innen', 'en', 'er', 'es', 'e', 'n', 's']) {
    if (w.endsWith(endung) && w.length - endung.length >= 5) return w.slice(0, -endung.length);
  }
  return w;
}

function levenshtein(a: string, b: string, grenze: number): number {
  if (Math.abs(a.length - b.length) > grenze) return grenze + 1;
  let vorher = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const jetzt = [i];
    let zeilenMin = i;
    for (let j = 1; j <= b.length; j++) {
      const kosten = a[i - 1] === b[j - 1] ? 0 : 1;
      jetzt[j] = Math.min(vorher[j] + 1, jetzt[j - 1] + 1, vorher[j - 1] + kosten);
      zeilenMin = Math.min(zeilenMin, jetzt[j]);
    }
    if (zeilenMin > grenze) return grenze + 1;
    vorher = jetzt;
  }
  return vorher[b.length];
}

const BEREICH_GEWICHT: Record<string, number> = {
  Stundenverlauf: 8,
  Thema: 7,
  Aufgabe: 5,
  Diagnosefrage: 5,
  'Übungsgenerator': 2,
  'Whiteboard-Runde': 2,
  Werkzeug: 4,
  Fehlvorstellung: 2,
  Methode: 2,
  Seite: 2,
  Handreichung: 1,
  'KI-Prompt': 1,
  Blog: 0,
};

/** Reihenfolge, wenn nur nach einer Klassenstufe oder Absicht gefragt wird. */
const BEREICH_REIHENFOLGE = [
  'Thema',
  'Stundenverlauf',
  'Aufgabe',
  'Diagnosefrage',
  'Übungsgenerator',
  'Whiteboard-Runde',
  'Fehlvorstellung',
  'Werkzeug',
  'Methode',
  'Seite',
  'Handreichung',
  'KI-Prompt',
  'Blog',
];

interface Vorbereitet {
  e: Eintrag;
  titel: string;
  text: string;
}

export interface Suchmaschine {
  suchen(anfrage: string): Ergebnis;
  /** Alle Wörter des Index (für Tests und Vorschläge). */
  wortschatz: Map<string, number>;
}

export function baueSuchmaschine(index: Eintrag[]): Suchmaschine {
  const vorbereitet: Vorbereitet[] = index.map((e) => ({
    e,
    titel: ' ' + falten(e.t) + ' ',
    text: ' ' + falten([e.t, e.s, e.k ?? ''].join(' ')) + ' ',
  }));

  const wortschatz = new Map<string, number>();
  for (const v of vorbereitet) {
    for (const w of new Set(v.text.split(' '))) {
      if (w.length >= 4 && !/\d/.test(w)) wortschatz.set(w, (wortschatz.get(w) ?? 0) + 1);
    }
  }

  /** Kommt die Form irgendwo im Index vor (als Teilwort)? */
  const kommtVor = (form: string) => vorbereitet.some((v) => v.text.includes(form));

  function formen(w: string): string[] {
    const alle = new Set<string>([w, stamm(w)]);
    for (const syn of SYNONYME[w] ?? SYNONYME[stamm(w)] ?? []) alle.add(syn);
    return [...alle].filter((f) => f.length >= 1);
  }

  function korrigieren(w: string): string | null {
    if (w.length < 5 || /\d/.test(w)) return null;
    const grenze = w.length <= 7 ? 1 : 2;
    let bestes: string | null = null;
    let besterAbstand = grenze + 1;
    let besteHaeufigkeit = 0;
    for (const [kandidat, haeufigkeit] of wortschatz) {
      const d = levenshtein(w, kandidat.slice(0, w.length + grenze), grenze);
      // Präfix-Vergleich: „hypothenuse“ → „hypotenuse“, „pytagoras“ → „pythagoras“
      const dVoll = Math.min(d, levenshtein(w, kandidat, grenze));
      if (dVoll < besterAbstand || (dVoll === besterAbstand && haeufigkeit > besteHaeufigkeit)) {
        bestes = kandidat;
        besterAbstand = dVoll;
        besteHaeufigkeit = haeufigkeit;
      }
    }
    return besterAbstand <= grenze ? bestes : null;
  }

  /** Punkte für ein Wort (mit seinen Formen) in einem Eintrag; 0 = kommt nicht vor. */
  function wortPunkte(v: Vorbereitet, formenListe: string[], gewicht: number): number {
    let best = 0;
    for (const f of formenListe) {
      const kurz = f.length <= 2;
      // Kurze Wörter und Zahlen nur als ganzes Wort, sonst Teilwort erlaubt.
      const muster = kurz || /\d/.test(f) ? ' ' + f + ' ' : f;
      const iTitel = v.titel.indexOf(muster);
      const iText = v.text.indexOf(muster);
      if (iTitel === -1 && iText === -1) continue;
      let p = 0;
      if (iTitel >= 0) p += v.titel[iTitel - 1] === ' ' || kurz ? 10 : 6;
      if (iText >= 0) p += v.text[iText - 1] === ' ' || kurz ? 3 : 1;
      // Synonyme zählen etwas weniger als das eingegebene Wort selbst.
      p *= f === formenListe[0] ? 1 : 0.8;
      best = Math.max(best, p);
    }
    return best * gewicht;
  }

  function suchen(anfrage: string): Ergebnis {
    const { klassen, rest } = klassenLesen(anfrage);
    const roheWoerter = rest.split(' ').filter((w) => w.length > 0);

    let absicht: string | null = null;
    let luecke: string | null = null;
    const korrigiert: [string, string][] = [];
    const ignoriert: string[] = [];
    const pflicht: { wort: string; formen: string[] }[] = [];
    const weich: { wort: string; formen: string[] }[] = [];

    for (const w of roheWoerter) {
      const treffendeAbsicht = ABSICHTEN.find(([muster]) => muster.test(w));
      if (treffendeAbsicht) {
        absicht = absicht ?? treffendeAbsicht[1];
        weich.push({ wort: w, formen: formen(w) });
        continue;
      }
      if (FUELLWOERTER.has(w)) continue;
      if (w.length < 2 && !/\d/.test(w)) continue;
      const lueckenTreffer = LUECKEN.find(([muster]) => muster.test(w));
      if (lueckenTreffer) luecke = luecke ?? lueckenTreffer[1];

      let f = formen(w);
      if (!f.some(kommtVor)) {
        const besser = lueckenTreffer ? null : korrigieren(w);
        if (besser) {
          korrigiert.push([w, besser]);
          f = formen(besser);
        } else if (!lueckenTreffer && roheWoerter.length > 1) {
          // Ein Wort, das nirgends vorkommt (etwa eine Zahl aus einer Frage),
          // soll die übrigen nicht blockieren.
          ignoriert.push(w);
          continue;
        }
      }
      pflicht.push({ wort: w, formen: f });
    }

    const passtKlasse = (e: Eintrag) => !klassen.length || !e.kl || e.kl.some((k) => klassen.includes(k));
    const kandidaten = vorbereitet.filter((v) => passtKlasse(v.e));

    // Nur Klasse und/oder Absicht, kein Fachwort: geordnete Liste des Bereichs.
    if (pflicht.length === 0) {
      if (!klassen.length && !absicht) {
        return { treffer: [], klassen, absicht, korrigiert, luecke, modus: 'ohne-anfrage' };
      }
      const liste = kandidaten
        .filter((v) => (!klassen.length || v.e.kl) && (!absicht || v.e.b === absicht || (absicht === 'Aufgabe' && /Übung|Whiteboard/.test(v.e.b))))
        .map((v) => ({ e: v.e, punkte: 100 - BEREICH_REIHENFOLGE.indexOf(v.e.b) - (v.e.kl ? Math.min(...v.e.kl) / 100 : 0) }))
        .sort((a, b) => b.punkte - a.punkte);
      return { treffer: entdoppeln(liste), klassen, absicht, korrigiert, luecke, modus: liste.length ? 'streng' : 'leer' };
    }

    const bewertet = kandidaten.map((v) => {
      let punkte = 0;
      let gefunden = 0;
      for (const p of pflicht) {
        const wp = wortPunkte(v, p.formen, 1);
        if (wp > 0) {
          gefunden++;
          punkte += wp;
        }
      }
      for (const w of weich) punkte += wortPunkte(v, w.formen, 0.4);
      if (gefunden > 0) {
        punkte += BEREICH_GEWICHT[v.e.b] ?? 0;
        if (absicht && (v.e.b === absicht || (absicht === 'Aufgabe' && /Übung|Whiteboard/.test(v.e.b)))) punkte += 14;
        if (klassen.length) punkte += v.e.kl ? 8 : -4;
      }
      return { e: v.e, punkte, gefunden };
    });

    const streng = bewertet.filter((x) => x.gefunden === pflicht.length && x.punkte > 0);
    let treffer = streng;
    let modus: Ergebnis['modus'] = 'streng';
    if (streng.length < 4 && pflicht.length > 1) {
      // Locker: Einträge, die die meisten Wörter treffen, hinten anhängen.
      let mindestens = Math.max(1, Math.ceil(pflicht.length / 2));
      const lockerAb = (m: number) =>
        bewertet
          .filter((x) => x.gefunden >= m && x.gefunden < pflicht.length)
          .map((x) => ({ ...x, punkte: x.punkte * (x.gefunden / pflicht.length) }));
      let locker = lockerAb(mindestens);
      if (!locker.length && !streng.length && mindestens > 1) locker = lockerAb((mindestens = 1));
      if (locker.length) {
        treffer = streng.concat(locker.sort((a, b) => b.punkte - a.punkte));
        if (!streng.length) modus = 'locker';
      }
    }
    if (!treffer.length) modus = 'leer';

    const sortiert = treffer
      .slice(0, streng.length)
      .sort((a, b) => b.punkte - a.punkte)
      .concat(treffer.slice(streng.length));
    return {
      treffer: entdoppeln(sortiert.map(({ e, punkte }) => ({ e, punkte }))),
      klassen,
      absicht,
      korrigiert,
      luecke,
      modus,
    };
  }

  return { suchen, wortschatz };
}

/**
 * Mehrere Einträge mit derselben Adresse (z. B. vier Fehlvorstellungen eines
 * Themas, die alle auf denselben Abschnitt zeigen) nur einmal zeigen.
 */
function entdoppeln(liste: Treffer[]): Treffer[] {
  const gesehen = new Set<string>();
  const aus: Treffer[] = [];
  for (const t of liste) {
    if (gesehen.has(t.e.u)) continue;
    gesehen.add(t.e.u);
    aus.push(t);
  }
  return aus;
}
