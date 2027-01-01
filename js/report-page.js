/* REPORTS: the report window and THE TEMPLATE (layout A: letterhead). The wording is in report-logic.js.
   This file is made from one template shared by the three sites. Keep the copies the same apart from SITE and TOOLS. */
(function () {
  "use strict";
  const L = window.ReportLogic, STORE = "gi-breath-test-report-details";  // the letterhead only: never patient details
  /* This site's letterhead. logo: a file in icons/, or "" for none */
  const SITE = { name: "GI Breath test", logo: "icons/logo.svg", accent: "#3c4fa3", pale: "#f2f4fb", tint: "#e8ebf6" };
  const HEAD = [["dept", "Department"], ["hospital", "Hospital or trust"], ["address", "Address"], ["town", "Town and postcode"], ["phone", "Telephone"], ["email", "Email"], ["lead", "Clinical lead"]];
  let kept = { dept: "", hospital: "", address: "", town: "", phone: "", email: "", lead: "", acceptAlt: true };
  try { kept = Object.assign(kept, JSON.parse(localStorage.getItem(STORE) || "{}")); } catch (e) { /* storage unavailable */ }
  /* Older versions kept one heading line and one contact line */
  if (kept.org && !kept.dept && !kept.hospital) kept.hospital = kept.org;
  if (kept.contact && !kept.phone) kept.phone = kept.contact;
  delete kept.org; delete kept.contact;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const box = document.createElement("dialog");
  box.className = "report"; box.setAttribute("aria-label", "Create report");
  document.body.appendChild(box);
  let tool, data, who, st;

  /* One entry for each calculator. To add one, copy an entry.
     sub: the line under the site name. by: the second clinician field. */
  const TOOLS = {
    sibo: { file: "breath test", sub: "Hydrogen and methane breath testing", by: "Performed by", date: "Date of test", checks: () => ({ blocked: "", confirm: "", genetics: false, omitted: [] }), doctor: (o) => L.siboDoctor(data.i, data.r, data.S, o), patient: (o) => L.siboPatient(data.i, data.r, data.S, o),
      suggest: () => L.siboOutcome(data.r, data.S, kept.acceptAlt), outcomes: () => Object.keys(L.OUTCOMES).filter((k) => data.r.isSibo || k !== "methane").map((k) => [k, L.OUTCOMES[k]]) }
  };
  const people = (T) => [["referrer", "Referring clinician"], ["by", T.by || "Assessed by"], ["reporter", "Reported by"]];

  /* Typed on the report only. Never saved: cleared when the report window closes */
  const niceDate = (d) => (d ? d.split("-").reverse().join("/") : "");
  const digits = (n) => String(n || "").replace(/\D/g, "");
  const nhsText = (n) => { const d = digits(n); return d.length === 10 ? d.slice(0, 3) + " " + d.slice(3, 6) + " " + d.slice(6) : String(n || "").trim(); };
  function nhsValid(n) {  // the modulus 11 check digit
    const d = digits(n); if (d.length !== 10) return false;
    let s = 0; for (let k = 0; k < 9; k++) s += Number(d[k]) * (10 - k);
    const c = 11 - (s % 11); return (c === 11 ? 0 : c) === Number(d[9]) && c !== 10;
  }
  const made = () => new Date().toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).replace(" at ", ", ");

  /* ============================================================
     THE TEMPLATE: every report goes through here
     ============================================================ */
  function sheet(rep, o) {
    const pt = rep.audience === "patient", T = TOOLS[tool], p = st.p;
    const kv = (rows) => `<table class="r-kv"><tbody>${rows.map((r) => `<tr><th scope="row">${esc(r[0])}</th><td>${r[1] ? esc(r[1]) : ""}</td></tr>`).join("")}</tbody></table>`;
    const cell = (t, n) => { if (!n) return `<th scope="row">${esc(t)}</th>`; const c = [/^positive\b/i.test(t) && "pos", String(t).length <= 16 && "nw"].filter(Boolean).join(" "); return `<td${c ? ` class="${c}"` : ""}>${esc(t)}</td>`; };
    const block = (b) => {
      const h = b.title ? `<h3>${esc(b.title)}</h3>` : "";
      if (b.type === "headline") return `<section class="r-head">${pt ? "" : '<p class="r-label">Result</p>'}<h2>${esc(b.text)}</h2>${b.sub ? `<p>${esc(b.sub)}</p>` : ""}</section>`;
      if (b.type === "text") return `<section>${h}${b.text.map((t) => `<p>${esc(t)}</p>`).join("")}</section>`;
      if (b.type === "alert") return `<section class="r-alert"><h3>${esc(b.title)}</h3>${b.text.map((t) => `<p>${esc(t)}</p>`).join("")}</section>`;
      if (b.type === "alerts") return `<section class="r-alert">${h}${b.items.map((a) => `<p><b>${esc(a[0])}.</b> ${esc(a[1])}</p>`).join("")}</section>`;
      if (b.type === "next") return `<section class="r-next">${h}<p>${b.text ? esc(b.text).replace(/\n/g, "<br>") : "<em>The clinician needs to add this.</em>"}</p></section>`;
      if (b.type === "list") { const t = b.numbered ? "ol" : "ul"; return `<section>${h}<${t}>${b.items.map((x) => `<li>${esc(x)}</li>`).join("")}</${t}></section>`; }
      if (b.type === "facts" && b.pairs) {
        /* Short values sit two to a row; a long one takes the whole row */
        const rows = [], short = (a) => String(a[1]).length <= 30; let wait = null;
        b.rows.forEach((a) => { if (!short(a)) rows.push([a]); else if (wait) { rows.push([wait, a]); wait = null; } else wait = a; });
        if (wait) rows.push([wait]);
        return `<section>${h}<table class="r-grid r-pairs"><tbody>${rows.map((r) => `<tr>${r.map((a) => `<th scope="row">${esc(a[0])}</th><td${r.length === 1 ? ' colspan="3"' : ""}>${esc(a[1])}</td>`).join("")}</tr>`).join("")}</tbody></table></section>`;
      }
      if (b.type === "facts") return `<section>${h}<table class="r-grid r-facts"><tbody>${b.rows.map((a) => `<tr><th scope="row">${esc(a[0])}</th>${cell(a[1], 1)}</tr>`).join("")}</tbody></table></section>`;
      if (b.type === "table") return `<section>${h}<table class="r-grid"><thead><tr>${b.head.map((t) => `<th scope="col">${esc(t)}</th>`).join("")}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map(cell).join("")}</tr>`).join("")}</tbody></table></section>`;
      if (b.type === "chart") return window.SiboPage ? `<section class="r-chart">${window.SiboPage.reportChart(data.r)}</section>` : "";
      if (b.type === "symptoms") return window.SiboPage && window.SiboPage.reportSymptoms ? `<section class="r-symptoms">${window.SiboPage.reportSymptoms(data.r)}</section>` : "";
      return `<p class="r-small">${esc(b.text)}</p>`;
    };
    const join = (a) => a.filter(Boolean).join(", ");
    const addr = [kept.dept && `<p><b>${esc(kept.dept)}</b></p>`, kept.hospital && `<p>${esc(kept.hospital)}</p>`, (kept.address || kept.town) && `<p>${esc(join([kept.address, kept.town]))}</p>`,
      (kept.phone || kept.email) && `<p>${esc(join([kept.phone && "Tel " + kept.phone, kept.email]))}</p>`, kept.lead && `<p>Clinical lead: ${esc(kept.lead)}</p>`].filter(Boolean).join("");
    const patient = [["Name", p.name], ["Date of birth", niceDate(p.dob)], ["NHS number", nhsText(p.nhs)]].concat(p.hosp ? [["Hospital number", p.hosp]] : []);
    const team = pt ? [[rep.dateLabel, o.dateText], ["Your clinician", p.reporter]] : people(T).map((x) => [x[1], p[x[0]]]).concat([[rep.dateLabel, o.dateText]]);
    const signed = pt || o.reviewed ? "Reviewed by" : "Not yet reviewed. Clinician";
    return `<article class="sheet ${rep.audience}" style="--acc:${SITE.accent};--acc-pale:${SITE.pale};--acc-tint:${SITE.tint}">
      ${o.draft ? '<p class="draft">Draft. Not reviewed, do not give to the patient.</p>' : ""}
      <header class="r-lh"><div class="r-brand">${SITE.logo ? `<img src="${SITE.logo}" alt="${esc(SITE.name)} logo" width="52" height="52">` : ""}<div><p class="r-site">${esc(SITE.name)}</p><p class="r-sub">${esc(T.sub)}</p></div></div>
        <div class="r-addr">${addr || '<p class="ghost">Add your hospital details under Report heading.</p>'}</div></header>
      <div class="r-title"><h1>${esc(rep.title)}</h1><p>${pt ? "For the patient" : "Report generated " + esc(o.made)}</p></div>
      <div class="r-who"><div><h2>${pt ? "Your details" : "Patient details"}</h2>${kv(patient)}</div><div><h2>${pt ? "About this report" : "Clinician details"}</h2>${kv(team)}</div></div>
      ${rep.blocks.map(block).join("")}
      <footer><div class="r-sign"><div><span>${signed}</span><b>${esc(p.reporter || "")}</b></div><div><span>Signature</span></div><div><span>Date</span></div></div>
      <p>${pt ? (kept.phone ? `Questions? Call ${esc(kept.phone)}. ` : "") + "This report supports what your clinical team tells you. Ask them if anything is unclear." : "Prepared with a decision support tool. It does not replace clinical judgement."}</p></footer></article>`;
  }

  function build() {
    const o = { org: [kept.dept, kept.hospital].filter(Boolean).join(", "), contact: kept.phone, acceptAlt: kept.acceptAlt, date: st.date, dateText: niceDate(st.date), next: st.next.trim(), outcome: st.outcome, genetics: st.genetics, reviewed: st.reviewed, made: st.made };
    const rep = TOOLS[tool][who === "patient" ? "patient" : "doctor"](o);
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
  /* Worth a look, but they don't stop printing */
  function warnings() {
    const w = [];
    if (digits(st.p.nhs) && !nhsValid(st.p.nhs)) w.push("The NHS number doesn't pass the check digit. Check it.");
    if (!st.p.name.trim() && !st.p.nhs.trim()) w.push("No patient name or NHS number yet.");
    return w;
  }

  function draw() {
    const pt = who === "patient", T = TOOLS[tool], checks = T.checks(), suggested = T.suggest ? T.suggest() : "";
    const alt = tool === "sibo" && data.r.C.agip === "POSITIVE (alt)", tick = (n, t, on) => `<label class="tick"><input type="checkbox" name="${n}"${on ? " checked" : ""}><span>${t}</span></label>`;
    const text = (n, label, v, extra) => `<label class="field"><span>${label}</span><input type="text" name="${n}" value="${esc(v || "")}" autocomplete="off"${extra || ""}></label>`;
    box.innerHTML = `<div class="r-bar"><h2>Create report</h2><button type="button" class="btn" data-act="close">Close</button></div>
      <div class="r-cols"><form class="form" onsubmit="return false" autocomplete="off">
        ${T.doctorOnly ? '<section class="sec"><p class="hint" style="margin:0">Doctor report only. This tool is not for patients.</p></section>' : `<section class="sec"><div class="seg" style="margin:0"><label><input type="radio" name="who" value="doctor"${pt ? "" : " checked"}><span>Doctor</span></label><label><input type="radio" name="who" value="patient"${pt ? " checked" : ""}><span>Patient</span></label></div></section>`}
        ${pt && checks.blocked ? `<section class="sec"><p>${checks.blocked}</p></section>` : `
        ${pt && T.suggest ? `<section class="sec"><h3>Result for the patient</h3><label class="field"><span>Suggested: ${T.outcomes().find((x) => x[0] === suggested)[1].toLowerCase()}. Change it if your judgement differs.</span><select name="outcome">${T.outcomes().map(([k, t]) => `<option value="${k}"${k === st.outcome ? " selected" : ""}>${t}</option>`).join("")}</select></label></section>` : ""}
        ${alt ? `<section class="sec"><h3>Local policy</h3>${tick("acceptAlt", `Our centre counts a ${data.S.agipAltRise} ppm rise within ${data.S.agipAltWindow} minutes as positive`, kept.acceptAlt)}<p class="hint" style="margin:0">This test is positive only by that BSG/AGIP alternative.</p></section>` : ""}
        ${pt && checks.omitted.length ? `<section class="sec"><h3>Left out of the patient report</h3><p class="hint" style="margin:0">${checks.omitted.join(". ")}.</p>${checks.genetics ? tick("genetics", "Genetics referral has been discussed, so include it", st.genetics) : ""}</section>` : ""}
        <section class="sec"><h3>Patient details</h3><p class="hint">Only on this report. Not saved: cleared when you close this window.</p>
          ${text("p_name", "Name", st.p.name, ' maxlength="80"')}
          <label class="field"><span>Date of birth</span><input type="date" name="p_dob" value="${st.p.dob}"></label>
          ${text("p_nhs", "NHS number", st.p.nhs, ' inputmode="numeric" maxlength="12"')}
          ${text("p_hosp", "Hospital number (optional)", st.p.hosp, ' maxlength="20"')}</section>
        <section class="sec"><h3>Clinician details</h3>
          ${people(T).map((x) => text("p_" + x[0], x[1], st.p[x[0]], ' maxlength="80"')).join("")}
          <label class="field"><span>${T.date}</span><input type="date" name="date" value="${st.date}"></label></section>
        <section class="sec"><h3>${pt ? "What happens next" : "Your plan (optional)"}</h3><textarea name="next" rows="3" maxlength="600" aria-label="What happens next">${esc(st.next)}</textarea>
          ${pt && L.PHRASES[tool] && L.PHRASES[tool].length ? `<p class="hint" style="margin:8px 0 4px">Tap to add:</p><div class="phrases">${L.PHRASES[tool].map((t, n) => `<button type="button" data-phrase="${n}">${t}</button>`).join("")}</div>` : ""}</section>
        <section class="sec"><h3>Review</h3>${pt && checks.confirm ? tick("confirmed", checks.confirm, st.confirmed) : ""}${tick("reviewed", "I am a clinician and have reviewed this result", st.reviewed)}<p class="hint" style="margin:6px 0 0">Sign and date the printed copy by hand.</p></section>
        <section class="sec"><details${kept.hospital || kept.dept ? "" : " open"}><summary><h3>Report heading</h3></summary><p class="hint">Remembered on this device for every report. Don't put patient details here.</p>
          ${HEAD.map((x) => text("k_" + x[0], x[1], kept[x[0]], ' maxlength="120"')).join("")}</details></section>
        <section class="sec r-acts"><ul class="todo" id="r-todo"></ul><ul class="todo soft" id="r-warn"></ul><button type="button" class="btn main" data-act="print">Print or save as PDF</button>${pt ? "" : '<button type="button" class="btn" data-act="copy">Copy as text</button>'}</section>`}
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
    box.querySelector("#r-warn").innerHTML = warnings().map((t) => `<li>${t}</li>`).join("");
    box.querySelector("[data-act=print]").disabled = m.length > 0;
  }

  box.addEventListener("input", function (e) {
    const n = e.target.name, val = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    if (n === "who") { who = val; st.reviewed = false; draw(); box.querySelector(`[name=who][value=${who}]`).focus(); return; }
    if (n.indexOf("p_") === 0) { st.p[n.slice(2)] = val; view(); return; }
    if (n.indexOf("k_") === 0 || n === "acceptAlt") {
      kept[n.replace(/^k_/, "")] = val; try { localStorage.setItem(STORE, JSON.stringify(kept)); } catch (err) { /* fine */ }
      if (n === "acceptAlt") { st.outcome = L.siboOutcome(data.r, data.S, val); st.reviewed = false; draw(); return; }
      view(); return;
    }
    st[n] = val;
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
    if (b.dataset.act === "copy") {
      const x = build(), p = st.p, head = [["Name", p.name], ["Date of birth", niceDate(p.dob)], ["NHS number", nhsText(p.nhs)], ["Hospital number", p.hosp]].concat(people(TOOLS[tool]).map((y) => [y[1], p[y[0]]])).filter((r) => r[1]).map((r) => r[0] + ": " + r[1]);
      App.copy((head.length ? head.join("\n") + "\n\n" : "") + L.toText(x.rep, x.o), box);
    }
    if (b.dataset.act === "print") {
      st.made = made(); view();
      const old = document.title; document.title = (who === "patient" ? "Patient report - " : "Doctor report - ") + TOOLS[tool].file;  // becomes the PDF file name: no patient details in it
      window.addEventListener("afterprint", () => (document.title = old), { once: true });
      window.print();
    }
  });
  box.addEventListener("close", () => { document.body.classList.remove("reporting"); box.innerHTML = ""; st = null; });

  window.ReportPage = {
    open: function (which, current) {
      tool = which; data = current; who = "doctor";
      st = { next: "", date: "", outcome: "", genetics: false, confirmed: false, reviewed: false, made: made(),
        p: { name: "", dob: "", nhs: "", hosp: "", referrer: "", by: "", reporter: "" } };
      if (TOOLS[tool].suggest) st.outcome = TOOLS[tool].suggest();
      draw(); document.body.classList.add("reporting"); box.showModal(); box.scrollTop = 0;
    }
  };
})();
