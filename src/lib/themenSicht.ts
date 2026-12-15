/**
 * Je Thema alles, was es dazu auf der Seite gibt – einmal zusammengestellt,
 * von der Themenübersicht (/themen/) und den Themenseiten (/themen/<slug>/)
 * gelesen. Verknüpft wird über das Feld `thema` der Sammlungen.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import fs from 'node:fs';
import path from 'node:path';
import { themaSlug, materialZuThema } from './material';

export const BAENDER = [
  { band: '5/6', label: 'Klasse 5–6', anker: 'klasse-5-6' },
  { band: '7/8', label: 'Klasse 7–8', anker: 'klasse-7-8' },
  { band: '9/10', label: 'Klasse 9–10', anker: 'klasse-9-10' },
  { band: 'Oberstufe', label: 'Oberstufe', anker: 'oberstufe' },
] as const;

export interface ThemaSicht {
  slug: string;
  href: string;
  titel: string;
  thema: string;
  band: string;
  bandLabel: string;
  klassenstufenAnzeige: string;
  einfuehrung: string;
  /** Erster Satz der Einführung, ohne Auszeichnung. */
  teaser: string;
  fehlvorstellungen: string[];
  whiteboard: { frage: string; loesung: string; abbildungFrage?: string; abbildungLoesung?: string }[];
  unterthemenBloecke?: { titel: string; beschreibung?: string; punkte: string[] }[];
  aufgaben: CollectionEntry<'aufgaben'>[];
  quizzes: CollectionEntry<'quizzes'>[];
  blog: CollectionEntry<'blog'>[];
  stunde?: CollectionEntry<'stunden'>;
  /** /uebung/<slug>/, sofern es zu diesem Thema einen Übungsgenerator gibt. */
  uebung?: string;
  material: ReturnType<typeof materialZuThema>;
}

const ohneEntwurf = ({ data }: { data: { entwurf?: boolean } }) => !data.entwurf;

let zwischenspeicher: Promise<ThemaSicht[]> | null = null;

export function ladeThemen(): Promise<ThemaSicht[]> {
  zwischenspeicher ??= baue();
  return zwischenspeicher;
}

async function baue(): Promise<ThemaSicht[]> {
  const [themen, aufgaben, quizzes, blog, stunden] = await Promise.all([
    getCollection('themen', ohneEntwurf),
    getCollection('aufgaben', ohneEntwurf),
    getCollection('quizzes', ohneEntwurf),
    getCollection('blog', ohneEntwurf),
    getCollection('stunden', ohneEntwurf),
  ]);
  // Bewusst fs statt import.meta.glob: ein Glob zöge die Skripte der Übungsseiten mit.
  const uebungsseiten = new Set(
    fs
      .readdirSync(path.join(process.cwd(), 'src/pages/uebung'))
      .filter((f) => f.endsWith('.astro'))
      .map((f) => f.replace(/\.astro$/, '')),
  );
  const reihe = (band: string) => BAENDER.findIndex((b) => b.band === band);

  return themen
    .slice()
    .sort((a, b) => reihe(a.data.klassenstufeBand) - reihe(b.data.klassenstufeBand) || a.data.ordnung - b.data.ordnung)
    .map((t) => {
      const slug = themaSlug(t.data.thema);
      const zuThema = aufgaben
        .filter((a) => a.data.thema === t.data.thema)
        .sort((a, b) => a.data.titel.localeCompare(b.data.titel, 'de'));
      const tags = new Set(
        [...(t.data.blogTags ?? []), ...zuThema.flatMap((a) => a.data.tags ?? [])].map((x) => x.toLowerCase()),
      );
      return {
        slug,
        href: `/themen/${slug}/`,
        titel: t.data.titel,
        thema: t.data.thema,
        band: t.data.klassenstufeBand,
        bandLabel: BAENDER.find((b) => b.band === t.data.klassenstufeBand)?.label ?? t.data.klassenstufeBand,
        klassenstufenAnzeige: t.data.klassenstufenAnzeige,
        einfuehrung: t.data.einfuehrung,
        teaser: t.data.einfuehrung.split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ„])/)[0].replace(/\*/g, ''),
        fehlvorstellungen: t.data.fehlvorstellungen,
        whiteboard: t.data.whiteboardAufgaben ?? [],
        unterthemenBloecke: t.data.unterthemenBloecke,
        aufgaben: zuThema,
        quizzes: quizzes
          .filter((q) => q.data.thema === t.data.thema)
          .sort((a, b) => a.data.titel.localeCompare(b.data.titel, 'de')),
        blog:
          tags.size === 0
            ? []
            : blog
                .filter((b) => (b.data.tags ?? []).some((tag: string) => tags.has(tag.toLowerCase())))
                .sort((a, b) => b.data.datum.valueOf() - a.data.datum.valueOf()),
        stunde: stunden.find((s) => s.data.thema === t.data.thema),
        uebung: uebungsseiten.has(slug) ? `/uebung/${slug}/` : undefined,
        material: materialZuThema(slug),
      } satisfies ThemaSicht;
    });
}
