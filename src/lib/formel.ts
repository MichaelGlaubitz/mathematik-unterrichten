/**
 * Kleine Brüche wie „1/2“ in Fließtext als gestapelten Bruch setzen.
 *
 * Bewusst eng gefasst: Nur Zahl/Zahl wird umgesetzt, und nur, wenn davor und
 * danach keine Ziffer, kein Buchstabe und kein Schrägstrich steht. Termbrüche
 * wie „x/(x−2)“ und Daten wie „12/11/2026“ bleiben deshalb unberührt.
 * Achtung: „Klasse 5/6“ würde gesetzt – die Funktion gehört nur an Aufgaben-
 * und Antworttexte, nicht an Kopfzeilen mit Klassenstufen.
 */

const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const BRUCH = /(^|[^\p{L}\d/])(\d{1,3})\/(\d{1,3})(?![\p{L}\d/])([?!.,:;)]*)/gu;

export function mitBruechen(text: string): string {
  return escape(text).replace(
    BRUCH,
    (_, vor: string, z: string, n: string, satzzeichen: string) =>
      // Das folgende Satzzeichen klebt am Bruch, sonst bricht es allein um.
      `${vor}<span class="whitespace-nowrap"><span class="mu-bruch" role="math" aria-label="${z} durch ${n}"><span>${z}</span><span>${n}</span></span>${satzzeichen}</span>`,
  );
}

/**
 * Wie mitBruechen, setzt zusätzlich ² und ³ als echte Hochzahl. In der
 * Baskerville sind die fertigen Zeichen so klein, dass a² wie a˙ aussieht.
 */
export function mitFormelsatz(text: string): string {
  return mitBruechen(text).replace(/([²³])/g, (z) => `<span class="mu-hoch">${z === '²' ? '2' : '3'}</span>`);
}
