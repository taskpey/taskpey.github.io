// Free server for TaskPey (Netlify Functions + Firebase Admin SDK). Same logic as functions/index.js, no Blaze plan needed.
const admin = require("firebase-admin");
const crypto = require("crypto");
if (!admin.apps.length) admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
const db = admin.firestore(), FV = admin.firestore.FieldValue;
const ORIGINS = (process.env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim()).filter(Boolean);   // e.g. https://yourname.github.io
const DEF = { minWithdraw: 500, withdrawTax: 5, dailyBonus: 2, spinMin: 1, spinMax: 10, missionBonus: 3, signupBonus: 15 };
const PKT = 5 * 3600e3, dkey = (t = Date.now()) => new Date(t + PKT).toISOString().slice(0, 10), dayStart = () => Date.parse(dkey() + "T00:00:00Z") - PKT;
const cfg = async () => ({ ...DEF, ...((await db.doc("settings/config").get()).data() || {}) });
class E extends Error { constructor(code, msg){ super(msg); this.code = code; } }
const live = async (tx, uid) => { const u = (await tx.get(db.doc("users/" + uid))).data();
  if (!u) throw new E(404, "Account not found."); if (u.banned || !u.activated) throw new E(403, "Account is not active."); return u; };

const H = {
 async signupBonus(uid){
  const c = await cfg(), amt = Math.min(1000, Math.max(0, Number(c.signupBonus) || 0));
  return db.runTransaction(async tx => { const ref = db.doc("users/" + uid), u = (await tx.get(ref)).data();
    if (!u) throw new E(404, "Account not found.");
    if (u.signupDone || Number(u.signupBonus) > 0) return { amt: 0 };
    tx.update(ref, { signupDone: true, signupBonus: amt, balance: (Number(u.balance) || 0) + amt }); return { amt }; });
 },
 async claimDaily(uid){
  const c = await cfg(), today = dkey(), yk = dkey(Date.now() - 864e5);
  return db.runTransaction(async tx => { const u = await live(tx, uid), bref = db.doc(`bonuses/${uid}_daily_${today}`);
    if ((await tx.get(bref)).exists || u.lastCheckin === today) throw new E(409, "Already claimed today. Come back tomorrow!");
    const streak = u.lastCheckin === yk ? (Number(u.streak) || 0) + 1 : 1, day = ((streak - 1) % 7) + 1;
    const amt = (Number(c.dailyBonus) || 2) * (day === 7 ? 5 : 1), balance = (Number(u.balance) || 0) + amt;
    tx.update(db.doc("users/" + uid), { balance, lastCheckin: today, streak, bestStreak: Math.max(streak, Number(u.bestStreak) || 0), totalEarned: FV.increment(amt) });
    tx.set(bref, { uid, amount: amt, title: "Daily bonus (day " + day + ")", at: Date.now(), day: today });
    return { amt, streak, balance, day: today }; });
 },
 async spin(uid){
  const c = await cfg(), today = dkey(), mn = Number(c.spinMin) || 1, mx = Math.max(mn, Number(c.spinMax) || 10), amt = crypto.randomInt(mn, mx + 1);
  return db.runTransaction(async tx => { const u = await live(tx, uid), bref = db.doc(`bonuses/${uid}_spin_${today}`);
    if ((await tx.get(bref)).exists || u.lastSpin === today) throw new E(409, "You already spun today.");
    const balance = (Number(u.balance) || 0) + amt;
    tx.update(db.doc("users/" + uid), { balance, lastSpin: today, totalEarned: FV.increment(amt) });
    tx.set(bref, { uid, amount: amt, title: "Daily spin", at: Date.now(), day: today }); return { amt, balance, day: today }; });
 },
 async claimMission(uid, d){
  const mid = String(d.id || ""), c = await cfg(), today = dkey(), t0 = dayStart(), amt = Number(c.missionBonus) || 0;
  if (!["m_tasks", "m_checkin", "m_invite"].includes(mid) || !amt) throw new E(400, "Unknown mission.");
  let ok = false;
  if (mid === "m_tasks") ok = (await db.collection("submissions").where("uid", "==", uid).where("at", ">=", t0).get()).size >= 3;
  if (mid === "m_checkin") ok = (await db.doc("users/" + uid).get()).data().lastCheckin === today;
  if (mid === "m_invite") ok = (await db.collection("profiles").where("refUid", "==", uid).where("at", ">=", t0).get()).size >= 1;
  if (!ok) throw new E(412, "Mission is not complete yet.");
  return db.runTransaction(async tx => { const u = await live(tx, uid), bref = db.doc(`bonuses/${uid}_${mid}_${today}`);
    if ((await tx.get(bref)).exists) throw new E(409, "Already claimed.");
    const balance = (Number(u.balance) || 0) + amt;
    tx.update(db.doc("users/" + uid), { balance, totalEarned: FV.increment(amt) });
    tx.set(bref, { uid, amount: amt, title: "Mission: " + mid, at: Date.now(), day: today }); return { amt, balance }; });
 },
 async requestWithdrawal(uid, d, email){
  const c = await cfg(), amount = Math.floor(Number(d.amount)), number = String(d.number || "").trim().slice(0, 30), holder = String(d.holder || "").trim().slice(0, 40);
  const method = ["JazzCash", "Easypaisa"].includes(d.method) ? d.method : null;
  if (!method || holder.length < 3 || !/^[0-9+\- ]{7,20}$/.test(number)) throw new E(400, "Check the account details.");
  if (!(amount >= (Number(c.minWithdraw) || 500))) throw new E(400, "Amount is below the minimum.");
  const u = (await db.doc("users/" + uid).get()).data();
  if (!u || u.banned || !u.activated) throw new E(403, "Account is not active.");
  const pend = await db.collection("withdrawals").where("uid", "==", uid).where("status", "==", "pending").get();
  let locked = 0; pend.forEach(x => locked += Number(x.data().amount) || 0);
  if (amount + locked > (Number(u.balance) || 0)) throw new E(412, "Insufficient balance (pending requests are counted).");
  const fee = Math.ceil(amount * (Number(c.withdrawTax) || 0) / 100);
  const ref = await db.collection("withdrawals").add({ uid, email: email || "", amount, fee, net: amount - fee, method, number, holder, status: "pending", at: Date.now() });
  return { id: ref.id };
 }
};

exports.handler = async event => {
  const origin = event.headers.origin || event.headers.Origin || "";
  const cors = { "Access-Control-Allow-Origin": ORIGINS.includes(origin) ? origin : (ORIGINS[0] || ""), "Access-Control-Allow-Headers": "Content-Type, Authorization", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin", "Content-Type": "application/json" };
  const out = (code, body) => ({ statusCode: code, headers: cors, body: JSON.stringify(body) });
  if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers: cors, body: "" };
  if (event.httpMethod !== "POST") return out(405, { error: "POST only" });
  try{
    const name = event.path.split("/").pop(), fn = H[name];
    if (!fn) return out(404, { error: "Unknown action" });
    const tok = (event.headers.authorization || event.headers.Authorization || "").replace(/^Bearer /, "");
    if (!tok) return out(401, { error: "Please log in." });
    let dec; try{ dec = await admin.auth().verifyIdToken(tok); }catch(e){ return out(401, { error: "Session expired. Log in again." }); }
    return out(200, await fn(dec.uid, JSON.parse(event.body || "{}"), dec.email));
  }catch(e){ return out(e instanceof E ? e.code : 500, { error: e instanceof E ? e.message : "Server error. Try again." }); }
};
