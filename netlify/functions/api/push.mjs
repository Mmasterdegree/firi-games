// Telefon bildirimi (Web Push): RFC 8291 şifreleme + RFC 8292 VAPID imzası, ek paket gerekmez
import crypto from "node:crypto";
const b64 = b => Buffer.from(b).toString("base64url"), un = s => Buffer.from(String(s), "base64url");
// yalnız bilinen tarayıcı bildirim sunucularına istek atılır
const HOSTS = [/^fcm\.googleapis\.com$/, /^android\.googleapis\.com$/, /(^|\.)push\.apple\.com$/, /(^|\.)push\.services\.mozilla\.com$/, /(^|\.)notify\.windows\.com$/];
export function okSub(s) {
  try {
    const u = new URL(s.endpoint); if (u.protocol !== "https:" || u.port || s.endpoint.length > 1000 || !HOSTS.some(h => h.test(u.hostname))) return null;
    if (un(s.keys.p256dh).length !== 65 || un(s.keys.auth).length !== 16) return null;
    return { endpoint: s.endpoint, keys: { p256dh: String(s.keys.p256dh), auth: String(s.keys.auth) } };
  } catch { return null }
}
export function newKeys() { const e = crypto.createECDH("prime256v1"); e.generateKeys(); return { pub: b64(e.getPublicKey()), prv: b64(Buffer.concat([Buffer.alloc(32), e.getPrivateKey()]).subarray(-32)) } }
export function encrypt(sub, text) {
  const ua = un(sub.keys.p256dh), auth = un(sub.keys.auth), e = crypto.createECDH("prime256v1"), as = e.generateKeys(), salt = crypto.randomBytes(16);
  const hk = (ikm, s, info, n) => Buffer.from(crypto.hkdfSync("sha256", ikm, s, info, n));
  const ikm = hk(e.computeSecret(ua), auth, Buffer.concat([Buffer.from("WebPush: info\0"), ua, as]), 32);
  const key = hk(ikm, salt, Buffer.from("Content-Encoding: aes128gcm\0"), 16), nonce = hk(ikm, salt, Buffer.from("Content-Encoding: nonce\0"), 12);
  const c = crypto.createCipheriv("aes-128-gcm", key, nonce), body = Buffer.concat([c.update(Buffer.concat([Buffer.from(text), Buffer.from([2])])), c.final(), c.getAuthTag()]);
  const rs = Buffer.alloc(4); rs.writeUInt32BE(4096);
  return Buffer.concat([salt, rs, Buffer.from([as.length]), as, body]);
}
export function vapid(endpoint, k, now = Date.now()) {
  const pub = un(k.pub), key = crypto.createPrivateKey({ format: "jwk", key: { kty: "EC", crv: "P-256", x: b64(pub.subarray(1, 33)), y: b64(pub.subarray(33)), d: k.prv } });
  const p = b64(JSON.stringify({ typ: "JWT", alg: "ES256" })) + "." + b64(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: "https://firigames.net" }));
  return `vapid t=${p}.${b64(crypto.sign("sha256", Buffer.from(p), { key, dsaEncoding: "ieee-p1363" }))}, k=${k.pub}`;
}
// sonuç: true gitti, false geçici hata, null abonelik ölmüş (silinmeli)
export async function send(sub, msg, k) {
  try {
    const r = await fetch(sub.endpoint, { method: "POST", redirect: "error", signal: AbortSignal.timeout(6000), headers: { authorization: vapid(sub.endpoint, k), "content-encoding": "aes128gcm", "content-type": "application/octet-stream", ttl: "172800", urgency: "normal" }, body: encrypt(sub, JSON.stringify(msg)) });
    return r.status === 404 || r.status === 410 ? null : r.ok;
  } catch { return false }
}
