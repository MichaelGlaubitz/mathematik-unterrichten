/**
 * Inhalte für die Klassenseite, je Thema eine Datei: /k/daten/<thema>.json.
 *
 * Alles wird zur Bauzeit gesetzt (KaTeX, Brüche), damit das Schülergerät nur
 * noch HTML einsetzen muss. Lehrertexte (Deutungen der Einstiegsantworten,
 * Kommentare zu den Aufgabenfolgen) kommen nicht hinein.
 */
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import fs from 'node:fs';
import path from 'node:path';
import { leseBlatt } from '../../../lib/arbeitsblatt';
import { gesetzt, gesetzterAbsatz } from '../../../lib/formelsatz';
import { uebungsgeneratoren, uebungPfad } from '../../../lib/uebungsgeneratoren';
import { saetzeTrennen, loesungsWert } from '../../../lib/klassenseitePruefen';
import { FACHBEGRIFFE } from '../../../lib/fachbegriffe';
import { rechnungAusTex } from '../../../lib/zahlenstrahlLaeufer';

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

export async function getStaticPaths() {
  const ohneEntwurf = ({ data }: { data: { entwurf?: boolean } }) => !data.entwurf;
  const [themen, stunden, aufgaben, quizzes] = await Promise.all([
    getCollection('themen', ohneEntwurf),
    getCollection('stunden', ohneEntwurf),
    getCollection('aufgaben', ohneEntwurf),
    getCollection('quizzes', ohneEntwurf),
  ]);

  return themen.map((t) => {
    const slug = slugify(t.data.thema);
    const stunde = stunden.find((s) => s.data.thema === t.data.thema);
    const generator = uebungsgeneratoren.find((g) => g.slug === slug);

    const daten = {
      slug,
      titel: t.data.titel,
      band: t.data.klassenstufeBand,
      einstieg: stunde
        ? {
            frage: gesetzterAbsatz(stunde.data.einstiegsfrage.frage),
            antworten: stunde.data.einstiegsfrage.antworten.map((a) => gesetzterAbsatz(a.text)),
          }
        : null,
      exit: stunde ? stunde.data.exitTicket.map(gesetzterAbsatz) : null,
      diagnose: quizzes
        .filter((q) => q.data.thema === t.data.thema)
        .map((q) => ({
          kennung: q.id,
          titel: q.data.titel,
          fragen: q.data.fragen.map((f) => ({
            frage: gesetzterAbsatz(f.frage),
            kontext: f.kontext ? gesetzt(f.kontext) : null,
            optionen: f.optionen.map((o) => ({ text: gesetzterAbsatz(o.text), korrekt: o.korrekt, erklaerung: gesetzterAbsatz(o.erklaerung) })),
          })),
        })),
      aufgaben: aufgaben
        .filter((a) => a.data.thema === t.data.thema)
        .map((a) => {
          const blatt = leseBlatt(fs.readFileSync(path.join(process.cwd(), 'src/content/aufgaben', a.id), 'utf8'));
          return {
            kennung: a.slug,
            titel: a.data.titel,
            vorbemerkung: blatt.vorbemerkung.map((z) => gesetzterAbsatz(z.replace(/^[-*]\s+/, ''))),
            abschnitte: blatt.abschnitte.map((ab) => ({
              titel: gesetzt(ab.titel),
              teile: ab.teile.map((s) =>
                s.art === 'absatz'
                  ? { art: 'absatz', saetze: saetzeTrennen(s.text).map(gesetzterAbsatz) }
                  : {
                      art: 'tabelle',
                      kopf: s.tabelle.kopf.map(gesetzt),
                      gegebenBis: s.tabelle.gegebenBis,
                      zeilen: s.tabelle.zeilen.map((z) => ({ nummer: z.nummer, gegeben: z.gegeben.map(gesetzt), gesucht: z.gesucht.map(gesetzt), pruef: z.gesucht.map(loesungsWert), rechnung: z.gegeben[0] ? rechnungAusTex(z.gegeben[0]) : null })),
                    }
              ),
            })),
            nachdenken: blatt.reflexionsfragen.map(gesetzterAbsatz),
            anzahl: blatt.anzahl,
          };
        }),
      uebung: generator ? { u: uebungPfad(generator), t: generator.titel } : null,
    };
    // Nur die Fachbegriffe mitschicken, die in diesem Thema wirklich vorkommen.
    const text = JSON.stringify(daten);
    const begriffe = FACHBEGRIFFE.filter((b) => b.formen.some((f) => new RegExp(String.raw`(^|[^\p{L}])${f}([^\p{L}]|$)`, 'u').test(text))).map((b) => ({
      wort: b.wort,
      formen: b.formen,
      html: gesetzterAbsatz(b.erklaerung),
    }));
    return { params: { thema: slug }, props: { daten: { ...daten, begriffe } } };
  });
}

export const GET: APIRoute = ({ props }) =>
  new Response(JSON.stringify(props.daten), { headers: { 'content-type': 'application/json; charset=utf-8' } });
