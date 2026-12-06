/* Tasks tab: summary + history shortcut (display only, uses existing FEED/showHistory) */
(function(){
const v = document.getElementById("v-tasks"); if(!v) return; let busy = false;
function bar(){
  if(busy || v.querySelector("#tkbar") || !v.children.length) return; busy = true;
  const f = window.FEED || [], ok = f.filter(e => e.k === "task" && e.st === "approved").length, pe = f.filter(e => e.k === "task" && e.st === "pending").length, rj = f.filter(e => e.k === "task" && e.st === "rejected").length;
  const d = document.createElement("div"); d.id = "tkbar";
  d.innerHTML = `<span>Approved ${ok}</span><span>Pending ${pe}</span><span>Rejected ${rj}</span><button class="g" onclick="showHistory('task')">Task history</button>`;
  v.prepend(d); busy = false;
}
new MutationObserver(bar).observe(v, {childList:true}); bar();
})();
