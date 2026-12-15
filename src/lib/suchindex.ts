import { getCollection } from 'astro:content';
import { werkzeuge, werkzeugPfad } from './werkzeuge';
import { methoden } from './methoden';
import { kiPrompts } from './kiPrompts';
import { uebungsgeneratoren, uebungPfad } from './uebungsgeneratoren';

/**
 * Baut den Suchindex für die Volltextsuche.
 *
 * Der Index wird beim Build einmal als statische JSON-Datei erzeugt
 * (`/suchindex.json`) und im Browser durchsucht – kein Server, keine
 * externe Suchmaschine, keine Anfragen beim Tippen.
 */

export type Bereich =
  | 'Blog'
  | 'Aufgabe'
  | 'Stundenverlauf'
  | 'Diagnosefrage'
  | 'Thema'
  | 'Fehlvorstellung'
  | 'Werkzeug'
  | 'Methode'
  | 'KI-Prompt'
  | 'Handreichung'
  | 'Übungsgenerator'
  | 'Whiteboard-Runde'
  | 'Seite';

export interface Sucheintrag {
  /** Überschrift des Treffers. */
  t: string;
  /** Ziel-URL. */
  u: string;
  /** Bereich (für Filter und Kennzeichnung). */
  b: Bereich;
  /** Kurzbeschreibung, wird im Treffer angezeigt. */
  s: string;
  /** Zusätzliche Suchbegriffe, die nicht angezeigt werden. */
  k?: string;
  /** Klassenstufen als Zahlen (für den Klassenfilter der Startseiten-Suche). */
  kl?: number[];
}

