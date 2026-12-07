import { describe, expect, it } from 'vitest';
import { mitBruechen } from './formel';

describe('mitBruechen', () => {
  it('setzt einfache Brüche gestapelt', () => {
    const html = mitBruechen('Was ist 1/2 + 1/3?');
    expect(html.match(/class="mu-bruch"/g)).toHaveLength(2);
    expect(html).toContain('aria-label="1 durch 3"');
  });

  it('nimmt das folgende Satzzeichen mit in den Umbruchschutz', () => {
    expect(mitBruechen('6/8?')).toMatch(/<\/span><\/span>\?<\/span>$/);
  });

  it('lässt Termbrüche, Daten und Text ohne Bruch in Ruhe', () => {
    expect(mitBruechen('x/(x−2) = 2/(x−2)')).not.toContain('mu-bruch');
    expect(mitBruechen('am 12/11/2026')).not.toContain('mu-bruch');
    expect(mitBruechen('Drei Äpfel.')).toBe('Drei Äpfel.');
  });

  it('maskiert HTML im Eingangstext', () => {
    expect(mitBruechen('a < b & 1/2')).toContain('a &lt; b &amp; ');
  });
});

import { mitFormelsatz } from './formel';

describe('mitFormelsatz', () => {
  it('setzt Hochzahlen und lässt den Rest wie mitBruechen', () => {
    expect(mitFormelsatz('(a + b)² = a² + 2ab + b²')).toBe(
      '(a + b)<span class="mu-hoch">2</span> = a<span class="mu-hoch">2</span> + 2ab + b<span class="mu-hoch">2</span>',
    );
    expect(mitFormelsatz('x³ und 1/2')).toContain('x<span class="mu-hoch">3</span>');
    expect(mitFormelsatz('x³ und 1/2')).toContain('mu-bruch');
  });
});
