/* Sokrates sichtbar machen (12/2026).
   Bisher erschien „Mit Sokrates lösen“ erst unten im Übungsteil. Dieses Skript setzt
   einen Knopf „🏛 mit Sokrates“ in den Kopf der Trainerseite und neben „direkt üben“.
   Ein Klick öffnet die Übung und sofort das Gespräch zur aktuellen Aufgabe.
   Eingebunden nur auf Trainerseiten mit Sokrates, nach dem Hauptskript. */
(function () {
  /* Ohne Sokrates oder ohne Browser-DOM (Prüfskripte in Node) nichts tun */
  if (!window.TrainerSokrates || typeof MutationObserver !== "function" || !document.head) return;

  const stil = document.createElement("style");
  stil.textContent = `.sok-b{--b:var(--violett);--b-hell:var(--violett-hell)}
.wegweiser button.c{border:0;font:inherit;font-weight:600;cursor:pointer;line-height:inherit}
.wegweiser button.c:hover{text-decoration:underline;text-underline-offset:3px}
.leiste .sok-knopf{margin-left:.4rem}`;
  document.head.appendChild(stil);

  const knopf = (id, klasse) => {
    const b = document.createElement("button");
    b.type = "button"; b.id = id; b.className = klasse; b.textContent = "🏛 mit Sokrates";
    return b;
  };

  /* Kopf: zuschauen ▸ üben ▸ mit Sokrates ▸ … */
  const ueben = document.querySelector(".wegweiser .ueben-b");
  if (ueben && !document.getElementById("zuSokrates")) ueben.after(document.createTextNode(" ▸ "), knopf("zuSokrates", "c sok-b"));

  /* Neben „direkt üben“: die Station wird bei jedem Wechsel neu gezeichnet */
  const ergaenze = () => {
    const u = document.getElementById("ueberspringen");
    if (u && !document.getElementById("sokDirekt")) u.after(knopf("sokDirekt", "klein sok-knopf"));
  };
  const station = document.getElementById("station");
  if (station) new MutationObserver(ergaenze).observe(station, { childList: true });
  ergaenze();

  document.addEventListener("click", (e) => {
    if (!e.target.closest("#zuSokrates, #sokDirekt")) return;
    zeigeKaesten(); zeigeUeben(false);
    /* Hat die gezogene Aufgabe kein Gespräch, eine neue ziehen (höchstens ein paar Mal) */
    for (let i = 0; i < 8 && !document.getElementById("sokrates"); i++) neueAufgabe();
    const k = document.getElementById("sokrates");
    if (k) k.click(); else zeigeUeben(true);
  });
})();
