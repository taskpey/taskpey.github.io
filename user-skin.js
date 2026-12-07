/* TaskPey user app skin: header, balance card, daily banner, menu. Uses existing data and functions only. */
(function(){
const P = {menu:"M4 7h16M4 12h16M4 17h16", bell:"M6 16V11a6 6 0 0112 0v5l1.5 2h-15zM10 20.5a2 2 0 004 0", eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', arr:"M9 5l7 7-7 7"};
const svg = (k, x) => `<svg viewBox="0 0 24 24"${x || ""}>${P[k].startsWith("<") ? P[k] : `<path d="${P[k]}"/>`}</svg>`;
const AV = '<svg class="av" viewBox="0 0 64 64"><defs><linearGradient id="uag" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#38bdf8"/><stop offset="1" stop-color="#4f46e5"/></linearGradient></defs><circle cx="32" cy="32" r="32" fill="url(#uag)"/><path d="M10 64c2-14 12-18 22-18s20 4 22 18z" fill="#1e293b"/><path d="M27 46l5 8 5-8z" fill="#fff"/><circle cx="32" cy="26" r="11" fill="#f2c9a0"/><path d="M20 24c0-9 6-13 12-13s12 4 12 13c-3-4-7-6-12-6s-9 2-12 6z" fill="#1f1308"/><rect x="21" y="23" width="22" height="6" rx="3" fill="#0b0b12"/></svg>';
const LOGO = '<svg viewBox="0 0 48 48"><defs><linearGradient id="ulg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c084fc"/><stop offset="1" stop-color="#6d28d9"/></linearGradient></defs><path d="M6 6h38l-5 10H29L22 42l-11-2 7-24H4z" fill="url(#ulg)"/><path d="M30 20l-9 14h7l-2 10 11-16h-7z" fill="#fff" opacity=".9"/></svg>';
const WALLET = '<svg class="wal" viewBox="0 0 96 96"><defs><linearGradient id="wg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a78bfa"/><stop offset="1" stop-color="#5b21b6"/></linearGradient></defs><circle cx="44" cy="30" r="14" fill="#fbbf24"/><circle cx="58" cy="26" r="12" fill="#f59e0b"/><rect x="8" y="34" width="66" height="46" rx="12" fill="url(#wg)"/><rect x="50" y="48" width="30" height="20" rx="8" fill="#7c3aed" stroke="#c4b5fd" stroke-width="2"/><circle cx="64" cy="58" r="4" fill="#fbbf24"/><circle cx="76" cy="84" r="8" fill="#fbbf24"/></svg>';
const GIFT = '<svg viewBox="0 0 96 96"><rect x="12" y="38" width="72" height="48" rx="6" fill="#f59e0b"/><rect x="8" y="28" width="80" height="16" rx="5" fill="#fbbf24"/><rect x="43" y="28" width="10" height="58" fill="#ef4444"/><path d="M48 28C34 28 28 12 38 12s10 10 10 16zM48 28c0-6 0-16 10-16s-4 16-10 16z" fill="#fde047"/></svg>';

/* header */
const hdr = document.querySelector(".hdr");
if(hdr){
  hdr.innerHTML = `<button class="hb" id="hbtn" aria-label="Menu">${svg("menu")}</button><div class="logo">${LOGO}</div><div class="ht"><h1 id="brand">Task<span>Pey</span></h1><div class="mu">Earn \u2022 Invite \u2022 Grow</div></div>
   <button id="bell" class="hide" onclick="showNotifs()" aria-label="Notifications">${svg("bell")}<span id="bellb" class="hide"></span></button><button id="avt" onclick="show('profile')" aria-label="Profile">${AV}<i class="dot"></i></button><button id="lo" class="g hide" onclick="auth.signOut()"></button>`;
}
const app = document.getElementById("app");
const sync = () => document.body.classList.toggle("in", !!app && !app.classList.contains("hide"));
if(app){ new MutationObserver(sync).observe(app, {attributes: true, attributeFilter: ["class"]}); sync(); }

/* menu sheet */
const sh = document.createElement("div"); sh.id = "skinSheet"; sh.innerHTML = '<div class="box" id="skinBox"></div>'; document.body.appendChild(sh);
sh.addEventListener("click", e => { if(e.target === sh) sh.classList.remove("on"); });
window.__go = t => { sh.classList.remove("on"); if(t === "chat"){ __openChats(); return; } if(t === "inbox"){ __openInbox(); return; } if(t === "push"){ __pushOn(); return; } if(t === "lang"){ __lang(); return; } if(t === "support"){ try{ const cf = document.getElementById("cfab"); if(cf && !cf.classList.contains("hide")) toggleChat(); else toggleHelp(); }catch(e){} return; } if(t === "out"){ if(confirm("Log out?")) auth.signOut(); } else show(t); };
const hb = document.getElementById("hbtn");
if(hb) hb.onclick = () => { const n = (document.getElementById("cbd") || {}).textContent || ""; document.getElementById("skinBox").innerHTML = "<h3>Menu</h3>" + [["home","Home"],["tasks","Tasks"],["refer","Refer & Earn"],["rewards","Daily Rewards"],["profile","Profile"],["chat","Team Chat" + (window.__dmN ? " (" + window.__dmN + " new)" : "")],["inbox","Messages" + (window.__inboxN ? " (" + window.__inboxN + " new)" : "")],["support","Support" + (n.trim() ? " (" + n.trim() + " new)" : "")]].concat(window.TP_VAPID && "Notification" in window && Notification.permission !== "granted" ? [["push","Turn on notifications"]] : []).concat([["lang", LANG === "ro" ? "Language: switch to English" : "Zubaan: Roman Urdu"],["out","Logout"]]).map(x => `<button class="srow" onclick="__go('${x[0]}')"><span>${x[1]}</span>${svg("arr", ' width="16" height="16" style="stroke:#fff;fill:none;stroke-width:2.5"')}</button>`).join(""); sh.classList.add("on"); };
setInterval(() => { const b = document.getElementById("cbd"), h = document.getElementById("hbtn"); if(h) h.classList.toggle("unread", !!(b && b.textContent.trim()) || window.__inboxN > 0 || window.__dmN > 0); }, 3000);

/* home: wallet picture, hide-balance eye, Withdraw button, Daily Rewards banner */
let built = false;
function buildHome(){
  const hero = document.querySelector(".hero"); if(!hero || built) return; built = true;
  hero.insertAdjacentHTML("afterbegin", WALLET);
  const lab = hero.querySelector(".mu"); if(lab){ lab.textContent = "Available Balance "; const b = document.createElement("button"); b.className = "eye"; b.setAttribute("aria-label", "Hide or show balance"); b.innerHTML = svg("eye");
    b.onclick = () => { const h = document.body.classList.toggle("hidebal"); try{ sessionStorage.setItem("hidebal", h ? "1" : ""); }catch(e){} }; lab.appendChild(b); }
  const mid = document.createElement("div"); [...hero.children].forEach(c => { if(!c.classList.contains("wal")) mid.appendChild(c); }); hero.appendChild(mid);
  const wb = document.createElement("button"); wb.className = "wbtn"; wb.textContent = "\u00bb Withdraw"; wb.onclick = () => { const c = document.getElementById("wcard"); if(c) c.scrollIntoView({behavior: "smooth", block: "start"}); }; hero.appendChild(wb);
  try{ if(sessionStorage.getItem("hidebal")) document.body.classList.add("hidebal"); }catch(e){}
  const g = document.getElementById("dgrid"); if(g){
    const d = document.createElement("div"); d.className = "daily"; d.innerHTML = `${GIFT}<div><b>Daily Rewards</b><small>Login daily and win amazing rewards!</small></div><button onclick="show('rewards')">Claim Now \u2192</button>`;
    const g2 = document.createElement("div"); g2.id = "dgrid2"; g.after(d); d.after(g2); }
}
const _lh = window.loadHome;
window.loadHome = async function(){ buildHome(); const r = _lh.apply(this, arguments); try{ if(typeof ud !== "undefined" && ud && ud.photo){ const a = document.getElementById("avt"); if(a && !a.dataset.p){ a.dataset.p = 1; a.querySelector("svg.av").outerHTML = `<img class="av" src="${ud.photo}" alt="">`; } } }catch(e){} return r; };
buildHome();
/* open instantly from the saved copy of the account, then let sign-in confirm it in the background */
try{ const c = readCache(); if(!me && c && c.ud && c.ud.verified && c.ud.activated && !c.ud.banned && !(typeof qref !== "undefined" && qref)){
  window.__opt = c.uid; me = {uid: c.uid, email: c.ud.email || ""}; ud = c.ud; if(c.cfg) CFG = {...DEF, ...c.cfg};
  $("auth").classList.add("hide"); $("ld").classList.add("hide"); $("lo").classList.remove("hide"); mountApp(); show("home", true); } }catch(e){ window.__opt = null; }
/* back button: from any tab it returns to Home; only from Home does it leave the site */
try{ history.replaceState({tp: "home"}, ""); }catch(e){}
const _show = window.show;
window.show = function(t, c){ const st = history.state && history.state.tp;
  if(t !== "home" && st !== t){ try{ if(st === "home" || !st) history.pushState({tp: t}, ""); else history.replaceState({tp: t}, ""); }catch(e){} }
  else if(t === "home" && st && st !== "home" && !c){ history.back(); return; }
  return _show.apply(this, arguments); };
addEventListener("popstate", e => { const t = (e.state && e.state.tp) || "home"; _show(t, true); });

document.documentElement.classList.remove("pre");
/* maintenance screen + live settings (announcement changes also show up without a reload) */
let cfgUnsub = null;
function maint(){ const on = !!CFG.maintenance; let m = document.getElementById("maint");
  if(on){ if(!m){ m = document.createElement("div"); m.id = "maint"; document.body.appendChild(m); }
    m.innerHTML = `<div class="mbox"><div class="mi">\u{1F6E0}\uFE0F</div><h2>We will be right back</h2><p>${esc(CFG.maintMsg || "TaskPey is being upgraded. Please try again in a little while.")}</p></div>`; m.style.display = "flex"; }
  else if(m) m.style.display = "none"; }
auth.onAuthStateChanged(u => { if(cfgUnsub){ cfgUnsub(); cfgUnsub = null; }
  if(u){ cfgUnsub = db.collection("settings").doc("config").onSnapshot(s => { if(s.exists){ CFG = {...DEF, ...s.data()}; maint(); try{ renderBanners(); }catch(e){} } }, () => {}); }
  else { const m = document.getElementById("maint"); if(m) m.style.display = "none"; } });
/* ---- Messages from the admin ---- */
let inboxUnsub = null, INBOX = [], inboxFirst = true;
window.__inboxN = 0;
function inboxStart(u){ if(inboxUnsub){ inboxUnsub(); inboxUnsub = null; } INBOX = []; inboxFirst = true; window.__inboxN = 0; if(!u) return;
  inboxUnsub = db.collection("inbox").doc(u.uid).collection("msgs").orderBy("at", "desc").limit(20).onSnapshot(s => {
    INBOX = s.docs.map(d => ({id: d.id, ...d.data()})); window.__inboxN = INBOX.filter(m => !m.read).length;
    if(!inboxFirst && s.docChanges().some(c => c.type === "added" && !c.doc.data().read)) try{ toast("New message from TaskPey"); }catch(e){}
    inboxFirst = false; }, () => {}); }
window.__openInbox = () => { const rows = INBOX.length ? INBOX.map(m => `<div class="card" style="margin:0 0 10px;${m.read ? "" : "border-color:#fbbf24"}"><div style="font-size:16px;line-height:1.45">${esc(m.text)}</div><div class="mu" style="font-size:12px;margin-top:6px">${new Date(m.at).toLocaleString("en-GB", {day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit"})}</div></div>`).join("") : '<div class="mu">No messages yet.</div>';
  document.getElementById("skinBox").innerHTML = "<h3>Messages</h3>" + rows; sh.classList.add("on");
  INBOX.filter(m => !m.read).forEach(m => db.collection("inbox").doc(me.uid).collection("msgs").doc(m.id).update({read: true}).catch(() => {})); };
/* ---- Push notifications (needs the key in window.TP_VAPID) ---- */
let pushBound = false;
async function pushEnable(ask){ try{ const K = window.TP_VAPID; if(!K || !("Notification" in window) || !firebase.messaging.isSupported()) return false;
  if(Notification.permission === "default" && ask) await Notification.requestPermission(); if(Notification.permission !== "granted") return false;
  const m = firebase.messaging(), t = await m.getToken({vapidKey: K}); if(t && me && me.uid) await db.collection("pushTokens").doc(t).set({uid: me.uid, at: Date.now()});
  if(!pushBound){ pushBound = true; m.onMessage(p => { const n = p.notification || {}; try{ toast((n.title || "TaskPey") + (n.body ? ": " + n.body : "")); }catch(e){} }); } return !!t; }catch(e){ console.warn(e); return false; } }
window.__pushOn = async () => { const ok = await pushEnable(true); try{ toast(ok ? "Notifications are ON" : "Could not turn on notifications. Allow them in your browser settings."); }catch(e){} };
/* ---- Task end-time countdown ---- */
(function(){ const v = document.getElementById("v-tasks"); if(!v) return;
  const tick = () => v.querySelectorAll(".tk[data-exp]").forEach(c => { const e = Number(c.dataset.exp) || 0; if(!e) return; const ms = e - Date.now(); let t = c.querySelector(".tag.exp");
    if(ms <= 0){ c.style.display = "none"; return; } if(!t){ t = document.createElement("span"); t.className = "tag exp"; const h = c.querySelector(".th"); if(h) h.appendChild(t); }
    const m = Math.floor(ms / 60000); t.textContent = "\u23F3 " + (m >= 60 ? Math.floor(m / 60) + "h " + (m % 60) + "m left" : m + "m left"); });
  new MutationObserver(tick).observe(v, {childList: true}); setInterval(tick, 30000); tick(); })();
/* ---- Language: English / Roman Urdu ---- */
const RU = {"Home":"Home","Tasks":"Kaam","Refer":"Refer","Rewards":"Inaam","Profile":"Profile","Menu":"Menu","Logout":"Logout","Support":"Madad","Messages":"Paighamat","Notifications":"Notifications","Refer & Earn":"Refer aur kamayein","Daily Rewards":"Roz ke inaam",
 "Earn \u2022 Invite \u2022 Grow":"Kamayein \u2022 Bulayein \u2022 Barhein","Available Balance":"Maujooda balance","Available balance":"Maujooda balance","Total earning":"Kul kamayi","Total withdrawal":"Kul withdrawal","Tasks Completed":"Mukammal kaam","Pending Task":"Baqi kaam",
 "Login daily and win amazing rewards!":"Roz login karein aur shandar inaam jeetein!","Claim Now \u2192":"Abhi len \u2192","Withdraw money":"Paise nikalein","Join now":"Abhi shamil hon","Join our WhatsApp Official Community":"Hamari WhatsApp Community join karein","Updates, support and new tasks":"Updates, madad aur naye kaam",
 "Log in":"Login","Sign up":"Account banayein","Welcome back":"Khush aamdeed","Login to your TaskPey account":"Apne TaskPey account me login karein","Forgot password?":"Password bhool gaye?","OR":"YA","New here?":"Naye hain?","Create account":"Account banayein","About & Terms":"Hamare bare me aur sharait",
 "Complete tasks.":"Kaam karein.","Earn real money.":"Asli paise kamayein.","Copy code":"Code copy karein","Copy invite link":"Link copy karein","Share card":"Card share karein","Friends joined":"Shamil dost","Earned":"Kamayi","Commission details":"Commission ki tafseel","Remind friends on WhatsApp":"Doston ko WhatsApp par yaad dilayein",
 "Open Video":"Video kholein","Open Post":"Post kholein","Attach screenshot":"Screenshot lagayein","Submit proof":"Proof bhejein","All":"Sab","No tasks available right now.":"Abhi koi kaam maujood nahi.","Task history":"Kaam ki tareekh",
 "Daily bonus":"Roz ka bonus","Daily spin":"Roz ka spin","Spin now":"Abhi spin karein","Daily missions":"Roz ke mission","Account Information":"Account ki maloomat","Manage your account settings":"Apni account settings sanbhalein","Full Name":"Poora naam","Country":"Mulk","Email Address":"Email address","Change Password":"Password badlein","Email verified":"Email tasdeeq shuda",
 "Available":"Maujood","Minimum":"Kam az kam","We will be right back":"Hum jald wapis aayenge"};
const PH = {"Referral code (required)":"Referral code (zaroori)","Note or link (optional if you attach a screenshot)":"Note ya link (screenshot ho to zaroori nahi)"};
let LANG = "en"; try{ LANG = localStorage.getItem("tp_lang") || "en"; }catch(e){}
const ORIG = new WeakMap();
function trNode(n){ const raw = n.nodeValue, t = raw.trim(); if(!t) return;
  if(LANG === "ro"){ if(RU[t]){ if(!ORIG.has(n)) ORIG.set(n, raw); n.nodeValue = raw.replace(t, RU[t]); } }
  else if(ORIG.has(n)){ n.nodeValue = ORIG.get(n); ORIG.delete(n); } }
function trAll(root){ const w = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT, {acceptNode: n => /^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT}); let n; while(n = w.nextNode()) trNode(n);
  (root || document).querySelectorAll("[placeholder]").forEach(i => { const p = i.getAttribute("placeholder"); if(LANG === "ro" && PH[p]){ i.dataset.ph0 = p; i.setAttribute("placeholder", PH[p]); } else if(LANG !== "ro" && i.dataset.ph0){ i.setAttribute("placeholder", i.dataset.ph0); delete i.dataset.ph0; } }); }
new MutationObserver(ms => { if(LANG !== "ro") return; ms.forEach(m => { if(m.type === "characterData") trNode(m.target); m.addedNodes.forEach(a => { if(a.nodeType === 3) trNode(a); else if(a.nodeType === 1) trAll(a); }); }); }).observe(document.body, {childList: true, subtree: true, characterData: true});
window.__lang = () => { LANG = LANG === "ro" ? "en" : "ro"; try{ localStorage.setItem("tp_lang", LANG); }catch(e){} sh.classList.remove("on"); trAll(); };
if(LANG === "ro") trAll();
auth.onAuthStateChanged(u => { inboxStart(u); dmStart(u); if(u && window.TP_VAPID && "Notification" in window && Notification.permission === "granted") pushEnable(false); });

/* ---- Team chat: you <-> the friend who invited you, and you <-> the friends you invited ---- */
const dmv = document.createElement("div"); dmv.id = "dmv"; document.body.appendChild(dmv);
let DMC = [], dmcUnsubs = [], dmMsgsUnsub = null, CUR = null, FR = {t: 0, list: []}, dmFirst = {a: true, b: true};
window.__dmN = 0;
const dmId = (up, mb) => up + "_" + mb;
const myNm = () => ((ud && ud.fullName) || (me.email || "Member").split("@")[0]).slice(0, 40);
const dmHead = t => `<div class="dmh"><button class="g back" onclick="__dmBack()" aria-label="Back">\u2190</button><b>${t}</b></div>`;
function dmStart(u){ dmcUnsubs.forEach(f => f()); dmcUnsubs = []; DMC = []; window.__dmN = 0; dmFirst = {a: true, b: true}; if(!u) return;
  const upd = (key, s) => { DMC = DMC.filter(x => x.__k !== key).concat(s.docs.map(d => ({id: d.id, __k: key, ...d.data()})));
    const mineUnread = x => x.up === u.uid ? x.unreadUp : x.unreadMb; window.__dmN = DMC.filter(mineUnread).length;
    s.docChanges().forEach(c => { if(c.type !== "removed" && dmFirst[key] === false){ const x = c.doc.data(); if(x.lastFrom && x.lastFrom !== u.uid && !(CUR && CUR.c === c.doc.id && dmv.classList.contains("on"))) try{ toast("New team chat message"); }catch(e){} } });
    dmFirst[key] = false;
    if(dmv.classList.contains("on")){ if(!CUR) dmList(); else { const x = DMC.find(y => y.id === CUR.c); if(x && mineUnread(x)) db.collection("dms").doc(x.id).update(x.up === u.uid ? {unreadUp: false} : {unreadMb: false}).catch(() => {}); } } };
  dmcUnsubs.push(db.collection("dms").where("up", "==", u.uid).limit(200).onSnapshot(s => upd("a", s), () => {}));
  dmcUnsubs.push(db.collection("dms").where("mb", "==", u.uid).limit(5).onSnapshot(s => upd("b", s), () => {})); }
async function dmFriends(){ if(Date.now() - FR.t < 60000) return FR.list;
  try{ const q = await db.collection("profiles").where("refUid", "==", me.uid).limit(100).get(); FR = {t: Date.now(), list: q.docs.map(d => ({uid: d.id, name: d.data().name || "Member"}))}; }catch(e){} return FR.list; }
async function dmList(){ const fr = await dmFriends(); if(CUR || !dmv.classList.contains("on")) return; const rows = [];
  if(ud && ud.referrerUid){ const c = dmId(ud.referrerUid, me.uid), x = DMC.find(y => y.id === c) || {}; rows.push({c, up: ud.referrerUid, mb: me.uid, name: x.upName || "My upline", tag: "Upline", x}); }
  fr.forEach(f => { const c = dmId(me.uid, f.uid), x = DMC.find(y => y.id === c) || {}; rows.push({c, up: me.uid, mb: f.uid, name: f.name, tag: "Member", x}); });
  rows.sort((a, b) => (b.x.lastAt || 0) - (a.x.lastAt || 0)); window.__dmRows = rows;
  dmv.innerHTML = dmHead("Team Chat") + '<div class="dml">' + (rows.length ? rows.map((r, i) => { const un = r.up === me.uid ? r.x.unreadUp : r.x.unreadMb;
    return `<button class="dmrow" onclick="__dmOpen(${i})"><div class="av2">${esc((r.name || "?")[0].toUpperCase())}</div><div style="flex:1;min-width:0"><b>${esc(r.name)}</b> <span class="tag">${r.tag}</span><div class="mu dmlast">${esc(r.x.last || "Tap to say hello")}</div></div>${un ? '<i class="dmdot"></i>' : ""}</button>`; }).join("")
    : '<div class="mu" style="padding:20px;text-align:center">No team yet. When friends join with your code you can chat with them here, and they can chat with you.</div>') + "</div>"; }
function dmAttach(){ if(dmMsgsUnsub){ dmMsgsUnsub(); dmMsgsUnsub = null; } const box = () => document.getElementById("dmm");
  const render = arr => { const el = box(); if(!el) return; el.innerHTML = arr.length ? arr.map(m => `<div class="bub ${m.from === me.uid ? "me" : "th"}">${esc(m.text)}<small>${new Date(m.at).toLocaleTimeString("en-GB", {hour: "2-digit", minute: "2-digit"})}</small></div>`).join("") : '<div class="mu" style="text-align:center;padding:30px 10px">No messages yet. Say hello \u{1F44B}</div>'; el.scrollTop = el.scrollHeight; };
  if(!CUR || !DMC.some(x => x.id === CUR.c)) return render([]);
  dmMsgsUnsub = db.collection("dms").doc(CUR.c).collection("msgs").orderBy("at").limitToLast(100).onSnapshot(s => render(s.docs.map(d => d.data())), () => render([])); }
window.__dmOpen = i => { CUR = window.__dmRows[i]; const r = CUR, mine = r.up === me.uid, x = DMC.find(y => y.id === r.c);
  dmv.innerHTML = `<div class="dmh"><button class="g back" onclick="__dmBack()" aria-label="Back">\u2190</button><div class="av2">${esc((r.name || "?")[0].toUpperCase())}</div><div style="flex:1;min-width:0"><b>${esc(r.name)}</b><div class="mu" style="font-size:12px">${mine ? "Your team member" : "Your upline"}</div></div></div><div class="dml" id="dmm"></div><div class="dmin"><input id="dmt" maxlength="500" placeholder="Type a message\u2026" autocomplete="off"><button onclick="__dmSend()">Send</button></div>`;
  document.getElementById("dmt").onkeydown = e => { if(e.key === "Enter") __dmSend(); };
  if(x && (mine ? x.unreadUp : x.unreadMb)) db.collection("dms").doc(x.id).update(mine ? {unreadUp: false} : {unreadMb: false}).catch(() => {});
  dmAttach(); };
window.__dmSend = async () => { const inp = document.getElementById("dmt"); const text = inp ? inp.value.trim() : ""; if(!text || !CUR) return; inp.value = "";
  const r = CUR, mine = r.up === me.uid, ex = DMC.find(x => x.id === r.c), cref = db.collection("dms").doc(r.c), now = Date.now(), b = db.batch();
  b.set(cref.collection("msgs").doc(), {from: me.uid, text: text.slice(0, 500), at: now});
  const f = {last: text.slice(0, 200), lastAt: now, lastFrom: me.uid}; f[mine ? "unreadMb" : "unreadUp"] = true; f[mine ? "upName" : "mbName"] = myNm();
  if(ex) b.update(cref, f); else b.set(cref, {up: r.up, mb: r.mb, upName: mine ? myNm() : "", mbName: mine ? "" : myNm(), unreadUp: false, unreadMb: false, ...f});
  try{ await b.commit(); if(!dmMsgsUnsub) dmAttach(); }catch(e){ inp.value = text; try{ toast("Message not sent. Try again."); }catch(x){} } };
function dmClose(){ if(dmMsgsUnsub){ dmMsgsUnsub(); dmMsgsUnsub = null; } CUR = null; dmv.classList.remove("on"); }
window.__openChats = () => { sh.classList.remove("on"); CUR = null; dmv.classList.add("on"); try{ history.pushState({dm: 1, tp: (history.state && history.state.tp) || "home"}, ""); }catch(e){} dmList(); };
window.__dmBack = () => { if(CUR){ if(dmMsgsUnsub){ dmMsgsUnsub(); dmMsgsUnsub = null; } CUR = null; dmList(); } else if(history.state && history.state.dm) history.back(); else dmClose(); };
addEventListener("popstate", e => { if(dmv.classList.contains("on") && !(e.state && e.state.dm)) dmClose(); });

/* Refer page: WhatsApp reminder for friends who have not activated yet */
(function(){ const v = document.getElementById("v-refer"); if(!v) return;
  const add = () => { if(v.querySelector("#remind") || !v.children.length || typeof ud === "undefined" || !ud || !ud.refCode) return; const g = v.querySelector(".row:has(> button:nth-child(4))"); if(!g) return;
    g.insertAdjacentHTML("afterend", '<button id="tchat" class="wbtn" style="width:100%;margin-top:10px;background:linear-gradient(135deg,#0ea5e9,#6366f1)" onclick="__openChats()">Team chat (message your friends)</button><button id="remind" class="wbtn" style="width:100%;margin-top:10px;background:linear-gradient(135deg,#ec4899,#a855f7)" onclick="window.open(\'https://wa.me/?text=\' + encodeURIComponent(\'Have you activated your TaskPey account yet? Activate it now and start earning: \' + location.origin + location.pathname + \'?ref=\' + ud.refCode), \'_blank\')">Remind friends on WhatsApp</button>'); };
  new MutationObserver(add).observe(v, {childList: true, subtree: true}); add(); })();
})();
/* colour the task status labels (green approved / amber pending / red rejected) */
(function(){ const v = document.getElementById("v-tasks"); if(!v) return;
  const paint = () => v.querySelectorAll(".tk .tag").forEach(t => { const x = t.textContent.toLowerCase(); if(x.indexOf("status:") !== 0) return; t.classList.toggle("s-ok", /approved/.test(x)); t.classList.toggle("s-pe", /pending|wait|review/.test(x)); t.classList.toggle("s-no", /reject/.test(x)); });
  new MutationObserver(paint).observe(v, {childList: true, subtree: true}); paint(); })();
