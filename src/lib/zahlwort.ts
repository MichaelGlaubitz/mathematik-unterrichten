/** Kleine Zahlen als Wort, für Titel wie „Vierundzwanzig Folgen.“ */
const WOERTER = [
  'null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn',
  'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn', 'zwanzig',
  'einundzwanzig', 'zweiundzwanzig', 'dreiundzwanzig', 'vierundzwanzig', 'fünfundzwanzig',
  'sechsundzwanzig', 'siebenundzwanzig', 'achtundzwanzig', 'neunundzwanzig', 'dreißig',
];

/** „Vierundzwanzig“ – großgeschrieben; ab 31 bleibt es bei Ziffern. */
export function zahlwortGross(n: number): string {
  const w = n === 1 ? 'eine' : WOERTER[n];
  return w ? w.charAt(0).toUpperCase() + w.slice(1) : String(n);
}
