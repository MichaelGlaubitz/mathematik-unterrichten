/**
 * Themen-Signets
 * --------------
 * Jedes der Themen bekommt ein kleines, gezeichnetes Bild – damit die Seite
 * nicht nur aus Text besteht und man ein Thema schon am Bild wiedererkennt.
 *
 * Die Zeichnungen sind deterministisches SVG (viewBox 0 0 120 120) und
 * mathematisch stimmig: Die Parallelen im Strahlensatz-Bild sind parallel,
 * das Pythagoras-Dreieck hat die Seiten 3 · 4 · 5, die binomische Fläche
 * zerfällt wirklich in a², 2ab und b². Sie sind Erkennungszeichen, keine
 * Arbeitsdiagramme – deshalb ohne Achsenbeschriftung und mit aria-hidden.
 *
 * Klassen in den Pfaden:
 *   s  – Strich in der Signetfarbe
 *   a  – Akzent („Rotstift“)
 *   f  – Fläche, zart gefüllt
 *   fa – Fläche im Akzent
 *   t  – Schrift (Serif, kursiv)
 *   d  – gestrichelte Hilfslinie
 */

import { themaSlug } from './material';

export type Band = '5/6' | '7/8' | '9/10' | 'Oberstufe';

/** Achsenkreuz mit Pfeilspitzen in positiver Richtung. */
const achsen = (ox = 24, oy = 96, x0 = ox - 8) => `
  <path class="s" d="M${x0} ${oy}H104M${ox} ${oy + 8}V14"/>
  <path class="s" d="M98 ${oy - 5}l6 5-6 5M${ox - 5} 20l5-6 5 6"/>`;

