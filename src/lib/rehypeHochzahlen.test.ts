import { describe, it, expect } from 'vitest';
import type { Root } from 'hast';
import { rehypeHochzahlen } from './rehypeHochzahlen';

const absatz = (kinder: any[]): Root => ({
  type: 'root',
  children: [{ type: 'element', tagName: 'p', properties: {}, children: kinder }],
});

describe('rehypeHochzahlen', () => {
  it('setzt ² und ³ im Fließtext als Hochzahl', () => {
    const baum = absatz([{ type: 'text', value: 'a² + b³!' }]);
    rehypeHochzahlen()(baum);
    const p = baum.children[0] as any;
    expect(p.children.map((k: any) => (k.type === 'text' ? k.value : `[${k.children[0].value}]`)).join('')).toBe('a[2] + b[3]!');
    expect(p.children[1].properties.className).toEqual(['mu-hoch']);
  });

  it('lässt Code und KaTeX in Ruhe', () => {
    const baum: Root = {
      type: 'root',
      children: [
        { type: 'element', tagName: 'code', properties: {}, children: [{ type: 'text', value: 'x²' }] },
        { type: 'element', tagName: 'span', properties: { className: ['katex'] }, children: [{ type: 'text', value: 'x²' }] },
      ],
    };
    rehypeHochzahlen()(baum);
    expect((baum.children[0] as any).children[0].value).toBe('x²');
    expect((baum.children[1] as any).children[0].value).toBe('x²');
  });
});
