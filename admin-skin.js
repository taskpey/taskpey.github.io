/* TaskPey admin: neon home screen (header, tiles, quick access, bottom nav). Uses only existing data/functions. */
(function(){
const P = {home:"M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10", users:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c2.5 0 4.5 2 4.5 5"/>',
 trophy:"M7 4h10v5a5 5 0 01-10 0zM7 6H4a3 3 0 003 4M17 6h3a3 3 0 01-3 4M12 14v4M8 20h8", wallet:"M3 7h15a3 3 0 013 3v7a3 3 0 01-3 3H6a3 3 0 01-3-3zM3 7l11-3v3M16 13.5h2",
 doc:"M7 3h8l4 4v14H7zM15 3v4h4M10 13l2 2 3-4", card:"M3 6h18v12H3zM3 10h18M7 15h4", check:"M4 4h16v16H4zM8 12l3 3 5-6",
 head:"M4 14v-2a8 8 0 0116 0v2M4 14h3v5H4zM20 14h-3v5h3zM17 19c0 1.5-2 2-5 2", uplus:'<circle cx="10" cy="8" r="3.5"/><path d="M3 20c0-3.6 3-6 7-6M18 8v6M15 11h6"/>',
 tool:"M14.7 6.3a4 4 0 005 5L10 21a2.1 2.1 0 01-3-3zM14 7l3 3", bell:"M6 17V11a6 6 0 0112 0v6l2 2H4zM10 21h4", menu:"M4 7h16M4 12h16M4 17h16",
 ban:'<circle cx="12" cy="12" r="9"/><path d="M6 6l12 12"/>', shield:"M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5",
 coins:'<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
 chart:"M5 20V11M12 20V5M19 20v-7", gear:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
 out:"M10 4H5v16h5M15 8l4 4-4 4M19 12H9", arr:"M9 5l7 7-7 7", crown:"M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z", txn:"M4 8h13l-3-3M20 16H7l3 3", ann:"M4 10v4h3l7 4V6L7 10zM17 9a4 4 0 010 6", log:"M7 3h10v18H7zM10 8h4M10 12h4M10 16h2"};
const svg = (k, x) => `<svg viewBox="0 0 24 24"${x || ""}>${P[k].startsWith("<") ? P[k] : `<path d="${P[k]}"/>`}</svg>`;
const AV = '<svg class="av" viewBox="0 0 64 64"><defs><linearGradient id="avg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#38bdf8"/><stop offset="1" stop-color="#4f46e5"/></linearGradient></defs><circle cx="32" cy="32" r="32" fill="url(#avg)"/><path d="M10 64c2-14 12-18 22-18s20 4 22 18z" fill="#1e293b"/><path d="M27 46l5 8 5-8z" fill="#fff"/><circle cx="32" cy="26" r="11" fill="#f2c9a0"/><path d="M20 24c0-9 6-13 12-13s12 4 12 13c-3-4-7-6-12-6s-9 2-12 6z" fill="#1f1308"/><rect x="21" y="23" width="22" height="6" rx="3" fill="#0b0b12"/></svg>';
const LOGO = '<svg viewBox="0 0 48 48"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c084fc"/><stop offset="1" stop-color="#6d28d9"/></linearGradient></defs><path d="M6 6h38l-5 10H29L22 42l-11-2 7-24H4z" fill="url(#lg)"/><path d="M30 20l-9 14h7l-2 10 11-16h-7z" fill="#fff" opacity=".9"/></svg>';
const say = m => { let t = document.getElementById("fastToast"); if(!t) return alert(m); t.textContent = m; t.style.opacity = 1; clearTimeout(say.t); say.t = setTimeout(() => t.style.opacity = 0, 2200); };
const N = id => parseInt(($(id) || {}).textContent) || 0;
const sections = [["dash","Dashboard","home","#f472b6"],["users","Users","users","#38bdf8"],["lb","Leaderboard","trophy","#fbbf24"],["pay","Payment","wallet","#22c55e"],["proofs","Proof","doc","#a78bfa"],["wd","Withdrawal","card","#f59e0b"],["tasks","Tasks","check","#34d399"],["chat","Support","head","#60a5fa"],["refs","Referrals","uplus","#ec4899"]];
const more = [["fraud","Fraud check","shield"],["txn","Transactions","txn"],["ann","Announcements","ann"],["logs","Activity log","log"],["set","Settings","gear"]];

/* header */
const hdr = document.querySelector(".hdr");
hdr.innerHTML = `<button class="hb" id="hbtn" aria-label="Menu">${svg("menu")}</button><div class="logo">${LOGO}</div><div class="ht" onclick="go('')" style="cursor:pointer"><h1>Task<em>Pey</em></h1><div class="sub">Admin Panel</div></div>
 <button class="bell" id="bell" aria-label="Notifications">${svg("bell")}<b id="bellN" style="display:none"></b></button><div class="avt" id="avt" aria-hidden="true">${AV}<i class="dot"></i></div><div class="mu" id="who"></div><button id="lo" class="g hide" onclick="auth.signOut()">Logout</button>`;

/* home */
const hs = document.createElement("div"); hs.id = "homeSkin"; $("stats").before(hs);
function tile(a, b, gl, ic, num, label, to, sm){ return `<button class="tile" style="--a:${a};--b:${b};--gl:${gl}" onclick="go('${to}')"><span class="ti">${svg(ic)}</span><div><b class="${sm ? "sm" : ""} ${String(num).length > 8 ? "xs" : ""}">${num}</b><span class="l">${label}</span></div><span class="ar">${svg("arr")}</span><svg class="wv" viewBox="0 0 100 40"><path d="M0 38L25 24l18 8 22-20 15 8 20-14" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg></button>`; }
function renderHome(){
  let S = null; const t0 = new Date().setHours(0, 0, 0, 0), email = (auth.currentUser || {}).email || "";
  const paid = ALLWD.filter(w => w.status === "paid").reduce((t, w) => t + (Number(w.net != null ? w.net : w.amount) || 0), 0);
  const today = USERS.filter(u => u.activatedAt >= t0).length * (Number(CFG.planFee) || 0);
  const pp = ALLPAY.filter(p => p.status === "pending").length, pw = ALLWD.filter(w => w.status === "pending").length, pf = N("nb-proofs");
  S = {users: USERS.length, banned: USERS.filter(u => u.banned).length, active: USERS.filter(u => u.activated).length, pf, paid, today, pp, pw};
  if(!USERS.length){ try{ const c = JSON.parse(localStorage.getItem("tp_adm_home") || "null"); if(c) S = c; }catch(e){} } else { try{ localStorage.setItem("tp_adm_home", JSON.stringify(S)); }catch(e){} }
  const badge = {pay: S.pp, wd: S.pw, proofs: S.pf};
  hs.innerHTML = `<div class="prof"><div class="pa">${AV}<i class="dot"></i></div><div class="pn"><b>Admin Panel</b><div class="rl">${svg("crown")}Super Administrator</div></div><button onclick="__prof()">${svg("users", ' style="width:18px;height:18px;vertical-align:-4px;margin-right:6px;stroke:#fff;fill:none;stroke-width:2"')}Profile</button></div>
  <div class="tiles">${tile("#1d6bff", "#0b2a8c", "rgba(29,107,255,.45)", "users", S.users, "Total Users", "users")}${tile("#16a34a", "#064e3b", "rgba(22,163,74,.4)", "ban", S.banned, "Banned Users", "users")}
  ${tile("#7c3aed", "#3b1a8c", "rgba(124,58,237,.5)", "shield", S.active, "Active Users", "users")}${tile("#f59e0b", "#92400e", "rgba(245,158,11,.4)", "coins", S.pf, "Pending Proofs", "proofs")}
  ${tile("#10b981", "#065f46", "rgba(16,185,129,.4)", "wallet", "Rs " + S.paid, "Total Payouts", "wd", 1)}${tile("#ec4899", "#9d174d", "rgba(236,72,153,.45)", "chart", "Rs " + S.today, "Today Earnings", "dash", 1)}</div>
  <div class="qa-box"><div class="qh">${svg("tool")}<div><b>Quick Access</b><small>Manage your platform easily</small></div><button onclick="__all()">View All ${svg("arr", ' style="width:12px;height:12px;stroke:#fff;fill:none;stroke-width:3;vertical-align:-1px"')}</button></div>
  <div class="qg">${sections.map(s => `<button class="qa" style="--c:${s[3]}" onclick="go('${s[0]}')">${svg(s[2])}${s[1]}${badge[s[0]] ? `<em>${badge[s[0]]}</em>` : ""}</button>`).join("")}</div></div>
  <div class="qa-box"><div class="qh">${svg("tool")}<div><b>Admin Actions</b><small>Handy tools in one tap</small></div></div>
  <div class="actg">${[["a1","check","Approve all proofs","__approveAll()"],["a2","users","Export users","__csv('users')"],["a3","card","Export withdrawals","__csv('wd')"],["a4","chart","Refresh data","load()"],["a5","home","Open user app","__openApp()"],["a6","ann","Announce","go('ann')"]].map(a => `<button class="act ${a[0]}" onclick="${a[3]}">${svg(a[1])}<span>${a[2]}</span></button>`).join("")}</div></div>
  <div class="prem">${svg("crown")}<div><b>TaskPey Premium Panel</b><small>Manage · Monitor · Grow</small></div><button onclick="go('set')">Settings</button></div>`;
  bell();
}
function bell(){ const n = N("nb-proofs") + N("nb-pay") + N("nb-wd") || (ALLPAY.filter(p => p.status === "pending").length + ALLWD.filter(w => w.status === "pending").length + N("nb-proofs")); const e = $("bellN"); if(e){ e.textContent = n; e.style.display = n ? "grid" : "none"; } }

/* sheet (menu + notifications) */
const sh = document.createElement("div"); sh.id = "skinSheet"; sh.innerHTML = '<div class="box" id="skinBox"></div>'; document.body.appendChild(sh);
sh.addEventListener("click", e => { if(e.target === sh) sh.classList.remove("on"); });
const open = (title, rows) => { $("skinBox").innerHTML = `<h3>${title}</h3>` + rows; sh.classList.add("on"); };
window.__nav2 = t => { sh.classList.remove("on"); go(t); };
window.__all = () => open("All sections", sections.concat(more).map(s => `<button class="srow" onclick="__nav2('${s[0]}')"><span>${s[1]}</span>${svg("arr", ' style="width:16px;height:16px;stroke:#fff;fill:none;stroke-width:2.5"')}</button>`).join(""));
window.__prof = () => open("Profile", `<div class="mu" style="margin-bottom:10px">${esc((auth.currentUser || {}).email || "")}</div><h3 style="font-size:17px">Change my password</h3><input id="cp0" type="password" placeholder="Current password" autocomplete="current-password"><input id="cp1" type="password" placeholder="New password (8+ characters)" autocomplete="new-password"><input id="cp2" type="password" placeholder="Repeat new password" autocomplete="new-password"><button onclick="__chgpw()" style="width:100%;margin-top:8px">Save new password</button><div id="cpm" class="mu" style="margin-top:8px"></div>`);
window.__chgpw = async () => { const u = auth.currentUser, m = $("cpm"), a = $("cp0").value, b = $("cp1").value, c = $("cp2").value;
  if(b.length < 8) return m.textContent = "New password must be 8+ characters."; if(b !== c) return m.textContent = "The two new passwords do not match."; m.textContent = "Saving\u2026";
  try{ await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email, a)); await u.updatePassword(b); ["cp0","cp1","cp2"].forEach(i => $(i).value = ""); m.textContent = "Password changed."; }
  catch(e){ m.textContent = /password|credential/i.test((e.code || "") + e.message) ? "Current password is wrong." : e.message; } };
