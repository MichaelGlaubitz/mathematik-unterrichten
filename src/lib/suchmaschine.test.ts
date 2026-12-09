import { describe, expect, it } from 'vitest';
import { baueSuchmaschine, falten, klassenLesen, stamm, type Eintrag } from './suchmaschine';

const index: Eintrag[] = [
  { t: 'Bruchrechnung', u: '/themen#thema-bruchrechnung', b: 'Thema', s: 'Brüche verstehen, kürzen, addieren.', kl: [5, 6] },
  { t: 'Bruchaddition: Warum nicht zwei Fünftel?', u: '/stunden/bruchaddition', b: 'Stundenverlauf', s: 'Gleichnamig machen mit Bildern.', k: 'Bruchrechnung Klasse 6', kl: [6] },
  { t: 'Brüche und gemischte Zahlen', u: '/aufgaben/brueche', b: 'Aufgabe', s: 'Aufgabenfolge zu gemischten Zahlen.', kl: [6, 7] },
  { t: 'Bruchterme kürzen', u: '/aufgaben/bruchterme', b: 'Aufgabe', s: 'Algebraische Brüche.', kl: [8, 9] },
  { t: 'Quadratische Funktionen: Scheitelform', u: '/stunden/scheitel', b: 'Stundenverlauf', s: 'Was die Scheitelform verrät.', kl: [9] },
  { t: 'Pythagoras: Welche Seite ist die Hypotenuse?', u: '/stunden/pythagoras', b: 'Stundenverlauf', s: 'Erst die Hypotenuse finden.', kl: [9] },
  { t: 'Stochastik', u: '/themen#thema-stochastik', b: 'Thema', s: 'Zufall und Wahrscheinlichkeit.', kl: [7, 8] },
  { t: 'Unterrichts-Timer', u: '/werkzeuge/timer.html', b: 'Werkzeug', s: 'Phasen groß projizieren.' },
  { t: 'Exit-Ticket', u: '/werkzeuge/exit-ticket.html', b: 'Werkzeug', s: 'Drei Fragen am Stundenende.' },
  { t: 'Zähler und Nenner vertauscht', u: '/fehlvorstellungen#thema-bruchrechnung', b: 'Fehlvorstellung', s: 'Typisch.', k: 'Bruchrechnung', kl: [5, 6] },
  { t: 'Nenner addiert', u: '/fehlvorstellungen#thema-bruchrechnung', b: 'Fehlvorstellung', s: 'Typisch.', k: 'Bruchrechnung', kl: [5, 6] },
  { t: 'Bruchaddition: typische Fehler', u: '/quizzes/bruchaddition', b: 'Diagnosefrage', s: 'Vier Antworten, drei Denkfehler.', kl: [6] },
];

const maschine = baueSuchmaschine(index);
const urls = (q: string) => maschine.suchen(q).treffer.map((t) => t.e.u);

describe('falten und Stämme', () => {
  it('faltet Umlaute auf den Grundvokal, damit „Bruch“ auch „Brüche“ trifft', () => {
    expect(falten('Brüche')).toBe('bruche');
    expect(falten('Größer')).toBe('grosser');
  });
  it('behält das Dezimalkomma', () => {
    expect(falten('0,75 oder 0,8?')).toBe('0,75 oder 0,8');
  });
  it('kürzt typische Endungen', () => {
    expect(stamm('gleichungen')).toBe('gleich');
    expect(stamm('bruch')).toBe('bruch');
  });
});

describe('Klassenstufen lesen', () => {
  it.each([
    ['Klasse 7 Brüche', [7], 'bruche'],
    ['Bruch Kl. 9/10', [9, 10], 'bruch'],
    ['7b Prozent', [7], 'prozent'],
    ['6. Klasse Bruch', [6], 'bruch'],
    ['Oberstufe Logarithmus', [11, 12, 13], 'logarithmus'],
    ['x hoch 2b', [], 'x hoch 2b'],
  ])('%s', (anfrage, klassen, rest) => {
    const r = klassenLesen(anfrage);
    expect(r.klassen).toEqual(klassen);
    expect(r.rest).toBe(rest);
  });
});

describe('Suchen', () => {
  it('findet Brüche über „Bruch“ und zeigt Stunde und Thema vor Fehlvorstellungen', () => {
    const u = urls('Bruch');
    expect(u).toContain('/aufgaben/brueche');
    expect(u.indexOf('/themen#thema-bruchrechnung')).toBeLessThan(u.indexOf('/fehlvorstellungen#thema-bruchrechnung'));
  });

  it('zeigt mehrere Einträge mit derselben Adresse nur einmal', () => {
    expect(urls('Nenner').filter((u) => u.startsWith('/fehlvorstellungen')).length).toBe(1);
  });

  it('filtert nach Klasse: Klasse 9 + Bruch zeigt Bruchterme, nicht die Bruchrechnung der 6', () => {
    const u = urls('Bruch Klasse 9');
    expect(u).toContain('/aufgaben/bruchterme');
    expect(u).not.toContain('/stunden/bruchaddition');
  });

  it('nur eine Klasse: geordnete Liste dieser Stufe, ohne stufenlose Werkzeuge', () => {
    const r = maschine.suchen('Klasse 6');
    expect(r.klassen).toEqual([6]);
    expect(r.treffer[0].e.b).toBe('Thema');
    expect(r.treffer.some((t) => t.e.b === 'Werkzeug')).toBe(false);
  });

  it('Absichtswort „Stunde“ hebt Stundenverläufe nach vorn, ohne Pflichtwort zu sein', () => {
    const r = maschine.suchen('Stunde Bruch');
    expect(r.absicht).toBe('Stundenverlauf');
    expect(r.treffer[0].e.u).toBe('/stunden/bruchaddition');
  });

  it('„Test“ führt zur Diagnosefrage', () => {
    expect(urls('Test Bruchaddition')[0]).toBe('/quizzes/bruchaddition');
  });

  it('Synonyme: „Parabel“ findet die quadratischen Funktionen, „Zufall“ die Stochastik', () => {
    expect(urls('Parabel')).toContain('/stunden/scheitel');
    expect(urls('Würfel Zufall')).toContain('/themen#thema-stochastik');
  });

  it('korrigiert einen Tippfehler', () => {
    const r = maschine.suchen('Hypothenuse');
    expect(r.korrigiert).toEqual([['hypothenuse', 'hypotenuse']]);
    expect(r.treffer[0].e.u).toBe('/stunden/pythagoras');
  });

  it('meldet bekannte Lücken statt nur „nichts gefunden“', () => {
    const r = maschine.suchen('Ableitung');
    expect(r.modus).toBe('leer');
    expect(r.luecke).toMatch(/Analysis/);
  });

  it('Fragen in ganzen Sätzen: Füllwörter stören nicht', () => {
    expect(urls('Wie erkläre ich die Hypotenuse?')).toContain('/stunden/pythagoras');
  });

  it('leere Anfrage liefert nichts', () => {
    expect(maschine.suchen('  ').modus).toBe('ohne-anfrage');
  });
});
