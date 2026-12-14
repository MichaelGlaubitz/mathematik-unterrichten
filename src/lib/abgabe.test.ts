import { describe, expect, it } from 'vitest';
import { abgabeCode, abgabenLesen, codeZeilen, pruefen, pruefzahl, antwortSchluessel, type Abgabe } from './abgabe';

const beispiel: Abgabe = {
  v: 1,
  c: '6WH6',
  th: 'negative-zahlen',
  n: 'Lena M.',
  z: 1765357260000,
  p: [
    { a: 'e', w: 1 },
    { a: 'd', k: 'negative-zahlen-diagnose', f: [0, 2, null] },
    { a: 'f', k: 'negative-zahlen-die-drei-minus', z: { '1': ['r', '3'], '2': ['k', '2'], '18': ['u', '8'] }, t: { '1|1|2': 'Weil man über die Null läuft.', 'n|0': 'Das Ergebnis wird größer – „immer“ um eins.' } },
    { a: 'x', t: ['Minus mal Minus gibt Plus, weil …', ''] },
  ],
};

describe('Abgabe-Code', () => {
  it('kommt unverändert wieder heraus', async () => {
    const code = await abgabeCode(beispiel);
    expect(code).toMatch(/^MU1\.[A-Za-z0-9_-]+\.[0-9a-f]{8}$/);
    const [g] = await abgabenLesen(`Abgabe von Lena\n\n${codeZeilen(code)}\n`);
    expect(g).toMatchObject({ ok: true, abgabe: beispiel });
  });

  it('übersteht Mailzitat, Einrückung und Umbruch', async () => {
    const code = codeZeilen(await abgabeCode(beispiel), 20);
    const zitiert = code.split('\n').map((z) => `> ${z}`).join('\n');
    const [g] = await abgabenLesen(`Am Mittwoch schrieb Lena:\n${zitiert}\n> Viele Grüße`);
    expect(g.ok).toBe(true);
  });

  it('liest mehrere Abgaben aus einem Text', async () => {
    const zweite = { ...beispiel, n: 'Tom K.' };
    const text = `${await abgabeCode(beispiel)}\n\n---\n\n${await abgabeCode(zweite)}`;
    const g = await abgabenLesen(text);
    expect(g.map((x) => x.ok && x.abgabe.n)).toEqual(['Lena M.', 'Tom K.']);
  });

  it('erkennt einen veränderten Code', async () => {
    const code = await abgabeCode(beispiel);
    const [, koerper, pz] = code.split('.');
    const anders = `MU1.${koerper.slice(0, 10)}${koerper[10] === 'A' ? 'B' : 'A'}${koerper.slice(11)}.${pz}`;
    const [g] = await abgabenLesen(anders);
    expect(g.ok).toBe(false);
  });

  it('liest auch die ungepackte Form', async () => {
    const json = JSON.stringify(beispiel);
    const roh = Buffer.from(json, 'utf8').toString('base64url');
    const [g] = await abgabenLesen(`MU0.${roh}.${pruefzahl(json)}`);
    expect(g).toMatchObject({ ok: true, abgabe: beispiel });
  });
});

describe('pruefen', () => {
  it('lehnt fremde Formen ab', () => {
    expect(pruefen(beispiel)).not.toBeNull();
    expect(pruefen({ ...beispiel, v: 2 })).toBeNull();
    expect(pruefen({ ...beispiel, c: '<b>' })).toBeNull();
    expect(pruefen({ ...beispiel, th: '../x' })).toBeNull();
    expect(pruefen({ ...beispiel, n: 'x'.repeat(200) })).toBeNull();
    expect(pruefen({ ...beispiel, p: [{ a: 'f', k: 'x', z: { '1': ['?', '3'] }, t: {} }] })).toBeNull();
    expect(pruefen({ ...beispiel, p: [{ a: 'q' }] })).toBeNull();
  });
});

describe('antwortSchluessel', () => {
  it('kürzt die Kennung weg', () => {
    expect(antwortSchluessel('folge-a|1|1|2', 'folge-a')).toBe('1|1|2');
    expect(antwortSchluessel('folge-a|nachdenken|3', 'folge-a')).toBe('n|3');
  });
});
