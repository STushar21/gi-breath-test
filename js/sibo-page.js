/* SIBO BREATH TEST: what you see on the page. The rules are in sibo-logic.js */
(function () {
  "use strict";
  const L = window.SiboLogic, REF = window.SiboReference;
  const page = document.getElementById("page-sibo");
  const ROWS = 17, SYM = L.SYMPTOMS, COLS = ["t", "h2", "ch4", "co2"].concat(SYM.map((x) => x[0]));
  const STORE = "gi-breath-test-thresholds";   // thresholds only, never patient data

  let S = L.defaults();
  try { const saved = JSON.parse(localStorage.getItem(STORE) || "{}"); Object.keys(S).forEach((k) => { if (typeof saved[k] === "number") S[k] = saved[k]; }); } catch (e) { /* storage unavailable */ }
  const edited = () => { const d = L.defaults(); return L.SETTINGS.filter((s) => S[s.id] !== d[s.id]).length; };

  const opt = (v, t) => `<option value="${v}">${t}</option>`;
  const tick = (attr, label, hint, on, pts) => `<label class="tick"><input type="checkbox" ${attr}${on ? " checked" : ""}><span>${label}${hint ? `<small>${hint}</small>` : ""}</span>${pts ? `<span class="pts">+${pts}</span>` : ""}</label>`;
  const fill = (t) => t.replace(/\{(\w+)\}/g, (m, k) => S[k]);
  const VIEWS = [["test", "Interpret a test"], ["table", "Interpretation table"], ["ref", "Guidelines and kits"], ["set", "Thresholds"]];

  page.innerHTML = `
  <div class="subtabs" role="tablist" aria-label="SIBO tools">${VIEWS.map(([id, t], i) => `<button type="button" role="tab" id="t-${id}" aria-controls="v-${id}" data-view="${id}" aria-selected="${!i}">${t}</button>`).join("")}</div>
  <div id="v-test" role="tabpanel" aria-labelledby="t-test">
    <div class="head"><div><h2>SIBO breath test</h2></div><div class="acts"><div class="exmenu"><button class="btn" type="button" id="s-example" aria-expanded="false" aria-controls="s-examples">Load example</button><div class="exlist" id="s-examples" hidden>${L.EXAMPLES.map((x) => `<button type="button" data-ex="${x.id}"><b>${x.label}</b><small>${x.what}</small></button>`).join("")}</div></div><button class="btn" type="button" id="s-reset">Start again</button><button class="btn main" type="button" id="s-copy" disabled>Create report</button></div></div>
    <div class="cols"><form class="form" id="s-form" autocomplete="off" onsubmit="return false"><div class="fcol">
      <section class="sec"><h3>Test</h3>
        <div class="grid2"><label class="field"><span>Substrate</span><select name="substrate">${L.SUBSTRATES.map((s) => opt(s[0], s[0])).join("")}</select></label>
        <label class="field"><span>Dose (g)</span><input type="number" step="any" min="0" inputmode="decimal" name="dose" value="10"></label></div>
        <label class="field" style="margin-top:12px"><span>Analyser or kit</span><select name="analyser">${Object.keys(L.ANALYSERS).map((k) => opt(k, L.ANALYSERS[k].replace("H2", "hydrogen").replace("CH4", "methane"))).join("")}</select></label>
        ${tick('name="correct"', "Correct hydrogen for CO2", "Applied to rows where you enter CO2 %. Untick if the laboratory has already corrected it.", true)}
        <p class="hint" id="s-au" hidden>Enter ppm, not a 0 to 10 device score. Guideline cut-offs do not apply to scores.</p></section>
      <section class="sec" id="s-prob"><h3>Before the test</h3><p class="hint" id="s-prob-hint"></p>
        <div id="s-score">${L.PRETEST.map((p) => tick(`name="pre_${p.id}"`, p.label, p.hint, false, p.points)).join("")}
        ${tick('name="pre_alarm"', "An alarm feature is present", "Weight loss, bleeding, iron-deficiency anaemia, or a positive FIT. This overrides the score.", false)}
        <div class="prescore" id="s-pre-out" aria-live="polite"></div></div>
        <div id="s-own" hidden><label class="field"><span>Your estimate of lactose malabsorption, 1 to 99%</span><input type="number" name="ownPct" inputmode="decimal" min="1" max="99" step="any"></label></div></section>
      <section class="sec"><h3>Preparation</h3><p class="hint">Untick anything that was not met.</p>${L.PREP.map((p) => tick(`name="prep_${p.id}"`, p.label, "", true)).join("")}</section>
      </div><div class="fcol"><section class="sec"><h3>Breath readings</h3><p class="hint">The first row is the baseline at time 0. Leave unused rows blank. You can paste a block of cells straight from Excel.</p>
        <table class="series"><thead><tr><th scope="col">Time<br>min</th><th scope="col">H2<br>ppm</th><th scope="col">CH4<br>ppm</th><th scope="col">CO2<br>%</th></tr></thead><tbody>
        ${Array.from({ length: ROWS }, (_, r) => `<tr>${[0, 1, 2, 3].map((k) => `<td><input ${k ? "" : 'class="t"'} type="text" inputmode="decimal" data-r="${r}" data-c="${k}" aria-label="${["Time", "Hydrogen", "Methane", "CO2"][k]}, row ${r + 1}"></td>`).join("")}</tr>`).join("")}</tbody></table></section>
      <section class="sec"><h3>Symptom scores</h3><p class="hint">Score each symptom from 0 (none) to 10 (worst) at every sample. Time, hydrogen and methane are copied from the readings above.</p>
        <div class="series-wrap"><table class="series symtab"><thead><tr><th scope="col">Time<br>min</th><th scope="col">H2<br>ppm</th><th scope="col">CH4<br>ppm</th>${SYM.map((x) => `<th scope="col" class="sym">${{ bloat: "Bloat&shy;ing", pain: "Pain", naus: "Nau&shy;sea", diar: "Diar&shy;rhoea", wind: "Wind" }[x[0]]}</th>`).join("")}</tr></thead><tbody>
        ${Array.from({ length: ROWS }, (_, r) => `<tr><td class="mir" id="m-${r}-0"></td><td class="mir" id="m-${r}-1"></td><td class="mir" id="m-${r}-2"></td>${SYM.map((x, n) => `<td><input type="text" inputmode="decimal" data-r="${r}" data-c="${4 + n}" aria-label="${x[1]} score, row ${r + 1}"></td>`).join("")}</tr>`).join("")}</tbody></table></div></section>
    </div></form><div class="results" id="s-results" aria-live="polite"></div></div></div>


  <div id="v-table" role="tabpanel" aria-labelledby="t-table" hidden></div>
  <div id="v-ref" role="tabpanel" aria-labelledby="t-ref" hidden></div>

  <div id="v-set" role="tabpanel" aria-labelledby="t-set" hidden><div class="narrow"><div class="head"><h2>Thresholds</h2><div class="acts"><button class="btn" type="button" id="s-defaults">Restore defaults</button></div></div>
    <p class="hint">Changes apply at once and are remembered on this device only. [V] means verify against the primary source.</p>
    <form class="form" id="s-set" onsubmit="return false"><section class="sec">${L.SETTINGS.map((s) => `<label class="setrow" data-row="${s.id}"><span>${s.label}<small>${s.unit}. ${s.source}</small></span><input type="number" step="any" min="0" inputmode="decimal" name="${s.id}"></label>`).join("")}</section></form></div></div>`;

  const $ = (id) => document.getElementById(id);
  const form = $("s-form"), out = $("s-results"), cell = (r, c) => form.querySelector(`[data-r="${r}"][data-c="${c}"]`);
  let last = null, view = "test";

  /* Accepts 6, 6.5 and 6,5. Returns undefined for text that isn't a number. */
  const parse = (v) => { v = v.trim().replace(",", "."); if (v === "") return null; return isNaN(Number(v)) ? undefined : Number(v); };
  function read() {
    const f = form.elements, rows = [], bad = [];
    for (let r = 0; r < ROWS; r++) {
      const o = {};
      COLS.forEach((c, k) => { const v = parse(cell(r, k).value); if (v === undefined) bad.push(`Row ${r + 1}: "${cell(r, k).value.replace(/[<>&"]/g, "")}" is not a number.`); o[c] = v === undefined ? null : v; });
      const sv = {}; SYM.forEach((x) => { sv[x[0]] = o[x[0]]; delete o[x[0]]; }); o.s = sv;
      rows.push(o);
    }
    const prep = {}; L.PREP.forEach((p) => (prep[p.id] = f["prep_" + p.id].checked));
    const pre = {}; L.PRETEST.forEach((p) => (pre[p.id] = f["pre_" + p.id].checked));
    const pa = Object.keys(pre).some((k) => pre[k]) || f.pre_alarm.checked ? L.preTest(pre, f.pre_alarm.checked) : null;
    return { bad, substrate: f.substrate.value, dose: f.dose.value === "" ? null : Number(f.dose.value), analyser: f.analyser.value, correct: f.correct.checked, prep, rows, pre, pa, ownPct: f.ownPct.value === "" ? null : Number(f.ownPct.value) };
  }

  /* ---- The trace ---- */
  function chart(r, forReport) {
    const small = !forReport && out.clientWidth < 560, W = small ? 340 : 640, H = forReport ? 190 : small ? 240 : 270, m = { l: 34, r: 14, t: 14, b: 34 }, pts = r.series;
    const xMax = Math.max(r.d.duration, 90), vals = pts.flatMap((p) => [p.dH2, p.ch4]).filter((v) => v !== null);
    const thr = r.isSibo ? S.nacRise : S.carbRise;
    const raw = Math.max(thr * 1.25, ...vals), step = [5, 10, 20, 25, 50, 100, 200].find((s) => raw / s <= 5) || 500, yMax = Math.ceil(raw / step) * step;
    const yMin = Math.min(0, Math.floor(Math.min(...vals) / step) * step);
    const X = (t) => m.l + (t / xMax) * (W - m.l - m.r), Y = (v) => m.t + ((yMax - v) / (yMax - yMin)) * (H - m.t - m.b);
    const path = (k) => pts.filter((p) => p[k] !== null).map((p, i) => (i ? "L" : "M") + X(p.t).toFixed(1) + " " + Y(p[k]).toFixed(1)).join("");
    const dots = (k, col) => pts.filter((p) => p[k] !== null).map((p) => `<circle cx="${X(p.t)}" cy="${Y(p[k])}" r="4" fill="var(--${col})" stroke="var(--sheet)" stroke-width="2"/>`).join("");
    let g = ""; for (let v = yMin; v <= yMax; v += step) g += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${m.l - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
    for (let t = 0; t <= xMax; t += small ? 60 : 30) g += `<text x="${X(t)}" y="${H - m.b + 20}" text-anchor="middle">${t}</text>`;
    const win = r.isSibo ? `<rect x="${X(0)}" y="${m.t}" width="${X(Math.min(S.nacWindow, xMax)) - X(0)}" height="${H - m.t - m.b}" fill="var(--teal-pale)" opacity=".55"/>` : "";
    return { html: `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Hydrogen rise and methane over time. The same values are in the readings table.">${win}${g}
      <line x1="${m.l}" x2="${W - m.r}" y1="${Y(thr)}" y2="${Y(thr)}" stroke="var(--soft)" stroke-width="2" stroke-dasharray="5 5"/>
      <path d="${path("ch4")}" fill="none" stroke="var(--ch4)" stroke-width="2"/>${dots("ch4", "ch4")}<path d="${path("dH2")}" fill="none" stroke="var(--h2)" stroke-width="2"/>${dots("dH2", "h2")}
      <line id="s-cross" y1="${m.t}" y2="${H - m.b}" stroke="var(--soft)" visibility="hidden"/><text x="${W - m.r}" y="${H}" text-anchor="end">Minutes</text></svg><div class="tip" id="s-tip" hidden></div></div>
      <div class="legend"><span><i style="background:var(--h2)"></i>Hydrogen rise, ppm</span>${r.C.ch4 !== "not measured" && pts.some((p) => p.ch4 !== null) ? '<span><i style="background:var(--ch4)"></i>Methane, ppm</span>' : ""}<span><i class="dash"></i>${thr} ppm rise</span>${r.isSibo ? `<span><i style="background:var(--teal-pale);height:12px;width:14px"></i>First ${S.nacWindow} min</span>` : ""}</div>`, X, W, pts };
  }
  /* ---- One small graph per symptom, against the same hydrogen and methane trace ----
     Gases share one ppm scale. The symptom sits in its own lane underneath (shaded 0 to 10), so there is never a second axis. */
  const SHADE = ["#f4f1fb", "#e9e2f7", "#dcd1f2", "#cebfec", "#bfaee5", "#ae9bdc", "#9a85d1", "#856fc4", "#7058b5", "#5c44a3", "#4a3390"];
  function symCharts(r, forReport) {
    const pts = r.series, xMax = Math.max(r.d.duration, 90), vals = pts.flatMap((p) => [p.dH2, p.ch4]).filter((v) => v !== null);
    const thr = r.isSibo ? S.nacRise : S.carbRise, raw = Math.max(thr * 1.25, ...vals), step = [5, 10, 20, 25, 50, 100, 200].find((s) => raw / s <= 4) || 500, yMax = Math.ceil(raw / step) * step;
    const yMin = Math.min(0, Math.floor(Math.min(...vals) / step) * step), W = forReport ? 300 : 240, H = forReport ? 118 : 130, m = { l: 30, r: 8, t: 8 }, laneH = forReport ? 18 : 22, gasB = H - laneH - 26;
    const X = (t) => m.l + (t / xMax) * (W - m.l - m.r), Y = (v) => m.t + ((yMax - v) / (yMax - yMin)) * (gasB - m.t);
    const path = (k) => pts.filter((p) => p[k] !== null).map((p, i) => (i ? "L" : "M") + X(p.t).toFixed(1) + " " + Y(p[k]).toFixed(1)).join("");
    const n = (v) => (v === null ? "not entered" : Math.round(v * 10) / 10), ch4 = pts.some((p) => p.ch4 !== null);
    const panels = SYM.map(function (x) {
      const k = x[0], v = r.d.sym[k];
      if (!v) return `<figure class="symc"><figcaption><b>${x[1]}</b><span>Not recorded</span></figcaption></figure>`;
      const marks = pts.map(function (p, j) {
        const a = j ? (pts[j - 1].t + p.t) / 2 : 0, b = j < pts.length - 1 ? (p.t + pts[j + 1].t) / 2 : xMax, sc = p.s[k];
        if (sc === null) return `<rect x="${X(a)}" y="${gasB + 6}" width="${X(b) - X(a)}" height="${laneH}" fill="none" stroke="var(--line)" stroke-dasharray="2 2"/>`;
        const fill = SHADE[Math.max(0, Math.min(10, Math.round(sc)))], dark = sc >= 6, wide = X(b) - X(a) >= 14;
        return `<g><title>${x[1]} ${n(sc)} at ${p.t} min. H2 rise ${n(p.dH2)} ppm, CH4 ${n(p.ch4)} ppm</title><rect x="${X(a) + 0.5}" y="${gasB + 6}" width="${Math.max(1, X(b) - X(a) - 1)}" height="${laneH}" fill="${fill}"/>${wide ? `<text x="${(X(a) + X(b)) / 2}" y="${gasB + 6 + laneH / 2 + 4}" text-anchor="middle" style="fill:${dark ? "#fff" : "#1a1f2b"}" font-size="12">${n(sc)}</text>` : ""}</g>`;
      }).join("");
      const peakX = X(v.at);
      return `<figure class="symc"><figcaption><b>${x[1]}</b><span>${v.rise >= S.symptomRise ? "Rose " + n(v.rise) + ", peak " + n(v.peak) + " at " + v.at + " min" : "No clear rise (peak " + n(v.peak) + ")"}</span></figcaption>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${x[1]}: ${n(v.base)} at baseline, peak ${n(v.peak)} at ${v.at} minutes, when the hydrogen rise was ${n(v.dH2)} ppm${ch4 ? " and methane " + n(pts.find((p) => p.t === v.at).ch4) + " ppm" : ""}.">
        <line x1="${m.l}" x2="${W - m.r}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--line)"/><line x1="${m.l}" x2="${W - m.r}" y1="${Y(yMax)}" y2="${Y(yMax)}" stroke="var(--line)"/>
        <text x="${m.l - 5}" y="${Y(yMax) + 4}" text-anchor="end" font-size="12">${yMax}</text><text x="${m.l - 5}" y="${Y(0) + 4}" text-anchor="end" font-size="12">0</text>
        <line x1="${m.l}" x2="${W - m.r}" y1="${Y(thr)}" y2="${Y(thr)}" stroke="var(--soft)" stroke-dasharray="4 4"/>
        ${v.rise >= S.symptomRise ? `<line x1="${peakX}" x2="${peakX}" y1="${m.t}" y2="${gasB + 6 + laneH}" stroke="#4a3390" stroke-width="1.5"/>` : ""}
        ${ch4 ? `<path d="${path("ch4")}" fill="none" stroke="var(--ch4)" stroke-width="2"/>` : ""}<path d="${path("dH2")}" fill="none" stroke="var(--h2)" stroke-width="2"/>
        ${marks}<text x="${m.l - 5}" y="${gasB + 6 + laneH / 2 + 4}" text-anchor="end" font-size="12">0–10</text>
        ${[0, xMax / 2, xMax].map((t) => `<text x="${X(t)}" y="${H - 4}" text-anchor="${t ? (t === xMax ? "end" : "middle") : "start"}" font-size="12">${Math.round(t)}${t === xMax ? " min" : ""}</text>`).join("")}</svg></figure>`;
    }).join("");
    if (!SYM.some((x) => r.d.sym[x[0]])) return "";
    return `<div class="symgrid">${panels}</div><div class="legend"><span><i style="background:var(--h2)"></i>Hydrogen rise, ppm</span>${ch4 ? '<span><i style="background:var(--ch4)"></i>Methane, ppm</span>' : ""}<span><i class="dash"></i>${thr} ppm rise</span><span><i style="background:#856fc4"></i>Symptom score, darker is worse</span><span><i style="background:#4a3390;width:2px"></i>Symptom peak</span></div>`;
  }
  function hover(ch) {
    const svg = out.querySelector(".chart svg"), tip = $("s-tip"), cross = $("s-cross");
    const hide = () => { tip.hidden = true; cross.setAttribute("visibility", "hidden"); };
    svg.addEventListener("pointermove", function (e) {
      const b = svg.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * ch.W;
      const p = ch.pts.reduce((a, c) => (Math.abs(ch.X(c.t) - x) < Math.abs(ch.X(a.t) - x) ? c : a)), n = (v) => (v === null ? "not entered" : Math.round(v * 10) / 10);
      cross.setAttribute("x1", ch.X(p.t)); cross.setAttribute("x2", ch.X(p.t)); cross.setAttribute("visibility", "visible");
      tip.innerHTML = `<b>${p.t} min</b><br>H2 rise ${n(p.dH2)}<br>CH4 ${n(p.ch4)}`; tip.hidden = false;
      tip.style.left = Math.min(Math.max((ch.X(p.t) / ch.W) * b.width, 60), b.width - 60) + "px";
    });
    svg.addEventListener("pointerleave", hide);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") hide(); });  /* hover text can be dismissed (WCAG 1.4.13) */
  }

  const badge = (v) => `<span class="res ${v.indexOf("POSITIVE") === 0 ? "pos" : v === "BORDERLINE" ? "bord" : "neg"}">${{ POSITIVE: "Positive", "POSITIVE (alt)": "Positive (alternative)", BORDERLINE: "Borderline", negative: "Negative", "not measured": "Not measured", "n/a": "Not applicable" }[v]}</span>`;

  function render() {
    const i = read(), r = i.bad.length ? { ready: false, errors: i.bad } : L.evaluate(i, S);
    $("s-au").hidden = i.analyser.indexOf("hand") !== 0;
    const lactose = i.substrate === "Lactose";
    $("s-prob").hidden = !lactose && ["Lactulose", "Glucose"].indexOf(i.substrate) < 0; $("s-score").hidden = lactose; $("s-own").hidden = !lactose;
    $("s-prob-hint").textContent = lactose ? "The pre-test score is for SIBO. For lactose, enter how likely malabsorption is before the test; this depends heavily on ancestry." : "Tick what applies. The score decides how likely SIBO is before the test, which gives the post-test probability.";
    preOut(i.pa);
    for (let k = 0; k < ROWS; k++) cell(k, 2).disabled = i.analyser === "hand1";
    /* The symptom table repeats time, H2 and CH4 so each score sits beside its reading */
    for (let k = 0; k < ROWS; k++) [0, 1, 2].forEach((c) => { const v = cell(k, c).value.trim(); $(`m-${k}-${c}`).textContent = c === 2 && i.analyser === "hand1" ? "" : v; });
    $("s-copy").disabled = !r.ready; last = r.ready ? { i, r } : null;
    if (!r.ready) { out.innerHTML = `<div class="wait"><ul>${r.errors.map((e) => `<li>${e}</li>`).join("")}</ul></div>`; peek(r.errors[0]); return; }
    const ch = chart(r), flags = r.flags.filter((f) => f.level === "flag"), infos = r.flags.filter((f) => f.level === "info"), oks = r.flags.filter((f) => f.level === "ok"), row = r.row ? REF.patterns[r.row - 1] : null, n = edited();
    out.innerHTML = `
      <section class="verdict"><h3>${r.pattern}</h3><p>${r.concordance}.</p>${r.borderline ? `<p>BSG/AGIP borderline: the rise is first reached between ${S.agipBorder} and ${S.agipWindow} minutes. Use clinical judgement or MDT, and consider a glucose test.</p>` : ""}${ch.html}${symCharts(r) ? `<h4 class="symtitle">Each symptom against hydrogen and methane</h4><p class="hint" style="margin:0 0 8px">The lines are the gases; the shaded lane is the symptom score at each sample. Hover or tap a cell for the values.</p>${symCharts(r)}` : ""}</section>
      ${r.invalid ? `<section class="flag red"><h4>Check the test before using the result</h4><p>${REF.patterns[7][5]} ${REF.patterns[7][6]}</p></section>` : ""}
      ${n ? `<section class="flag amber"><h4>${n} threshold${n > 1 ? "s" : ""} changed from the default</h4><p>See the Thresholds tab.</p></section>` : ""}
      ${flags.map((f) => `<section class="flag amber"><h4>${f.name}</h4><p>${f.text}</p></section>`).join("")}
      <section class="box"><h3>Each criterion, reported separately</h3><table class="crit"><tbody>${L.criteriaRows(r, S).filter((c) => c[2] !== "n/a").map((c) => `<tr><td>${c[0]}<small>${c[1]}</small></td><td>${badge(c[2])}</td></tr>`).join("")}</tbody></table></section>
      ${postBox(i, r)}
      ${row ? `<section class="box"><h3>What this pattern suggests</h3><p>${row[5]}</p><p style="margin-top:8px"><b>Next step.</b> ${row[6]}</p><p class="hint" style="margin:8px 0 0">Closest row of the combined-pattern table. Author-proposed and unvalidated.</p></section>` : ""}
      <section class="box"><h3>Symptoms and key figures</h3>${infos.map((f) => `<p style="margin-bottom:8px">${f.text}</p>`).join("")}
        <dl><dt>Baseline</dt><dd>H2 ${r.d.baseH2.toFixed(1)} ppm, CH4 ${r.d.baseCH4 === null ? "not entered" : r.d.baseCH4.toFixed(1) + " ppm"}</dd><dt>Peak H2 rise</dt><dd>${r.d.peak.toFixed(1)} ppm</dd><dt>${S.nacRise} ppm rise</dt><dd>${r.d.firstNac === null ? "Not reached" : "First reached at " + r.d.firstNac + " min"}</dd><dt>Duration</dt><dd>${r.d.duration} min</dd></dl>
        ${oks.length ? `<p class="oks">Checked, no problem: ${oks.map((f) => f.name).join(", ")}.</p>` : ""}</section>
      <section class="box notes"><h3>Limits</h3><p>Positive means the trace meets that criterion, not that the patient has SIBO. There is no validated clinical score or gold standard.</p><p>Methane is not corrected for CO2. The symptom trigger, CO2 quality limit and pattern table are author proposals for local audit. [V] means verify against the primary source.</p></section>`;
    hover(ch);
    peek(`${r.pattern.replace(/ pattern.*/, "").replace(/:.*/, "")}. ${flags.length} flag${flags.length === 1 ? "" : "s"}`);
  }
  /* Post-test probability under each guideline */
  function postBox(i, r) {
    const p = L.postTest(i, r, S), n2 = (v) => v.toFixed(2), bad = i.ownPct !== null && p.pre === null;
    const line = (x) => `<tr><td>${x.name}<small>${x.lr ? `${x.positive ? "Positive" : "Negative"}. Likelihood ratio ${n2(x.lr[0])} (${n2(x.lr[1])} to ${n2(x.lr[2])})` : x.none}</small></td><td>${x.post ? `<span class="pp">${L.pctText(x.post[0])}</span><small>range ${L.pctText(x.post[1])} to ${L.pctText(x.post[2])}</small>` : x.lr ? "" : '<span class="res neg">No figure</span>'}</td></tr>`;
    return `<section class="box" id="s-post"><h3>Post-test probability of ${p.target}</h3>
      <p class="hint">${!p.usable ? "This can't be worked out for this test." : p.alarm ? "An alarm feature is ticked, so investigate that first. No post-test probability is given." : p.pre === null ? (bad ? "Enter an estimate from 1 to 99%." : i.substrate === "Lactose" ? "Enter your estimate under Before the test to fill this in." : "Tick the pre-test features under Before the test to fill this in.") : p.pa ? `Pre-test score ${p.pa.score}, ${p.pa.band.toLowerCase()}: about ${L.pctText(p.pre)} before the test. After it, by guideline:` : `Before the test: ${L.pctText(p.pre)}. After it, by guideline:`}</p>
      <table class="crit">${p.rows.map(line).join("")}</table>
      ${p.pre !== null && p.usable ? `<p class="hint" style="margin:10px 0 0">${p.anyUnclear ? "Where a likelihood ratio range includes 1, the result may not change the probability at all. " : ""}${r.isSibo ? "Don't combine the rows: they all read the same breath samples." : "Measured against the lactase gene test, so it does not show that lactose causes the symptoms."}${i.substrate === "Lactulose" ? " Lactulose studies mixed several criteria, so every row uses the same figures." : ""}${r.invalid ? " <b>This test has a quality problem, so these figures may not apply.</b>" : ""}</p>` : ""}
      <p class="hint" style="margin:8px 0 0">Guidelines don't publish these. They are calculated from pooled accuracy studies. Sources are under Guidelines and kits.</p></section>`;
  }
  const peek = (t) => window.App && App.peek("sibo", view === "test" ? t : "");

  /* The pre-test score, shown under the ticks as you go */
  function preOut(pa) {
    const box = $("s-pre-out"), level = !pa ? "none" : pa.level;
    box.className = "prescore lvl-" + level;
    box.innerHTML = !pa ? '<div class="ps-num" aria-hidden="true">0</div><div><p class="ps-band">Pre-test score 0</p><p>Nothing ticked yet.</p></div>'
      : pa.level === "red" ? `<div class="ps-num" aria-hidden="true">!</div><div><p class="ps-band">${pa.band}</p><p>${pa.text}</p></div>`
      : `<div class="ps-num" aria-hidden="true">${pa.score}</div><div><p class="ps-band">Pre-test score ${pa.score}: ${pa.band.toLowerCase()}</p><p>${pa.text}</p><p class="ps-key">6 or more is high, 3 to 5 intermediate, 2 or less low. Author-proposed and unvalidated.</p></div>`;
  }
  const table = (head, rows, hit) => `<div class="wide" tabindex="0"><table><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r, k) => `<tr${hit === k ? ' class="hit"' : ""}>${r.map((c, j) => (j ? `<td>${fill(c)}</td>` : `<th scope="row">${fill(c)}</th>`)).join("")}</tr>`).join("")}</tbody></table></div>`;
  function renderTables() {
    const hit = last && last.r.row ? last.r.row - 1 : -1;
    $("v-table").innerHTML = `<div class="head"><h2>Interpretation table</h2></div><p class="hint">Thresholds follow the Thresholds tab. Met means the number is met, not that SIBO is proven.</p>${table(["Criterion", "Applies to", "Threshold", "Time window", "If met", "If not met", "Caveats", "Source"], REF.criteria)}
      <h3>Combined patterns</h3><p class="hint">For lactulose or glucose with both gases measured. Author-proposed and unvalidated.${hit > -1 ? " The shaded row is closest to the test you entered." : ""}</p>${table(["Pattern", "NAC H2", "NAC CH4", "Ledochowski", "European early rise", "BSG/AGIP", "Interpretation", "Suggested next step", "Confidence"], REF.patterns.map((r, k) => [String(k + 1)].concat(r)), hit)}`;
    const kitHead = REF.kits[0], frHead = REF.frameworks[0];
    $("v-ref").innerHTML = `<div class="head"><h2>How the guidelines compare</h2></div>${table(frHead, REF.frameworks.slice(1))}<div class="head"><h2>How the kits compare</h2></div>${table(kitHead, REF.kits.slice(1))}
      <div class="head"><h2>Where post-test probabilities come from</h2></div><p class="hint">Likelihood ratios with 95% confidence intervals. SIBO studies used small-bowel culture as the reference, which is itself imperfect.</p>
      ${table(["Test", "If positive", "If negative", "Evidence", "Source"], Object.keys(L.ACCURACY).map((k) => { const a = L.ACCURACY[k], t = (v) => `${v[0].toFixed(2)} (${v[1].toFixed(2)} to ${v[2].toFixed(2)})`; return [a.basis, t(a.pos), t(a.neg), a.data, a.source]; }))}
      <h3>Chance before the test</h3><p class="hint">The pre-test score bands stand for 12%, 25% and 45% by default (change them on the Thresholds tab). They sit near these published figures. Figures found by breath test are circular: they measure positive tests, not proven SIBO.</p>${table(["Group", "Prevalence", "Source"], L.GROUPS.map((g) => [g.label, g.pct + "%", g.source]))}
      <p class="hint">Losurdo 2020, J Neurogastroenterol Motil 26:16. Shah 2020, Am J Gastroenterol 115:190. Tansel and Levinthal 2023, PMC10132719. Marton 2012, Aliment Pharmacol Ther 35:429.</p>`;
  }
  function renderSettings() {
    const d = L.defaults();
    L.SETTINGS.forEach((s) => { const el = $("s-set").elements[s.id]; if (document.activeElement !== el) el.value = S[s.id]; el.closest(".setrow").classList.toggle("changed", S[s.id] !== d[s.id]); });
  }
  function show(v) {
    view = v;
    VIEWS.forEach(([id]) => { $("v-" + id).hidden = id !== v; $("t-" + id).setAttribute("aria-selected", id === v); });
    if (v === "table" || v === "ref") renderTables();
    render();
  }
  function setRows(rows) { for (let r = 0; r < ROWS; r++) COLS.forEach((c, k) => (cell(r, k).value = rows[r] && rows[r][k] !== undefined ? rows[r][k] : "")); }
  function blank() { form.reset(); setRows(Array.from({ length: 13 }, (_, r) => [r * 15])); }

  page.querySelector(".subtabs").addEventListener("click", (e) => { const b = e.target.closest("[data-view]"); if (b) show(b.dataset.view); });
  form.addEventListener("input", function (e) {
    if (e.target.name === "substrate") form.elements.dose.value = L.SUBSTRATES.find((x) => x[0] === e.target.value)[1];
    render();
  });
  /* Enter moves down the column, like a spreadsheet */
  form.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.dataset.r) { e.preventDefault(); const n = cell(Number(e.target.dataset.r) + 1, e.target.dataset.c); if (n) n.focus(); } });
  form.addEventListener("paste", function (e) {
    if (!e.target.dataset.r) return;
    const text = e.clipboardData.getData("text"); if (!/[\t\n]/.test(text.trim())) return;
    e.preventDefault();
    text.replace(/\r/g, "").replace(/\n+$/, "").split("\n").forEach((line, r) => line.split("\t").forEach((v, c) => { const el = cell(Number(e.target.dataset.r) + r, Number(e.target.dataset.c) + c); if (el) el.value = v.trim(); }));
    render();
  });
  /* Load example: a small menu with one worked example per substrate */
  const exBtn = $("s-example"), exList = $("s-examples");
  const exMenu = (open) => { exList.hidden = !open; exBtn.setAttribute("aria-expanded", open); if (open) exList.querySelector("button").focus(); };
  exBtn.addEventListener("click", () => exMenu(exList.hidden));
  exList.addEventListener("click", function (e) {
    const b = e.target.closest("[data-ex]"); if (!b) return;
    const x = L.EXAMPLES.find((y) => y.id === b.dataset.ex), f = form.elements;
    blank(); f.substrate.value = x.substrate; f.dose.value = x.dose; f.analyser.value = x.analyser;
    (x.pre || []).forEach((id) => (f["pre_" + id].checked = true)); f.ownPct.value = x.ownPct || "";
    setRows(x.rows.map((a) => a.slice(0, 4).concat(a[4] || []))); exMenu(false); exBtn.focus(); render(); App.toast(x.label + " example loaded. Not a real patient.");
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !exList.hidden) { exMenu(false); exBtn.focus(); } });
  document.addEventListener("click", (e) => { if (!exList.hidden && !e.target.closest(".exmenu")) exMenu(false); });
  $("s-reset").addEventListener("click", () => { blank(); render(); window.scrollTo(0, 0); });
  $("s-copy").addEventListener("click", () => last && ReportPage.open("sibo", { i: last.i, r: last.r, S: Object.assign({}, S) }));
  $("s-set").addEventListener("input", function (e) {
    const v = Number(e.target.value); if (e.target.value === "" || isNaN(v) || v < 0) return;
    S[e.target.name] = v; try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (err) { /* fine */ }
    renderSettings(); render();
  });
  $("s-set").addEventListener("focusout", () => setTimeout(renderSettings));
  $("s-defaults").addEventListener("click", function () { S = L.defaults(); try { localStorage.removeItem(STORE); } catch (e) { /* fine */ } renderSettings(); render(); App.toast("Defaults restored"); });

  blank(); renderSettings();
  window.SiboPage = { render, reportChart: (r) => chart(r, true).html.replace(/ id="s-(cross|tip)"/g, ""), reportSymptoms: (r) => symCharts(r, true) };
})();
