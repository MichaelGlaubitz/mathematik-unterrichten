/**
 * Fotos der Seite – einzige Quelle der Wahrheit für Datei, Herkunft und Legende.
 *
 * Die Bilder sind mit KI erzeugt (fal.ai, Modell Nano Banana 2.1) und werden
 * unter jeder Legende als solche gekennzeichnet. Die Dateien liegen unter
 * public/bilder/ in zwei Breiten: <name>-2400.jpg und <name>-1200.jpg.
 * Prompts und Herkunft in public/bilder/QUELLEN.md.
 */

export type Bild = {
  src: string;
  srcset: string;
  breite: number;
  hoehe: number;
  alt: string;
  /** Fetter Einstieg der Legende, zwei, drei Wörter. */
  legendeEinstieg: string;
  /** Was man dem Bild nicht ansieht. */
  legende: string;
  /** Herkunftszeile unter der Legende. */
  quelle: string;
  /** CSS object-position, falls der Ausschnitt verschoben werden soll. */
  ausschnitt?: string;
};

const datei = (name: string) => ({
  src: `/bilder/${name}-2400.jpg`,
  srcset: `/bilder/${name}-1200.jpg 1200w, /bilder/${name}-2400.jpg 2400w`,
});

export type BildSchluessel =
  | 'tafel'
  | 'sonnenblume'
  | 'nautilus'
  | 'zirkel'
  | 'bibliothek'
  | 'klassenzimmer'
  | 'kreide';

/** Fehlt ein Eintrag, zeigt der Bildband einfach Nacht. */
const KI = 'Bild: KI-generiert (Nano Banana 2.1 über fal.ai)';
const mass = { breite: 2400, hoehe: 1340 };

export const bilder: Partial<Record<BildSchluessel, Bild>> = {
  tafel: {
    ...datei('tafel'), ...mass,
    alt: 'Eine fast leer gewischte Schultafel im Streiflicht, Reste eines Kreises mit Zirkelbögen, auf der Ablage Kreide und Schwamm.',
    legendeEinstieg: 'Halb weggewischt.',
    legende: 'Was an der Tafel stand, ist am nächsten Tag fort. Die Denkwege, die die Klasse dabei gegangen ist, bleiben – und genau die sucht diese Seite.',
    quelle: KI,
    ausschnitt: '70% 50%',
  },
  sonnenblume: {
    ...datei('sonnenblume'), ...mass,
    alt: 'Der Kopf einer verblühten Sonnenblume vor schwarzem Grund, die Kerne in ineinandergreifenden Spiralen.',
    legendeEinstieg: 'Kein Zufall.',
    legende: 'Jeder neue Kern sitzt um den goldenen Winkel von rund 137,5° gedreht. Zählt man die Spiralen, findet man Fibonacci-Zahlen, häufig 34 und 55.',
    quelle: KI,
    ausschnitt: '30% 50%',
  },
  nautilus: {
    ...datei('nautilus'), ...mass,
    alt: 'Ein aufgeschnittenes Nautilusgehäuse mit spiralförmigen Kammern auf einer Schieferplatte.',
    legendeEinstieg: 'Kammer um Kammer.',
    legende: 'Das Perlboot baut beim Wachsen immer größere, ähnliche Kammern an. Seine Spirale ist annähernd logarithmisch – mit dem goldenen Schnitt, den man ihr gern nachsagt, hat sie nichts zu tun.',
    quelle: KI,
    ausschnitt: '65% 50%',
  },
  zirkel: {
    ...datei('zirkel'), ...mass,
    alt: 'Ein Messingzirkel auf cremefarbenem Papier mit Kreis und Konstruktionsbögen, daneben Lineal und Tintenfass.',
    legendeEinstieg: 'Zwei Bögen, ein Schnittpunkt.',
    legende: 'Mit Zirkel und Lineal allein lässt sich ein beliebiger Winkel nicht dritteln. Bewiesen hat das Pierre Wantzel 1837 – nach über zweitausend Jahren Versuchen.',
    quelle: KI,
    ausschnitt: '70% 50%',
  },
  bibliothek: {
    ...datei('bibliothek'), ...mass,
    alt: 'Ein dunkler Lesesaal mit hohen Bücherregalen, auf einem langen Tisch eine brennende Lampe und aufgeschlagene Bücher.',
    legendeEinstieg: 'Nach der Korrektur.',
    legende: 'Die meisten Unterrichtsideen entstehen nicht in der Stunde, sondern am Schreibtisch danach. Die Beiträge hier sind solche Abende, aufgeschrieben.',
    quelle: KI,
    ausschnitt: '75% 50%',
  },
  klassenzimmer: {
    ...datei('klassenzimmer'), ...mass,
    alt: 'Ein leeres altes Klassenzimmer im Abendlicht, Holzbänke, lange Fensterschatten, hinten eine gewischte Tafel.',
    legendeEinstieg: 'Nach der letzten Stunde.',
    legende: 'Die Tafel ist gewischt, die Fragen sind geblieben. Die Stundenverläufe hier sind für den nächsten Morgen gedacht.',
    quelle: KI,
    ausschnitt: '70% 50%',
  },
  kreide: {
    ...datei('kreide'), ...mass,
    alt: 'Zerbrochene weiße und rote Kreidestücke in Kreidestaub auf der Ablage einer dunklen Tafel.',
    legendeEinstieg: 'Zerbrochen ist nicht falsch.',
    legende: 'Wer einen Fehler macht, wendet meist eine Regel an, die anderswo stimmt. Darum lohnt es, den Fehler ernst zu nehmen, statt ihn nur anzustreichen.',
    quelle: KI,
    ausschnitt: '70% 50%',
  },
};

export { datei };
