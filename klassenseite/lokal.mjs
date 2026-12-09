/* ============================================================
   Klassenseite · Node-Zwilling
   ------------------------------------------------------------
   Dieselbe Logik wie im Worker (kern.mjs), mit Maps als Speicher
   und einem node:http-Server davor – zum Ausprobieren ohne
   Cloudflare-Konto. Den Ablauf nach drei Tagen prüft kern.mjs bei
   jedem Abruf selbst; einen Wecker braucht es hier nicht.

   Aufruf:  node lokal.mjs            (Port 8741)
            node lokal.mjs --port 8741
   ============================================================ */
import http from "node:http";
import { bearbeiteSeite, bearbeiteVorne, minutenBremse } from "./kern.mjs";

const arg = (name, ersatz) => {
  const i = process.argv.indexOf("--" + name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : ersatz;
};
const PORT = Number(process.env.PORT || arg("port", 8741));

/** Speicher im Arbeitsspeicher; auch von pruefe.mjs benutzt. */
export function lokaleSeiten(uhr = () => Date.now()) {
  const daten = new Map();
  const speicherFuer = (code) => ({
    lies: async () => daten.get(code) || null,
    schreib: async (d) => { daten.set(code, d); },
    loesche: async () => { daten.delete(code); },
    wecker: async () => {},
  });
  return {
    daten,
    anlegen: async (code, d) => {
      const r = await bearbeiteSeite(new Request("https://seite/", { method: "PUT", body: JSON.stringify(d) }), speicherFuer(code), uhr());
      return r.status === 200;
    },
    weiter: (code, req) => bearbeiteSeite(req, speicherFuer(code), uhr()),
  };
}

async function alsRequest(req) {
  const teile = [];
  for await (const t of req) teile.push(t);
  const body = Buffer.concat(teile);
  return new Request(`http://${req.headers.host}${req.url}`, {
    method: req.method,
    headers: req.headers,
    body: ["GET", "HEAD", "OPTIONS"].includes(req.method) ? undefined : body,
  });
}

const istHauptprogramm = process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/").split("/").pop());
if (istHauptprogramm) {
  const seiten = lokaleSeiten();
  const bremse = minutenBremse();
  http
    .createServer(async (req, res) => {
      const antwort = await bearbeiteVorne(await alsRequest(req), seiten, bremse);
      res.writeHead(antwort.status, Object.fromEntries(antwort.headers));
      res.end(Buffer.from(await antwort.arrayBuffer()));
    })
    .listen(PORT, () => console.log(`Klassenseite lokal: http://localhost:${PORT}/v1/ping`));
}
