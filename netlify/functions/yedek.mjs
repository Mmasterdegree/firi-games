import { db, bk } from "./api/api.mjs";
import { makeApi } from "./api/core.mjs";
// her gece Türkiye saatiyle 4.30: bütün kayıtların yedeği ayrı depoya alınır, son 14 gün durur
export default async () => { const e = await makeApi(db(), "", null, bk()).nightly(); console.log("yedek:", JSON.stringify(e)) };
export const config = { schedule: "30 1 * * *" };
