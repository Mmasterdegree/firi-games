// FİRİ GAMES hesap + ilerleme + liderlik çekirdeği (depo dışarıdan verilir, test edilebilir)
import crypto from "node:crypto";
import zlib from "node:zlib";

// Liderlik tabloları: hepsi "büyük olan iyi" (puan / seviye)
export const BOARDS = {
  wheel: { t: "Kelime çarkı", max: 1e8, cum: true },
  block: { t: "Blok patlat", max: 5e7 },
  g2048: { t: "2048", max: 5e6 },
  snake: { t: "Yılan", max: 1e5 },
  fly: { t: "Uçan Sincap", max: 1e5 },
  tugla: { t: "Tuğla Kırma", max: 1e4 },
  kosu: { t: "Sincap Koşusu", max: 1e6 },
  story: { t: "Başkan sensin!", max: 1e6 },
  pp: { t: "Pasaparola", max: 1e5 },
  hunt: { t: "Kelime avı (eski)", max: 1e5, old: true },
  hunt2: { t: "Kelime avı", max: 1000 },
  word: { t: "Kelime bul", max: 1e6 },
  tubes: { t: "Renk sıralama", max: 1e6 },
  chess: { t: "Satranç", max: 1e8, cum: true },
  mine: { t: "Mayın tarlası", max: 1e5 },
  sud: { t: "Sudoku", max: 1e5 },
  cw: { t: "Kelimeli bulmaca", max: 1e5 },
  mem: { t: "Hafıza kartları", max: 1e5 },
  mj: { t: "Mahjong (eski)", max: 1e8, cum: true, old: true },
  mj2: { t: "Mahjong", max: 1e8, cum: true },
};
// hafta: Pazartesi 00:00 (Türkiye saati, UTC+3) başlar
export function weekInfo(now = Date.now()) {
  const day = Math.floor((now + 3 * 3600e3) / 864e5), start = day - ((day + 3) % 7);
  return { id: start, end: (start + 7) * 864e5 - 3 * 3600e3 };
}
// puan ölçümü: d = saniye, m = dokunuş, p = önceki en iyi. Yalnız yönetim paneli ve sunucu günlüğü görür
const STEP = new Set(["tubes", "tugla", "word"]);
export function checkRows(b, rows) {
  const gain = r => r.f > 0 ? r.v - r.f : (BOARDS[b].cum || STEP.has(b)) && r.p ? r.v - r.p : r.v, rate = r => r.d > 0 ? gain(r) / r.d * 60 : 0;
  return rows.map((r, i) => {
    const o = { r: i + 1, k: r.k, n: r.n, v: r.v, l: r.l || "", t: r.t }, w = [];
    if (b === "g2048" && r.v % 4) w.push("2048'de puan 4'ün katı olur, bu değil");
    if (r.d == null) return { ...o, w };
    const q = rate(r), oth = rows.filter(x => x.k !== r.k && x.d > 0).map(rate).sort((x, y) => x - y), med = oth[oth.length >> 1] || 0;
    if (r.d < 3) w.push("süre çok kısa");
    else if (oth.length >= 3 && q > med * 4) w.push(`diğerlerinden ${Math.round(q / med)} kat hızlı`);
    if (r.d > 0 && r.m / r.d > 12) w.push("saniyede 12'den çok dokunuş");
    if (b === "g2048" && r.v / Math.max(1, r.m) > 40) w.push("hamle sayısı bu puana az");
    if (b === "kosu" && q > 5000) w.push("bu sürede bu puan mümkün değil");
    return { ...o, d: r.d, m: r.m, p: r.p || 0, ...(r.f ? { f: r.f } : {}), g: gain(r), q: Math.round(q), w };
  });
}
// oynanma sayacı: s = tek kişilik, p = parti
const PLAYS = new Set(["story", "facts", "word", "wheel", "hunt", "fly", "kosu", "tugla", "mj", "chess", "block", "cw", "pp", "tubes", "mine", "g2048", "sud", "mem", "snake"].map(k => "s:" + k).concat(["chess", "isim", "yazdi", "tabu", "meme", "imp", "quiz", "most", "num", "draw", "uno", "race", "vamp"].map(k => "p:" + k)));
// günün kelimesinin günü: sabah 9.00 (Türkiye) başlar
const gkDay = () => Math.floor((Date.now() - 6 * 3600e3) / 864e5);
const weekDay = () => Math.floor((Date.now() + 3 * 3600e3) / 864e5);
const fmtN = n => Number(n).toLocaleString("tr-TR");
// otomatik mesajlar
const WELCOME = n => `🎉 Hoş geldin ${n}!

FİRİ GAMES ailesine katıldığın için çok teşekkür ederiz 🥳 Seni aramızda görmek harika! 💛

Seni neler bekliyor? 👇
🧩 Kelime çarkı, kelime avı, renk sıralama, 2048 ve daha fazlası
🏆 Her hafta yeniden yarışılan liderlik tabloları
🎈 Arkadaşlarınla aynı odada oynayabileceğin parti oyunları (2-20 kişi)

Rekorların ve seviyelerin hesabında güvende 🔒 Hangi telefondan girersen gir, kaldığın yerden devam edersin 📱

Hadi ilk oyununu seç, eğlence başlasın! 🚀
Sevgiyle, FİRİ GAMES 🤗`;
// bir kereye mahsus herkese gidecek duyurular (yönetimden silinirse bir daha eklenmez)
// günün kelimesi tanıtımı bu saatten önce gitmez: 29 Aralık 2026, 9.00 (Türkiye)
const GKT = Date.UTC(2026, 11, 29, 6), GKD = Math.floor((GKT - 6 * 3600e3) / 864e5);
const SEED = [{ id: "kosu-duyuru-1", x: `🐿️ Yeni oyun geldi: Sincap Koşusu!

Ormanda durmadan koş, hiçbir şeye takılma 🌲

👉 Sağa sola kaydır, şerit değiştir
👆 Yukarı kaydır, zıpla
👇 Aşağı kaydır, eğil

🌰 Altın fındığı kap, önüne çıkanı parçala
🪽 Kanadı al, engellerin üstünden uç
🍀 Yonca seni bir çarpmadan korur

⚡ Gittikçe hızlanır, zikzaklar ve tüneller seni bekler. 50.000 metreye ulaşan olacak mı?

🏆 Liderlik tablosu bomboş, ilk lider sen ol 👑

Tek kişilik oyunlar bölümünde en üstte, hemen dene!

FİRİ GAMES 🎮` }, { id: "gk-duyuru-1", at: GKT, x: `🍀 Günün kelimesi geldi!

Artık her sabah saat 9'da herkese aynı yeni kelime 🔤

✏️ 5 harf, 6 deneme
🟩 Yeşil: harf doğru yerde
🟨 Sarı: harf var ama yeri başka
🎉 Bilirsen büyük kutlama seni bekliyor
📲 Sonucunu WhatsApp'ta paylaş, arkadaşın kaçta bulmuş gör!

Tek kişilik oyunlardan Kelime bul'u aç, "Günün kelimesi"ne dokun. Bakalım bugün kaçta bulacaksın? 👀

FİRİ GAMES 🎮` }, { id: "lb-duyuru-1", x: `🏆 Yeni liderlik sistemi geldi!

Artık her oyunda iki liste var:

🥇 Haftanın Liderleri: Her pazartesi 00:00'da sıfırlanır. Herkes her hafta sıfırdan yarışır, yani bu hafta lider sen olabilirsin! 🔥

⭐ Efsaneler: Tüm zamanların en yüksek 3 puanı. Hiç sıfırlanmaz, bir kere girersen adın orada parlar ✨

Puanların hesabında kalır, sadece haftalık liste yenilenir.

🎁 Müjde: Yakında haftanın liderlerine özel ödüller gelecek! Şimdiden oyna, zirvedeki yerini kap 💪

Bol şans! 🎮
FİRİ GAMES` }, { id: "ciz-duyuru-1", x: `🎨 Yeni parti oyunu geldi: Çiz bakalım!

Sizden gelen öneri üzerine hazırladık 💡 Fikirleriniz için çok teşekkürler 🙏💛

Nasıl oynanır? 👇
✏️ Herkese aynı komik durum gelir: "Balık tutan adam", "Köpekten kaçan çocuk" gibi
⏱️ 3 dakikada kalem, silgi, boya ve renklerle çiz
🤫 Çizimler isimsiz gelir, herkes 1-5 puan verir
🏆 En çok puanı toplayan "En iyi ressam" olur!

Arkadaşlarını topla, Parti oyunları bölümünden hemen dene 🥳

Sizin de oyun fikriniz varsa "Oyun önermek istiyorum" bölümünden yazın, belki bir sonraki oyun sizinki olur 😉

FİRİ GAMES 🎮` }, { id: "mj-duyuru-1", x: `🀄 Yeni oyun geldi: Mahjong!

Tek kişilik oyunlara yepyeni bir bulmaca ekledik 🎉

Nasıl oynanır? 👇
👆 Taşa dokun, üstteki 4 yuvalı tepsiye uçsun
✨ Tepside aynı iki taş buluşunca yok olur
⚠️ 4 farklı taş birikirse tepsi tıkanır, o yüzden sıranı iyi düşün!

🔥 Kolaydan çok zora yüzlerce bölüm seni bekliyor. Takılırsan ipucu, geri al ve karıştır yardımına koşar.

🏆 Liderlik tablosu sıfırdan başladı, herkes eşit! Haftanın ilk Mahjong lideri sen olabilirsin 👑

Tek kişilik oyunlar bölümünden hemen dene, bol şans! 🍀

FİRİ GAMES 🎮` }, { id: "tekkart-duyuru-1", x: `🃏 Yeni parti oyunu geldi: Tek Kart!

🟥🟨🟩🟦 Hepimizin bildiği o meşhur renkli kart oyunu artık FİRİ GAMES'te! 🎉

👥 2-10 kişi, herkes kendi telefonundan oynar
🎴 Aynı renk ya da aynı sayıyı at, kartlarını ilk sen bitir
😈 +2 ve +4'lerle arkadaşlarını yak
🕵️ +4'e itiraz et, blöfü yakala
📣 Son kartında "TEK KART!" demeyi unutma, yoksa yakalanırsın!

Arkadaşlarını topla, Parti oyunları bölümünden oda kur ve hemen başla 🥳

Bakalım ilk +4'ü kim yiyecek? 😂

FİRİ GAMES 🎮` }, { id: "gazla-duyuru-1", x: `🏎️ Yeni parti oyunu geldi: Gazla!

Arkadaşlarınla araba yarışı artık FİRİ GAMES'te! 🎉

👥 8 kişiye kadar, herkes kendi telefonundan sürer
🗳️ Yarıştan önce haritayı hep birlikte oylayın
🗺️ 5 harita: Yeşil Vadi, Kızgın Çöl, Karlı Dağ, Gece Şehri, Tropik Ada
🕹️ Sol elinle dön, sağ elinle gaza bas
🔥 Turuncu şeritten geç, turboyu kap, arkadaşını solla!

Arkadaşlarını topla, Parti oyunları bölümünden oda kur ve hemen başla 🏁

Bakalım ilk yarışı kim kazanacak? 😎

FİRİ GAMES 🎮` }, { id: "sincap-duyuru-1", x: `🐿️ Tek kişilik yeni oyun geldi: Uçan Sincap!

Sincabımız kanatlandı, uçurmak sana kaldı 🎉

👆 Ekrana dokun, sincap kanat çırpsın
🌳 Ağaçların arasından geç: 1 puan
🌰 Palamutları topla: 2 puan
🍀 Yonca seni bir çarpmadan korur
🌙 Uçtukça hızlanır; gün batar, gece olur, kar yağar!

🏆 Liderlik tablosu sıfırdan başladı, ilk lider sen olabilirsin 👑

Tek kişilik oyunlar bölümünden hemen dene, bol şans! 🍀

FİRİ GAMES 🎮` }, { id: "tugla-duyuru-1", x: `🧱 Yeni oyun geldi: Tuğla Kırma (dikkat, rahatlatır)!

Puan yok, dert yok: sadece kır ve rahatla 😌

👆 Yönü seç, fındığı aralıktan içeri fırlat
🌰 Fındık tuğlaların arasında tak tak seksin, sayılar erisin
📦 Sarı kutulara vur, fındıklar çoğalsın
💣 Bombaları patlat, zincirleme gitsin!

🐍 Yılan da yenilendi: Artık kenar yok, bir taraftan çık öbür taraftan gir. Sadece kaydırarak oyna!
🀄 Mahjong'da taşlar büyüdü, dokunmak çok daha rahat.

Tek kişilik oyunlar bölümünden hemen dene 🍀

FİRİ GAMES 🎮` }, { id: "parti-duyuru-1", x: `🎉 İki yeni parti oyunu geldi!

🤐 Yasak Kelime
👥 En az 4 kişi, ikişerli takım olun
🗣️ Kelimeyi arkadaşına anlat ama yasak kelimeleri sakın söyleme!
🕵️ Rakip takım yasak kelimeleri görür, seni dinler

✍️ Bunu kim yazdı?
👥 En az 3 kişi
🤫 Komik soruya gizlice cevap yaz
🔍 Cevaplar isimsiz çıkar, yazanı bil, 10 puanı kap!

Arkadaşlarını topla, Parti oyunları bölümünden oda kur ve hemen başla 🥳

FİRİ GAMES 🎮` }];
// bir kereye mahsus belirli oyuncuya özel mesaj (isim gevşek eşleşir: büyük/küçük harf, boşluk, Türkçe harf fark etmez)
const loose = s => String(s).toLocaleLowerCase("tr-TR").replace(/[çğıöşüâî]/g, c => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i" }[c])).replace(/[^a-z0-9]/g, "");
const DM_SEED = [{ id: "dm-omerkerem-1", who: "omerkerem", x: `🎉 Merhaba Ömer Kerem!

Oyun önerin bize ulaştı, çok teşekkür ederiz 🙏💛 Fikrini çok beğendik!

Müjdeli haber: Önerdiğin oyun yakında FİRİ GAMES'in 🎈 Parti oyunları bölümüne geliyor! Arkadaşlarınla oynamaya hazır ol 🥳

Böyle güzel fikirlerin olursa "Oyun önermek istiyorum" bölümünden yazmaya devam et, her öneriyi okuyoruz 💡

Sevgiyle, FİRİ GAMES 🎮` }];
// hafta bitince haftanın liderine tebrik
const WEEKWIN = (n, games) => `👑 Tebrikler ${n}!

Geçen haftayı ${games} 1. sırada, HAFTANIN LİDERİ olarak tamamladın! 🏆🔥

Bütün hafta herkes seni yakalamaya çalıştı ama zirve senindi 💪 FİRİ GAMES'te adın en tepede parladı ✨ Bu başarıyı gerçekten hak ettin, seninle gurur duyuyoruz! 🙌

Yeni hafta başladı ve liste sıfırlandı. Tacını korumaya hazır mısın? 😎 Yeni haftada da bol şans, başarılar dileriz! 🍀

FİRİ GAMES 🎮`;
const KEEP = 50, SHOW = 10, LEG = 3, MAXDATA = 64 * 1024, MAXFAIL = 5, LOCKMS = 15 * 60 * 1000, MAXTOK = 8;

// küfür / uygunsuz isim filtresi (basit)
const BAD = ["amk", "aq", "sik", "s1k", "yarak", "yarrak", "orospu", "oruspu", "piç", "pic", "göt", "got", "amcık", "amcik", "ananı", "anani", "gavat", "kahpe", "pezevenk", "ibne", "sürtük", "sex", "seks", "porno", "fuck", "shit", "bitch", "admin", "firigames", "fırıgames", "moderator"];
const fold = s => s.toLocaleLowerCase("tr-TR").replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c").replace(/[^a-z0-9]/g, "");

export function cleanName(n) {
  return String(n || "").normalize("NFC").replace(/\s+/g, " ").trim();
}
export function nameKey(n) {
  return encodeURIComponent(cleanName(n).toLocaleLowerCase("tr-TR"));
}
export function checkName(n) {
  n = cleanName(n);
  if (n.length < 3) return "Kullanıcı adı en az 3 harf olmalı.";
  if (n.length > 16) return "Kullanıcı adı en fazla 16 harf olabilir.";
  if (!/^[\p{L}\p{N}][\p{L}\p{N} _.-]*$/u.test(n)) return "Sadece harf, rakam, boşluk, nokta, alt çizgi ve tire kullanabilirsin.";
  if (!/\p{L}/u.test(n)) return "Kullanıcı adında en az bir harf olmalı.";
  const f = fold(n);
  if (BAD.some(b => f.includes(fold(b)) && (fold(b).length > 3 || f === fold(b) || f.startsWith(fold(b)) ))) return "Bu kullanıcı adı uygun değil, başka bir tane dene.";
  return "";
}
const pinOk = p => /^\d{4}$/.test(String(p || ""));
// yeni PIN seçerken ilk denenecek olanlar kabul edilmez (eskiden seçilmiş olanlar çalışmaya devam eder)
const EASY = new Set(["1234", "4321", "0123", "1212", "2121", "1122", "2345", "3456", "4567", "5678", "6789", "9876", "2020", "6969"]);
const pinWhy = p => !pinOk(p) ? "PIN 4 rakam olmalı." : EASY.has(String(p)) || /^(\d)\1{3}$/.test(String(p)) ? "Bu PIN çok kolay tahmin edilir, başka bir tane seç." : "";
// 5 yanlışta kilit; her kilitte süre uzar: 15 dk, 30 dk, 1 saat… en çok 6 saat. Doğru girince sıfırlanır.
const lockMs = n => Math.min(6 * 3600e3, LOCKMS * 2 ** Math.min(9, n | 0));
const waitTx = ms => { const m = Math.ceil(ms / 6e4); return m < 60 ? `${m} dakika` : `${Math.ceil(m / 60)} saat` };
const hashPin = (pin, salt) => crypto.scryptSync(String(pin), salt, 32).toString("hex");
const sha = s => crypto.createHash("sha256").update(s).digest("hex");
const newToken = () => crypto.randomBytes(24).toString("base64url");
const CA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const newCode = () => { const b = crypto.randomBytes(8); let c = ""; for (let i = 0; i < 8; i++) c += CA[b[i] % CA.length]; return c.slice(0, 4) + "-" + c.slice(4) };
const normCode = c => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
const hashCode = (c, salt) => crypto.scryptSync(normCode(c), "kod:" + salt, 32).toString("hex");
const eq = (a, b) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && crypto.timingSafeEqual(x, y) };

