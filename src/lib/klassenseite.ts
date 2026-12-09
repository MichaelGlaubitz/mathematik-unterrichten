/**
 * Klassenseite: was Baukasten (Startseite) und Schülerseite (/k/) teilen.
 *
 * Eine Lehrkraft wählt Thema und Bausteine; der Dienst (klassenseite/ im
 * Projekt, ein Cloudflare Worker) speichert davon nur die Kennungen und gibt
 * einen vierstelligen Code zurück. Die Schülerseite holt mit dem Code die
 * Kennungen und mit dem Thema die Inhalte aus /k/daten/<thema>.json, das zur
 * Bauzeit entsteht. Kein Inhalt liegt also auf dem Dienst, und keine Antwort
 * der Schüler verlässt ihr Gerät.
 */

export type BausteinArt = 'einstieg' | 'diagnose' | 'aufgaben' | 'uebung' | 'exit';
export interface Baustein {
  art: BausteinArt;
  kennung?: string;
  loesung?: boolean;
}
export interface Seite {
  thema: string;
  kurzname: string;
  bausteine: Baustein[];
}

/** Wie der Baustein auf der Schülerseite heißt. */
export const BAUSTEIN_NAME: Record<BausteinArt, string> = {
  einstieg: 'Zum Einstieg',
  diagnose: 'Teste dich',
  aufgaben: 'Aufgaben',
  uebung: 'Üben',
  exit: 'Zum Schluss',
};

/** Wie der Baustein im Baukasten heißt. */
export const BAUSTEIN_LEHRKRAFT: Record<BausteinArt, string> = {
  einstieg: 'Einstiegsfrage',
  diagnose: 'Diagnosefrage',
  aufgaben: 'Aufgabenfolge',
  uebung: 'Übungsgenerator',
  exit: 'Exit-Ticket',
};

export const HALTBAR_TAGE = 3;
export const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const KENNUNG = /^[a-z0-9][a-z0-9-]{0,79}$/;

export const codeLesen = (roh: string) =>
  String(roh ?? '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
export const istCode = (c: string) => c.length === 4 && [...c].every((z) => ALPHABET.includes(z));

/**
 * Adresse des Dienstes. Im Netz steht sie in PUBLIC_KLASSENSEITE_URL. Ohne
 * diese Angabe nimmt die Seite den Node-Zwilling auf demselben Rechner
 * (klassenseite/lokal.mjs, Port 8741) – aber nur, wenn sie selbst lokal oder
 * im Heimnetz läuft. Im Netz ohne Angabe gibt es keinen Dienst.
 */
export function dienstAdresse(ort: Location = location): string | null {
  const fest = import.meta.env.PUBLIC_KLASSENSEITE_URL as string | undefined;
  if (fest) return fest.replace(/\/$/, '');
  const h = ort.hostname;
  const lokal =
    h === 'localhost' || h === '127.0.0.1' || h === '[::1]' || /^192\.168\./.test(h) || /^10\./.test(h) || /^172\.(1[6-9]|2\d|3[01])\./.test(h);
  return lokal ? `http://${h}:8741` : null;
}

/** Die Adresse, die der QR-Code trägt. Der Code steht hinter #, damit er
 *  nicht in den Protokollen des Webservers landet. */
export const schuelerAdresse = (code: string, ort: Location = location) => `${ort.origin}/k/#${code}`;

/** „Sa, 12.12., 10:30“ */
export function ablaufText(ms: number): string {
  const d = new Date(ms);
  const tag = d.toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' });
  const zeit = d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  return `${tag}, ${zeit} Uhr`;
}