const zeichnungen: Record<string, string> = {
  bruchrechnung: `
    <rect class="f" x="18" y="30" width="42" height="22" rx="2"/>
    <rect class="s" x="18" y="30" width="84" height="22" rx="2"/>
    <path class="s" d="M60 30v22"/>
    <rect class="fa" x="18" y="68" width="28" height="22" rx="2"/>
    <rect class="s" x="18" y="68" width="84" height="22" rx="2"/>
    <path class="s" d="M46 68v22M74 68v22"/>`,

  dezimalzahlen: `
    <path class="s" d="M14 70H106"/>
    <path class="s" d="M18 60v20M102 60v20"/>
    <path class="s" d="M26.4 64v12M34.8 64v12M43.2 64v12M51.6 64v12M60 60v20M68.4 64v12M76.8 64v12M85.2 64v12M93.6 64v12"/>
    <circle class="fa" cx="43.2" cy="70" r="5"/>
    <text class="t" x="18" y="46" font-size="20">0</text>
    <text class="t" x="94" y="46" font-size="20">1</text>
    <text class="t a-t" x="30" y="104" font-size="18">0,3</text>`,

  'bruch-dezimal-prozent': (() => {
    // Hundertertafel: 25 von 100 Feldern = 1/4 = 0,25 = 25 %
    let s = '';
    for (let i = 0; i < 100; i++) {
      const x = 20 + (i % 10) * 8;
      const y = 20 + Math.floor(i / 10) * 8;
      s += `<rect class="${i < 25 ? 'fa' : 'f'}" x="${x + 0.8}" y="${y + 0.8}" width="6.4" height="6.4" rx="1"/>`;
    }
    return s + `<rect class="s" x="20" y="20" width="80" height="80" rx="2"/>`;
  })(),

  'negative-zahlen': `
    <path class="s" d="M10 78H110"/>
    <path class="s" d="M104 73l6 5-6 5"/>
    <path class="s" d="M20 72v12M32 72v12M44 72v12M56 72v12M80 72v12M92 72v12M104 72v12"/>
    <path class="s" d="M68 66v24" stroke-width="4.5"/>
    <text class="t" x="63" y="108" font-size="16">0</text>
    <path class="a" d="M92 66C86 30 44 30 32 66"/>
    <path class="a" d="M30 56l2 10 8-6"/>`,

  algebra: `
    <rect class="f" x="22" y="30" width="44" height="56" rx="6"/>
    <rect class="s d" x="22" y="30" width="44" height="56" rx="6"/>
    <text class="t" x="33" y="72" font-size="40">x</text>
    <text class="t a-t" x="72" y="68" font-size="26">+3</text>`,

  termumformungen: `
    <text class="t" x="12" y="82" font-size="30">a(b+c)</text>
    <path class="a" d="M22 58C30 30 50 30 56 56"/>
    <path class="a" d="M22 58C34 18 78 18 86 56"/>
    <path class="a" d="M51 52l5 4 2-7M81 52l5 4 2-7"/>`,

  'lineare-gleichungen': `
    <path class="s" d="M60 26V92M44 96h32M60 92l-10 4M60 92l10 4"/>
    <path class="s" d="M20 38H100"/>
    <circle class="s" cx="60" cy="38" r="3.5"/>
    <path class="s" d="M28 38l-10 26M28 38l10 26M92 38l-10 26M92 38l10 26"/>
    <path class="s" d="M14 64h28a14 6 0 0 1-28 0zM78 64h28a14 6 0 0 1-28 0z"/>
    <rect class="fa" x="20" y="50" width="16" height="13" rx="2"/>
    <circle class="f" cx="86" cy="57" r="6"/><circle class="f" cx="98" cy="57" r="6"/>`,

  prozentrechnung: `
    <circle class="f" cx="60" cy="60" r="36"/>
    <path class="fa" d="M60 60L60 24A36 36 0 0 1 94.24 71.12Z"/>
    <circle class="s" cx="60" cy="60" r="36"/>
    <path class="s" d="M60 60V24M60 60L94.24 71.12"/>`,

  stochastik: `
    <g transform="rotate(-12 48 62)">
      <rect class="f" x="22" y="36" width="52" height="52" rx="10"/>
      <rect class="s" x="22" y="36" width="52" height="52" rx="10"/>
      <circle class="dot" cx="35" cy="49" r="4.5"/><circle class="dot" cx="61" cy="49" r="4.5"/>
      <circle class="dot-a" cx="48" cy="62" r="4.5"/>
      <circle class="dot" cx="35" cy="75" r="4.5"/><circle class="dot" cx="61" cy="75" r="4.5"/>
    </g>
    <g transform="rotate(14 88 40)">
      <rect class="f" x="72" y="22" width="32" height="32" rx="7"/>
      <rect class="s" x="72" y="22" width="32" height="32" rx="7"/>
      <circle class="dot" cx="81" cy="31" r="3.5"/><circle class="dot" cx="95" cy="45" r="3.5"/>
    </g>`,

  'lineare-funktionen': `
    ${achsen()}
    <path class="s" d="M24 82L100 25"/>
    <path class="fa" d="M48 64H72V46Z" opacity=".55"/>
    <path class="a" d="M48 64H72V46"/>`,

  'quadratische-funktionen': `
    ${achsen(60, 96, 16)}
    <path class="s" d="M30 22Q60 126 90 22"/>
    <circle class="fa" cx="60" cy="74" r="5"/>`,

  'quadratische-gleichungen': `
    <path class="s" d="M14 66H104M60 104V14"/>
    <path class="s" d="M98 61l6 5-6 5M55 20l5-6 5 6"/>
    <path class="s" d="M24 24Q60 150 96 24"/>
    <circle class="fa" cx="39.2" cy="66" r="5.5"/>
    <circle class="fa" cx="80.8" cy="66" r="5.5"/>`,

  'lineare-gleichungssysteme': `
    ${achsen()}
    <path class="s" d="M24 88L104 32"/>
    <path class="s" d="M30 24L98 90"/>
    <circle class="fa" cx="65.8" cy="58.7" r="6"/>`,

  graphen: `
    ${achsen()}
    <path class="s" d="M24 96L48 50H72L96 86"/>
    <circle class="fa" cx="48" cy="50" r="4.5"/><circle class="fa" cx="72" cy="50" r="4.5"/>`,

  exponentialfunktionen: `
    ${achsen()}
    <path class="s" d="M24 90C56 88 76 74 90 20"/>
    <circle class="fa" cx="24" cy="90" r="4.5"/>`,

  logarithmen: `
    ${achsen()}
    <path class="d" d="M24 96L96 24"/>
    <path class="s faint" d="M30 90C56 88 74 74 86 26"/>
    <path class="a" d="M30 90C32 64 46 46 94 34"/>`,

  pythagoras: `
    <path class="f" d="M46 49V70H25V49Z"/>
    <path class="f" d="M46 70H74V98H46Z"/>
    <path class="fa" d="M74 70L46 49L67 21L95 42Z"/>
    <path class="s" d="M46 49V70H25V49Z"/>
    <path class="s" d="M46 70H74V98H46Z"/>
    <path class="s" d="M74 70L46 49L67 21L95 42Z"/>
    <path class="s" d="M46 63h7v7"/>`,

  strahlensaetze: `
    <path class="s" d="M18 96H108M18 96L100 24"/>
    <path class="a" d="M50 96V67.9M86 96V36.3"/>
    <circle class="dot" cx="18" cy="96" r="4"/>`,

  trigonometrie: `
    <path class="f" d="M20 92H100V36Z"/>
    <path class="s" d="M20 92H100V36Z"/>
    <path class="s" d="M92 92v-8h8"/>
    <path class="a" d="M44 92A24 24 0 0 0 39.7 78.2"/>
    <text class="t a-t" x="48" y="86" font-size="16">α</text>`,

  kreisgeometrie: `
    <circle class="f" cx="60" cy="60" r="38"/>
    <path class="fa" d="M60 60L98 60A38 38 0 0 0 79 27.1Z"/>
    <circle class="s" cx="60" cy="60" r="38"/>
    <path class="s" d="M60 60H98M60 60L79 27.1"/>
    <circle class="dot" cx="60" cy="60" r="3.5"/>`,

  wurzelrechnung: `
    <path class="s" d="M12 70l8-4 12 26 16-74H108"/>
    ${(() => {
      let s = '';
      for (let i = 0; i < 9; i++) {
        const x = 54 + (i % 3) * 16;
        const y = 34 + Math.floor(i / 3) * 16;
        s += `<rect class="${i % 4 === 0 ? 'fa' : 'f'}" x="${x + 1}" y="${y + 1}" width="14" height="14" rx="1.5"/>`;
      }
      return s;
    })()}
    <rect class="s" x="54" y="34" width="48" height="48" rx="2"/>`,

  'binomische-formeln': `
    <rect class="f" x="28" y="28" width="40" height="40"/>
    <rect class="fa" x="68" y="68" width="24" height="24"/>
    <rect class="s" x="28" y="28" width="64" height="64" rx="1"/>
    <path class="s" d="M68 28V92M28 68H92"/>
    <text class="t" x="40" y="54" font-size="15">a²</text>
    <text class="t" x="72" y="85" font-size="13">b²</text>`,

  bruchgleichungen: `
    <path class="s" d="M14 60H104M60 106V14"/>
    <path class="s" d="M98 55l6 5-6 5M55 20l5-6 5 6"/>
    <path class="s" d="M68 18C70 48 80 54 104 56"/>
    <path class="s" d="M52 102C50 72 40 66 16 64"/>
    <path class="a d" d="M60 22V100"/>`,
};

