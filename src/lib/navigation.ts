/**
 * Die Navigation der ganzen Seite an einer Stelle: Kopfleiste (Header) und
 * Menü der Filmseiten lesen dieselben Gruppen.
 */
import { werkzeuge } from './werkzeuge';

export type Punkt = { href: string; label: string; hinweis?: string };
export type Gruppe = { label: string; punkte: Punkt[] };

export const gruppen: Gruppe[] = [
  {
    label: 'Unterrichten',
    punkte: [
      { href: '/konzept', label: 'Das KLAR-Konzept', hinweis: 'Der Stundenablauf in vier Schritten' },
      { href: '/stunden', label: 'Stundenverläufe', hinweis: 'Fertig geplant, mit Minutenplan' },
      { href: '/methoden', label: 'Methodenkoffer', hinweis: '16 Methoden, je drei Schritte' },
      { href: '/fehlvorstellungen', label: 'Fehlvorstellungen', hinweis: 'Katalog mit Gegenmitteln' },
      { href: '/ausb/', label: 'Hamelner Seminar', hinweis: 'Handreichungen für Referendariat und Seminar' },
    ],
  },
  {
    label: 'Material',
    punkte: [
      { href: '/material', label: 'Interaktives Material', hinweis: 'Für iPad und PC, mit Lehrkraft-PDF' },
      { href: '/themen', label: 'Themen & Übungen', hinweis: 'Klasse 5 bis Oberstufe' },
      { href: '/aufgaben', label: 'Aufgabensammlung', hinweis: 'Aufgabenfolgen mit Kommentar' },
      { href: '/quizzes', label: 'Diagnostische Fragen', hinweis: 'Multiple Choice mit Distraktoren' },
      { href: '/blog', label: 'Blog', hinweis: 'Didaktik kurz und praxisnah' },
    ],
  },
  {
    label: 'Werkzeuge',
    punkte: [
      { href: '/werkzeuge', label: 'Werkzeugkasten', hinweis: `${werkzeuge.length} Werkzeuge, sofort einsetzbar` },
      { href: '/werkzeuge/unterrichts-timer.html', label: 'Unterrichts-Timer', hinweis: 'Phasen groß projizieren' },
      { href: '/werkzeuge/zufalls-gruppen.html', label: 'Zufallsgruppen', hinweis: 'Gruppen ziehen und aufrufen' },
      { href: '/ki', label: 'KI-Prompts', hinweis: 'Erprobt und zum Kopieren' },
    ],
  },
  {
    label: 'Angebot',
    punkte: [
      { href: '/fortbildung', label: 'Fortbildung', hinweis: 'Für Fachschaften und Seminare' },
      { href: '/ueber', label: 'Über diese Seite', hinweis: 'Wer hier schreibt' },
      { href: '/kontakt', label: 'Kontakt', hinweis: 'Nachricht schreiben' },
    ],
  },
];

