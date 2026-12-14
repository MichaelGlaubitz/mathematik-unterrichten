/**
 * Fachbegriffe, die auf der Klassenseite antippbar sind. Ein Kind, das
 * „Subtrahend“ nicht mehr parat hat, tippt das Wort an und bekommt einen Satz
 * und ein Beispiel – ohne die Aufgabe zu verlassen.
 *
 * `formen`: alle Schreibweisen, die im Text vorkommen (Groß/klein, Plural).
 * Erklärungen kurz, in Schülersprache, Beispiele mit $…$ werden zur Bauzeit
 * gesetzt.
 */
export interface Fachbegriff {
  wort: string;
  formen: string[];
  erklaerung: string;
}

export const FACHBEGRIFFE: Fachbegriff[] = [
  { wort: 'Summand', formen: ['Summand', 'Summanden'], erklaerung: 'Eine Zahl, die addiert wird. In $3 + 5$ sind $3$ und $5$ die Summanden.' },
  { wort: 'Summe', formen: ['Summe', 'Summen'], erklaerung: 'Das Ergebnis einer Addition – oder die ganze Plusaufgabe. $3 + 5$ ist eine Summe, ihr Wert ist $8$.' },
  { wort: 'Minuend', formen: ['Minuend', 'Minuenden'], erklaerung: 'Die Zahl, von der abgezogen wird – sie steht vorn. In $5 - 3$ ist $5$ der Minuend.' },
  { wort: 'Subtrahend', formen: ['Subtrahend', 'Subtrahenden'], erklaerung: 'Die Zahl, die abgezogen wird – sie steht hinter dem Minus. In $5 - 3$ ist $3$ der Subtrahend.' },
  { wort: 'Differenz', formen: ['Differenz', 'Differenzen'], erklaerung: 'Das Ergebnis einer Subtraktion – oder die ganze Minusaufgabe. $5 - 3$ ist eine Differenz, ihr Wert ist $2$.' },
  { wort: 'Faktor', formen: ['Faktor', 'Faktoren'], erklaerung: 'Eine Zahl, die multipliziert wird. In $4 \\cdot 7$ sind $4$ und $7$ die Faktoren.' },
  { wort: 'Produkt', formen: ['Produkt', 'Produkte', 'Produkts'], erklaerung: 'Das Ergebnis einer Multiplikation – oder die ganze Malaufgabe. $4 \\cdot 7$ ist ein Produkt, sein Wert ist $28$.' },
  { wort: 'Dividend', formen: ['Dividend', 'Dividenden'], erklaerung: 'Die Zahl, die geteilt wird – sie steht vorn. In $12 : 3$ ist $12$ der Dividend.' },
  { wort: 'Divisor', formen: ['Divisor', 'Divisoren'], erklaerung: 'Die Zahl, durch die geteilt wird. In $12 : 3$ ist $3$ der Divisor.' },
  { wort: 'Quotient', formen: ['Quotient', 'Quotienten'], erklaerung: 'Das Ergebnis einer Division – oder die ganze Geteiltaufgabe. $12 : 3$ ist ein Quotient, sein Wert ist $4$.' },
  { wort: 'Zähler', formen: ['Zähler'], erklaerung: 'Die Zahl über dem Bruchstrich: Sie zählt, wie viele Teile man hat. In $\\frac{3}{4}$ ist $3$ der Zähler.' },
  { wort: 'Nenner', formen: ['Nenner', 'Nennern'], erklaerung: 'Die Zahl unter dem Bruchstrich: Sie nennt, in wie viele gleiche Teile das Ganze zerlegt ist. In $\\frac{3}{4}$ ist $4$ der Nenner.' },
  { wort: 'Hauptnenner', formen: ['Hauptnenner'], erklaerung: 'Der kleinste gemeinsame Nenner zweier Brüche. Für $\\frac{1}{4}$ und $\\frac{1}{6}$ ist es $12$.' },
  { wort: 'Kehrwert', formen: ['Kehrwert', 'Kehrwerte'], erklaerung: 'Zähler und Nenner tauschen den Platz. Der Kehrwert von $\\frac{2}{5}$ ist $\\frac{5}{2}$.' },
  { wort: 'erweitern', formen: ['erweitern', 'Erweitern', 'erweitert', 'erweitere'], erklaerung: 'Zähler und Nenner mit derselben Zahl malnehmen. Der Wert bleibt gleich: $\\frac{1}{2} = \\frac{3}{6}$.' },
  { wort: 'kürzen', formen: ['kürzen', 'Kürzen', 'gekürzt', 'kürze'], erklaerung: 'Zähler und Nenner durch dieselbe Zahl teilen. Der Wert bleibt gleich: $\\frac{6}{8} = \\frac{3}{4}$.' },
  { wort: 'teilerfremd', formen: ['teilerfremd', 'teilerfremde', 'teilerfremden'], erklaerung: 'Zwei Zahlen ohne gemeinsamen Teiler außer $1$. $8$ und $15$ sind teilerfremd.' },
  { wort: 'Vielfaches', formen: ['Vielfaches', 'Vielfache', 'Vielfachen'], erklaerung: 'Eine Zahl aus der Einmaleinsreihe. Die Vielfachen von $4$ sind $4, 8, 12, 16, \\ldots$' },
  { wort: 'Gegenzahl', formen: ['Gegenzahl', 'Gegenzahlen'], erklaerung: 'Dieselbe Zahl mit anderem Vorzeichen, gleich weit von der Null entfernt. Die Gegenzahl von $5$ ist $-5$.' },
  { wort: 'Betrag', formen: ['Betrag', 'Beträge'], erklaerung: 'Der Abstand einer Zahl von der Null, immer ohne Minus. Der Betrag von $-7$ ist $7$.' },
  { wort: 'Vorzeichen', formen: ['Vorzeichen'], erklaerung: 'Das Plus oder Minus direkt vor einer Zahl. Es sagt, auf welcher Seite der Null sie liegt: $-3$.' },
  { wort: 'Rechenzeichen', formen: ['Rechenzeichen'], erklaerung: 'Das Zeichen zwischen zwei Zahlen, das sagt, was zu tun ist: $+$, $-$, $\\cdot$, $:$' },
  { wort: 'Term', formen: ['Term', 'Terme', 'Terms', 'Termen'], erklaerung: 'Ein Rechenausdruck ohne Gleichheitszeichen, auch mit Buchstaben. $3x + 2$ ist ein Term.' },
  { wort: 'Variable', formen: ['Variable', 'Variablen'], erklaerung: 'Ein Buchstabe als Platzhalter für eine Zahl. In $3x + 2$ ist $x$ die Variable.' },
  { wort: 'Koeffizient', formen: ['Koeffizient', 'Koeffizienten'], erklaerung: 'Die Zahl, die vor der Variablen steht und mit ihr malgenommen wird. In $3x$ ist $3$ der Koeffizient.' },
  { wort: 'Exponent', formen: ['Exponent', 'Exponenten'], erklaerung: 'Die kleine Zahl oben: Sie sagt, wie oft die Basis mit sich selbst malgenommen wird. In $2^3$ ist $3$ der Exponent.' },
  { wort: 'Potenz', formen: ['Potenz', 'Potenzen'], erklaerung: 'Kurzschrift für wiederholtes Malnehmen: $2^3 = 2 \\cdot 2 \\cdot 2 = 8$.' },
  { wort: 'Radikand', formen: ['Radikand', 'Radikanden'], erklaerung: 'Die Zahl unter dem Wurzelzeichen. In $\\sqrt{49}$ ist $49$ der Radikand.' },
  { wort: 'Hypotenuse', formen: ['Hypotenuse'], erklaerung: 'Im rechtwinkligen Dreieck die längste Seite. Sie liegt dem rechten Winkel gegenüber.' },
  { wort: 'Kathete', formen: ['Kathete', 'Katheten'], erklaerung: 'Im rechtwinkligen Dreieck die beiden Seiten, die den rechten Winkel bilden.' },
  { wort: 'Steigung', formen: ['Steigung', 'Steigungen'], erklaerung: 'Wie viel die Gerade nach oben geht, wenn man eins nach rechts geht. Bei $y = 2x + 1$ ist sie $2$.' },
  { wort: 'Scheitelpunkt', formen: ['Scheitelpunkt', 'Scheitelpunkte', 'Scheitel'], erklaerung: 'Der höchste oder tiefste Punkt einer Parabel – dort kehrt sie um.' },
  { wort: 'Diskriminante', formen: ['Diskriminante'], erklaerung: 'Der Teil unter der Wurzel in der Lösungsformel. Er entscheidet, ob es zwei, eine oder keine Lösung gibt.' },
  { wort: 'Primzahl', formen: ['Primzahl', 'Primzahlen'], erklaerung: 'Eine Zahl größer als $1$, die nur durch $1$ und sich selbst teilbar ist: $2, 3, 5, 7, 11, \\ldots$' },
  { wort: 'Teiler', formen: ['Teiler'], erklaerung: 'Eine Zahl, durch die man ohne Rest teilen kann. $3$ ist ein Teiler von $12$.' },
];
