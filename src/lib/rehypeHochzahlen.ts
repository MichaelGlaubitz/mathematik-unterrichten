import type { Root, Element, Parent, Text } from 'hast';

/**
 * Setzt die fertigen Zeichen ² und ³ im Fließtext als echte Hochzahl
 * (<span class="mu-hoch">), wie mitFormelsatz() in src/lib/formel.ts.
 *
 * In der Libre Baskerville sind ² und ³ so klein und hoch, dass „a²“ wie
 * „a˙“ aussieht. Code, Formelsatz (KaTeX) und SVG bleiben unberührt.
 */
const AUSLASSEN = new Set(['code', 'pre', 'script', 'style', 'svg', 'math']);

function istKatex(el: Element) {
  const klassen = el.properties?.className;
  return Array.isArray(klassen) && klassen.some((k) => String(k).startsWith('katex'));
}

export function teileHochzahlen(text: string): Array<Text | Element> {
  const teile: Array<Text | Element> = [];
  let rest = '';
  for (const z of text) {
    if (z === '²' || z === '³') {
      if (rest) teile.push({ type: 'text', value: rest });
      rest = '';
      teile.push({
        type: 'element',
        tagName: 'span',
        properties: { className: ['mu-hoch'] },
        children: [{ type: 'text', value: z === '²' ? '2' : '3' }],
      });
    } else rest += z;
  }
  if (rest) teile.push({ type: 'text', value: rest });
  return teile;
}

export function rehypeHochzahlen() {
  return (baum: Root) => {
    const gehe = (knoten: Parent) => {
      const neu: Parent['children'] = [];
      for (const kind of knoten.children) {
        if (kind.type === 'text' && /[²³]/.test(kind.value)) {
          neu.push(...teileHochzahlen(kind.value));
          continue;
        }
        if (kind.type === 'element' && !AUSLASSEN.has(kind.tagName) && !istKatex(kind)) {
          gehe(kind as unknown as Parent);
        }
        neu.push(kind);
      }
      knoten.children = neu;
    };
    gehe(baum as unknown as Parent);
  };
}
