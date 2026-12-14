/**
 * Zahlenstrahl mit Läufer für die Klassenseite (negative Zahlen).
 *
 * Das Bild aus der Aufgabenfolge, wörtlich genommen: Die erste Zahl ist der
 * Startpunkt, das Rechenzeichen die Blickrichtung (Plus schaut nach rechts,
 * Minus nach links), die zweite Zahl die Schrittweite. Ist die zweite Zahl
 * negativ, geht der Läufer rückwärts – er schaut weiter in seine Richtung,
 * bewegt sich aber entgegengesetzt. So wird 6 − (−3) sichtbar zu 6 + 3.
 *
 * Die Schritte kommen nacheinander, nicht auf einen Schlag. Wer
 * „Bewegung reduzieren“ eingestellt hat, sieht sofort das Ende.
 */

export interface Rechnung { a: number; op: '+' | '-'; b: number }

/** Wo der Läufer nach jedem Schritt steht, ohne den Start. */
export function schritte({ a, op, b }: Rechnung): number[] {
  const blick = op === '+' ? 1 : -1;
  const richtung = b >= 0 ? blick : -blick;
  return Array.from({ length: Math.abs(b) }, (_, i) => a + richtung * (i + 1));
}

/** Ein Satz, der sagt, was der Läufer tut. */
export function erklaerung({ a, op, b }: Rechnung): string {
  const m = (z: number) => (z < 0 ? `−${-z}` : String(z));
  const blick = op === '+' ? 'Plus: Er schaut nach rechts.' : 'Minus: Er schaut nach links.';
  const n = Math.abs(b);
  const gang =
    b === 0 ? 'Null Schritte: Er bleibt stehen.'
    : b > 0 ? `Die ${m(b)} heißt: ${n} ${n === 1 ? 'Schritt' : 'Schritte'} vorwärts.`
    : `Die ${m(b)} heißt: ${n} ${n === 1 ? 'Schritt' : 'Schritte'} rückwärts – er schaut weiter in seine Richtung, geht aber zurück.`;
  const ende = schritte({ a, op, b }).at(-1) ?? a;
  return `Start bei ${m(a)}. ${blick} ${gang} Er landet bei ${m(ende)}.`;
}

/**
 * Liest eine Aufgabe der Form „a ± b“ aus TeX, etwa `$5 - 6$` oder `$6 - (-1)$`.
 * Alles andere (Punktrechnung, mehrere Rechenzeichen, Brüche) gibt null.
 */
export function rechnungAusTex(tex: string): Rechnung | null {
  const t = tex.replace(/\$/g, '').replace(/\\left|\\right/g, '').replace(/[−–]/g, '-').replace(/\s/g, '');
  const z = String.raw`(-?\d{1,2}|\(-?\d{1,2}\))`;
  const m = new RegExp(`^${z}([+-])${z}$`).exec(t);
  if (!m) return null;
  const zahl = (s: string) => Number(s.replace(/[()]/g, ''));
  const r: Rechnung = { a: zahl(m[1]), op: m[2] as '+' | '-', b: zahl(m[3]) };
  return Math.abs(r.a) <= 50 && Math.abs(r.b) <= 30 ? r : null;
}

/** Setzt eine Aufgabe in den Zahlenstrahl, ohne sie vorzurechnen: Der Läufer steht am Start. */
export function strahlAufgabe(box: HTMLElement, r: Rechnung) {
  box.dispatchEvent(new CustomEvent<Rechnung>('k-strahl-aufgabe', { detail: r }));
}

const NS = 'http://www.w3.org/2000/svg';
const el = <K extends keyof SVGElementTagNameMap>(name: K, attr: Record<string, string | number>) => {
  const e = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attr)) e.setAttribute(k, String(v));
  return e;
};

