/* Shared parts: tabs, copying, the phone results bar, offline use */
window.App = (function () {
  "use strict";
  const peekBtn = document.getElementById("peek"), toastEl = document.getElementById("toast");
  const PAGES = { sibo: "GI Breath Test" };
  const peeks = {};
  let current = null, timer;

  function toast(text) { const d = document.querySelector("dialog[open]"); (d || document.body).appendChild(toastEl); toastEl.textContent = text; toastEl.classList.add("on"); clearTimeout(timer); timer = setTimeout(() => toastEl.classList.remove("on"), 2200); }

  async function copy(text, host, done) {
    done = done || "Summary copied";
    try { await navigator.clipboard.writeText(text); toast(done); return; } catch (e) { /* try the older way */ }
    const t = document.createElement("textarea"); t.value = text; (host || document.body).appendChild(t); t.select();
    let ok = false; try { ok = document.execCommand("copy"); } catch (e) { /* show it below */ }
    t.remove();
    if (ok) return toast(done);
    const box = document.createElement("section"); box.className = "box";
    box.innerHTML = "<h3>Copy this text</h3><textarea class='manual' readonly></textarea>"; box.querySelector("textarea").value = text;
    (host ? host.querySelector(".r-view") : document.querySelector("#page-" + current + " .results")).prepend(box);
  }

  /* The bar at the bottom of the phone screen that shows the answer as you type */
  function drawPeek() {
    const text = peeks[current]; peekBtn.hidden = !text; if (!text) return;
    peekBtn.innerHTML = "<span></span><span>See results</span>"; peekBtn.firstChild.textContent = text;
  }
  function peek(page, text) { peeks[page] = text; if (page === current) { drawPeek(); announce(text); } }

  /* Screen readers hear the headline result once typing pauses, not the whole results panel each time */
  const live = document.getElementById("announce"); let said = "", wait;
  function announce(text) { clearTimeout(wait); if (!text || text === said) return; wait = setTimeout(() => { said = text; live.textContent = "Result: " + text; }, 900); }

  /* Fit-to-screen layout on wide windows (see css): pages without a form scroll inside their panel */
  document.documentElement.classList.add("app");
  document.querySelectorAll(".page [role=tabpanel]").forEach((t) => { if (!t.querySelector(".cols")) t.classList.add("scrollpanel"); });

  /* Results panels scroll on their own on a wide screen, so they can take keyboard focus */
  document.querySelectorAll(".results").forEach((r) => { r.removeAttribute("aria-live"); r.tabIndex = 0; r.setAttribute("role", "region"); r.setAttribute("aria-label", "Results"); });

  /* Sub-tabs work with the arrow keys: one Tab stop per row, arrows to move, as screen-reader users expect */
  function roving() { document.querySelectorAll("[role=tablist]").forEach((l) => l.querySelectorAll("[role=tab]").forEach((t) => (t.tabIndex = t.getAttribute("aria-selected") === "true" ? 0 : -1))); }
  document.addEventListener("keydown", (e) => {
    const t = e.target.closest && e.target.closest("[role=tab]"); if (!t) return;
    const all = Array.from(t.parentNode.querySelectorAll("[role=tab]")), n = all.indexOf(t);
    const to = { ArrowRight: n + 1, ArrowLeft: n - 1, Home: 0, End: all.length - 1 }[e.key]; if (to === undefined) return;
    e.preventDefault(); const next = all[(to + all.length) % all.length]; next.click(); next.focus(); roving();
  });
  new MutationObserver(roving).observe(document.body, { attributes: true, subtree: true, attributeFilter: ["aria-selected"] }); roving();
  const resultsNow = () => document.querySelector("#page-" + current + " [role=tabpanel]:not([hidden]) .results") || document.querySelector("#page-" + current + " .results");
  peekBtn.addEventListener("click", () => resultsNow().scrollIntoView({ behavior: "smooth", block: "start" }));
  function hideWhenSeen() { if (!peeks[current]) return; peekBtn.hidden = resultsNow().getBoundingClientRect().top < window.innerHeight * 0.75; }
  window.addEventListener("scroll", hideWhenSeen, { passive: true });

  function go() {
    const h = location.hash.slice(1), id = PAGES[h] ? h : current || "sibo";
    const changed = current !== id; current = id;
    Object.keys(PAGES).forEach((p) => (document.getElementById("page-" + p).hidden = p !== id));
    document.querySelectorAll(".tabs a").forEach((a) => (a.dataset.page === id ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
    document.title = PAGES[id];
    if (changed) window.scrollTo(0, 0);
    drawPeek();
  }
  window.addEventListener("hashchange", go);
  /* The skip link moves focus to the page without changing the tab */
  document.querySelector(".skip").addEventListener("click", (e) => { e.preventDefault(); const c = document.getElementById("content"); c.focus(); c.scrollIntoView(); });

  /* Lets the site open without a connection once it has been visited */
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) navigator.serviceWorker.register("sw.js");
  return { toast, copy, peek, go };
})();
SiboPage.render(); App.go();