function cleanData(d) {
  if (!d || typeof d !== "object" || Array.isArray(d)) return {};
  const out = {};
  for (const [k, v] of Object.entries(d)) { if (typeof k === "string" && k.length <= 40) out[k] = v }
  return out;
}

// İki ilerleme kaydını birleştirir (a eski, b yeni): seviye ve rekorlar asla geri gitmez, süre rekorlarında en kısası kalır.
export function mergeData(a, b) {
  a = a && typeof a === "object" ? a : {}; b = b && typeof b === "object" ? b : {};
  const o = { ...a, ...b }, N = x => typeof x === "number" && isFinite(x) ? x : 0, isO = x => x && typeof x === "object" && !Array.isArray(x);
  for (const k of ["_t", "wc-lv", "wc-pts", "tube-lv", "tube-done", "mj2-lv", "mj2-pts", "mj2-done", "mj2-games", "mj2-seen", "hunt", "2048", "blk", "snake", "fly", "fly-cp", "fly-seen", "kosu", "kosu-seen", "tug-lv", "tug-seen", "hunt-best", "story-best", "pp-best", "w-best", "w-won", "w-fin"]) if (N(a[k]) > N(b[k])) o[k] = a[k];
  const least = (x, y) => N(x) > 0 && N(y) > 0 ? Math.min(x, y) : N(y) > 0 ? y : x;
  for (const k of ["cw-best", "snk-inf-best"]) if (N(a[k]) > 0) o[k] = least(a[k], b[k]);
  for (const k of ["mine", "sud", "memr", "mj2-best"]) if (isO(a[k])) { const r = { ...a[k], ...(isO(b[k]) ? b[k] : {}) }; for (const q in a[k]) r[q] = least(a[k][q], r[q]); o[k] = r }
  for (const k of ["chess", "mj2-help"]) if (isO(a[k])) { const r = { ...a[k], ...(isO(b[k]) ? b[k] : {}) }; for (const q in a[k]) if (N(a[k][q]) > N(r[q])) r[q] = a[k][q]; o[k] = r }
  if (isO(a.gk) && (!isO(b.gk) || N(a.gk.d) > N(b.gk.d) || a.gk.d === b.gk.d && a.gk.done && !b.gk.done)) o.gk = a.gk;
    if (isO(a["gk-s"]) && (!isO(b["gk-s"]) || N(a["gk-s"].l) > N(b["gk-s"].l))) o["gk-s"] = a["gk-s"];
    if (Array.isArray(a["facts-seen"])) o["facts-seen"] = [...new Set([...a["facts-seen"], ...(Array.isArray(b["facts-seen"]) ? b["facts-seen"] : [])])];
  const W = d => N(d["w-fin"]) * 1000 + (isO(d["w-prog"]) ? N(d["w-prog"].lv) * 10 + N(d["w-prog"].n) : 0);
  if (W(a) > W(b)) o["w-prog"] = a["w-prog"] ?? null;
  // yarım kalan bölüm, seviyesi ileride olan kayıttan gelir
  if (N(a["wc-lv"]) > N(b["wc-lv"])) o["wc-cur"] = a["wc-cur"] ?? null;
  if (N(a["mj2-lv"]) > N(b["mj2-lv"])) o["mj2-cur"] = a["mj2-cur"] ?? null;
  return o;
}
const PROG = ["wc-lv", "wc-pts", "tube-lv", "mj2-lv", "mj2-pts", "2048", "blk", "snake", "fly", "fly-cp", "kosu", "tug-lv", "hunt-best", "story-best", "pp-best", "w-best", "w-won", "w-fin", "w-prog", "mine", "sud", "memr", "mj2-best", "chess", "cw-best"];
const ahead = (m, d) => PROG.some(k => JSON.stringify(m[k] ?? null) !== JSON.stringify(d[k] ?? null));

