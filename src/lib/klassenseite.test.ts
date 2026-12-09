import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { ALPHABET, BAUSTEIN_NAME, KENNUNG, codeLesen, istCode } from './klassenseite';
// Der Dienst (klassenseite/kern.mjs) prüft dieselben Dinge. Beide Seiten
// müssen übereinstimmen, sonst nimmt der Dienst an, was die Seite nicht zeigt.
import * as kern from '../../klassenseite/kern.mjs';

describe('Klassenseite', () => {
  it('Seite und Dienst kennen dieselben Bausteine und dasselbe Alphabet', () => {
    expect(Object.keys(BAUSTEIN_NAME).sort()).toEqual([...kern.ARTEN].sort());
    expect(ALPHABET).toBe(kern.ALPHABET);
  });

  it('jede Diagnosefrage und jede Aufgabenfolge hat eine Kennung, die der Dienst annimmt', () => {
    const wurzel = path.join(process.cwd(), 'src/content');
    const namen = [
      ...fs.readdirSync(path.join(wurzel, 'quizzes')),
      ...fs.readdirSync(path.join(wurzel, 'aufgaben')),
      ...fs.readdirSync(path.join(wurzel, 'themen')),
    ].map((n) => n.replace(/\.(json|mdx?)$/, ''));
    const abgelehnt = namen.filter((n) => !KENNUNG.test(n));
    expect(abgelehnt).toEqual([]);
    for (const n of namen) expect(kern.pruefeSeite({ thema: n, bausteine: [{ art: 'diagnose', kennung: n }] }).ok).toBe(true);
  });

  it('liest getippte Codes großzügig, aber nur aus dem Alphabet', () => {
    expect(codeLesen(' 7b4q ')).toBe('7B4Q');
    expect(codeLesen('7b-4q')).toBe('7B4Q');
    expect(istCode('7B4Q')).toBe(true);
    expect(istCode('AB1O')).toBe(false);
    expect(istCode('ABC')).toBe(false);
  });
});
