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


/**
 * Entschlackte Kopfleiste (12/2026): vier direkte Wege, alles Weitere unter
 * „Mehr“. Die vier folgen dem, was Lehrkräfte hier suchen: ein Thema, eine
 * fertige Stunde, Aufgaben, ein Werkzeug für den Beamer.
 */
export const hauptpunkte: Punkt[] = [
  { href: '/themen/', label: 'Themen' },
  { href: '/stunden/', label: 'Stunden' },
  { href: '/aufgaben/', label: 'Aufgaben' },
  { href: '/werkzeuge/', label: 'Werkzeuge' },
];

export const mehrGruppen: Gruppe[] = [
  {
    label: 'Didaktik',
    punkte: [
      { href: '/konzept/', label: 'Das KLAR-Konzept', hinweis: 'Der Stundenablauf in vier Schritten' },
      { href: '/fehlvorstellungen/', label: 'Fehlvorstellungen', hinweis: 'Katalog mit Gegenmitteln' },
      { href: '/quizzes/', label: 'Diagnostische Fragen', hinweis: 'Jede falsche Antwort ein Denkfehler' },
      { href: '/methoden/', label: 'Methodenkoffer', hinweis: `Methoden in je drei Schritten` },
      { href: '/blog/', label: 'Blog', hinweis: 'Didaktik kurz und praxisnah' },
    ],
  },
  {
    label: 'Außerdem',
    punkte: [
      { href: '/trainer/', label: 'Trainer mit Sokrates', hinweis: 'Üben für die Klasse, Klasse 5 bis Oberstufe' },
      { href: '/material/', label: 'Interaktives Material', hinweis: 'Für iPad und PC' },
      { href: '/ki/', label: 'KI-Prompts', hinweis: 'Erprobt, zum Kopieren' },
      { href: '/ausb/', label: 'Hamelner Seminar', hinweis: 'Handreichungen fürs Referendariat' },
      { href: '/fortbildung/', label: 'Fortbildung', hinweis: 'Für Fachschaften und Seminare' },
      { href: '/ueber/', label: 'Über diese Seite', hinweis: 'Wer hier schreibt' },
    ],
  },
];