/** Entfernt KaTeX-/Markdown-Reste, damit die Suche auf Klartext arbeitet. */
function klartext(s: string): string {
  return s
    .replace(/\$\$?([^$]*)\$\$?/g, '$1')
    .replace(/\\t?frac\{([^}]*)\}\{([^}]*)\}/g, '$1/$2')
    .replace(/\\sqrt\{([^}]*)\}/g, 'wurzel $1')
    .replace(/\\[a-zA-Z]+/g, ' ')
    .replace(/[{}\\*_`#]/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function kuerzen(s: string, laenge = 190): string {
  const text = klartext(s);
  return text.length <= laenge ? text : text.slice(0, laenge - 1).replace(/\s\S*$/, '') + '…';
}

/** „7“, „8“ → [7, 8]; unbrauchbare Angaben fallen weg. */
function klassenZahlen(liste: string[]): number[] | undefined {
  const z = liste.map((x) => parseInt(x, 10)).filter((n) => n >= 1 && n <= 13);
  return z.length ? z : undefined;
}

const BAND_KLASSEN: Record<string, number[]> = {
  '5/6': [5, 6],
  '7/8': [7, 8],
  '9/10': [9, 10],
  Oberstufe: [11, 12, 13],
};

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/** Statische Seiten, die keine Content-Collection haben. */
const seiten: Sucheintrag[] = [
  {
    t: 'Das KLAR-Konzept',
    u: '/konzept',
    b: 'Seite',
    s: 'Klären, Lösen lassen, Abgleichen, Rückkoppeln – der diagnosegeleitete Stundenablauf in vier Schritten.',
    k: 'methode konzept glaubitz unterrichtsablauf stundenverlauf diagnose',
  },
  {
    t: 'Werkzeugkasten',
    u: '/werkzeuge',
    b: 'Seite',
    s: 'Alle Unterrichtswerkzeuge auf einen Blick – ohne Login, ohne Installation, offline nutzbar.',
    k: 'tools software beamer',
  },
  {
    t: 'Methodenkoffer',
    u: '/methoden',
    b: 'Seite',
    s: 'Unterrichtsmethoden mit je drei Schritten für morgen früh, Stolperstein und Forschungsbeleg.',
    k: 'methoden übersicht',
  },
  {
    t: 'Fehlvorstellungs-Katalog',
    u: '/fehlvorstellungen',
    b: 'Seite',
    s: 'Typische Fehlvorstellungen von Klasse 5 bis zur Oberstufe – mit Ursache und Gegenmittel.',
    k: 'fehler misconception diagnose katalog',
  },
  {
    t: 'KI im Mathematikunterricht',
    u: '/ki',
    b: 'Seite',
    s: 'Erprobte Prompts zum Kopieren – mit dem Hinweis, was vor dem Einsatz zu prüfen ist.',
    k: 'künstliche intelligenz chatgpt claude prompt sprachmodell',
  },
  {
    t: 'Fortbildung',
    u: '/fortbildung',
    b: 'Seite',
    s: 'Fachdidaktische Fortbildungen für Fachschaften, Kollegien und Studienseminare.',
    k: 'schilf schulinterne lehrerfortbildung seminar vortrag kollegium',
  },
  {
    t: 'Schnellstart',
    u: '/schnellstart',
    b: 'Seite',
    s: 'Was Sie brauchen, wenn die Stunde in zwanzig Minuten anfängt.',
    k: 'sofort vertretungsstunde spontan einstieg',
  },
  {
    t: 'Themenübersicht',
    u: '/themen',
    b: 'Seite',
    s: 'Alle Themen von Klasse 5 bis zur Oberstufe mit Übungsgeneratoren und Mini-Whiteboard-Aufgaben.',
    k: 'übersicht lehrplan inhalte',
  },
  {
    t: 'Handreichungen für die Ausbildung',
    u: '/ausb/',
    b: 'Seite',
    s: 'Handreichungen für Referendarinnen und Referendare im Fach Mathematik.',
    k: 'referendariat studienseminar vorbereitungsdienst lehrprobe',
  },
  {
    t: 'Über diese Seite',
    u: '/ueber',
    b: 'Seite',
    s: 'Wer hier schreibt und warum.',
    k: 'glaubitz autor impressum person',
  },
  {
    t: 'Kontakt',
    u: '/kontakt',
    b: 'Seite',
    s: 'Nachricht schreiben.',
    k: 'e-mail schreiben anfrage',
  },
];

/** Handreichungen unter public/ausb/ – statische Dateien ohne Collection. */
const handreichungen: Sucheintrag[] = [
  {
    t: 'Handreichung: Lernziele formulieren',
    u: '/ausb/handreichung-lernziele.html',
    b: 'Handreichung',
    s: 'Überprüfbare Feinlernziele im Fach Mathematik – mit Leitfaden und Beispielen.',
    k: 'lernziel feinlernziel operationalisieren entwurf unterrichtsentwurf',
  },
  {
    t: 'Handreichung: Produktive Unterrichtsgespräche',
    u: '/ausb/Produktive-Unterrichtsgespraeche.html',
    b: 'Handreichung',
    s: 'Die 5 Praktiken nach Smith & Stein: anticipate, monitor, select, sequence, connect.',
    k: '5 praktiken gesprächsführung sicherung plenum smith stein',
  },
  {
    t: 'Handreichung: Prüfungsunterricht',
    u: '/ausb/handreichung-pu.html',
    b: 'Handreichung',
    s: 'Struktur des idealen Mathematik-Prüfungsunterrichts für Lehrproben.',
    k: 'lehrprobe prüfungsstunde examen unterrichtsbesuch prüfungsunterricht',
  },
  {
    t: 'Handreichung: Open Middle Math',
    u: '/ausb/handreichung-open-middle.html',
    b: 'Handreichung',
    s: 'Aufgaben mit festem Anfang, festem Ende und vielen Wegen dazwischen.',
    k: 'open middle differenzierung problemlösen',
  },
  {
    t: 'Handreichung: Mathe-Trails & MathCityMap',
    u: '/ausb/handreichung-mathe-trails.html',
    b: 'Handreichung',
    s: 'Mathematikaufgaben an realen Orten – Planung und digitale Unterstützung.',
    k: 'mathcitymap außerschulisch modellieren schulhof',
  },
  {
    t: 'Handreichung: Denkendes Klassenzimmer',
    u: '/ausb/handreichung-denkende-klassenzimmer.html',
    b: 'Handreichung',
    s: 'Zufallsgruppen, senkrechte Flächen, mündliche Aufträge nach Liljedahl.',
    k: 'liljedahl building thinking classrooms gruppenarbeit whiteboards',
  },
  {
    t: 'Handreichung: Stundenverlaufsplan',
    u: '/ausb/handreichung-stundenverlaufsplan.html',
    b: 'Handreichung',
    s: 'Aufbau und Fallstricke des Verlaufsplans im Unterrichtsentwurf.',
    k: 'verlaufsplan tabelle entwurf phasen',
  },
];

export async function baueSuchindex(): Promise<Sucheintrag[]> {
  const eintraege: Sucheintrag[] = [...seiten, ...handreichungen];

  const blog = await getCollection('blog', ({ data }) => !data.entwurf);
  for (const e of blog) {
    eintraege.push({
      t: e.data.title,
      u: `/blog/${e.slug}`,
      b: 'Blog',
      s: kuerzen(e.data.teaser),
      k: [e.data.kategorie, ...(e.data.tags ?? []), e.data.untertitel ?? ''].join(' '),
    });
  }

  const aufgaben = await getCollection('aufgaben', ({ data }) => !data.entwurf);
  for (const e of aufgaben) {
    eintraege.push({
      t: e.data.titel,
      u: `/aufgaben/${e.slug}`,
      b: 'Aufgabe',
      s: kuerzen(e.data.didaktischerHinweis),
      kl: klassenZahlen(e.data.klassenstufe),
      k: [e.data.thema, `Klasse ${e.data.klassenstufe.join(' ')}`, e.data.schwierigkeit, ...(e.data.tags ?? [])].join(' '),
    });
  }

  const stunden = await getCollection('stunden', ({ data }) => !data.entwurf);
  for (const e of stunden) {
    eintraege.push({
      t: e.data.titel,
      u: `/stunden/${e.slug}`,
      b: 'Stundenverlauf',
      s: kuerzen(e.data.kurz),
      kl: klassenZahlen(e.data.klassenstufe),
      // Stundenziel, Phasentitel und Exit-Fragen mitindizieren: So findet man
      // eine Stunde auch über das, was in ihr passiert.
      k: [
        e.data.thema,
        `Klasse ${e.data.klassenstufe.join(' ')}`,
        `${e.data.dauer} Minuten`,
        klartext(e.data.stundenziel),
        ...e.data.phasen.map((f) => f.titel),
        ...e.data.exitTicket.map((f) => klartext(f)),
        ...(e.data.tags ?? []),
      ].join(' '),
    });
  }

  const quizzes = await getCollection('quizzes', ({ data }) => !data.entwurf);
  for (const e of quizzes) {
    eintraege.push({
      t: e.data.titel,
      u: `/quizzes/${e.id}`,
      b: 'Diagnosefrage',
      s: kuerzen(e.data.didaktischerKontext),
      kl: klassenZahlen(e.data.klassenstufe),
      // Fragetexte mitindizieren: So findet man ein Quiz auch über die Aufgabe darin.
      k: [e.data.thema, `Klasse ${e.data.klassenstufe.join(' ')}`, ...e.data.fragen.map((f) => klartext(f.frage))].join(' '),
    });
  }

  const themen = await getCollection('themen', ({ data }) => !data.entwurf);
  for (const e of themen) {
    const slug = slugify(e.data.thema);
    eintraege.push({
      t: e.data.titel,
      u: `/themen/${slug}/`,
      b: 'Thema',
      s: kuerzen(e.data.einfuehrung),
      kl: BAND_KLASSEN[e.data.klassenstufeBand],
      k: [e.data.klassenstufenAnzeige, ...(e.data.blogTags ?? [])].join(' '),
    });
    for (const fv of e.data.fehlvorstellungen) {
      eintraege.push({
        t: klartext(fv),
        u: `/fehlvorstellungen#thema-${slug}`,
        b: 'Fehlvorstellung',
        s: `Typische Fehlvorstellung im Thema ${e.data.titel} · ${e.data.klassenstufenAnzeige}`,
        kl: BAND_KLASSEN[e.data.klassenstufeBand],
        k: e.data.thema,
      });
    }
  }

  // Übungsgeneratoren und Whiteboard-Runden. Beide standen bisher in der
  // Sitemap, aber nicht im Suchindex: Google fand sie, die Suche auf der
  // eigenen Seite nicht. Der Slug eines Generators ist zugleich der Themen-Slug.
  const themaNachSlug = new Map(themen.map((t) => [slugify(t.data.thema), t]));

  for (const u of uebungsgeneratoren) {
    const t = themaNachSlug.get(u.slug);
    eintraege.push({
      t: u.titel,
      u: uebungPfad(u),
      b: 'Übungsgenerator',
      s: kuerzen(u.beschreibung),
      kl: t ? BAND_KLASSEN[t.data.klassenstufeBand] : undefined,
      k: [
        'üben übung arbeitsblatt whiteboard generator zufallsaufgaben drucken',
        t?.data.thema ?? '',
        t?.data.titel ?? '',
        t?.data.klassenstufenAnzeige ?? '',
        ...(t?.data.unterthemenBloecke ?? []).flatMap((b) => [b.titel, ...b.punkte]),
      ].join(' '),
    });
  }

  for (const t of themen) {
    const aufgaben = t.data.whiteboardAufgaben ?? [];
    if (aufgaben.length === 0) continue;
    const slug = slugify(t.data.thema);
    eintraege.push({
      t: `Whiteboard-Runde: ${t.data.titel}`,
      u: `/themen/${slug}/whiteboard`,
      b: 'Whiteboard-Runde',
      kl: BAND_KLASSEN[t.data.klassenstufeBand],
      s: `${aufgaben.length} Aufgaben zum Projizieren – Klick für Klick: Aufgabe, Lösung, nächste Aufgabe.`,
      // Die Fragen mitindizieren: So findet man die Runde auch über eine Aufgabe darin.
      k: [
        'mini-whiteboard runde projizieren beamer',
        t.data.thema,
        t.data.klassenstufenAnzeige,
        ...aufgaben.map((a) => klartext(a.frage)),
      ].join(' '),
    });
  }

  for (const w of werkzeuge) {
    eintraege.push({
      t: w.titel,
      u: werkzeugPfad(w),
      b: 'Werkzeug',
      s: w.kurz,
      k: [w.kategorie, w.rolle, w.medium, w.stufe, ...w.schlagwoerter].join(' '),
    });
  }

  for (const m of methoden) {
    eintraege.push({
      t: m.name,
      u: `/methoden#${m.slug}`,
      b: 'Methode',
      s: m.kurz,
      k: [m.feld, m.dauer, klartext(m.wofuer)].join(' '),
    });
  }

  for (const p of kiPrompts) {
    eintraege.push({
      t: p.titel,
      u: `/ki#${p.slug}`,
      b: 'KI-Prompt',
      s: p.zweck,
      k: [p.feld, 'prompt ki chatgpt', p.prompt.slice(0, 260)].join(' '),
    });
  }

  // Der Webserver leitet Seitenadressen ohne Schrägstrich am Ende erst um.
  // Treffer zeigen deshalb gleich auf die endgültige Adresse; Dateien
  // (…/timer.html) und Anker bleiben, wie sie sind.
  for (const e of eintraege) e.u = mitSchraegstrich(e.u);
  return eintraege;
}

/** `/stunden/x` → `/stunden/x/`, `/ki#prompt` → `/ki/#prompt`; Dateien unverändert. */
export function mitSchraegstrich(u: string): string {
  const m = /^(\/[^?#]*)([?#].*)?$/.exec(u);
  if (!m) return u;
  const [, pfad, rest = ''] = m;
  if (pfad.endsWith('/') || /\.[a-z0-9]+$/i.test(pfad)) return u;
  return `${pfad}/${rest}`;
}