// Back button: a page opened directly (reload) still goes back to the dashboard, not out of the site
try{ if(location.hash.length > 1 && !history.state){ const h = location.hash; history.replaceState({base: 1}, "", location.pathname + location.search); history.pushState({sub: 1}, "", location.pathname + location.search + h); } }catch(e){}
$("hbtn").onclick = window.__all;
$("bell").onclick = () => { const pf = N("nb-proofs"), pp = ALLPAY.filter(p => p.status === "pending").length, pw = ALLWD.filter(w => w.status === "pending").length;
  const r = [["proofs", "Task proofs waiting", pf], ["pay", "Membership payments waiting", pp], ["wd", "Withdrawals waiting", pw]].filter(x => x[2]);
  open("Notifications", r.length ? r.map(x => `<button class="srow" onclick="__nav2('${x[0]}')"><span>${x[1]}</span><em>${x[2]}</em></button>`).join("") : '<div class="mu">Nothing waiting. All caught up.</div>'); };

/* admin actions */
const API = "https://taskpey-github-io.netlify.app/api/";
const apiCall = async (n, d) => { const t = await auth.currentUser.getIdToken(); const r = await fetch(API + n, {method: "POST", headers: {"Content-Type": "application/json", Authorization: "Bearer " + t}, body: JSON.stringify(d || {})}); const j = await r.json().catch(() => ({})); if(!r.ok) throw new Error(j.error || "Request failed"); return j; };
window.__approveAll = async () => { if(!confirm("Approve ALL pending task proofs now? Every reward is added to the users' balances immediately.")) return; say("Approving\u2026");
  try{ const r = await apiCall("autoApprove", {all: true, force: true}); say(r.approved + " proof(s) approved"); try{ if(typeof subsUnsub !== "undefined" && subsUnsub){ subsUnsub(); subsUnsub = null; watchSubs(); } }catch(e){} setTimeout(() => load(), 1500); }catch(e){ say(e.message); } };
