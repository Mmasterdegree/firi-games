import { getStore } from "@netlify/blobs";
import { makeApi } from "./core.mjs";
import * as push from "./push.mjs";

// Not: depo bağlantısı HER istekte yeniden alınır; Netlify'ın verdiği erişim anahtarı
// isteğe özeldir, önceki istekten kalan bağlantı "Token expired" hatası verir.
export function db() {
  const s = getStore({ name: "firi-accounts", consistency: "strong" });
  return {
    get: k => s.get(k, { type: "json" }),
    getE: async k => { const r = await s.getWithMetadata(k, { type: "json" }); return r ? { data: r.data, etag: r.etag } : null },
    set: (k, v, o) => s.setJSON(k, v, o || {}).then(r => r && typeof r.modified === "boolean" ? r : { modified: true }),
    del: k => s.delete(k),
    list: async prefix => (await s.list({ prefix })).blobs.map(b => b.key),
  };
}
export default async (req) => makeApi(db(), process.env.ADMIN_KEY || "", push)(req);
export const config = { path: "/api/*" };
