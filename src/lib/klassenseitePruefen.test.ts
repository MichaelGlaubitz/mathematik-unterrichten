import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { saetzeTrennen, loesungsWert, eingabeWert, stimmt } from './klassenseitePruefen';
import { leseBlatt } from './arbeitsblatt';

describe('saetzeTrennen', () => {
  it('trennt nach Punkt und Großbuchstaben', () => {
    expect(saetzeTrennen('Nur der Subtrahend wächst. Rechne der Reihe nach und achte darauf, was beim Übergang passiert.')).toEqual([
      'Nur der Subtrahend wächst.',
      'Rechne der Reihe nach und achte darauf, was beim Übergang passiert.',
    ]);
  });
  it('trennt nicht in Formeln, Hervorhebungen und nach Abkürzungen', () => {
    expect(saetzeTrennen('Rechne $3.5 \\cdot 2$. Danach weiter.')).toEqual(['Rechne $3.5 \\cdot 2$.', 'Danach weiter.']);
    expect(saetzeTrennen('*Frage nach Nr. 6:* Was ändert sich?')).toEqual(['*Frage nach Nr. 6:* Was ändert sich?']);
    expect(saetzeTrennen('Zum Beispiel z. B. Brüche. Dann mehr.')).toEqual(['Zum Beispiel z. B. Brüche.', 'Dann mehr.']);
    const frage = '*Frage nach Nr. 12:* Die zweite Zahl wird von Zeile zu Zeile kleiner. Was passiert mit dem Ergebnis?';
    expect(saetzeTrennen(frage)).toEqual([frage]);
    expect(saetzeTrennen('*Hinweis zu Nr. 34: Erst rechnen. Dann addieren.* Danach Ende.')).toEqual(['*Hinweis zu Nr. 34: Erst rechnen. Dann addieren.*', 'Danach Ende.']);
  });
});

describe('loesungsWert', () => {
  const w = (s: string) => loesungsWert(s)?.w ?? null;
  it('liest einzelne Zahlen', () => {
    expect(w('$-4$')).toBe(-4);
    expect(w('$0{,}75$')).toBe(0.75);
    expect(w('$\\frac{3}{5}$')).toBeCloseTo(0.6);
    expect(w('$x = -7$')).toBe(-7);
    expect(w('$2 \\frac{1}{4}$')).toBe(2.25);
    expect(w('$12 \\,\\%$')).toBe(12);
    expect(w('$\\frac{7}{8} = 0{,}875$')).toBe(0.875);
    expect(w('$A \\approx  12{,}6 cm^{2}$')).toBe(12.6);
  });
  it('lässt alles andere ungeprüft', () => {
    for (const s of ['$3x + 2$', 'x = 2 oder x = -2', '$x = 1, y = 2$', '$(2, 3)$', '$x \\neq  3$', '$2\\sqrt{3}$', 'keine Lösung', '$\\frac{1}{2} + \\frac{1}{3}$'])
      expect(loesungsWert(s), s).toBeNull();
  });
  it('kennt gerundete Lösungen', () => {
    const z = loesungsWert('$\\approx 3{,}14$')!;
    expect(stimmt('3,14', z)).toBe(true);
    expect(stimmt('3,1416', z)).toBe(true);
    expect(stimmt('3,2', z)).toBe(false);
  });
});

describe('Eingaben', () => {
  it('liest, was Kinder tippen', () => {
    expect(eingabeWert('−3')).toBe(-3);
    expect(eingabeWert('-3')).toBe(-3);
    expect(eingabeWert('x = -3')).toBe(-3);
    expect(eingabeWert('0,5')).toBe(0.5);
    expect(eingabeWert('2/5')).toBeCloseTo(0.4);
    expect(eingabeWert('2 / 5')).toBeCloseTo(0.4);
    expect(eingabeWert('1 1/2')).toBe(1.5);
    expect(eingabeWert('12 %')).toBe(12);
    expect(eingabeWert('drei')).toBeNull();
  });
  it('vergleicht nach dem Wert', () => {
    const halb = loesungsWert('$\\frac{1}{2}$')!;
    expect(stimmt('1/2', halb)).toBe(true);
    expect(stimmt('2/4', halb)).toBe(true);
    expect(stimmt('0,5', halb)).toBe(true);
    expect(stimmt('1/3', halb)).toBe(false);
    expect(stimmt('?', halb)).toBeNull();
  });
  it('prüft jede Zahl-Lösung der Aufgabenblätter gegen sich selbst', () => {
    const dir = path.join(process.cwd(), 'src/content/aufgaben');
    let geprueft = 0;
    for (const f of fs.readdirSync(dir)) {
      const b = leseBlatt(fs.readFileSync(path.join(dir, f), 'utf8'));
      for (const ab of b.abschnitte) for (const t of ab.teile) if (t.art === 'tabelle')
        for (const z of t.tabelle.zeilen) for (const g of z.gesucht) {
          const ziel = loesungsWert(g);
          if (!ziel) continue;
          geprueft++;
          // So würde ein Kind die Lösung eintippen: TeX-Bruch als a/b, Komma als Komma.
          const getippt = g.replace(/\$/g, '').replace(/\\(?:d)?frac\{(\d+)\}\{(\d+)\}/g, '$1/$2').replace(/\{,\}/g, ',').split(/=|\\approx/).pop()!;
          expect(stimmt(getippt, ziel), `${f}: ${g} ← ${getippt}`).toBe(true);
        }
    }
    expect(geprueft).toBeGreaterThan(300);
  });
});
