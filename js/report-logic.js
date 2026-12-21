/* ============================================================
   REPORTS: THE WORDS
   Builds the doctor and patient reports. Every report is a title
   plus a list of blocks, so they all share one template.
   Edit wording here. Layout is in report-page.js and styles.css.
   ============================================================ */
(function (root) {
  "use strict";
  const pos = (v) => v.indexOf("POSITIVE") === 0;
  const many = (n, w) => n + " " + w + (n === 1 ? "" : "s");
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  /* "around December 2029" or "between February 2027 and June 2027" */
  function due(date, mark) {
    if (!date || !mark) return "";
    const d = date.split("-").map(Number);
    const at = (years) => { const m = d[1] - 1 + Math.round(years * 12); return MONTHS[((m % 12) + 12) % 12] + " " + (d[0] + Math.floor(m / 12)); };
    return mark.lo === mark.hi ? "around " + at(mark.lo) : "between " + at(mark.lo) + " and " + at(mark.hi);
  }

  /* ============================================================
     SIBO
     ============================================================ */
  /* BSG/AGIP leads. acceptAlt: the centre accepts a rise of 10 ppm within 60 min. */
  function siboLead(r, S, acceptAlt) {
    if (!r.isSibo) return pos(r.C.carb) ? "positive" : "negative";
    if (r.C.agip === "POSITIVE" || (r.C.agip === "POSITIVE (alt)" && acceptAlt)) return "positive";
    if (r.C.agip === "BORDERLINE" || (r.C.agip === "POSITIVE (alt)" && r.d.agipMain >= S.agipRise)) return "borderline";
    return "negative";
  }
  const flagOn = (r, name) => r.flags.some((f) => f.name === name && f.level === "flag");

  /* What the tool suggests telling the patient. The clinician can change it. */
  function siboOutcome(r, S, acceptAlt) {
    const lead = siboLead(r, S, acceptAlt);
    if (r.invalid) return "repeat";
    if (lead === "positive") return "positive";
    if (r.isSibo && r.C.ch4 === "POSITIVE") return "methane";
    if (lead === "borderline") return "unclear";
    if (flagOn(r, "Test duration")) return "repeat";
    if (flagOn(r, "Flat trace")) return "unclear";
    return "negative";
  }
  const OUTCOMES = { positive: "Positive", methane: "Raised methane", negative: "Negative", unclear: "Unclear", repeat: "Needs repeating" };

  function siboPatient(i, r, S, o) {
    const sugar = i.substrate.toLowerCase(), k = o.outcome, ch4 = r.C.ch4 === "POSITIVE", b = [];
    const headline = { positive: "Your breath test was positive", methane: "Your breath test showed raised methane", negative: "Your breath test was negative", unclear: "Your breath test result was unclear", repeat: "Your breath test needs to be repeated" }[k];
    b.push({ type: "headline", text: headline });
    let mean;
    if (r.isSibo) mean = {
      positive: ["This suggests there may be more bacteria than usual in your small bowel. This is called small intestinal bacterial overgrowth, or SIBO.", "The test can't confirm this on its own. Your doctor will look at it alongside your symptoms and medical history."].concat(ch4 ? ["The test also showed raised methane, a gas made by some gut microbes. This can be linked to constipation."] : []),
      methane: ["Methane is a gas made by some gut microbes. A raised level can be linked to constipation and bloating.", "The test can't show exactly where in the bowel the gas is made. Your doctor will look at it alongside your symptoms."],
      negative: ["The test did not show signs of too many bacteria in your small bowel.", "No breath test is perfect. If your symptoms carry on, your doctor can talk to you about other causes."].concat(r.C.ch4 === "not measured" ? ["Methane was not measured, so this test can't tell you about that gas."] : []),
      unclear: ["The result was not clearly positive or negative. This is common with breath tests and does not mean that something is wrong.", "Your doctor will decide whether another test would help."].concat(ch4 ? ["The test did show raised methane, a gas made by some gut microbes. This can be linked to constipation."] : []),
      repeat: ["We could not get a reliable answer from this test. It does not tell us whether you have too many bacteria in your small bowel."]
    }[k];
    else mean = {
      positive: ["This suggests your body has difficulty absorbing " + sugar + ", a natural sugar found in some foods.", "Other gut conditions can also cause this result. Your doctor will look at it alongside your symptoms."],
      negative: ["The test did not show difficulty absorbing " + sugar + ", a natural sugar found in some foods."],
      unclear: ["The result was not clearly positive or negative. Your doctor will decide whether another test would help."],
      repeat: ["We could not get a reliable answer from this test."]
    }[k] || ["Your doctor will explain this result."];
    if (k === "repeat") {
      const why = [];
      if (Object.keys(i.prep).some((p) => !i.prep[p])) why.push("one or more of the preparation steps was not completed");
      if (flagOn(r, "Baseline gas")) why.push("the gas level was already high before the test drink");
      if (flagOn(r, "CO2 and sample quality")) why.push("some of the breath samples were not clear enough");
      if (flagOn(r, "Device saturation")) why.push("the gas level was too high for the device to measure");
      if (flagOn(r, "Test duration")) why.push("the test stopped earlier than planned");
      if (why.length) mean.push("This can happen when " + why.join(", or when ") + ".");
    }
    b.push({ type: "text", title: "What this means", text: mean });
    b.push({ type: "next", title: "What happens next", text: o.next });
    b.push({ type: "text", title: "About the test", text: ["You had a drink containing " + sugar + " and then breathed into a device several times. Bacteria in the bowel turn the sugar into gas, which can be measured in your breath."] });
    b.push({ type: "list", title: "Until then", items: ["Don't start antibiotics, supplements or a strict diet because of this result unless your doctor advises it.", "See your GP soon if you have bleeding from your bottom, black poo, weight loss you can't explain, or symptoms that are getting worse.", "Call 999 or go to A&E for sudden, severe tummy pain or heavy bleeding."] });
    return { title: "Your breath test result", audience: "patient", dateLabel: "Date of test", blocks: b };
  }

  function siboConclusion(r, S, acceptAlt) {
    const lead = siboLead(r, S, acceptAlt), ch4 = r.C.ch4 === "POSITIVE";
    if (!r.isSibo) return lead === "positive" ? "Findings consistent with carbohydrate malabsorption" : "No carbohydrate malabsorption by this criterion";
    if (lead === "positive") return ch4 ? "Findings consistent with mixed hydrogen and methane overgrowth" : "Findings consistent with hydrogen-predominant SIBO";
    if (lead === "borderline") return ch4 ? "Raised methane, with a borderline hydrogen rise" : "Borderline for SIBO";
    if (ch4) return "Raised methane, consistent with intestinal methanogen overgrowth";
    return r.nPos ? "Negative by BSG/AGIP, positive by another criterion" : "No SIBO criterion met";
  }
  function siboDoctor(i, r, S, o) {
    const L = root.SiboLogic || require("./sibo-logic.js"), b = [], n1 = (v) => v.toFixed(1);
    const lead = siboLead(r, S, o.acceptAlt);
    const sub = !r.isSibo ? (lead === "positive" ? "To be confirmed clinically. Exclude SIBO first, as it inflates this result." : "Interpret with symptoms.")
      : lead === "positive" ? "To be confirmed clinically. Lead criterion: BSG/AGIP" + (r.C.agip === "POSITIVE (alt)" ? ", by the alternative cut-off (" + S.agipAltRise + " ppm within " + S.agipAltWindow + " min)." : ".")
      : lead === "borderline" ? "BSG/AGIP: rise first reached between " + S.agipBorder + " and " + S.agipWindow + " min. Use clinical judgement or MDT, and consider a glucose test."
      : "Does not exclude overgrowth. Interpret with symptoms and pre-test probability.";
    b.push({ type: "headline", text: siboConclusion(r, S, o.acceptAlt), sub: sub });
    if (r.invalid) b.push({ type: "alert", title: "Test quality may make this result unreliable", text: ["Consider repeating the test before acting on it. See test quality below."] });
    if (r.isSibo) b.push({ type: "text", title: "", text: [r.nPos + " of " + r.nApp + " applicable hydrogen criteria are positive." + (r.nPos && r.nPos < r.nApp ? " The criteria disagree, so interpret with symptoms and transit." : "")] });
    const WORD = { POSITIVE: "Positive", "POSITIVE (alt)": "Positive (alternative)", BORDERLINE: "Borderline", negative: "Negative", "not measured": "Not measured" };
    const pt = L.postTest(i, r, S), post = {}; pt.rows.forEach((x) => (post[x.name] = x.post ? L.pctText(x.post[0]) + " (" + L.pctText(x.post[1]) + " to " + L.pctText(x.post[2]) + ")" : "No figure"));
    const withPost = pt.pre !== null && pt.usable;
    b.push({ type: "table", title: "Results by criterion", head: ["Criterion", "Definition", "Result"].concat(withPost ? ["Post-test probability"] : []), rows: L.criteriaRows(r, S).filter((c) => c[2] !== "n/a").map((c) => [c[0], c[1], WORD[c[2]]].concat(withPost ? [post[c[0]]] : [])) });
    if (withPost) b.push({ type: "small", text: "Probability of " + pt.target + " before the test: " + L.pctText(pt.pre) + (pt.group ? " (" + pt.group.label + ", " + pt.group.source + ")" : " (clinician's estimate)") + ". Post-test figures are calculated from pooled accuracy studies, not published by the guidelines. Don't combine them." + (r.invalid ? " The test quality problem may make them invalid." : "") });
    b.push({ type: "chart" });
    b.push({ type: "facts", pairs: true, title: "Test details", rows: [
      ["Substrate", i.substrate + (i.dose === null ? ", dose not recorded" : " " + i.dose + " g")],
      ["Analyser", L.ANALYSERS[i.analyser]],
      ["CO2 correction", !i.correct ? "Not applied" : i.rows.some((x) => x.co2 !== null) ? "Applied where CO2 was recorded" : "None, no CO2 recorded"],
      ["Baseline", "H2 " + n1(r.d.baseH2) + " ppm, CH4 " + (r.d.baseCH4 === null ? "not recorded" : n1(r.d.baseCH4) + " ppm")],
      ["Peak hydrogen rise", n1(r.d.peak) + " ppm"],
      ["Maximum methane", r.d.maxCH4 && r.C.ch4 !== "not measured" ? n1(r.d.maxCH4) + " ppm" : "Not recorded"],
      ["Duration", r.d.duration + " min"],
      ["Symptoms", r.symptomText]] });
    const q = r.flags.filter((f) => f.level === "flag" && f.name !== "Criteria disagree").map((f) => f.name + ": " + f.text);
    L.PREP.filter((p) => !i.prep[p.id]).forEach((p) => q.push("Not met: " + p.label + "."));
    b.push({ type: "list", title: "Test quality and cautions", items: q.length ? q : ["No problems flagged."] });
    const ref = root.SiboReference, row = ref && r.row ? ref.patterns[r.row - 1] : null;
    const invalidStep = "Correct the fault and repeat the test before acting on the result.";
    const step = r.invalid ? invalidStep : lead === "borderline" ? "Clinical judgement or MDT. Consider a glucose test or longer sampling before treating." : row ? row[6] : "";
    if (step) b.push({ type: "text", title: "Suggested next step", text: [step.replace(/([^.])$/, "$1.") + " This suggestion is author-proposed and unvalidated."] });
    if (o.next) b.push({ type: "next", title: "Clinician's plan", text: o.next });
    b.push({ type: "small", text: "Positive means the trace meets that criterion, not that the patient has SIBO. No validated gold standard exists. [V] means verify against the primary source." });
    return { title: "Breath test report", audience: "doctor", dateLabel: "Date of test", blocks: b };
  }

  const PHRASES = {
    sibo: ["We will arrange a clinic appointment to talk about this result.", "Your doctor will talk to you about treatment options.", "We will contact you to arrange another breath test.", "Please see your GP if your symptoms carry on."]
  };

  function toText(rep, o) {
    const L = [rep.title.toUpperCase()];
    if (o.org) L.push(o.org);
    if (o.dateText) L.push(rep.dateLabel + ": " + o.dateText);
    L.push(o.reviewed ? "Reviewed by a clinician" : "NOT YET REVIEWED BY A CLINICIAN");
    rep.blocks.forEach(function (b) {
      if (b.type === "chart") return;
      L.push("");
      if (b.type === "headline") { L.push(b.text.toUpperCase()); if (b.sub) L.push(b.sub); return; }
      if (b.title) L.push(b.title.toUpperCase());
      if (b.type === "text" || b.type === "alert") L.push.apply(L, b.text);
      if (b.type === "next" || b.type === "small") L.push(b.text);
      if (b.type === "list") b.items.forEach((t, n) => L.push((b.numbered ? n + 1 + ". " : "- ") + t));
      if (b.type === "alerts") b.items.forEach((a) => L.push("- " + a[0] + ". " + a[1]));
      if (b.type === "facts") b.rows.forEach((a) => L.push(a[0] + ": " + a[1]));
      if (b.type === "table") b.rows.forEach((a) => L.push("- " + a[0] + ": " + (rep.title === "Breath test report" ? a[2] + " (" + a[1] + ")" + (a[3] ? ". Post-test probability " + a[3] : "") : a[1] + ". " + a[2])));
    });
    return L.join("\n");
  }

  const api = { OUTCOMES, PHRASES, siboLead, siboOutcome, siboPatient, siboDoctor, toText };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.ReportLogic = api;
})(typeof window !== "undefined" ? window : globalThis);
