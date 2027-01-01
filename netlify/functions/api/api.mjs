import { getStore } from "@netlify/blobs";
import { makeApi } from "./core.mjs";
import * as push from "./push.mjs";

// Not: depo bağlantısı HER istekte yeniden alınır; Netlify'ın verdiği erişim anahtarı
// isteğe özeldir, önceki istekten kalan bağlantı "Token expired" hatası verir.
export const bk = () => db("firi-yedek"); // yedekler ayrı depoda durur
export function db(name = "firi-accounts") {
  const s = getStore({ name, consistency: "strong" });
  return {
    get: k => s.get(k, { type: "json" }),
    getE: async k => { const r = await s.getWithMetadata(k, { type: "json" }); return r ? { data: r.data, etag: r.etag } : null },
    set: (k, v, o) => s.setJSON(k, v, o || {}).then(r => r && typeof r.modified === "boolean" ? r : { modified: true }),
    del: k => s.delete(k),
    list: async prefix => (await s.list(prefix ? { prefix } : {})).blobs.map(b => b.key),
  };
}
export default async (req, ctx) => makeApi(db(), process.env.ADMIN_KEY || "", push, bk())(req, ctx && ctx.geo && ctx.geo.country && ctx.geo.country.code);
export const config = { path: "/api/*" };