const csvEsc = v => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
const dlCsv = (name, rows) => { const b = new Blob(["\ufeff" + rows.map(r => r.map(csvEsc).join(",")).join("\n")], {type: "text/csv"}); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
const iso = t => t ? new Date(t).toISOString().slice(0, 16).replace("T", " ") : "";
window.__csv = k => { if(k === "users"){ dlCsv("taskpey-users.csv", [["Email","Name","Country","Balance","Total earned","Active","Banned","Referral code","Referred by","Joined"]].concat(USERS.map(u => [u.email, u.fullName, u.country, u.balance, u.totalEarned, u.activated ? "yes" : "no", u.banned ? "yes" : "no", u.refCode, u.referredBy, iso(u.createdAt)]))); say(USERS.length + " users exported"); }
  else { dlCsv("taskpey-withdrawals.csv", [["Email","Amount","Fee","Net","Method","Account number","Holder","Status","Date"]].concat(ALLWD.map(w => [w.email, w.amount, w.fee, w.net, w.method, w.number, w.holder, w.status, iso(w.at)]))); say(ALLWD.length + " withdrawals exported"); } };
window.__openApp = () => window.open(location.href.replace(/admin\.html.*$/, ""), "_blank");
/* security: sign the admin out after 30 minutes without any touch */
(() => { let t; const reset = () => { clearTimeout(t); t = setTimeout(() => { if(auth.currentUser) auth.signOut(); }, 30 * 60000); };
  ["click", "touchstart", "keydown", "scroll"].forEach(e => addEventListener(e, reset, {passive: true})); reset(); })();

/* bottom nav */
const nav = document.createElement("div"); nav.id = "bnav";
nav.innerHTML = `<button data-k="" onclick="go('')">${svg("home")}Home</button><button data-k="logs" onclick="go('logs')">${svg("chart")}Activity</button><button data-k="set" onclick="go('set')">${svg("gear")}Settings</button><button onclick="if(confirm('Log out?'))auth.signOut()">${svg("out")}Logout</button>`;
document.body.appendChild(nav);
const mark = () => { let h = ""; try{ h = decodeURIComponent(location.hash.slice(1)); }catch(e){} nav.querySelectorAll("button[data-k]").forEach(b => b.classList.toggle("on", b.dataset.k === (h === "logs" || h === "set" ? h : ""))); };
addEventListener("hashchange", mark); mark();
const sync = () => { const on = !$("panel").classList.contains("hide"); document.body.classList.toggle("in", on); if(on && !hs.innerHTML){ try{ renderHome(); }catch(e){} } };
new MutationObserver(sync).observe($("panel"), {attributes: true, attributeFilter: ["class"]}); sync();

const _l0 = window.load0; window.load0 = async function(){ await _l0(); try{ renderHome(); }catch(e){ console.warn(e); } };
setInterval(() => { try{ bell(); }catch(e){} }, 4000);
})();