/** Ersatzbild: Geodreieck, falls ein Thema (noch) kein eigenes Signet hat. */
const ersatz = `
  <path class="f" d="M18 90H102L60 34Z"/>
  <path class="s" d="M18 90H102L60 34Z"/>
  <path class="s" d="M60 90V78M42 90v-6M78 90v-6"/>
  <path class="a" d="M48 90A12 12 0 0 1 72 90"/>`;

export function signetSvg(thema: string): string {
  return zeichnungen[themaSlug(thema)] ?? ersatz;
}

export function hatSignet(thema: string): boolean {
  return themaSlug(thema) in zeichnungen;
}

/** Klassenstufe eines Themas – bestimmt die Signetfarbe. */
const bandVon: Record<string, Band> = {
  bruchrechnung: '5/6',
  dezimalzahlen: '5/6',
  'bruch-dezimal-prozent': '5/6',
  algebra: '7/8',
  'lineare-gleichungen': '7/8',
  'negative-zahlen': '7/8',
  prozentrechnung: '7/8',
  stochastik: '7/8',
  exponentialfunktionen: 'Oberstufe',
  logarithmen: 'Oberstufe',
};

export function bandFuer(thema: string): Band {
  return bandVon[themaSlug(thema)] ?? '9/10';
}

export const bandKlasse: Record<Band, string> = {
  '5/6': 'sig-56',
  '7/8': 'sig-78',
  '9/10': 'sig-910',
  Oberstufe: 'sig-os',
};
