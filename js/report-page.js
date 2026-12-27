/* REPORTS: the report window and THE TEMPLATE. The wording is in report-logic.js */
(function () {
  "use strict";
  const L = window.ReportLogic, STORE = "gi-breath-test-report-details";  // department details only, never patient data
  let kept = { org: "", contact: "", acceptAlt: true };
  try { kept = Object.assign(kept, JSON.parse(localStorage.getItem(STORE) || "{}")); } catch (e) { /* storage unavailable */ }
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const box = document.createElement("dialog");
  box.className = "report"; box.setAttribute("aria-label", "Create report");
  document.body.appendChild(box);
  let tool, data, who, st;

  /* One entry for each calculator. To add one, copy an entry. */
  const TOOLS = {
    sibo: { file: "breath test", date: "Date of test", checks: () => ({ blocked: "", confirm: "", genetics: false, omitted: [] }), doctor: (o) => L.siboDoctor(data.i, data.r, data.S, o), patient: (o) => L.siboPatient(data.i, data.r, data.S, o),
      suggest: () => L.siboOutcome(data.r, data.S, kept.acceptAlt), outcomes: () => Object.keys(L.OUTCOMES).filter((k) => data.r.isSibo || k !== "methane").map((k) => [k, L.OUTCOMES[k]]) }
  };

  /* ============================================================
     THE TEMPLATE: every report goes through here
     ============================================================ */
  function sheet(rep, o) {
    const line = (t) => `<div class="line"><span>${t}</span><i></i></div>`;
    const block = (b) => {
      const h = b.title ? `<h3>${esc(b.title)}</h3>` : "";
      if (b.type === "headline") return `<section class="r-head"><h2>${esc(b.text)}</h2>${b.sub ? `<p>${esc(b.sub)}</p>` : ""}</section>`;
      if (b.type === "text") return `<section>${h}${b.text.map((t) => `<p>${esc(t)}</p>`).join("")}</section>`;
      if (b.type === "alert") return `<section class="r-alert"><h3>${esc(b.title)}</h3>${b.text.map((t) => `<p>${esc(t)}</p>`).join("")}</section>`;
      if (b.type === "alerts") return `<section class="r-alert">${h}${b.items.map((a) => `<p><b>${esc(a[0])}.</b> ${esc(a[1])}</p>`).join("")}</section>`;
      if (b.type === "next") return `<section class="r-next">${h}<p>${b.text ? esc(b.text).replace(/\n/g, "<br>") : "<em>The clinician needs to add this.</em>"}</p></section>`;
      if (b.type === "list") { const t = b.numbered ? "ol" : "ul"; return `<section>${h}<${t}>${b.items.map((x) => `<li>${esc(x)}</li>`).join("")}</${t}></section>`; }
      if (b.type === "facts") return `<section>${h}<dl${b.pairs ? ' class="pairs"' : ""}>${b.rows.map((a) => `<dt>${esc(a[0])}</dt><dd>${esc(a[1])}</dd>`).join("")}</dl></section>`;
      if (b.type === "table") return `<section>${h}<table><thead><tr>${b.head.map((t) => `<th scope="col">${esc(t)}</th>`).join("")}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((t, n) => (n ? `<td>${esc(t)}</td>` : `<th scope="row">${esc(t)}</th>`)).join("")}</tr>`).join("")}</tbody></table></section>`;
      if (b.type === "chart") return `<section class="r-chart">${window.SiboPage.reportChart(data.r)}</section>`;
      return `<p class="r-small">${esc(b.text)}</p>`;
    };
    return `<article class="sheet ${rep.audience}">
      ${o.draft ? '<p class="draft">Draft. Not reviewed, do not give to the patient.</p>' : ""}
      <header><div><h1>${esc(rep.title)}</h1><p>${o.org ? esc(o.org) : '<span class="ghost">Hospital and department</span>'}</p></div><p class="aud"><img class="rep-logo" src="icons/logo.svg" alt="GI Breath Test" width="28" height="28">${rep.audience === "patient" ? "For the patient" : "For the clinician"}</p></header>
      <div class="lines">${line("Name")}${line("Date of birth")}${line("NHS number")}${o.dateText ? `<div class="line"><span>${rep.dateLabel}</span><b>${esc(o.dateText)}</b></div>` : line(rep.dateLabel)}</div>
      ${rep.blocks.map(block).join("")}
      <footer><div class="lines">${line(rep.audience === "patient" || o.reviewed ? "Reviewed by" : "Not yet reviewed. Clinician")}${line("Date")}</div>
      ${o.contact ? `<p><b>Contact:</b> ${esc(o.contact)}</p>` : ""}<p>${rep.audience === "patient" ? "This report supports what your clinical team tells you. Ask them if anything is unclear." : "Prepared with a decision support tool. It does not replace clinical judgement."}</p></footer></article>`;
  }

  const niceDate = (d) => (d ? d.split("-").reverse().join("/") : "");
  function build() {
    const o = { org: kept.org, contact: kept.contact, acceptAlt: kept.acceptAlt, date: st.date, dateText: niceDate(st.date), next: st.next.trim(), outcome: st.outcome, genetics: st.genetics, reviewed: st.reviewed };
    const pt = who === "patient";
    const rep = TOOLS[tool][pt ? "patient" : "doctor"](o);
    return { rep, o };
  }

  /* What still has to be done before a patient report can be printed */
  function missing(checks) {
    if (who !== "patient") return [];
    const m = [];
    if (!st.next.trim()) m.push("Add what happens next.");
    if (checks.confirm && !st.confirmed) m.push("Confirm that you have had the discussion.");
    if (!st.reviewed) m.push("Tick that you have reviewed it.");
    return m;
  }

  function draw() {
    const pt = who === "patient", T = TOOLS[tool], checks = T.checks(), suggested = T.suggest ? T.suggest() : "";
    const alt = tool === "sibo" && data.r.C.agip === "POSITIVE (alt)", tick = (n, t, on) => `<label class="tick"><input type="checkbox" name="${n}"${on ? " checked" : ""}><span>${t}</span></label>`;
    box.innerHTML = `<div class="r-bar"><h2>Create report</h2><button type="button" class="btn" data-act="close">Close</button></div>
      <div class="r-cols"><form class="form" onsubmit="return false" autocomplete="off">
        <section class="sec"><div class="seg" style="margin:0"><label><input type="radio" name="who" value="doctor"${pt ? "" : " checked"}><span>Doctor</span></label><label><input type="radio" name="who" value="patient"${pt ? " checked" : ""}><span>Patient</span></label></div></section>
        ${pt && checks.blocked ? `<section class="sec"><p>${checks.blocked}</p></section>` : `
        ${pt && T.suggest ? `<section class="sec"><h3>Result for the patient</h3><label class="field"><span>Suggested: ${T.outcomes().find((x) => x[0] === suggested)[1].toLowerCase()}. Change it if your judgement differs.</span><select name="outcome">${T.outcomes().map(([k, t]) => `<option value="${k}"${k === st.outcome ? " selected" : ""}>${t}</option>`).join("")}</select></label></section>` : ""}
        ${alt ? `<section class="sec"><h3>Local policy</h3>${tick("acceptAlt", `Our centre counts a ${data.S.agipAltRise} ppm rise within ${data.S.agipAltWindow} minutes as positive`, kept.acceptAlt)}<p class="hint" style="margin:0">This test is positive only by that BSG/AGIP alternative.</p></section>` : ""}
        ${pt && checks.omitted.length ? `<section class="sec"><h3>Left out of the patient report</h3><p class="hint" style="margin:0">${checks.omitted.join(". ")}.</p>${checks.genetics ? tick("genetics", "Genetics referral has been discussed, so include it", st.genetics) : ""}</section>` : ""}
        <section class="sec"><h3>${pt ? "What happens next" : "Your plan (optional)"}</h3><textarea name="next" rows="3" maxlength="600" aria-label="What happens next">${esc(st.next)}</textarea>
          ${pt ? `<p class="hint" style="margin:8px 0 4px">Tap to add:</p><div class="phrases">${L.PHRASES[tool].map((t, n) => `<button type="button" data-phrase="${n}">${t}</button>`).join("")}</div>` : ""}
          <label class="field" style="margin-top:12px"><span>${T.date}</span><input type="date" name="date" value="${st.date}"></label></section>
        <section class="sec"><h3>Review</h3>${pt && checks.confirm ? tick("confirmed", checks.confirm, st.confirmed) : ""}${tick("reviewed", "I am a clinician and have reviewed this result", st.reviewed)}</section>
        <section class="sec"><details${kept.org ? "" : " open"}><summary><h3>Report heading</h3></summary><p class="hint">Remembered on this device. Don't put patient details here.</p>
          <label class="field"><span>Hospital and department</span><input type="text" name="org" maxlength="120" value="${esc(kept.org)}"></label><label class="field"><span>Contact for questions</span><input type="text" name="contact" maxlength="160" value="${esc(kept.contact)}"></label></details></section>
        <section class="sec r-acts"><ul class="todo" id="r-todo"></ul><button type="button" class="btn main" data-act="print">Print or save as PDF</button>${pt ? "" : '<button type="button" class="btn" data-act="copy">Copy as text</button>'}</section>`}
      </form><div class="r-view" id="r-view"></div></div>`;
    view(checks);
  }
  function view(checks) {
    checks = checks || TOOLS[tool].checks();
    const v = box.querySelector("#r-view");
    if (who === "patient" && checks.blocked) { v.innerHTML = ""; return; }
    const { rep, o } = build(), m = missing(checks);
    o.draft = m.length > 0;
    v.innerHTML = sheet(rep, o);
    box.querySelector("#r-todo").innerHTML = m.map((t) => `<li>${t}</li>`).join("");
    box.querySelector("[data-act=print]").disabled = m.length > 0;
  }

  box.addEventListener("input", function (e) {
    const n = e.target.name, val = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    if (n === "who") { who = val; st.reviewed = false; draw(); box.querySelector(`[name=who][value=${who}]`).focus(); return; }
    if (n === "org" || n === "contact" || n === "acceptAlt") {
      kept[n] = val; try { localStorage.setItem(STORE, JSON.stringify(kept)); } catch (err) { /* fine */ }
      if (n === "acceptAlt") { st.outcome = L.siboOutcome(data.r, data.S, val); st.reviewed = false; draw(); return; }
    } else st[n] = val;
    if (n === "outcome") { st.reviewed = st.confirmed = false; draw(); box.querySelector("[name=outcome]").focus(); return; }
    /* Changing the content after review means it needs reviewing again */
    if (["next", "date", "genetics"].indexOf(n) > -1 && st.reviewed) { st.reviewed = false; box.querySelector("[name=reviewed]").checked = false; }
    view();
  });
  box.addEventListener("click", async function (e) {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.phrase) {
      const t = box.querySelector("[name=next]"), p = L.PHRASES[tool][b.dataset.phrase];
      if (t.value.indexOf(p) < 0) t.value = (t.value.trim() + " " + p).trim();
      st.next = t.value; st.reviewed = false; box.querySelector("[name=reviewed]").checked = false; view();
    }
    if (b.dataset.act === "close") box.close();
    if (b.dataset.act === "copy") { const x = build(); App.copy(L.toText(x.rep, x.o), box); }
    if (b.dataset.act === "print") {
      const old = document.title; document.title = (who === "patient" ? "Patient report - " : "Doctor report - ") + TOOLS[tool].file;  // becomes the PDF file name
      window.addEventListener("afterprint", () => (document.title = old), { once: true });
      window.print();
    }
  });
  box.addEventListener("close", () => { document.body.classList.remove("reporting"); box.innerHTML = ""; st = null; });

  window.ReportPage = {
    open: function (which, current) {
      tool = which; data = current; who = "doctor";
      st = { next: "", date: "", outcome: "", genetics: false, confirmed: false, reviewed: false };
      if (TOOLS[tool].suggest) st.outcome = TOOLS[tool].suggest();
      draw(); document.body.classList.add("reporting"); box.showModal(); box.scrollTop = 0;
    }
  };
})();
