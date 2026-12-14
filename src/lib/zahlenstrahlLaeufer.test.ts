import { describe, expect, it } from 'vitest';
import { schritte, erklaerung, rechnungAusTex } from './zahlenstrahlLaeufer';

describe('Zahlenstrahl-Läufer', () => {
  it('landet dort, wo die Rechnung hinführt', () => {
    for (const a of [-7, -1, 0, 3, 8]) for (const b of [-5, -1, 0, 2, 6]) {
      expect(schritte({ a, op: '+', b }).at(-1) ?? a, `${a} + ${b}`).toBe(a + b);
      expect(schritte({ a, op: '-', b }).at(-1) ?? a, `${a} − ${b}`).toBe(a - b);
    }
  });
  it('geht Schritt für Schritt, rückwärts bei negativer Schrittweite', () => {
    expect(schritte({ a: 6, op: '-', b: -3 })).toEqual([7, 8, 9]);
    expect(schritte({ a: 8, op: '-', b: 5 })).toEqual([7, 6, 5, 4, 3]);
  });
  it('erklärt mit echtem Minuszeichen', () => {
    expect(erklaerung({ a: 6, op: '-', b: -3 })).toContain('Die −3 heißt: 3 Schritte rückwärts');
    expect(erklaerung({ a: 6, op: '-', b: -3 })).toContain('Er landet bei 9.');
  });
});

describe('Aufgabe aus TeX', () => {
  it('liest „a ± b“ mit und ohne Klammern', () => {
    expect(rechnungAusTex('$5 - 6$')).toEqual({ a: 5, op: '-', b: 6 });
    expect(rechnungAusTex('$6 - (-1)$')).toEqual({ a: 6, op: '-', b: -1 });
    expect(rechnungAusTex('$(-4) + 9$')).toEqual({ a: -4, op: '+', b: 9 });
    expect(rechnungAusTex('$-5 - (-8)$')).toEqual({ a: -5, op: '-', b: -8 });
  });
  it('lässt alles andere aus', () => {
    for (const t of ['$3 \cdot  (-1)$', '$-5 + 8 - 3$', '$-(3 - 7)$', '$\frac{1}{2} + 1$', '$5 - 99$']) expect(rechnungAusTex(t), t).toBeNull();
  });
});
