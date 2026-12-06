/* Admin add-ons: dashboard, referrals, transactions, announcements, activity log. Reads/writes only existing collections + adminLogs. */
(function(){
const NEW = [["dash","Dashboard","bolt"],["refs","Referrals","users"],["txn","Transactions","wallet"],["ann","Announcements","chat"],["logs","Activity log","proofs"]];
NEW.forEach(([k, t]) => { PT[k] = t; const d = document.createElement("div"); d.id = "t-" + k; d.className = "hide"; $("t-set").before(d); });
const fmt = t => t ? new Date(t).toLocaleString("en-GB", {day:"2-digit", month:"short", hour:"2-digit", minute:"2-digit"}) : "-";
const sum = (a, f) => a.reduce((t, x) => t + (Number(f(x)) || 0), 0);
const card = (l, v, k) => `<div class="card ${k || ""}"><span class="mu">${l}</span><b>${v}</b></div>`;
const mail = uid => (USERS.find(u => u.id === uid) || {}).email || uid;
const API = "https://taskpey-github-io.netlify.app/api/";
const api = async (n, d) => { const t = await auth.currentUser.getIdToken(); const r = await fetch(API + n, {method: "POST", headers: {"Content-Type": "application/json", Authorization: "Bearer " + t}, body: JSON.stringify(d || {})});
  const j = await r.json().catch(() => ({})); if(!r.ok) throw new Error(j.error || "Request failed"); return j; };
const flash = m => { const t = document.getElementById("fastToast"); if(!t) return; t.textContent = m; t.style.opacity = 1; setTimeout(() => t.style.opacity = 0, 2200); };
const logA = (action, detail) => db.collection("adminLogs").add({by:(auth.currentUser || {}).email || "", action, detail:String(detail).slice(0, 300), at:Date.now()}).catch(() => {});

const R = {
 async dash(){
  const el = $("t-dash"); el.innerHTML = '<div class="card mu">Loading…</div>';
  const day = Date.now() - 864e5, wk = Date.now() - 7 * 864e5;
  const [ts, ss] = await Promise.all([db.collection("tasks").get(), db.collection("submissions").get()]);
  const subs = ss.docs.map(d => d.data()), tasks = ts.docs.map(d => d.data());
  const st = s => subs.filter(x => x.status === s);
  const paid = ALLWD.filter(w => w.status === "paid"), pend = ALLWD.filter(w => w.status === "pending"), dep = ALLPAY.filter(p => p.status === "approved");
  el.innerHTML = `<div class="dg">
   ${card("Total users", USERS.length)}${card("Active members", USERS.filter(u => u.activated).length)}
   ${card("New today", USERS.filter(u => u.createdAt > day).length)}${card("New this week", USERS.filter(u => u.createdAt > wk).length)}
   ${card("Deposits (memberships)", rs(sum(dep, p => p.amount)) + " · " + dep.length)}${card("Deposits pending", ALLPAY.filter(p => p.status === "pending").length, "warn")}
   ${card("Total withdrawals paid", rs(sum(paid, w => w.amount)) + " · " + paid.length)}${card("Pending withdrawals", rs(sum(pend, w => w.amount)) + " · " + pend.length, "warn")}
   ${card("User balances (owed)", rs(sum(USERS, u => u.balance)))}${card("Total earned by users", rs(sum(USERS, u => u.totalEarned)))}
   ${card("Tasks live / total", tasks.filter(t => t.active).length + " / " + tasks.length)}${card("Proofs pending", st("pending").length, "warn")}
   ${card("Proofs approved", st("approved").length)}${card("Proofs rejected", st("rejected").length)}
   ${card("Referrals made", sum(USERS, u => u.refCount))}${card("Referral commission paid", rs(sum(USERS, u => u.refEarned)))}</div>
   <div class="mu">Banned users: ${USERS.filter(u => u.banned).length}. Figures come straight from your database.</div>`;
 },
 refs(){
  const top = USERS.filter(u => u.refCount > 0).sort((a, b) => b.refCount - a.refCount).slice(0, 30);
  const unpaid = USERS.filter(u => u.referredBy && !u.refPaid && u.activated).length, wait = USERS.filter(u => u.referredBy && !u.activated).length;
  $("t-refs").innerHTML = `<div class="dg">${card("Commission per referral", rs(CFG.refBonus))}${card("Total commission paid", rs(sum(USERS, u => u.refEarned)))}${card("Referred, not yet active", wait, "warn")}${card("Active but unpaid", unpaid, unpaid ? "warn" : "")}</div>
   <div class="card"><h3 style="margin-top:0">Top referrers</h3>${top.map((u, i) => `<div class="lrow"><b>${i + 1}</b><div>${esc(u.email)}<small>Code ${esc(u.refCode || "-")}</small></div><em>${u.refCount} · ${rs(u.refEarned || 0)}</em></div>`).join("") || '<div class="mu">No referrals yet.</div>'}</div>`;
 },
 async txn(){
  const el = $("t-txn"); el.innerHTML = '<div class="card mu">Loading…</div>';
  const [b, l] = await Promise.all([db.collection("bonuses").orderBy("at", "desc").limit(100).get(), db.collection("balanceLogs").orderBy("at", "desc").limit(100).get()]);
  const ev = [].concat(ALLWD.map(w => ({t:w.at, k:"Withdrawal · " + w.status, u:w.email, a:-w.amount})), b.docs.map(d => d.data()).map(x => ({t:x.at, k:x.title || "Bonus", u:mail(x.uid), a:x.amount})), l.docs.map(d => d.data()).map(x => ({t:x.at, k:"Admin adjustment", u:x.email, a:x.amount})))
    .sort((x, y) => (y.t || 0) - (x.t || 0)).slice(0, 150);
  el.innerHTML = `<div class="card"><input id="txq" placeholder="Filter by email or type" oninput="document.querySelectorAll('#txl .lrow').forEach(r=>r.style.display=r.textContent.toLowerCase().includes(this.value.toLowerCase())?'':'none')"><div id="txl">${ev.map(e => `<div class="lrow"><div>${esc(e.k)}<small>${esc(e.u || "")} · ${fmt(e.t)}</small></div><em class="${e.a >= 0 ? "p" : "m"}">${e.a >= 0 ? "+" : "-"}${rs(Math.abs(e.a))}</em></div>`).join("") || '<div class="mu">No transactions.</div>'}</div></div>`;
 },
 ann(){
  const am = CFG.autoApproveMin === undefined ? 15 : Number(CFG.autoApproveMin) || 0;
  $("t-ann").innerHTML = `<div class="card"><h3 style="margin-top:0">Auto-approve proofs</h3><div class="mu">If you do not review a task proof within this many minutes, it is approved automatically and the reward is added. Set 0 to turn this off. Users can send fake proofs, so only keep it on if you accept that risk.</div>
   <input id="aam" type="number" min="0" max="1440" value="${am}"><button onclick="saveAuto()">Save</button><div id="aamm" class="mu"></div></div>
   <div class="card"><h3 style="margin-top:0">Announcement banner</h3><div class="mu">Shown to every user on the Home screen. Leave empty and save to remove it.</div>
   <textarea id="annt" rows="4" maxlength="400" placeholder="Write your announcement…">${esc(CFG.announce || "")}</textarea>
   <div class="row"><button onclick="saveAnn()">Publish</button><button class="g" onclick="saveAnn(true)">Remove banner</button></div><div id="annm" class="mu"></div></div>`;
 },
 async logs(){
  const el = $("t-logs"); el.innerHTML = '<div class="card mu">Loading…</div>';
  try{ const q = await db.collection("adminLogs").orderBy("at", "desc").limit(100).get();
    el.innerHTML = `<div class="card">${q.docs.map(d => d.data()).map(x => `<div class="lrow"><div><b>${esc(x.action)}</b><small>${esc(x.detail)}</small><small>${esc(x.by)} · ${fmt(x.at)}</small></div></div>`).join("") || '<div class="mu">No actions recorded yet. New admin actions appear here.</div>'}</div>`;
  }catch(e){ el.innerHTML = '<div class="card mu">Could not load: ' + esc(e.message) + '</div>'; }
 }
};
window.saveAuto = async function(){
  const v = Math.max(0, Math.min(1440, Math.floor(Number($("aam").value) || 0)));
  try{ await db.collection("settings").doc("config").set({autoApproveMin: v}, {merge: true}); CFG.autoApproveMin = v; $("aamm").textContent = v ? "Saved: proofs auto-approve after " + v + " min." : "Saved: auto-approve is OFF."; logA("Auto-approve setting", v + " min"); }
  catch(e){ $("aamm").textContent = e.message; }
};
window.setUserPw = async function(){
  const pw = $("npw").value.trim(), u = USERS.find(x => x.id === CURU) || {};
  if(pw.length < 8) return $("npwm").textContent = "Use at least 8 characters.";
  if(!confirm("Change the password for " + (u.email || CURU) + "? They will be logged out everywhere.")) return;
  $("npwm").textContent = "Saving\u2026";
  try{ await api("adminSetPassword", {uid: CURU, password: pw}); $("npw").value = ""; $("npwm").textContent = "Done. Tell the user the new password."; }
  catch(e){ $("npwm").textContent = e.message; }
};
(function(){ const el = $("t-user"); const add = () => { if($("pwcard") || el.classList.contains("hide")) return;
  el.insertAdjacentHTML("beforeend", '<div class="card" id="pwcard"><h3 style="margin-top:0">Change user password</h3><div class="mu">Sets a new password for this user and logs them out everywhere. You must tell them the new password yourself.</div><input id="npw" type="text" autocomplete="off" placeholder="New password (8+ characters)"><button onclick="setUserPw()">Set new password</button><div id="npwm" class="mu"></div></div>'); };
  new MutationObserver(add).observe(el, {childList: true, attributes: true, attributeFilter: ["class"]}); })();
window.saveAnn = async function(clear){
  const v = clear ? "" : $("annt").value.trim().slice(0, 400);
  try{ await db.collection("settings").doc("config").set({announce: v}, {merge: true}); CFG.announce = v; $("annt").value = v; $("annm").textContent = v ? "Published." : "Banner removed."; logA("Announcement", v || "(removed)"); }
  catch(e){ $("annm").textContent = e.message; }
};
const _show = window.show; window.show = function(t){ _show(t); if(t === "proofs"){ try{ watchSubs(); }catch(e){} }
  if(R[t]) Promise.resolve(R[t]()).catch(e => console.warn(e)); };
let lastSweep = 0, claimTried = false;
const _l0 = window.load0; window.load0 = async function(){ await _l0(); addTabs(); if(Date.now() - lastSweep > 60000){ lastSweep = Date.now(); if(!claimTried){ claimTried = true; auth.currentUser.getIdTokenResult().then(r => { if(!r.claims.admin) api("bootstrapAdmin").then(() => auth.currentUser.getIdToken(true)).catch(() => {}); }).catch(() => {}); }
      api("autoApprove", {all: true}).then(r => { if(r.approved) flash(r.approved + " proof(s) auto-approved"); }).catch(() => {}); } if(!$("t-dash").classList.contains("hide") && R.dash) R.dash(); };
function addTabs(){
  NEW.forEach(([k, t, i]) => { if($("b-" + k)) return;
    const b = document.createElement("button"); b.id = "b-" + k; b.setAttribute("onclick", `go('${k}')`); b.innerHTML = ic(i) + t + '<span class="nb"></span>';
    $("tabs").insertBefore(b, k === "dash" ? $("tabs").firstChild : $("b-set")); });
}
/* ===== FAST approvals: screen updates instantly, saving happens in the background ===== */
(function(){
  const bx = document.createElement("div"); bx.id = "fastToast"; bx.style.cssText = "position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#0b1311;color:#fff;padding:10px 18px;border-radius:99px;font-weight:700;font-size:14px;z-index:9999;opacity:0;pointer-events:none;transition:opacity .2s";
  document.body.appendChild(bx);
  const say = m => { bx.textContent = m; bx.style.opacity = 1; clearTimeout(say.t); say.t = setTimeout(() => bx.style.opacity = 0, 1600); };
  const dropCard = sel => { const b = document.querySelector(sel); const c = b && b.closest(".card"); if(c) c.remove(); };
  const bump = (id, n) => { const e = $(id); if(e){ const v = (parseInt(e.textContent) || 0) + n; e.textContent = v > 0 ? v : ""; } };
  let lt; const lazyLoad = () => { clearTimeout(lt); lt = setTimeout(() => load(), 3000); };   // one quiet refresh, never blocks you
  const resub = () => { try{ if(subsUnsub){ subsUnsub(); subsUnsub = null; } watchSubs(); }catch(e){} };

  window.appSub = async function(id, ok){
    let reason = "";
    if(!ok){ reason = prompt("Reason for rejection (the user will see it):", "Screenshot is not clear or the task was not completed"); if(reason === null) return; }
    dropCard(`button[onclick^="appSub('${id}'"]`); bump("nb-proofs", -1); say(ok ? "Approved \u2713" : "Rejected");
    const ref = db.collection("submissions").doc(id); let info = null;
    try{
      await db.runTransaction(async tx => {
        const s = await tx.get(ref), x = s.data(); if(!x || x.status !== "pending") return;
        const uref = db.collection("users").doc(x.uid), pref = db.collection("profiles").doc(x.uid), tref = db.collection("tasks").doc(x.taskId);
        const [u, pr, td] = await Promise.all([tx.get(uref), tx.get(pref), tx.get(tref)]);   // all reads at once = fewer round trips
        info = {uid: x.uid, reward: x.reward, title: x.taskTitle};
        if(ok){ tx.update(uref, {balance: r6((u.data().balance || 0) + x.reward), totalEarned: inc(x.reward)});
          if(pr.exists){ const wk = weekKey(), pd = pr.data() || {}; tx.update(pref, {earned: inc(x.reward), wk, wt: pd.wk === wk ? (Number(pd.wt) || 0) + 1 : 1}); } }
        else if(td.exists) tx.update(tref, {taken: Math.max(0, (td.data().taken || 0) - 1)});
        tx.update(ref, ok ? {status: "approved", reviewedAt: Date.now()} : {status: "rejected", reviewedAt: Date.now(), reason: reason.trim().slice(0, 200)});
      });
      if(info){ logA(ok ? "Task proof approved" : "Task proof rejected", (info.title || id) + " · " + info.uid);
        if(ok){ const u = USERS.find(x => x.id === info.uid); if(u){ u.balance = r6((u.balance || 0) + info.reward); try{ renderUsers(); }catch(e){} } payReferral(info.uid).catch(() => {}); } }
    }catch(e){ alert(e.message); resub(); }
  };

  window.appPay = async function(uid, ok){
    dropCard(`button[onclick^="appPay('${uid}'"]`); bump("nb-pay", -1); say(ok ? "Approved \u2713" : "Rejected");
    const b = db.batch();
    b.update(db.collection("payments").doc(uid), {status: ok ? "approved" : "rejected"});
    if(ok) b.update(db.collection("users").doc(uid), {activated: true, activatedAt: Date.now()});
    try{ await b.commit(); logA(ok ? "Membership payment approved" : "Membership payment rejected", uid); if(ok) payReferral(uid).catch(() => {}); lazyLoad(); }
    catch(e){ alert(e.message); load(); }
  };

  window.appWd = async function(id, ok){
    let reason = "";
    if(!ok){ reason = prompt("Reason for rejection (the user will see it):", "Wrong account number or name"); if(reason === null) return; }
    dropCard(`button[onclick^="appWd('${id}'"]`); bump("nb-wd", -1); say(ok ? "Marked paid \u2713" : "Rejected");
    const ref = db.collection("withdrawals").doc(id); let done = null;
    try{
      await db.runTransaction(async tx => {
        const s = await tx.get(ref), x = s.data(); if(!x || x.status !== "pending") return;
        if(ok){ const uref = db.collection("users").doc(x.uid), u = await tx.get(uref);
          if((u.data().balance || 0) < x.amount) throw new Error("User balance is too low");
          tx.update(uref, {balance: r6(u.data().balance - x.amount), totalWithdrawn: inc(x.amount)}); }
        const fee = Math.ceil(Number(x.amount) * (CFG.withdrawTax || 0) / 100);
        tx.update(ref, ok ? {status: "paid", fee, net: Number(x.amount) - fee, doneAt: Date.now(), paidAt: Date.now(), reviewedAt: Date.now()} : {status: "rejected", doneAt: Date.now(), reviewedAt: Date.now(), reason: reason.trim().slice(0, 200)});
        done = {...x, fee, net: Number(x.amount) - fee};
      });
      if(done){ logA(ok ? "Withdrawal paid" : "Withdrawal rejected", id + " · " + (done.email || done.uid) + " · " + done.amount);
        if(ok) db.collection("payouts").doc(id).set({name: maskName(done.holder || done.email), amount: Number(done.net) || 0, method: done.method || "", at: Date.now()}).catch(() => {}); }
      lazyLoad();
    }catch(e){ alert(e.message); load(); }
  };
})();
/* record real admin decisions: logged only when the stored value actually changed */
const wrap = (name, col, field, label) => { const o = window[name]; if(!o) return; window[name] = async function(...a){
  const ref = db.collection(col).doc(a[0]); let b; try{ b = (await ref.get()).get(field); }catch(e){}
  const r = await o.apply(this, a);
  try{ const n = (await ref.get()).get(field); if(n !== b) logA(label, a[0] + ": " + b + " → " + n); }catch(e){}
  return r; }; };
wrap("ban", "users", "banned", "Ban status"); wrap("setActive", "users", "activated", "Membership"); wrap("adjBal", "users", "balance", "Balance adjustment");
const _ss = window.saveSettings; if(_ss) window.saveSettings = async function(...a){ const r = await _ss.apply(this, a); logA("Settings saved", "config updated"); return r; };
})();
