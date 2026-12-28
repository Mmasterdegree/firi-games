import { db } from "./api/api.mjs";
import { makeApi } from "./api/core.mjs";
import * as push from "./api/push.mjs";
// her gün Türkiye saatiyle 9.00: günün kelimesi bildirimi
export default async () => { const n = await makeApi(db(), "", push).daily(); console.log("günün kelimesi bildirimi:", n) };
export const config = { schedule: "0 6 * * *" };
