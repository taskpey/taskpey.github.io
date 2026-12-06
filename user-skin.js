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
window.__go = t => { sh.classList.remove("on"); if(t === "support"){ try{ const cf = document.getElementById("cfab"); if(cf && !cf.classList.contains("hide")) toggleChat(); else toggleHelp(); }catch(e){} return; } if(t === "out"){ if(confirm("Log out?")) auth.signOut(); } else show(t); };
const hb = document.getElementById("hbtn");
if(hb) hb.onclick = () => { const n = (document.getElementById("cbd") || {}).textContent || ""; document.getElementById("skinBox").innerHTML = "<h3>Menu</h3>" + [["home","Home"],["tasks","Tasks"],["refer","Refer & Earn"],["rewards","Daily Rewards"],["profile","Profile"],["support","Support" + (n.trim() ? " (" + n.trim() + " new)" : "")],["out","Logout"]].map(x => `<button class="srow" onclick="__go('${x[0]}')"><span>${x[1]}</span>${svg("arr", ' width="16" height="16" style="stroke:#fff;fill:none;stroke-width:2.5"')}</button>`).join(""); sh.classList.add("on"); };
setInterval(() => { const b = document.getElementById("cbd"), h = document.getElementById("hbtn"); if(h) h.classList.toggle("unread", !!(b && b.textContent.trim())); }, 3000);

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
})();
/* colour the task status labels (green approved / amber pending / red rejected) */
(function(){ const v = document.getElementById("v-tasks"); if(!v) return;
  const paint = () => v.querySelectorAll(".tk .tag").forEach(t => { const x = t.textContent.toLowerCase(); if(x.indexOf("status:") !== 0) return; t.classList.toggle("s-ok", /approved/.test(x)); t.classList.toggle("s-pe", /pending|wait|review/.test(x)); t.classList.toggle("s-no", /reject/.test(x)); });
  new MutationObserver(paint).observe(v, {childList: true, subtree: true}); paint(); })();