/** Baut das Werkzeug: Eingabe „a ± b“, Knopf, Zahlenstrahl, Erklärung, Zoom. */
export function zahlenstrahlLaeufer(start: Rechnung = { a: 8, op: '-', b: 5 }): HTMLElement {
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const box = document.createElement('figure');
  box.className = 'k-strahl';
  box.innerHTML =
    `<form class="k-strahl-eingabe" aria-label="Rechnung am Zahlenstrahl">` +
    `<input type="text" inputmode="numeric" name="a" aria-label="Startpunkt" autocomplete="off">` +
    `<button type="button" class="k-strahl-op" aria-label="Rechenzeichen umschalten"></button>` +
    `<input type="text" inputmode="numeric" name="b" aria-label="Schrittweite" autocomplete="off">` +
    `<button type="submit" class="k-knopf">Zeigen</button>` +
    `<span class="k-strahl-zoom" role="group" aria-label="Zoom"><span>Zoom</span><button type="button" data-zoom="-1" aria-label="Mehr vom Zahlenstrahl zeigen">−</button><button type="button" data-zoom="1" aria-label="Näher heranholen">+</button></span>` +
    `</form><div class="k-strahl-bild"></div><figcaption aria-live="polite"></figcaption>`;
  const form = box.querySelector('form')!;
  const [feldA, feldB] = [...box.querySelectorAll<HTMLInputElement>('input')];
  const opKnopf = box.querySelector<HTMLButtonElement>('.k-strahl-op')!;
  const bild = box.querySelector<HTMLElement>('.k-strahl-bild')!;
  const text = box.querySelector('figcaption')!;

  let r: Rechnung = { ...start };
  let zoom = 0; // 0 = gerade passend, jede Stufe zeigt mehr Umgebung (− verkleinert, + vergrößert)
  let uhr: number[] = [];
  let gezeigt = true; // false, solange eine gesetzte Aufgabe noch nicht vorgerechnet wurde
  feldA.value = String(r.a);
  feldB.value = String(r.b);
  const opZeigen = () => { opKnopf.textContent = r.op === '+' ? '+' : '−'; };
  opZeigen();
  opKnopf.addEventListener('click', () => { r = { ...r, op: r.op === '+' ? '-' : '+' }; opZeigen(); });

  const lies = (s: string) => {
    const t = s.trim().replace(/[−–]/g, '-').replace(/^\((.*)\)$/, '$1').replace(/\s/g, '');
    return /^-?\d{1,2}$/.test(t) ? Number(t) : null;
  };

  // 'lauf': Schritte nacheinander; 'still': gleich das Ende; 'start': nur der Startpunkt (nichts verraten).
  const zeichnen = (art: 'lauf' | 'still' | 'start') => {
    const animiert = art === 'lauf';
    uhr.forEach(clearTimeout);
    uhr = [];
    const wege = schritte(r);
    const ende = wege.at(-1) ?? r.a;
    // Breite wie der Platz auf dem Schirm, damit die Zahlen auch auf dem Handy lesbar bleiben.
    const B = Math.max(300, Math.round(bild.clientWidth || 640)), H = 150, x0 = 24, x1 = B - 30, y = 104;
    const rand = [0, 2, 5, 10][Math.max(0, Math.min(3, -zoom + 1))] ?? 2;
    let lo = Math.min(0, r.a, ende) - rand - 1;
    let hi = Math.max(2, r.a, ende) + rand + 1;
    const mindest = B < 480 ? 8 : 10;
    if (hi - lo < mindest) { const mehr = Math.ceil((mindest - (hi - lo)) / 2); lo -= mehr; hi += mehr; }
    const x = (z: number) => x0 + ((z - lo) / (hi - lo)) * (x1 - x0);
    const svg = el('svg', { viewBox: `0 0 ${B} ${H}`, role: 'img', 'aria-label': `Zahlenstrahl von ${lo} bis ${hi}` });
    // Achse mit Pfeil nach rechts (positive Richtung)
    svg.append(el('line', { x1: x0 - 8, y1: y, x2: x1 + 18, y2: y, class: 'achse' }));
    svg.append(el('path', { d: `M ${x1 + 22} ${y} l -10 -5 v 10 z`, class: 'pfeil' }));
    const proZahl = (x1 - x0) / (hi - lo);
    const takt = proZahl >= 22 ? 1 : proZahl >= 11 ? 2 : proZahl >= 4.5 ? 5 : 10;
    for (let z = lo; z <= hi; z++) {
      const gross = z === 0 || z % takt === 0;
      svg.append(el('line', { x1: x(z), y1: y - (gross ? 7 : 4), x2: x(z), y2: y + (gross ? 7 : 4), class: z === 0 ? 'strich null' : 'strich' }));
      if (gross) {
        const t = el('text', { x: x(z), y: y + 26, class: z === 0 ? 'zahl null' : 'zahl' });
        t.textContent = z < 0 ? `−${-z}` : String(z);
        svg.append(t);
      }
    }
    // Startmarke
    svg.append(el('circle', { cx: x(r.a), cy: y, r: 5, class: 'start' }));
    // Bögen für jeden Schritt, zunächst unsichtbar
    const boegen = wege.map((ziel, i) => {
      const von = i === 0 ? r.a : wege[i - 1];
      const h = Math.min(30, Math.abs(x(ziel) - x(von)) * 0.7 + 8);
      const p = el('path', { d: `M ${x(von)} ${y - 2} Q ${(x(von) + x(ziel)) / 2} ${y - h} ${x(ziel)} ${y - 2}`, class: 'bogen' });
      p.style.opacity = '0';
      svg.append(p);
      return p;
    });
    // Läufer: Punkt mit Blickpfeil (zeigt die Richtung des Rechenzeichens)
    const laeufer = el('g', { class: 'laeufer' });
    laeufer.append(el('circle', { cx: 0, cy: 0, r: 9 }));
    laeufer.append(el('path', { d: r.op === '+' ? 'M 13 -5 l 9 5 l -9 5 z' : 'M -13 -5 l -9 5 l 9 5 z', class: 'blick' }));
    svg.append(laeufer);
    // Als CSS-Transform, damit der Läufer gleitet (ein transform-Attribut lässt sich nicht überblenden).
    const setzen = (z: number) => { laeufer.style.transform = `translate(${x(z)}px, ${y - 34}px)`; };
    setzen(r.a);
    bild.replaceChildren(svg);

    const fertig = () => {
      const z = el('circle', { cx: x(ende), cy: y, r: 6, class: 'ziel' });
      svg.append(z);
      text.textContent = erklaerung(r);
    };
    if (art === 'start') {
      text.textContent = `Start bei ${r.a < 0 ? `−${-r.a}` : r.a}. Tippe auf „Zeigen“, dann läuft er los.`;
      return;
    }
    if (!animiert || ruhig) {
      boegen.forEach((p) => (p.style.opacity = '1'));
      setzen(ende);
      fertig();
      return;
    }
    text.textContent = `Start bei ${r.a < 0 ? `−${-r.a}` : r.a}.`;
    const takt2 = Math.max(220, Math.min(520, 3000 / Math.max(1, wege.length)));
    wege.forEach((ziel, i) => {
      uhr.push(window.setTimeout(() => { boegen[i].style.opacity = '1'; setzen(ziel); }, 500 + i * takt2));
    });
    uhr.push(window.setTimeout(fertig, 600 + wege.length * takt2));
  };

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const a = lies(feldA.value), b = lies(feldB.value);
    if (a === null || b === null || Math.abs(a) > 50 || Math.abs(b) > 30) {
      text.textContent = 'Ganze Zahlen von −50 bis 50, Schrittweite höchstens 30.';
      return;
    }
    r = { a, op: r.op, b };
    gezeigt = true;
    zeichnen('lauf');
  });
  box.querySelectorAll<HTMLButtonElement>('[data-zoom]').forEach((k) =>
    k.addEventListener('click', () => { zoom = Math.max(-2, Math.min(1, zoom + Number(k.dataset.zoom))); zeichnen(gezeigt ? 'still' : 'start'); })
  );
  box.addEventListener('k-strahl-aufgabe', (ev) => {
    r = { ...(ev as CustomEvent<Rechnung>).detail };
    feldA.value = String(r.a);
    feldB.value = String(r.b);
    opZeigen();
    gezeigt = false;
    zeichnen('start');
  });
  zeichnen('still');
  // Neu zeichnen, wenn sich die Breite ändert (Drehen des Tablets, erstes Einblenden).
  let breite = 0;
  new ResizeObserver(() => {
    const w = Math.round(bild.clientWidth);
    if (w && Math.abs(w - breite) > 8) { breite = w; zeichnen(gezeigt ? 'still' : 'start'); }
  }).observe(bild);
  return box;
}
