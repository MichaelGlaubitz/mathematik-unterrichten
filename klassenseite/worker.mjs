/* ============================================================
   Klassenseite · Cloudflare Worker
   ------------------------------------------------------------
   Dünne Schale um kern.mjs. Je Seite ein Durable Object; es
   stellt sich einen Wecker auf den Ablauf und löscht sich dann
   selbst. Ein zweites Durable Object („Bremse“) zählt nur, wie
   viele Seiten je Minute entstehen.

   Ausrollen (einmalig, an Ihrem Rechner):

     cd klassenseite
     npx wrangler login                    # öffnet den Browser
     npx wrangler deploy

   Danach nennt wrangler die Adresse, etwa
   https://klassenseite.<konto>.workers.dev — die gehört in
   PUBLIC_KLASSENSEITE_URL (siehe LIESMICH.md). Ein Secret braucht
   der Dienst nicht: Löschen kann nur, wer den Schlüssel hat, den
   der Dienst beim Anlegen genau einmal herausgibt.
   ============================================================ */
import { bearbeiteSeite, bearbeiteVorne, minutenBremse } from "./kern.mjs";

export class Seite {
  constructor(state) { this.state = state; }

  async fetch(req) {
    const s = this.state.storage;
    return bearbeiteSeite(req, {
      lies: async () => (await s.get("seite")) || null,
      schreib: async (daten) => { await s.put("seite", daten); },
      loesche: async () => { await s.deleteAlarm(); await s.deleteAll(); },
      wecker: async (zeitpunkt) => { await s.setAlarm(zeitpunkt); },
    });
  }

  /* Der Wecker klingelt nach drei Tagen: alles weg. */
  async alarm() {
    await this.state.storage.deleteAll();
  }
}

export class Bremse {
  constructor() { this.b = minutenBremse(); }
  async fetch() {
    return new Response(JSON.stringify({ darf: await this.b.darf() }));
  }
}

export default {
  async fetch(req, env) {
    const stub = (code) => env.SEITE.get(env.SEITE.idFromName(code));
    const seiten = {
      anlegen: async (code, daten) => {
        const antwort = await stub(code).fetch("https://seite/", { method: "PUT", body: JSON.stringify(daten) });
        return antwort.status === 200;
      },
      weiter: (code, r) => stub(code).fetch(r),
    };
    const bremse = {
      darf: async () => {
        const b = env.BREMSE.get(env.BREMSE.idFromName("eine"));
        return (await (await b.fetch("https://bremse/")).json()).darf;
      },
    };
    return bearbeiteVorne(req, seiten, bremse);
  },
};