// db: { get(key) -> obj|null, getE(key) -> {data,etag}|null, set(key,obj,opts) -> {modified}, del(key), list(prefix) -> [keys] }
// adminKey: Netlify ortam değişkeni ADMIN_KEY (yönetim sayfası için)
// push: { newKeys, okSub, send } (telefon bildirimi; verilmezse bildirimler kapalı çalışır)
// bk: yedek deposu { get, set, del } (verilmezse yedek kapalı çalışır)
export function makeApi(db, adminKey, push, bk) {
  // anahtar ilk kullanımda üretilir, yalnız sunucu deposunda durur
  async function pushKeys() {
    const c = await db.get("push/vapid"); if (c) return c;
    await db.set("push/vapid", push.newKeys(), { onlyIfNew: true }); return db.get("push/vapid");
  }
  const card = (x, id) => { const l = String(x).split("\n").map(s => s.trim()).filter(Boolean); return { t: (l[0] || "FİRİ GAMES").slice(0, 80), b: (l[1] || "Mesajı okumak için dokun.").slice(0, 160), g: String(id) } };
  // to: "*" herkes ya da kullanıcı anahtarı; hata mesaj göndermeyi asla bozmaz
  async function notify(to, m) {
    if (!push) return 0;
    try {
      const keys = (await db.list(to === "*" ? "ps/" : `ps/${sha(to)}/`)).slice(0, 5000); if (!keys.length) return 0;
      const sn = new Set(); for (let i = keys.length - 1; i >= 0; i--) { const e = keys[i].split("/")[2]; if (sn.has(e)) keys.splice(i, 1); else sn.add(e) } // aynı telefon hem misafir hem üye kayıtlıysa bir kez
      const k = await pushKeys(), msg = card(m.x, m.id); let ok = 0;
      for (let i = 0; i < keys.length; i += 50) await Promise.all(keys.slice(i, i + 50).map(async q => { const r = await db.get(q); if (!r) return; const s = await push.send(r.s, msg, k); if (s) ok++; else if (s === null) await db.del(q) }));
      return ok;
    } catch (e) { console.error("bildirim", e); return 0 }
  }
  const psKey = (k, e) => `ps/${sha(k)}/${sha(e).slice(0, 32)}`;
  // bir kereye mahsus onarım: eski sürümde ilerlemesi geri düşmüş hesapları liderlik tablosundaki en iyi sonucuna çıkar
  async function floorOf(k) {
    const f = {}, row = async b => ((await board(b)).data.rows || []).find(r => r.k === k), num = l => { const m = /^(\d+)\. (seviye|bölüm)/.exec(l || ""); return m ? +m[1] : 0 };
    for (const [b, p] of [["wheel", "wc"], ["mj2", "mj2"]]) { const r = await row(b); if (r) { f[p + "-pts"] = r.v; const n = num(r.l); if (n) f[p + "-lv"] = n + 1 } }
    { const r = await row("tubes"); if (r) f["tube-lv"] = r.v + 1 }
    for (const [b, key] of [["block", "blk"], ["g2048", "2048"], ["snake", "snake"], ["story", "story-best"], ["hunt2", "hunt-best"], ["word", "w-best"]]) { const r = await row(b); if (r) f[key] = r.v }
    { const r = await row("pp"), m = r && /(\d+) doğru/.exec(r.l || ""); if (m) f["pp-best"] = +m[1] }
    if (f["w-best"]) { const c = f["w-best"] % 1000; f["w-fin"] = Math.floor(f["w-best"] / 1000); f["w-prog"] = { lv: Math.min(6, Math.floor(c / 10) + 1), n: Math.min(2, c % 10) } }
    return f;
  }
  async function healed(u) {
    if (u.fx1) return u; const f = await floorOf(u.k);
    return (await updUser(u.k, x => { x.data = mergeData(f, x.data || {}); x.fx1 = 1; return x })) || u;
  }
  // site sahibi: yalnız bu tarihten önce açılmış hesap; işaret hesaba yazılır, isim değişse de kalır
  async function owner(u) {
    if (u.own) return true;
    if (!(u.c < 1798113600000 && loose(u.n) === "furkaniri" && u.n.includes("🐿"))) return false;
    await updUser(u.k, x => { x.own = 1; return x }); return true;
  }
  async function seedDm(u) {
    const due = DM_SEED.filter(m => loose(u.n) === m.who && !(u.dms || []).includes(m.id));
    if (!due.length) return u;
    return (await updUser(u.k, y => { const now = Date.now(); y.dms = [...(y.dms || []), ...due.map(m => m.id)]; y.inbox = [...due.map(m => ({ id: m.id, t: now, x: m.x })), ...(y.inbox || [])].slice(0, 30); return y })) || u;
  }
  // bir kereye mahsus düzeltme: hesabın sahibi 2048 puanını yanlışlıkla fazla yaptı (34.040 → 20.364); yalnız o kayıt değişir
  async function fixScore() {
    if (await db.get("fix/2048-1")) return;
    const bad = 34040, good = 20364, hit = x => loose(x.n) === "mmasterdegree" && x.v === bad;
    let k = null;
    for (const lk of ["lb/g2048", `lbw/g2048/${weekInfo().id}`]) {
      let done = false;
      for (let i = 0; i < 6 && !done; i++) { const cur = await db.getE(lk), rows = (cur && cur.data.rows) || [], h = rows.find(hit); if (!h) { done = true; break } k = h.k;
        const nr = rows.map(x => x === h ? { ...x, v: good, l: `${fmtN(good)} puan` } : x).sort((x, y) => y.v - x.v || x.t - y.t);
        done = (await db.set(lk, { ...cur.data, rows: nr }, { onlyIfMatch: cur.etag })).modified }
      if (!done) return;
    }
    if (k) await updUser(k, u => { if (((u.data || {})["2048"]) !== bad) return null; u.data["2048"] = good; return u });
    await db.set("fix/2048-1", { t: Date.now() });
  }
  // yeni hafta başlayınca geçen haftanın liderlerine bir kere tebrik mesajı
  async function weekCongrats() {
    const W = weekInfo(), prev = W.id - 7, cur = await db.getE("msg/wk");
    if (!cur) { await db.set("msg/wk", { done: prev }, { onlyIfNew: true }); return }
    if ((cur.data.done | 0) >= prev) return;
    const r = await db.set("msg/wk", { done: prev }, { onlyIfMatch: cur.etag }); if (!r.modified) return; // başka istek üstlendi
    const wins = {};
    for (const b of Object.keys(BOARDS)) { if (BOARDS[b].old) continue; const wk = await db.get(`lbw/${b}/${prev}`), top1 = wk && wk.rows && wk.rows[0]; if (top1) (wins[top1.k] = wins[top1.k] || []).push(BOARDS[b].t) }
    for (const [k, gs] of Object.entries(wins)) {
      const games = gs.length === 1 ? `${gs[0]} oyununda` : `${gs.slice(0, -1).join(", ")} ve ${gs[gs.length - 1]} oyunlarında`;
      await updUser(k, y => { const id = `wl-${prev}`; if ((y.inbox || []).some(m => m.id === id)) return y; y.inbox = [{ id, t: Date.now(), x: WEEKWIN(y.n, games) }, ...(y.inbox || [])].slice(0, 30); return y });
    }
  }
  async function allMsgs() {
    for (let i = 0; i < 6; i++) {
      const cur = await db.getE("msg/all"), d = cur ? cur.data : { list: [] }, done = d.seeded || [], add = SEED.filter(m => !done.includes(m.id) && (!m.at || Date.now() + 6e4 >= m.at));
      if (!add.length) return d.list || [];
      const nd = { list: [...add.map(m => ({ id: m.id, t: Date.now(), x: m.x })), ...(d.list || [])].slice(0, 30), seeded: [...done, ...add.map(m => m.id)] };
      const r = await db.set("msg/all", nd, cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true }); if (r.modified) { for (const m of add) await notify("*", m); return nd.list }
    }
    return [];
  }
  async function auth(req) {
    const h = req.headers.get("authorization") || "", t = h.startsWith("Bearer ") ? h.slice(7).trim() : "";
    if (!t || t.length > 100) return null;
    const rec = await db.get("t/" + sha(t));
    if (!rec) return null;
    const u = await db.get("u/" + rec.k);
    if (!u || !(u.toks || []).includes(sha(t))) return null;
    return { u, tok: t };
  }
  async function issue(u) {
    const t = newToken(), h = sha(t);
    u.toks = [...(u.toks || []), h].slice(-MAXTOK);
    await db.set("t/" + h, { k: u.k, c: Date.now() });
    return t;
  }
  async function updUser(k, fn) {
    for (let i = 0; i < 5; i++) {
      const cur = await db.getE("u/" + k); if (!cur) return null;
      const nu = fn(structuredClone(cur.data)); if (!nu) return cur.data;
      const r = await db.set("u/" + k, nu, { onlyIfMatch: cur.etag });
      if (r.modified) return nu;
    }
    throw new Error("busy");
  }
  async function board(b) {
    const r = await db.getE("lb/" + b);
    return r ? r : { data: { rows: [] }, etag: null };
  }
  // tahttan düşenler: Efsaneler'de ilk 3'ün her biri, haftalıkta yalnız 1. (oyuncu siteyi açınca bir kere gösterilir)
  // kayıt: u.fall["a:oyun" | "w:oyun"] = { f: düşmeden önceki sıra, t, w: hafta }
  async function addFall(k, id, f, w) {
    try { await updUser(k, x => { const o = (x.fall || {})[id]; if (o && o.w === w && o.f <= f) return null; x.fall = { ...(x.fall || {}), [id]: { f, t: Date.now(), w } }; return x }) } catch {}
  }
  // gösterirken güncel tabloya bakılır: yerini geri alan ya da haftası biten kayıt gösterilmez
  async function falls(u) {
    const out = [], W = weekInfo().id;
    for (const [id, o] of Object.entries(u.fall || {})) {
      const wk = id[0] === "w", b = id.slice(2), B = BOARDS[b]; if (!B || B.old || (wk && o.w !== W)) continue;
      const d = wk ? await db.get(`lbw/${b}/${W}`) : (await board(b)).data, rows = (d && d.rows) || [], i = rows.findIndex(r => r.k === u.k), up = rows[o.f - 1];
      if (!up || up.k === u.k || (i >= 0 && i < o.f)) continue;
      out.push({ id, t: o.t, b, g: B.t, wk, f: o.f, r: i + 1, by: up.n, l: up.l });
    }
    return out.sort((x, y) => x.f - y.f || y.t - x.t).slice(0, 12);
  }
  async function editBoards(fn) {
    const wid = weekInfo().id;
    for (const key of [...Object.keys(BOARDS).flatMap(b => ["lb/" + b, `lbw/${b}/${wid}`]), "gkl/" + gkDay()]) {
      for (let i = 0; i < 6; i++) {
        const cur = await db.getE(key); if (!cur) break;
        const rows = cur.data.rows || [], nr = fn(rows.map(r => ({ ...r })));
        if (!nr) break;
        const r = await db.set(key, { rows: nr }, { onlyIfMatch: cur.etag });
        if (r.modified) break;
      }
    }
  }
  // kullanıcı adını değiştir: kayıt yeni anahtara taşınır, oturumlar ve liderlik satırları güncellenir
  // force: yönetici özel izinle (emoji vb.) isim verebilir; sadece uzunluk ve görünmez karakter kontrolü
  async function renameUser(oldK, newName, mark, force) {
    const n = cleanName(newName);
    const why = force ? ([...n].length < 2 || [...n].length > 20 ? "İsim 2-20 karakter olmalı." : /[\u0000-\u001f\u007f<>]/.test(n) ? "İsimde geçersiz karakter var." : "") : checkName(n);
    if (why) return [400, { msg: why }];
    const nk = nameKey(n), u = await db.get("u/" + oldK); if (!u) return [404, { msg: "Kullanıcı bulunamadı." }];
    if (nk === oldK) {
      await updUser(oldK, x => { x.n = n; if (mark) x.ren = (x.ren || 0) + 1; return x });
    } else {
      const nu = { ...u, k: nk, n, old: [...(u.old || []), u.n].slice(-5) }; if (mark) nu.ren = (u.ren || 0) + 1;
      const r = await db.set("u/" + nk, nu, { onlyIfNew: true });
      if (!r.modified) return [409, { msg: "Bu kullanıcı adı alınmış, başka bir tane dene." }];
      for (const h of u.toks || []) await db.set("t/" + h, { k: nk, c: Date.now() });
      for (const q of await db.list(`ps/${sha(oldK)}/`)) { const p = await db.get(q); if (p) await db.set(psKey(nk, p.s.endpoint), p); await db.del(q) }
      await db.del("u/" + oldK);
    }
    await editBoards(rows => { let ch = false; rows.forEach(r => { if (r.k === oldK) { r.k = nk; r.n = n; ch = true } }); return ch ? rows : null });
    return [200, { ok: true, name: n }];
  }
  // aynı anda en çok n iş
  async function pool(list, n, fn) { const out = new Array(list.length); let i = 0; await Promise.all(Array.from({ length: Math.min(n, list.length) }, async () => { while (i < list.length) { const j = i++; out[j] = await fn(list[j]) } })); return out }
  const allUsers = async () => (await pool((await db.list("u/")).slice(0, 2000), 20, k => db.get(k))).filter(Boolean);

  // ---------- yedek ----------
  // Bütün kayıtlar tek parça halinde ayrı depoya yazılır. Oturumlar (t/) yazılmaz, hesaptaki listeden yeniden kurulur.
  const BKDAYS = 14, trDate = t => new Date(t + 3 * 3600e3).toISOString().slice(0, 10), bkIdx = async () => ((await bk.get("idx")) || {}).list || [];
  // w: gece | el | once (geri yüklemeden hemen önce) | dosya (panelden yüklenen)
  async function takeBackup(w, d0, t0) {
    const t = Date.now(), d = d0 || {};
    if (!d0) { const keys = (await db.list("")).filter(k => !k.startsWith("t/")); await pool(keys, 20, async k => { const v = await db.get(k); if (v != null) d[k] = v }) }
    const u = Object.keys(d).filter(k => k.startsWith("u/")).length, id = w === "gece" ? trDate(t) : `${trDate(t)}-${w}-${t.toString(36)}`, e = { id, t: t0 || t, a: t, w, u, b: JSON.stringify(d).length };
    await bk.set("g/" + id, { v: 1, t: e.t, d });
    let L = [e, ...(await bkIdx()).filter(x => x.id !== id)].sort((x, y) => y.a - x.a);
    // üye sayısı birden yarıya düştüyse bir şeyler ters gitmiştir: sağlam eski yedekler silinmez
    const most = Math.max(0, ...L.slice(1).map(x => x.u)); if (w === "gece" && u < most / 2) e.bad = 1;
    else { const cnt = {}, gone = L.filter(x => x.id !== id && (x.a < t - BKDAYS * 864e5 || (cnt[x.w] = (cnt[x.w] || (x.w === w ? 1 : 0)) + 1) > (x.w === "gece" ? BKDAYS : 5))); for (const x of gone) await bk.del("g/" + x.id); L = L.filter(x => !gone.includes(x)) }
    await bk.set("idx", { list: L }); return e;
  }
  // k verilirse yalnız o oyuncu: kaybolan puan ve seviyeler geri gelir, sonradan kazandıkları da durur.
  // k yoksa herkes o günkü haline döner; o günden sonra üye olanlara, şifrelere ve açık oturumlara dokunulmaz.
  async function restore(id, k) {
    const s = await bk.get("g/" + id); if (!s) return [404, { msg: "Yedek bulunamadı." }];
    const D = s.d, W = weekInfo().id, snapU = Object.keys(D).filter(x => x.startsWith("u/")).map(x => x.slice(2));
    if (k && !D["u/" + k]) return [404, { msg: "Bu oyuncu o yedekte yok." }];
    await takeBackup("once");
    const cur = await allUsers(), here = new Map(cur.map(u => [u.k, u])), byC = new Map(cur.filter(u => u.c).map(u => [u.c, u.k]));
    const nowK = o => here.has(o) ? o : byC.get((D["u/" + o] || {}).c) || o; // adını değiştirmiş oyuncu yeni adıyla bulunur
    const gone = new Set(); if (!k) for (const o of snapU) { const m = !here.has(nowK(o)) && await db.get("sil/" + sha(o)); if (m && m.t > s.t) gone.add(o) } // panelden bilerek silinen hesap topluca geri gelmez
    const todo = (k ? [k] : snapU).filter(o => !gone.has(o)); let back = 0;
    await pool(todo, 10, async o => {
      const su = D["u/" + o], nk = nowK(o);
      if (here.has(nk)) { await updUser(nk, x => { x.data = k ? mergeData(su.data, x.data || {}) : su.data || {}; return x }); return }
      if ((await db.set("u/" + nk, su, { onlyIfNew: true })).modified) { back++; for (const h of su.toks || []) await db.set("t/" + h, { k: nk, c: Date.now() }); await db.del("sil/" + sha(o)) }
    });
    const nameOf = new Map(todo.map(o => { const nk = nowK(o); return [nk, (here.get(nk) || D["u/" + o]).n] }));
    for (const key of Object.keys(D).filter(x => x.startsWith("lb/") || x.startsWith("lbw/") && x.endsWith("/" + W))) {
      const sr = (D[key].rows || []).filter(r => k ? r.k === k : !gone.has(r.k)).map(r => { const nk = nowK(r.k); return { ...r, k: nk, n: nameOf.get(nk) || r.n } }); if (k && !sr.length) continue;
      for (let i = 0; i < 6; i++) {
        const c = await db.getE(key), rows = (c && c.data.rows) || [], m = new Map(sr.map(r => [r.k, r])), old = new Set(snapU.map(nowK));
        if (k && rows.some(r => r.k === sr[0].k && r.v >= sr[0].v)) break;
        const nr = [...sr, ...rows.filter(r => !m.has(r.k) && (k || !old.has(r.k)))].sort((x, y) => y.v - x.v || x.t - y.t).slice(0, KEEP);
        if ((await db.set(key, { ...(c ? c.data : {}), rows: nr }, c ? { onlyIfMatch: c.etag } : { onlyIfNew: true })).modified) break;
      }
    }
    // geri kalanlar (mesajlar, sayaçlar, bildirim anahtarı) yalnız tamamen kaybolmuşsa yerine konur
    if (!k) { const noPs = !(await db.list("ps/")).length; for (const key of Object.keys(D)) if (!/^(u|lb|lbw)\//.test(key) && (noPs || !key.startsWith("ps/")) || key.startsWith("lbw/") && !key.endsWith("/" + W)) await db.set(key, D[key], { onlyIfNew: true }) }
    return [200, { ok: true, n: todo.length, back }];
  }
  // indirilen dosya yönetim şifresiyle kilitlidir; bildirim anahtarı ve telefon adresleri dosyaya girmez
  const fkey = (pw, salt) => crypto.scryptSync("yedek:" + pw, salt, 32);
  function lockFile(s, pw) {
    const d = {}; for (const q in s.d) if (!q.startsWith("push/") && !q.startsWith("ps/")) d[q] = s.d[q];
    const salt = crypto.randomBytes(16), iv = crypto.randomBytes(12), c = crypto.createCipheriv("aes-256-gcm", fkey(pw, salt), iv), x = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify({ v: 1, t: s.t, d }))), c.final()]);
    return { firi: "yedek", v: 1, t: s.t, salt: salt.toString("base64"), iv: iv.toString("base64"), tag: c.getAuthTag().toString("base64"), x: x.toString("base64") };
  }
  function openFile(f, pw) {
    const B = q => Buffer.from(String(q || ""), "base64"), c = crypto.createDecipheriv("aes-256-gcm", fkey(pw, B(f.salt)), B(f.iv)); c.setAuthTag(B(f.tag));
    return JSON.parse(zlib.gunzipSync(Buffer.concat([c.update(B(f.x)), c.final()]), { maxOutputLength: 2e8 }).toString());
  }

  // ---------- ziyaret ölçümü ----------
  // zy/<gün>: yalnız toplam sayılar; ad, IP adresi ya da cihaz numarası yazılmaz. Üyenin kendi sayacı hesabında durur (vn, vl, vis).
  const ZSRC = new Set(["direk", "app", "oda", "kelime", "bildirim", "google", "arama", "instagram", "tiktok", "facebook", "whatsapp", "youtube", "x", "diger"]), ZDEV = new Set(["ios", "android", "pc"]), ZKEEP = 90;
  const BOT = /bot|crawl|spider|slurp|lighthouse|headless|preview|facebookexternalhit|whatsapp\//i;
  async function zyEdit(day, fn) {
    for (let i = 0; i < 8; i++) { const c = await db.getE("zy/" + day), d = c ? c.data : {}; fn(d); if ((await db.set("zy/" + day, d, c ? { onlyIfMatch: c.etag } : { onlyIfNew: true })).modified) return; await new Promise(r => setTimeout(r, Math.random() * 60)) }
  }
  const isAdmin = req => { const k = req.headers.get("x-admin-key") || ""; return !!adminKey && k.length >= 8 && eq(sha(k), sha(adminKey)) };
  const slow = () => new Promise(r => setTimeout(r, 600));
  const top = rows => rows.slice(0, SHOW).map((r, i) => ({ r: i + 1, n: r.n, v: r.v, l: r.l || "" }));

  const routes = {
    "GET check": async (req, url) => {
      const n = cleanName(url.searchParams.get("n"));
      const why = checkName(n); if (why) return [200, { ok: false, msg: why }];
      const ex = await db.get("u/" + nameKey(n));
      return [200, ex ? { ok: false, msg: "Bu kullanıcı adı alınmış, başka bir tane dene." } : { ok: true }];
    },
    "POST register": async (req, url, body) => {
      const n = cleanName(body.n), why = checkName(n);
      if (why) return [400, { msg: why }];
      if (pinWhy(body.pin)) return [400, { msg: pinWhy(body.pin) }];
      const k = nameKey(n), salt = crypto.randomBytes(16).toString("hex");
      const code = newCode();
      const u = { k, n, salt, ph: hashPin(body.pin, salt), rh: hashCode(code, salt), toks: [], fails: 0, lock: 0, data: cleanData(body.data), c: Date.now(), inbox: [{ id: "hg" + crypto.randomBytes(5).toString("hex"), t: Date.now(), x: WELCOME(n) }] };
      if (JSON.stringify(u.data).length > MAXDATA) u.data = {};
      const t = newToken(); u.toks = [sha(t)];
      const r = await db.set("u/" + k, u, { onlyIfNew: true });
      if (!r.modified) return [409, { msg: "Bu kullanıcı adı alınmış, başka bir tane dene." }];
      await db.set("t/" + sha(t), { k, c: Date.now() });
      return [200, { token: t, name: n, data: u.data, code }];
    },
    "POST login": async (req, url, body) => {
      const n = cleanName(body.n), k = nameKey(n);
      const u = await db.get("u/" + k);
      const bad = [401, { msg: "Kullanıcı adı ya da PIN yanlış." }];
      if (!u || !pinOk(body.pin)) return bad;
      if (u.lock && u.lock > Date.now()) return [429, { msg: `Çok fazla yanlış deneme. ${waitTx(u.lock - Date.now())} sonra tekrar dene ya da "PIN'imi unuttum" ile kurtarma kodunu kullan.` }];
      if (!eq(hashPin(body.pin, u.salt), u.ph)) {
        await updUser(k, x => { x.fails = (x.fails || 0) + 1; if (x.fails >= MAXFAIL) { x.lock = Date.now() + lockMs(x.lkn); x.lkn = (x.lkn || 0) + 1; x.fails = 0 } return x });
        return bad;
      }
      const t = newToken(), h = sha(t);
      const nu = await updUser(k, x => { x.fails = 0; x.lock = 0; x.lkn = 0; x.m = Date.now(); x.toks = [...(x.toks || []), h].slice(-MAXTOK); return x });
      await db.set("t/" + h, { k, c: Date.now() });
      return [200, { token: t, name: nu.n, data: (await healed(nu)).data || {}, own: await owner(nu), ren: nu.ren || 0 }];
    },
    "GET me": async (req) => {
      try { await fixScore() } catch {}
      const a = await auth(req); if (!a) return [401, { msg: "Oturum bulunamadı." }];
      a.u = await healed(a.u);
      return [200, { name: a.u.n, data: a.u.data || {}, own: await owner(a.u), fall: await falls(a.u), ren: a.u.ren || 0, hasCode: !!a.u.rh }];
    },
    "POST save": async (req, url, body) => {
      const a = await auth(req); if (!a) return [401, { msg: "Oturum bulunamadı." }];
      const d = cleanData(body.data); if (JSON.stringify(d).length > MAXDATA) return [413, { msg: "Veri çok büyük." }];
      await healed(a.u);
      const nu = await updUser(a.u.k, x => { x.data = mergeData(x.data, d); x.m = Date.now(); return x }), m = (nu && nu.data) || d;
      return [200, ahead(m, d) ? { ok: true, data: m } : { ok: true }];
    },
    "POST logout": async (req) => {
      const a = await auth(req); if (!a) return [200, { ok: true }];
      const h = sha(a.tok);
      await updUser(a.u.k, x => { x.toks = (x.toks || []).filter(y => y !== h); return x });
      await db.del("t/" + h);
      return [200, { ok: true }];
    },
    "POST score": async (req, url, body) => {
      const a = await auth(req); if (!a) return [401, { msg: "Liderlik tablosu için giriş yapmalısın." }];
      const b = String(body.b || ""), B = BOARDS[b]; if (!B || B.old) return [400, { msg: "Bilinmeyen oyun." }];
      const v = Math.floor(Number(body.v)); if (!Number.isFinite(v) || v <= 0 || v > B.max) return [400, { msg: "Geçersiz puan." }];
      const mz = (x, hi) => x == null || !Number.isFinite(Number(x)) ? null : Math.min(hi, Math.max(0, Math.floor(Number(x)))), sd = mz(body.d, 6048e2), sm = mz(body.m, 1e6), sf = mz(body.f, v), ms = sd == null ? {} : { d: sd, m: sm || 0, ...(sf ? { f: sf } : {}) };
      const l = String(body.l || "").slice(0, 40), W = weekInfo(), wkey = `lbw/${b}/${W.id}`;
      // 1) tüm zamanlar (Efsaneler): kişinin en iyi değeri
      let allOld = 0, allRes = null;
      for (let i = 0; i < 6 && !allRes; i++) {
        const cur = await board(b), rows = cur.data.rows || [], oi = rows.findIndex(r => r.k === a.u.k), old = oi >= 0 ? rows[oi] : null;
        allOld = old ? old.v : 0;
        if (old && old.v >= v) { allRes = { rank: oi + 1, top: rows.slice(0, LEG), legend: false }; break }
        const prevIn = oi >= 0 && oi < LEG;
        const nr = rows.filter(r => r.k !== a.u.k); nr.push({ k: a.u.k, n: a.u.n, v, l, t: Date.now(), ...ms, p: allOld }); nr.sort((x, y) => y.v - x.v || x.t - y.t);
        const kept = nr.slice(0, KEEP), idx = kept.findIndex(r => r.k === a.u.k);
        const r = await db.set("lb/" + b, { rows: kept }, cur.etag ? { onlyIfMatch: cur.etag } : { onlyIfNew: true });
        if (!r.modified) continue;
        allRes = { rank: idx + 1, top: kept.slice(0, LEG), legend: idx >= 0 && idx < LEG && !prevIn };
        if (idx >= 0) for (let j = idx; j < Math.min(LEG, oi < 0 ? rows.length : oi); j++) await addFall(rows[j].k, "a:" + b, j + 1, 0);
      }
      // 2) bu hafta: puan biriktiren oyunlarda bu hafta kazanılan, diğerlerinde haftanın en iyisi
      for (let i = 0; i < 6; i++) {
        const cur = await db.getE(wkey), rows = (cur && cur.data.rows) || [], oi = rows.findIndex(r => r.k === a.u.k), old = oi >= 0 ? rows[oi] : null;
        const prevLeader = rows[0] ? rows[0].k : null;
        let vw = v, base = 0, lw = l;
        if (B.cum) { base = old ? old.base : allOld; vw = v - base; lw = `+${fmtN(vw)} puan`; }
        const all = { rank: allRes ? allRes.rank : 0, top: top(allRes ? allRes.top : []), legend: !!(allRes && allRes.legend) };
        if (vw <= 0 || (old && old.v >= vw)) { const rank = oi + 1; return [200, { improved: false, rank: oi >= 0 && rank <= SHOW ? rank : 0, leader: oi === 0, top: top(rows), all, end: W.end }] }
        const nr = rows.filter(r => r.k !== a.u.k); nr.push({ k: a.u.k, n: a.u.n, v: vw, l: lw, t: Date.now(), base, ...ms, p: BOARDS[b].cum ? (old ? old.v : 0) : allOld }); nr.sort((x, y) => y.v - x.v || x.t - y.t);
        const kept = nr.slice(0, KEEP), idx = kept.findIndex(r => r.k === a.u.k);
        if (idx < 0) return [200, { improved: true, rank: 0, leader: false, top: top(rows), all, end: W.end }];
        const r = await db.set(wkey, { rows: kept }, cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true });
        if (!r.modified) continue;
        const rank = idx + 1;
        if (rank === 1 && prevLeader && prevLeader !== a.u.k) await addFall(prevLeader, "w:" + b, 1, W.id);
        return [200, { improved: true, rank: rank <= SHOW ? rank : 0, leader: rank === 1, newLeader: rank === 1 && prevLeader !== a.u.k, top: top(kept), all, end: W.end }];
      }
      return [503, { msg: "Yoğunluk var, tekrar dene." }];
    },
    // açık telefondan (oturum varken) PIN değiştir: eski PIN gerekmez
    "POST pin": async (req, url, body) => {
      const a = await auth(req); if (!a) return [401, { msg: "Oturum bulunamadı." }];
      if (pinWhy(body.pin)) return [400, { msg: pinWhy(body.pin) }];
      await updUser(a.u.k, x => { x.ph = hashPin(body.pin, x.salt); x.fails = 0; x.lock = 0; x.lkn = 0; return x });
      return [200, { ok: true }];
    },
    // yeni kurtarma kodu üret (eskisi geçersiz olur)
    "POST newcode": async (req) => {
      const a = await auth(req); if (!a) return [401, { msg: "Oturum bulunamadı." }];
      const code = newCode();
      await updUser(a.u.k, x => { x.rh = hashCode(code, x.salt); return x });
      return [200, { code }];
    },
    // PIN'imi unuttum: kullanıcı adı + kurtarma kodu ile yeni PIN
    "POST recover": async (req, url, body) => {
      const n = cleanName(body.n), k = nameKey(n), u = await db.get("u/" + k);
      const bad = [401, { msg: "Kullanıcı adı ya da kurtarma kodu yanlış." }];
      if (!u || !u.rh) return bad;
      if (pinWhy(body.pin)) return [400, { msg: pinWhy(body.pin) }];
      if (u.rlock && u.rlock > Date.now()) return [429, { msg: `Çok fazla yanlış deneme. ${waitTx(u.rlock - Date.now())} sonra tekrar dene.` }]; // kodun kilidi PIN kilidinden ayrı
      if (!eq(hashCode(body.code, u.salt), u.rh)) {
        await updUser(k, x => { x.rf = (x.rf || 0) + 1; if (x.rf >= MAXFAIL) { x.rlock = Date.now() + LOCKMS; x.rf = 0 } return x });
        return bad;
      }
      const t = newToken(), h = sha(t);
      const nu = await updUser(k, x => { x.ph = hashPin(body.pin, x.salt); x.fails = 0; x.lock = 0; x.lkn = 0; x.rf = 0; x.m = Date.now(); x.toks = [...(x.toks || []), h].slice(-MAXTOK); return x });
      await db.set("t/" + h, { k, c: Date.now() });
      return [200, { token: t, name: nu.n, data: nu.data || {}, ren: nu.ren || 0 }];
    },
    "POST rename": async (req, url, body) => {
      const a = await auth(req); if (!a) return [401, { msg: "Oturum bulunamadı." }];
      if ((a.u.ren || 0) >= 1) return [403, { msg: "Kullanıcı adını sadece 1 defa değiştirebilirsin, hakkını kullandın." }];
      const n1 = cleanName(body.n1), n2 = cleanName(body.n2);
      if (n1 !== n2) return [400, { msg: "İki kullanıcı adı aynı değil, tekrar yaz." }];
      if (nameKey(n1) === a.u.k && n1 === a.u.n) return [400, { msg: "Yeni kullanıcı adı eskisiyle aynı." }];
      return renameUser(a.u.k, n1, true);
    },
    // ---------- yönetim (ADMIN_KEY ile) ----------
    "POST admin/login": async (req) => { if (!isAdmin(req)) { await slow(); return [401, { msg: "Şifre yanlış." }] } return [200, { ok: true }] },
    "GET admin/users": async (req) => {
      if (!isAdmin(req)) { await slow(); return [401, { msg: "Şifre yanlış." }] }
      const out = [], pn = {};
      for (const q of await db.list("ps/")) { const h = q.split("/")[1]; pn[h] = (pn[h] || 0) + 1 } // bildirim açık cihaz sayısı
      for (const u of await allUsers()) { out.push({ np: pn[sha(u.k)] || 0, k: u.k, n: u.n, c: u.c || 0, m: u.m || 0, ren: u.ren || 0, code: !!u.rh, old: u.old || [], lock: u.lock && u.lock > Date.now() ? u.lock : 0, dev: (u.toks || []).length }) }
      out.sort((x, y) => (y.c || 0) - (x.c || 0));
      return [200, { users: out, gp: pn.misafir || 0 }];
    },
    "POST admin/rename": async (req, url, body) => { if (!isAdmin(req)) { await slow(); return [401, { msg: "Şifre yanlış." }] } return renameUser(String(body.k || ""), body.n, false, !!body.force) },
    "POST admin/pin": async (req, url, body) => {
      if (!isAdmin(req)) { await slow(); return [401, { msg: "Şifre yanlış." }] }
      if (!pinOk(body.pin)) return [400, { msg: "PIN 4 rakam olmalı." }];
      // tuz aynı kalır: oyuncunun kurtarma kodu PIN değişince de çalışsın
      const nu = await updUser(String(body.k || ""), x => { x.ph = hashPin(body.pin, x.salt); x.fails = 0; x.lock = 0; x.lkn = 0; return x });
      return nu ? [200, { ok: true }] : [404, { msg: "Kullanıcı bulunamadı." }];
    },
    "POST admin/delete": async (req, url, body) => {
      if (!isAdmin(req)) { await slow(); return [401, { msg: "Şifre yanlış." }] }
      const k = String(body.k || ""), u = await db.get("u/" + k); if (!u) return [404, { msg: "Kullanıcı bulunamadı." }];
      for (const h of u.toks || []) await db.del("t/" + h);
      for (const q of await db.list(`ps/${sha(k)}/`)) await db.del(q);
      await db.del("u/" + k); await db.set("sil/" + sha(k), { t: Date.now() }); // toplu geri yüklemede geri gelmesin diye işaret (isim yazmaz)
      await editBoards(rows => { const nr = rows.filter(r => r.k !== k); return nr.length !== rows.length ? nr : null });
      return [200, { ok: true }];
    },
    // --- mesajlar: yönetici yazar, oyuncu sadece okur ---
    "GET inbox": async (req) => {
      const a = await auth(req); if (!a) return [401, { msg: "Giriş yapmalısın." }];
      try { await weekCongrats() } catch {}
      a.u = (await db.get("u/" + a.u.k)) || a.u;
      a.u = await seedDm(a.u);
      const gl = await allMsgs(), since = (a.u.c || 0) - 7 * 864e5;
      const msgs = [...gl.filter(m => m.t >= since).map(m => ({ id: m.id, t: m.t, x: m.x, all: true })), ...(a.u.inbox || []).map(m => ({ id: m.id, t: m.t, x: m.x, all: false }))].sort((x, y) => y.t - x.t).slice(0, 40);
      return [200, { msgs, mr: a.u.mr || 0, rd: a.u.rd || [], fall: await falls(a.u) }];
    },
    // --- telefon bildirimi aboneliği ---
    "GET push/key": async () => push ? [200, { key: (await pushKeys()).pub }] : [503, { msg: "Bildirimler şu an kapalı." }],
    "POST push/on": async (req, url, body) => {
      const a = await auth(req), s = push && push.okSub(body.s); if (!s) return [400, { msg: "Bu tarayıcıda bildirim açılamadı." }];
      const hi = async () => { if (!body.q) await push.send(s, { t: "🔔 Bildirimler açıldı!", b: Date.now() < 1800000000000 ? "Yeni oyunlar geldi: 🐿️ Sincap Koşusu ve ♟️ iki kişilik Satranç. Hemen dene!" : "Yeni oyunlar ve mesajlar artık telefonuna gelecek.", g: "hg" }, await pushKeys()) };
      const gq = "ps/misafir/" + sha(s.endpoint).slice(0, 32); // üye olmayanlar yalnız herkese giden bildirimleri alır
      if (!a) { if ((await db.list("ps/misafir/")).length >= 5000) return [503, { msg: "Şu an açılamadı, kullanıcı adı alıp tekrar dene." }]; await db.set(gq, { s, t: Date.now() }); await hi(); return [200, { ok: true }] }
      await db.del(gq);
      const old = await db.list(`ps/${sha(a.u.k)}/`), q = psKey(a.u.k, s.endpoint); for (const o of old.filter(o => o !== q).slice(0, Math.max(0, old.length - 5))) await db.del(o); // en çok 6 cihaz
      await db.set(q, { s, t: Date.now() });
      await hi();
      return [200, { ok: true }];
    },
    "POST push/off": async (req, url, body) => {
      const a = await auth(req); if (!a) { await db.del("ps/misafir/" + sha(String(body.e || "")).slice(0, 32)); return [200, { ok: true }] }
      await db.del(psKey(a.u.k, String(body.e || ""))); return [200, { ok: true }];
    },
    // düşüş bildirimi görüldü: o ana kadarki kayıtlar silinir
    "POST fall/ok": async (req, url, body) => {
      const a = await auth(req); if (!a) return [401, { msg: "Giriş yapmalısın." }];
      const s = Array.isArray(body.s) ? body.s.slice(0, 40) : [];
      await updUser(a.u.k, x => { if (!x.fall) return null; for (const q of s) { const o = q && x.fall[String(q.id)]; if (o && o.t <= +q.t) delete x.fall[String(q.id)] } return x });
      return [200, { ok: true }];
    },
    "POST inbox/read": async (req, url, body) => {
      const a = await auth(req); if (!a) return [401, { msg: "Giriş yapmalısın." }];
      const id = String(body.id || "").slice(0, 20); if (!id) return [400, { msg: "Mesaj yok." }];
      await updUser(a.u.k, x => { const r = x.rd || []; if (!r.includes(id)) x.rd = [id, ...r].slice(0, 200); return x }); return [200, { ok: true }];
    },
    "POST admin/msg": async (req, url, body) => {
      if (!isAdmin(req)) { await slow(); return [401, { msg: "Şifre yanlış." }] }
      const x = String(body.x || "").replace(/\r/g, "").trim().slice(0, 600), to = String(body.to || "");
      if (!x) return [400, { msg: "Mesaj boş olamaz." }];
      const m = { id: crypto.randomBytes(6).toString("hex"), t: Date.now(), x };
      if (to === "*") {
        for (let i = 0; i < 6; i++) { const cur = await db.getE("msg/all"), list = cur ? cur.data.list || [] : [];
          const r = await db.set("msg/all", { ...(cur ? cur.data : {}), list: [m, ...list].slice(0, 30) }, cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true }); if (r.modified) return [200, { ok: true, push: await notify("*", m) }] }
        return [503, { msg: "Tekrar dene." }];
      }
      const u = await updUser(to, y => { y.inbox = [m, ...(y.inbox || [])].slice(0, 30); return y });
      return u ? [200, { ok: true, push: await notify(to, m) }] : [404, { msg: "Kullanıcı bulunamadı." }];
    },
    "GET admin/msgs": async (req) => {
      if (!isAdmin(req)) { await slow(); return [401, { msg: "Şifre yanlış." }] }
      try { await weekCongrats() } catch {}
      const out = (await allMsgs()).map(m => ({ ...m, to: "*", n: "Herkes" }));
      for (let u of await allUsers()) { u = await seedDm(u); if (u.inbox) for (const m of u.inbox) out.push({ ...m, to: u.k, n: u.n, read: (u.mr || 0) >= m.t || (u.rd || []).includes(m.id) }) }
      out.sort((x, y) => y.t - x.t); return [200, { msgs: out.slice(0, 200) }];
    },
    "POST admin/msgdel": async (req, url, body) => {
      if (!isAdmin(req)) { await slow(); return [401, { msg: "Şifre yanlış." }] }
      const id = String(body.id || ""), to = String(body.to || "");
      if (to === "*") { for (let i = 0; i < 6; i++) { const cur = await db.getE("msg/all"); if (!cur) break; const r = await db.set("msg/all", { ...cur.data, list: (cur.data.list || []).filter(m => m.id !== id) }, { onlyIfMatch: cur.etag }); if (r.modified) break } }
      else await updUser(to, y => { y.inbox = (y.inbox || []).filter(m => m.id !== id); return y });
      return [200, { ok: true }];
    },
    "GET admin/boards": async (req) => {
      if (!isAdmin(req)) { await slow(); return [401, { msg: "Şifre yanlış." }] }
      const out = {}, W = weekInfo();
      for (const b of Object.keys(BOARDS)) { const cur = await board(b), wk = await db.get(`lbw/${b}/${W.id}`); out[b] = { t: BOARDS[b].t, rows: checkRows(b, cur.data.rows || []), wrows: checkRows(b, (wk && wk.rows) || []) } }
      return [200, { boards: out }];
    },
    "POST admin/lbdel": async (req, url, body) => {
      if (!isAdmin(req)) { await slow(); return [401, { msg: "Şifre yanlış." }] }
      const b = String(body.b || ""), k = String(body.k || ""); if (!BOARDS[b]) return [400, { msg: "Bilinmeyen oyun." }];
      const lk = body.w ? `lbw/${b}/${weekInfo().id}` : "lb/" + b;
      for (let i = 0; i < 6; i++) { const cur = await db.getE(lk); if (!cur) return [200, { ok: true }]; const rows = (cur.data.rows || []).filter(r => r.k !== k);
        const r = await db.set(lk, { rows }, { onlyIfMatch: cur.etag }); if (r.modified) return [200, { ok: true }] }
      return [503, { msg: "Yoğunluk var, tekrar dene." }];
    },
    // --- yedek (yönetim) ---
    "GET admin/yedek": async (req) => { if (!isAdmin(req)) { await slow(); return [401, { msg: "Şifre yanlış." }] } return bk ? [200, { list: await bkIdx() }] : [503, { msg: "Yedek deposu kapalı." }] },
    "POST admin/yedek/al": async (req) => { if (!isAdmin(req)) { await slow(); return [401, { msg: "Şifre yanlış." }] } return [200, { ok: true, e: await takeBackup("el") }] },
    "GET admin/yedek/uye": async (req, url) => {
      if (!isAdmin(req)) { await slow(); return [401, { msg: "Şifre yanlış." }] }
      const s = await bk.get("g/" + String(url.searchParams.get("id") || "")); if (!s) return [404, { msg: "Yedek bulunamadı." }];
      const cur = await allUsers(), K = new Set(cur.map(u => u.k)), T = new Set(cur.map(u => u.c).filter(Boolean));
      return [200, { users: Object.keys(s.d).filter(q => q.startsWith("u/")).map(q => s.d[q]).map(u => ({ k: u.k, n: u.n, yok: !K.has(u.k) && !T.has(u.c) })).sort((x, y) => x.n.localeCompare(y.n, "tr")) }];
    },
    "GET admin/yedek/indir": async (req, url) => {
      if (!isAdmin(req)) { await slow(); return [401, { msg: "Şifre yanlış." }] }
      const s = await bk.get("g/" + String(url.searchParams.get("id") || "")); if (!s) return [404, { msg: "Yedek bulunamadı." }];
      return [200, { name: `firi-yedek-${trDate(s.t)}.json`, file: lockFile(s, adminKey) }];
    },
    "POST admin/yedek/yukle": async (req, url, body) => {
      if (!isAdmin(req)) { await slow(); return [401, { msg: "Şifre yanlış." }] }
      const f = body.f; if (!f || f.firi !== "yedek") return [400, { msg: "Bu bir FİRİ GAMES yedek dosyası değil." }];
      let s; try { s = openFile(f, body.pw ? String(body.pw) : adminKey) } catch { return [422, { msg: "Dosya açılamadı. Yedek alındığında yönetim şifresi farklıysa o şifreyi yaz.", pw: 1 }] }
      if (!s || !s.d || !Object.keys(s.d).some(q => q.startsWith("u/"))) return [400, { msg: "Dosyanın içi boş." }];
      return [200, { ok: true, e: await takeBackup("dosya", s.d, s.t) }];
    },
    "POST admin/yedek/geri": async (req, url, body) => { if (!isAdmin(req)) { await slow(); return [401, { msg: "Şifre yanlış." }] } return restore(String(body.id || ""), body.k ? String(body.k) : "") },
    // --- ziyaret ölçümü: telefon, en az 30 dakika aradan sonra açılınca bir kez haber verir ---
    "POST selam": async (req, url, body, cc) => {
      if (BOT.test(req.headers.get("user-agent") || "bot")) return [200, { ok: true }];
      const a = await auth(req), day = weekDay(), now = Date.now(); let mu = 0, skip = false;
      if (body.u && !a) return [200, { ok: true }];
      if (a) await updUser(a.u.k, x => { const v = x.vis || {}; skip = !!body.u && now - (x.vl || 0) < 18e5; if (skip) return null; mu = v[day] ? 0 : 1; x.vis = {}; for (const q in v) if (+q > day - 30) x.vis[q] = v[q]; x.vis[day] = (v[day] | 0) + 1; x.vn = (x.vn || 0) + 1; x.vl = now; return x });
      if (skip) return [200, { ok: true }];
      const s = ZSRC.has(body.s) ? body.s : "diger", dv = ZDEV.has(body.c) ? body.c : "pc", p = body.p === "n" || body.p === "e" ? body.p : Math.floor(Number(body.p)), h = Math.floor((now + 3 * 3600e3) % 864e5 / 3600e3), add = (o, k, q) => { o[k] = o[k] || {}; o[k][q] = (o[k][q] | 0) + 1 };
      await zyEdit(day, d => {
        if (a) d.mu = (d.mu | 0) + mu; else if (p === "n" || p === "e" || p >= 1) add(d, "g", p > 31 ? 31 : p); // g: o günkü ayrı misafir telefonlar, kaç gün sonra geldiğine göre
        if (body.u) return; // açıkken giriş yapan: ziyaret zaten sayıldı
        d.v = (d.v | 0) + 1; add(d, "s", s); if (body.g) { add(d, "d", dv); add(d, "c", /^[A-Z]{2}$/.test(cc || "") ? cc : "??") } (d.h = d.h || new Array(24).fill(0))[h]++;
      });
      const r = Math.floor(Number(body.r)); if (r >= day - 30 && r < day) await zyEdit(r, d => { d.rb = (d.rb | 0) + 1 }); // o gün ilk kez gelen biri sonra geri döndü
      return [200, { ok: true }];
    },
    "GET admin/zy": async (req) => {
      if (!isAdmin(req)) { await slow(); return [401, { msg: "Şifre yanlış." }] }
      const day = weekDay(), N = 30, ds = Array.from({ length: N }, (_, i) => day - N + 1 + i), Z = await pool(ds, 15, d => db.get("zy/" + d)), P = ((await db.get("plays")) || {}).d || {}, us = await allUsers(), g = z => Object.values((z && z.g) || {}).reduce((x, y) => x + y, 0);
      // n günlük pencerede ayrı misafir telefon sayısı: pencerenin içinde daha önce gelmemiş olanlar sayılır
      const uniq = (i0, i1) => { let t = 0; for (let i = i0; i <= i1; i++) for (const [q, c] of Object.entries((Z[i] && Z[i].g) || {})) if (q === "n" || q === "e" || +q > i - i0) t += c; return t };
      const mem = (i0, i1) => us.filter(u => Object.keys(u.vis || {}).some(q => +q >= ds[i0] && +q <= ds[i1])).length;
      const win = (i0, i1) => { const o = { g: uniq(i0, i1), m: mem(i0, i1), v: 0, n: 0, s: {}, c: {}, d: {}, h: new Array(24).fill(0) }; for (let i = i0; i <= i1; i++) { const z = Z[i]; if (!z) continue; o.v += z.v | 0; o.n += ((z.g || {}).n) | 0; for (const q of ["s", "c", "d"]) for (const k in z[q] || {}) o[q][k] = (o[q][k] | 0) + z[q][k]; (z.h || []).forEach((x, j) => { o.h[j] += x }) } return o };
      let cn = 0, cb = 0; for (let i = 0; i < N - 1; i++) if (Z[i]) { cn += ((Z[i].g || {}).n) | 0; cb += Z[i].rb | 0 } // bugün gelenler henüz dönemez, sayılmaz
      const pl = {}; for (const [q, v] of Object.entries(P)) if (+q > day - 7) for (const k in v) pl[k] = (pl[k] | 0) + v[k];
      return [200, { day, first: ds.find((_, i) => Z[i]) || null, days: ds.map((d, i) => ({ d, g: g(Z[i]), m: mem(i, i), v: (Z[i] && Z[i].v) | 0, n: (Z[i] && Z[i].g && Z[i].g.n) | 0 })), w: { 1: win(N - 1, N - 1), 7: win(N - 7, N - 1), 30: win(0, N - 1) }, ret: { n: cn, b: Math.min(cn, cb) }, plays: pl,
        users: us.filter(u => u.vn).map(u => ({ k: u.k, n: u.n, t: u.vn, l: u.vl || 0, d1: (u.vis || {})[day] | 0, d7: Object.entries(u.vis || {}).reduce((s, [q, c]) => s + (+q > day - 7 ? c : 0), 0), g: Object.keys(u.vis || {}).length })) }];
    },
    // --- en çok oynananlar: son 7 gün, yeni günler daha ağır basar ---
    "POST play": async (req, url, body) => {
      const g = String(body.g || ""); if (!PLAYS.has(g)) return [400, { msg: "Bilinmeyen oyun." }];
      const day = weekDay();
      for (let i = 0; i < 6; i++) {
        const cur = await db.getE("plays"), d = {}; for (const [k, v] of Object.entries((cur && cur.data.d) || {})) if (+k > day - 7) d[k] = v;
        d[day] = { ...(d[day] || {}) }; d[day][g] = (d[day][g] | 0) + 1;
        const r = await db.set("plays", { d }, cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true }); if (r.modified) break;
      }
      return [200, { ok: true }];
    },
    // --- günün kelimesini bilenler: en az denemede bulan üstte, eşitlikte önce bulan; kişi başı tek kayıt, ilki geçerli ---
    "POST gk": async (req, url, body) => {
      const a = await auth(req); if (!a) return [401, { msg: "Giriş yapmalısın." }];
      const d = Math.floor(Number(body.d)), n = Math.floor(Number(body.n));
      if (d !== gkDay() || !(n >= 1 && n <= 6)) return [400, { msg: "Bu kelimenin süresi doldu." }];
      for (let i = 0; i < 8; i++) {
        const cur = await db.getE("gkl/" + d), rows = (cur && cur.data.rows) || [];
        if (rows.some(x => x.k === a.u.k)) return [200, { ok: true }];
        const nr = [...rows, { k: a.u.k, n: a.u.n, c: n, t: Date.now() }].sort((x, y) => x.c - y.c || x.t - y.t).slice(0, 3000);
        if ((await db.set("gkl/" + d, { rows: nr }, cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true })).modified) return [200, { ok: true }];
      }
      return [503, { msg: "Yoğunluk var, tekrar dene." }];
    },
    "GET gk": async (req) => {
      const a = await auth(req), rows = ((await db.get("gkl/" + gkDay())) || {}).rows || [], i = a ? rows.findIndex(x => x.k === a.u.k) : -1;
      return [200, { d: gkDay(), total: rows.length, rows: rows.slice(0, 50).map(x => ({ n: x.n, c: x.c })), me: i >= 0 ? { r: i + 1, c: rows[i].c } : null }];
    },
    "GET plays": async () => {
      const day = weekDay(), o = {}, c = await db.get("plays");
      for (const [k, v] of Object.entries((c && c.d) || {})) { const age = day - k; if (age >= 0 && age < 7) for (const g in v) o[g] = Math.round(((o[g] || 0) + v[g] * 0.8 ** age) * 100) / 100 }
      return [200, { p: o }];
    },
    "GET top": async (req, url) => {
      try { await fixScore() } catch {}
      const bs = String(url.searchParams.get("b") || "").split(",").filter(b => BOARDS[b]).slice(0, 20);
      const out = {};
      const W = weekInfo();
      for (const b of bs) { const cur = await board(b), wk = await db.get(`lbw/${b}/${W.id}`); out[b] = { w: top((wk && wk.rows) || []), a: top((cur.data.rows || []).slice(0, LEG)) };
        // ?kayit=1: süreleri yalnız sunucu günlüğüne yazar, cevap herkese verilenle aynıdır
        if (url.searchParams.get("kayit") === "1") for (const [w, rs] of [["tum", cur.data.rows || []], ["hafta", (wk && wk.rows) || []]]) console.log("PUAN " + b + " " + w + " " + JSON.stringify(checkRows(b, rs).slice(0, 12).map(({ k, r, l, ...x }) => x))) }
      return [200, { boards: out, end: W.end }];
    },
  };

  async function handle(req, cc) {
    const url = new URL(req.url);
    const name = url.pathname.replace(/^\/api\/?/, "").replace(/\/$/, "");
    const fn = routes[req.method + " " + name];
    const H = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
    if (!fn) return new Response(JSON.stringify({ msg: "Bulunamadı." }), { status: 404, headers: H });
    let body = {};
    if (req.method === "POST") {
      try { const txt = await req.text(); if (txt.length > (name === "admin/yedek/yukle" && isAdmin(req) ? 5.5e6 : MAXDATA * 2)) return new Response(JSON.stringify({ msg: "Çok büyük." }), { status: 413, headers: H }); body = txt ? JSON.parse(txt) : {} } catch { return new Response(JSON.stringify({ msg: "Geçersiz istek." }), { status: 400, headers: H }) }
    }
    try {
      const [st, js] = await fn(req, url, body || {}, cc);
      return new Response(JSON.stringify(js), { status: st, headers: H });
    } catch (e) {
      console.error(e);
      return new Response(JSON.stringify({ msg: "Sunucu hatası, biraz sonra tekrar dene." }), { status: 500, headers: H });
    }
  }
  // zamanlı iş (gunluk.mjs) çağırır, dışarıya açık adresi yoktur: her gün 9.00'da bildirimi açık telefonlara günün kelimesi haberi, günde bir kez
  handle.daily = async () => {
    const d = Math.floor((Date.now() - 6 * 3600e3 + 6e4) / 864e5);
    if (!(await db.set("gk/" + d, { t: Date.now() }, { onlyIfNew: true })).modified) return 0;
    await db.del("gk/" + (d - 1)); await db.del("gkl/" + (d - 2));
    // duyuru günü: mesaj kutusuna düşen tanıtım zaten bildirim olarak gider, ikinci bildirim atılmaz
    const m0 = ((await db.get("msg/all")) || {}).seeded || []; await allMsgs(); const m1 = ((await db.get("msg/all")) || {}).seeded || [];
    if (m1.includes("gk-duyuru-1") && (!m0.includes("gk-duyuru-1") || d === GKD)) return -1;
    return notify("*", { id: "gunun-kelimesi", x: "🍀 Günün kelimesi geldi!\n5 harf, 6 deneme. Bakalım bugün kaçta bulacaksın?" });
  };
  // yedek.mjs her gece çağırır: yedek alır, 90 günü geçen ziyaret sayılarını siler
  handle.nightly = async () => { const e = await takeBackup("gece"), lim = weekDay() - ZKEEP; for (const q of await db.list("zy/")) if (+q.slice(3) < lim) await db.del(q); return e };
  return handle;
}
