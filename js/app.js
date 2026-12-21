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
  function peek(page, text) { peeks[page] = text; if (page === current) drawPeek(); }
  const resultsNow = () => document.querySelector("#page-" + current + " [role=tabpanel]:not([hidden]) .results") || document.querySelector("#page-" + current + " .results");
  peekBtn.addEventListener("click", () => resultsNow().scrollIntoView({ behavior: "smooth", block: "start" }));
  function hideWhenSeen() { if (!peeks[current]) return; peekBtn.hidden = resultsNow().getBoundingClientRect().top < window.innerHeight * 0.75; }
  window.addEventListener("scroll", hideWhenSeen, { passive: true });

  function go() {
    const id = PAGES[location.hash.slice(1)] ? location.hash.slice(1) : "sibo";
    const changed = current !== id; current = id;
    Object.keys(PAGES).forEach((p) => (document.getElementById("page-" + p).hidden = p !== id));
    document.querySelectorAll(".tabs a").forEach((a) => (a.dataset.page === id ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
    document.title = PAGES[id];
    if (changed) window.scrollTo(0, 0);
    drawPeek();
  }
  window.addEventListener("hashchange", go);

  /* Lets the site open without a connection once it has been visited */
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) navigator.serviceWorker.register("sw.js");
  return { toast, copy, peek, go };
})();
SiboPage.render(); App.go();
