/* ============================================================
   SIBO BREATH TEST: THE RULES
   Mirrors SIBO_Breath_Test_Calculator.xlsx. The four deliberate
   differences are marked "DIFFERS FROM WORKBOOK".
   ============================================================ */
(function (root) {
  "use strict";

  /* Same order and defaults as the Settings sheet */
  const SETTINGS = [
    { id: "nacRise", label: "NAC/ACG hydrogen rise", value: 20, unit: "ppm above baseline", source: "North American Consensus 2017, ACG 2020" },
    { id: "nacWindow", label: "NAC/ACG time window", value: 90, unit: "min", source: "North American Consensus 2017, ACG 2020" },
    { id: "ch4", label: "Methane threshold (IMO)", value: 10, unit: "ppm, absolute", source: "NAC, ACG 2020" },
    { id: "co2Ref", label: "Reference end-expiratory CO2", value: 5, unit: "%", source: "Convention about 5%, some use 5.5% [V]" },
    { id: "baseMax", label: "Maximum acceptable baseline hydrogen", value: 20, unit: "ppm", source: "NAC practice. BSG/AGIP is stricter, see below" },
    { id: "ledRise", label: "Ledochowski hydrogen rise", value: 10, unit: "ppm", source: "As used in Dig Dis Sci 2022 [V]" },
    { id: "ledWindow", label: "Ledochowski time window", value: 60, unit: "min", source: "As above [V]" },
    { id: "euRise", label: "European early-rise threshold", value: 12, unit: "ppm", source: "European 2022: most used cut-off 10 to 12 ppm [V]" },
    { id: "euWindow", label: "European early window (lactulose)", value: 30, unit: "min", source: "European 2022: early peak in first 30 min" },
    { id: "localRise", label: "Local laboratory hydrogen rise", value: 20, unit: "ppm", source: "Set to your accredited laboratory criterion" },
    { id: "localWindow", label: "Local laboratory time window", value: 90, unit: "min", source: "Set to your accredited laboratory criterion" },
    { id: "carbRise", label: "Carbohydrate malabsorption rise", value: 20, unit: "ppm, hydrogen or methane, any time", source: "European 2022, NAC" },
    { id: "symptomRise", label: "Symptom rise", value: 2, unit: "points on 0 to 10 scale", source: "Author-proposed" },
    { id: "minDuration", label: "Minimum test duration", value: 120, unit: "min", source: "BSG/AGIP: at least 2 hours" },
    { id: "handheldMax", label: "Hand-held upper reading limit", value: 81, unit: "ppm", source: "AIRE validation, Nutrients 2019" },
    { id: "co2Min", label: "Minimum acceptable sample CO2", value: 3, unit: "%", source: "Author-proposed quality screen" },
    { id: "maxInterval", label: "Maximum sampling interval", value: 15, unit: "min", source: "BSG/AGIP: every 15 min for the first 90 min" },
    { id: "agipRise", label: "BSG/AGIP hydrogen rise, main", value: 20, unit: "ppm above baseline", source: "AGIP 2019" },
    { id: "agipWindow", label: "BSG/AGIP main window", value: 90, unit: "min", source: "AGIP 2019" },
    { id: "agipBorder", label: "BSG/AGIP borderline window start", value: 60, unit: "min", source: "AGIP 2019: 60 to 90 min is borderline" },
    { id: "agipAltRise", label: "BSG/AGIP alternative rise", value: 10, unit: "ppm above baseline", source: "AGIP 2019: used by some centres" },
    { id: "agipAltWindow", label: "BSG/AGIP alternative window", value: 60, unit: "min", source: "AGIP 2019: some centres" },
    { id: "preLow", label: "Chance of SIBO for a low pre-test score", value: 12, unit: "%", source: "Author-proposed. Near IBS by culture, 14% (Shah 2020)" },
    { id: "preMid", label: "Chance of SIBO for an intermediate pre-test score", value: 25, unit: "%", source: "Author-proposed. Near Crohn's, coeliac and functional dyspepsia, 18 to 25% (Tansel 2023)" },
    { id: "preHigh", label: "Chance of SIBO for a high pre-test score", value: 45, unit: "%", source: "Author-proposed. Near scleroderma, liver disease, pancreatitis and Parkinson's, 34 to 46% (Tansel 2023)" },
    { id: "agipBase", label: "BSG/AGIP baseline limit", value: 10, unit: "ppm, hydrogen or methane", source: "AGIP 2019" },
    { id: "agipCh4", label: "BSG/AGIP methane threshold", value: 10, unit: "ppm, absolute", source: "AGIP 2019" }
  ];
  const defaults = () => SETTINGS.reduce((o, s) => ((o[s.id] = s.value), o), {});

  const PREP = [
    { id: "antibiotics", label: "Antibiotics stopped at least 4 weeks before" },
    { id: "probiotics", label: "Probiotics, laxatives and prokinetics stopped at least 1 week before" },
    { id: "diet", label: "Low-fermentable diet for 24 hours and a 12-hour fast" },
    { id: "conduct", label: "No smoking, exercise or sleep during the test, and mouth care done" },
    { id: "bowelprep", label: "Colonoscopy or full bowel cleansing at least 1 week ago" }
  ];

  const ANALYSERS = {
    bench: "Lab benchtop (H2 + CH4, CO2-corrected)",
    hand2: "Hand-held H2 + CH4",
    hand1: "Hand-held H2 only",
    mail: "Mail-in kit (lab analysed)"
  };

  /* Each symptom is scored 0 to 10 at every sample (European 2022 lists these for carbohydrate intolerance) */
  const SYMPTOMS = [["bloat", "Bloating"], ["pain", "Abdominal pain"], ["naus", "Nausea"], ["diar", "Diarrhoea"], ["wind", "Wind or gas"]];
  /* Substrates, with the usual adult dose. Sorbitol and inulin have no guideline cut-off for malabsorption */
  const SUBSTRATES = [["Lactulose", 10], ["Glucose", 75], ["Lactose", 25], ["Fructose", 25], ["Sorbitol", 10], ["Inulin", 5]];
  const NO_GUIDE = { Sorbitol: "Sorbitol: the European 2022 guideline found too little evidence to support its clinical use in adults, so there is no validated cut-off. The carbohydrate rule is applied as a local convention.",
    Inulin: "Inulin: the European 2022 guideline uses 5 g with a meal to measure oro-caecal transit time. There is no validated cut-off for fructan malabsorption, so the carbohydrate rule is applied as a local convention." };
  const symVals = (r) => SYMPTOMS.map((x) => (r.s ? r.s[x[0]] : null));

  /* A worked-example row: [time, H2, CH4, CO2, [bloating, pain, nausea, diarrhoea, wind]] */
  function toRow(a) { const s = {}; SYMPTOMS.forEach((x, k) => (s[x[0]] = a[4] && a[4][k] !== undefined ? a[4][k] : null)); return { t: a[0], h2: a[1], ch4: a[2] === undefined ? null : a[2], co2: a[3] === undefined ? null : a[3], s: s }; }

  const EXAMPLE = {
    substrate: "Lactulose", dose: 10, analyser: "bench", correct: true,
    rows: [[0,6,3,5.2,[1,1,0,0,1]],[15,7,3,5.2,[1,1,0,0,1]],[30,9,4,5.2,[2,1,0,0,2]],[45,12,4,5.2,[3,2,1,0,2]],[60,18,5,5.2,[3,2,1,0,3]],[75,26,5,5.2,[5,3,1,0,4]],[90,31,6,5.2,[6,4,2,0,5]],[105,28,5,5.2,[5,4,1,0,5]],
      [120,40,5,5.2,[6,4,1,1,6]],[135,55,6,5.2,[7,5,2,1,7]],[150,62,6,5.2,[7,5,2,1,7]],[165,58,5,5.2,[6,4,1,1,6]],[180,50,5,5.2,[5,3,1,1,5]]]
  };

  /* One worked example per substrate, for teaching. None is a real patient. pre = the "Before the test" ticks. */
  const EXAMPLES = [
    { id: "lactulose", label: "Lactulose", what: "Hydrogen-predominant SIBO pattern, criteria disagree",
      substrate: "Lactulose", dose: 10, analyser: "bench", pre: ["malabs", "bloating", "ppi"], rows: EXAMPLE.rows },
    { id: "glucose", label: "Glucose", what: "Early hydrogen rise after small-bowel resection, high pre-test score",
      substrate: "Glucose", dose: 75, analyser: "bench", pre: ["motility", "resection", "age65"],
      rows: [[0,4,2,5.1,[1,0,0,0,1]],[15,9,2,5.0,[2,1,0,0,1]],[30,21,3,5.2,[3,2,1,0,2]],[45,38,3,5.1,[4,3,1,1,3]],[60,44,3,5.0,[5,3,2,1,4]],[75,36,3,5.1,[4,3,1,1,3]],[90,27,3,5.2,[3,2,1,0,2]],[105,18,2,5.0,[2,1,0,0,2]],[120,12,2,5.1,[1,1,0,0,1]]] },
    { id: "lactose", label: "Lactose", what: "Late hydrogen rise with symptoms: lactose malabsorption",
      substrate: "Lactose", dose: 25, analyser: "bench", ownPct: 30,
      rows: [[0,3,2,5.1,[0,0,0,0,0]],[15,3,2,5.0,[0,0,0,0,0]],[30,4,2,5.0,[0,0,0,0,0]],[45,4,2,5.1,[0,0,0,0,1]],[60,6,2,5.2,[1,0,0,0,1]],[75,9,3,5.0,[1,1,0,0,2]],[90,14,3,5.1,[2,1,0,1,3]],[120,32,3,5.0,[4,3,1,3,5]],[150,48,4,5.1,[6,4,1,5,6]],[180,52,4,5.2,[6,4,1,5,6]]] },
    { id: "fructose", label: "Fructose", what: "Hydrogen rise that stays under the cut-off: negative",
      substrate: "Fructose", dose: 25, analyser: "bench",
      rows: [[0,5,3,5.0,[0,0,0,0,0]],[15,5,3,5.1,[0,0,0,0,0]],[30,6,3,5.1,[0,0,0,0,0]],[45,7,3,5.0,[0,0,0,0,0]],[60,9,3,5.0,[1,0,0,0,1]],[75,11,4,5.1,[1,0,0,0,1]],[90,13,4,5.2,[1,1,0,0,1]],[120,16,4,5.1,[1,1,0,0,1]],[150,14,4,5.0,[1,0,0,0,1]],[180,11,3,5.1,[0,0,0,0,0]]] },
    { id: "sorbitol", label: "Sorbitol", what: "Hydrogen rise with bloating and diarrhoea: sorbitol malabsorption pattern",
      substrate: "Sorbitol", dose: 10, analyser: "bench",
      rows: [[0,4,2,5.1,[0,0,0,0,0]],[15,4,2,5.1,[0,0,0,0,0]],[30,5,2,5.0,[0,0,0,0,0]],[60,9,2,5.1,[1,1,0,0,1]],[90,18,3,5.0,[3,2,0,1,3]],[120,29,3,5.2,[5,3,1,4,5]],[150,34,3,5.1,[5,3,1,5,5]],[180,27,3,5.0,[4,2,0,3,4]]] },
    { id: "inulin", label: "Inulin", what: "Slow, late hydrogen rise with wind: fermentation in the colon",
      substrate: "Inulin", dose: 5, analyser: "bench",
      rows: [[0,6,4,5.0,[0,0,0,0,0]],[15,6,4,5.0,[0,0,0,0,0]],[30,6,4,5.1,[0,0,0,0,0]],[60,7,4,5.0,[0,0,0,0,0]],[90,10,5,5.1,[1,0,0,0,1]],[120,17,5,5.0,[1,0,0,0,2]],[150,26,6,5.1,[2,1,0,0,3]],[180,31,6,5.2,[2,1,0,0,4]]] }
  ];

  const has = (v) => v !== null && v !== undefined && !isNaN(v);
  const tidy = (v) => Math.round(v * 1e9) / 1e9;          // stops 19.9999999 missing a threshold of 20
  const one = (v) => (Math.round(v * 10) / 10).toFixed(1);
  const num = (v) => String(Math.round(v * 10) / 10);

  function evaluate(i, S) {
    const rows = i.rows.filter((r) => has(r.h2) || has(r.ch4) || has(r.co2) || symVals(r).some(has));
    const errors = [];
    if (!rows.length) return { ready: false, errors: ["Enter the breath readings, or load the example trace."] };
    if (rows.some((r) => !has(r.t))) errors.push("Every row with a reading needs a time.");
    else {
      if (rows[0].t !== 0) errors.push("The first row must be the baseline at time 0.");
      for (let k = 1; k < rows.length; k++) if (rows[k].t <= rows[k - 1].t) { errors.push("Times must increase from row to row."); break; }
    }
    if (!has(rows[0].h2)) errors.push("Enter a baseline hydrogen reading at time 0.");
    if (rows.some((r) => [r.h2, r.ch4, r.co2].concat(symVals(r)).some((v) => has(v) && v < 0))) errors.push("Readings can't be negative.");
    if (rows.some((r) => symVals(r).some((v) => has(v) && v > 10))) errors.push("Symptom scores run from 0 to 10.");
    if (rows.filter((r) => has(r.h2)).length < 2) errors.push("Enter at least one hydrogen reading after baseline.");
    if (errors.length) return { ready: false, errors: errors };

    const SIBO = i.substrate === "Lactulose" || i.substrate === "Glucose";
    const lact = i.substrate === "Lactulose", gluc = i.substrate === "Glucose";
    const hand = i.analyser === "hand1" || i.analyser === "hand2";
    /* DIFFERS FROM WORKBOOK (1): a methane-capable analyser with no methane readings entered
       counts as "not measured". The workbook would report methane as negative. */
    const ch4Measured = i.analyser !== "hand1" && rows.some((r) => has(r.ch4));

    const base = {};
    const series = rows.map(function (r) {
      const corrected = has(r.h2) ? (i.correct && has(r.co2) && r.co2 > 0 ? (r.h2 * S.co2Ref) / r.co2 : r.h2) : null;
      const sv = {}; SYMPTOMS.forEach((x) => (sv[x[0]] = r.s && has(r.s[x[0]]) ? r.s[x[0]] : null));
      return { t: r.t, h2: r.h2, ch4: ch4Measured && has(r.ch4) ? r.ch4 : null, co2: r.co2, s: sv, h2c: corrected };
    });
    base.h2 = series[0].h2c; base.ch4 = series[0].ch4;
    series.forEach(function (r) {
      r.dH2 = has(r.h2c) ? tidy(r.h2c - base.h2) : null;
      r.dCH4 = has(r.ch4) && has(base.ch4) ? tidy(r.ch4 - base.ch4) : null;
    });
    const max = (a) => (a.length ? Math.max.apply(null, a) : 0);
    const within = (w) => max(series.filter((r) => has(r.dH2) && r.t <= w).map((r) => r.dH2));
    const d = {
      baseH2: base.h2, baseCH4: base.ch4,
      peak: within(Infinity), nac: within(S.nacWindow), led: within(S.ledWindow), eu: within(S.euWindow), local: within(S.localWindow),
      agipMain: within(S.agipWindow), agipEarly: within(S.agipBorder), agipAlt: within(S.agipAltWindow),
      maxCH4: max(series.filter((r) => has(r.ch4)).map((r) => r.ch4)),
      peakCH4rise: max(series.filter((r) => has(r.dCH4)).map((r) => r.dCH4)),
      maxRaw: max(series.filter((r) => has(r.h2)).map((r) => r.h2)),
      duration: max(series.map((r) => r.t)),
      interval: series.length > 1 ? series[1].t - series[0].t : null
    };
    const first = series.find((r) => has(r.dH2) && r.dH2 >= S.nacRise);
    d.firstNac = first ? first.t : null;
    /* DIFFERS FROM WORKBOOK (2): no baseline symptom score means "not recorded", not zero. */
    /* Each symptom: baseline, peak, when it peaked and what the gases were doing then */
    d.sym = {};
    SYMPTOMS.forEach(function (x) {
      const k = x[0], pts = series.filter((r) => has(r.s[k]));
      if (!has(series[0].s[k]) || pts.length < 2) { d.sym[k] = null; return; }
      const top = pts.reduce((a, b) => (b.s[k] > a.s[k] ? b : a));
      d.sym[k] = { base: series[0].s[k], peak: top.s[k], at: top.t, rise: top.s[k] - series[0].s[k], dH2: top.dH2, dCH4: top.dCH4 };
    });
    const rec = SYMPTOMS.filter((x) => d.sym[x[0]]);
    d.symptom = rec.length ? max(rec.map((x) => d.sym[x[0]].rise)) : null;

    const pn = (ok) => (ok ? "POSITIVE" : "negative");
    const C = {
      agip: !SIBO ? "n/a" : d.agipEarly >= S.agipRise ? "POSITIVE" : d.agipAlt >= S.agipAltRise ? "POSITIVE (alt)" : d.agipMain >= S.agipRise ? "BORDERLINE" : "negative",
      nac: SIBO ? pn(d.nac >= S.nacRise) : "n/a",
      ch4: !SIBO ? "n/a" : !ch4Measured ? "not measured" : pn(d.maxCH4 >= S.ch4),
      led: lact ? pn(d.led >= S.ledRise) : "n/a",
      eu: gluc ? pn(d.nac >= S.euRise) : lact ? pn(d.eu >= S.euRise) : "n/a",
      local: SIBO ? pn(d.local >= S.localRise) : "n/a",
      carb: SIBO ? "n/a" : pn(Math.max(d.peak, d.peakCH4rise) >= S.carbRise)
    };
    const pos = (v) => v.indexOf("POSITIVE") === 0;
    const h2 = [C.nac, C.led, C.eu, C.local, C.agip];
    const nPos = h2.filter(pos).length, nApp = h2.filter((v) => v !== "n/a").length;

    let pattern;
    if (!SIBO) pattern = pos(C.carb) ? "Carbohydrate malabsorption pattern (exclude SIBO first)" : "No carbohydrate malabsorption by this criterion";
    else if (pos(C.nac) && pos(C.ch4)) pattern = "Mixed hydrogen + methane pattern";
    else if (pos(C.nac)) pattern = "Hydrogen-predominant SIBO pattern (NAC)";
    else if (pos(C.ch4)) pattern = "Methane (IMO) pattern";
    /* DIFFERS FROM WORKBOOK (3): BSG/AGIP counts here. The workbook leaves it out, so a glucose test
       positive only on the AGIP alternative criterion reads "Negative by all applicable criteria". */
    else if (pos(C.led) || pos(C.eu) || pos(C.local) || pos(C.agip)) pattern = "Equivocal: positive only by a non-NAC criterion";
    else pattern = "Negative by all applicable criteria";
    const borderline = C.agip === "BORDERLINE";

    const concordance = nApp === 0 ? "No SIBO criterion applies to this substrate"
      : nPos === nApp ? "All " + nApp + " applicable H2 criteria POSITIVE"
      : nPos === 0 ? "All " + nApp + " applicable H2 criteria negative"
      : "DISCORDANT: " + nPos + " of " + nApp + " H2 criteria positive. Report all and interpret with symptoms and transit";

    /* ---- The 15 pitfall checks ---- */
    const failed = PREP.filter((p) => !i.prep[p.id]);
    const F = [];
    const flag = (name, on, text, level) => F.push({ name: name, level: on ? level || "flag" : "ok", text: on ? text : "ok" });
    if (base.h2 > S.baseMax) flag("Baseline gas", true, "Baseline hydrogen " + one(base.h2) + " ppm exceeds " + S.baseMax + " ppm: poor preparation or oral contamination. Reschedule or interpret with caution.");
    else flag("Baseline gas", base.h2 >= S.agipBase || (has(base.ch4) && base.ch4 >= S.agipBase), "AGIP: baseline hydrogen or methane is " + S.agipBase + " ppm or more. Proceed only if stable across repeat measurements.");
    flag("Preparation", failed.length > 0, failed.length + " preparation item(s) not met. False positives and negatives are more likely.");
    flag("Substrate dose", !has(i.dose) || (lact && i.dose !== 10) || (gluc && i.dose !== 75 && i.dose !== 50),
      !has(i.dose) ? "Dose not recorded." : lact ? "Lactulose " + i.dose + " g, not 10 g (NAC/ACG). In one cohort 16 g gave 53% positives against 42% with 10 g." : "Unusual glucose dose. Standard is 75 g (NAC/ACG) or 50 g in 250 mL (European).");
    flag("Early rise with lactulose", lact && d.eu >= S.euRise, "Early rise within " + S.euWindow + " min: proximal SIBO or rapid transit. Consider glucose or a transit measurement.");
    /* DIFFERS FROM WORKBOOK (4): only for lactulose and glucose. A late rise is expected in lactose and fructose tests. */
    flag("Late-only rise", SIBO && d.peak >= S.nacRise && d.nac < S.nacRise, "Rise only after the NAC window: likely colonic fermentation, not SIBO.");
    flag("Methane masking", ch4Measured && d.maxCH4 >= S.ch4 && d.peak < S.nacRise, "High methane with low hydrogen: methanogens consume hydrogen, so hydrogen-only readings under-call overgrowth.");
    flag("Methane not measured", !ch4Measured, "IMO and hydrogen masking can't be assessed.");
    flag("Test duration", d.duration < S.minDuration, "The test ran " + d.duration + " min, under " + S.minDuration + " min. Late peaks and slow transit may be missed.");
    flag("Sampling interval", d.interval !== null && d.interval > S.maxInterval, "First interval was " + d.interval + " min, over " + S.maxInterval + " min. An early peak may be missed.");
    flag("Flat trace", d.peak < 5 && d.maxCH4 - (base.ch4 || 0) < 5, (ch4Measured ? "Flat hydrogen and methane" : "Flat hydrogen, methane not measured") + ": possible non-producer or H2S producer. A negative does not exclude SIBO.");
    flag("Device saturation", hand && d.maxRaw >= S.handheldMax, "Reading at or above the hand-held limit (" + S.handheldMax + " ppm): the peak is truncated.");
    const all = Object.keys(C).map((k) => C[k]);
    flag("Criteria disagree", all.some(pos) && all.indexOf("negative") > -1, "Criteria disagree on the same trace. Report each one and interpret with symptoms and transit.");
    const co2s = rows.filter((r) => has(r.co2)).map((r) => r.co2);
    if (!i.correct && hand) flag("CO2 and sample quality", true, "Hand-held sample without CO2 correction: dilution can under-read.");
    else flag("CO2 and sample quality", co2s.length > 0 && Math.min.apply(null, co2s) < S.co2Min, "CO2 below " + S.co2Min + "% in at least one sample: poor end-expiratory sample.");
    const provoked = d.symptom !== null && d.symptom >= S.symptomRise;
    const up = SYMPTOMS.filter((x) => d.sym[x[0]] && d.sym[x[0]].rise >= S.symptomRise).map((x) => x[1].toLowerCase() + " (rise of " + num(d.sym[x[0]].rise) + ", peak " + num(d.sym[x[0]].peak) + " at " + d.sym[x[0]].at + " min)");
    const symptomText = d.symptom === null ? "Not recorded. Enter a baseline score and at least one later score for a symptom."
      : provoked ? "Provoked: " + up.join("; ") + ". Supports clinical relevance of a positive trace."
      : "No clear symptom provocation (largest rise " + num(d.symptom) + (d.symptom === 1 ? " point)." : " points).");
    F.push({ name: "Symptom provocation", level: "info", text: symptomText });
    F.push({ name: "Order of testing", level: SIBO ? "ok" : "info", text: SIBO ? "ok" : "Exclude SIBO first. It inflates carbohydrate malabsorption results." });
    F.push({ name: "Guideline cut-off", level: NO_GUIDE[i.substrate] ? "info" : "ok", text: NO_GUIDE[i.substrate] || "ok" });

    /* Closest row of the Interpretation_Table combined patterns (author-proposed, unvalidated) */
    let row = null;
    if (SIBO) {
      if (pos(C.nac) && pos(C.ch4)) row = 7;
      else if (pos(C.ch4)) row = 6;
      else if (pos(C.nac)) row = borderline ? 3 : C.agip === "POSITIVE" && C.eu === "POSITIVE" ? 1 : pos(C.agip) ? 2 : null;
      else if (pos(C.led) || pos(C.eu) || pos(C.agip)) row = 4;
      else if (nPos === 0 && !borderline) row = 5;
    }
    const invalid = F.slice(0, 2).some((f) => f.level === "flag") || F[10].level === "flag" || F[12].level === "flag";
    return { ready: true, errors: [], series: series, d: d, C: C, nPos: nPos, nApp: nApp, pattern: pattern, borderline: borderline,
      concordance: concordance, flags: F, flagCount: F.filter((f) => f.level === "flag").length, symptomText: symptomText, row: row, invalid: invalid, isSibo: SIBO };
  }

  function criteriaRows(r, S) {
    return [
      ["BSG / AGIP (UK)", "H2 rise ≥" + S.agipRise + " by " + S.agipBorder + " min. Alternative ≥" + S.agipAltRise + " by " + S.agipAltWindow + " min. Borderline to " + S.agipWindow + " min", r.C.agip],
      ["NAC / ACG hydrogen", "H2 rise ≥" + S.nacRise + " within " + S.nacWindow + " min", r.C.nac],
      ["NAC / ACG methane (IMO)", "CH4 ≥" + S.ch4 + " at any time", r.C.ch4],
      ["Ledochowski [V]", "H2 rise ≥" + S.ledRise + " within " + S.ledWindow + " min, lactulose only", r.C.led],
      ["European early rise [V]", "H2 rise ≥" + S.euRise + ", lactulose by " + S.euWindow + " min, glucose by " + S.nacWindow + " min", r.C.eu],
      ["Local laboratory", "H2 rise ≥" + S.localRise + " within " + S.localWindow + " min", r.C.local],
      ["Carbohydrate malabsorption", "H2 or CH4 rise ≥" + S.carbRise + " at any time, carbohydrate tests only", r.C.carb]
    ];
  }

  /* ============================================================
     POST-TEST PROBABILITY
     No guideline publishes these. Published likelihood ratios (LR) are
     applied to each guideline's criterion with Bayes' theorem.
     Each LR is [estimate, low, high] from the 95% confidence interval.
     ============================================================ */
  const ACCURACY = {
    lactulose: { pos: [1.30, 0.77, 2.22], neg: [0.79, 0.57, 1.08], basis: "Lactulose, mixed criteria", data: "4 studies, 214 patients", source: "Losurdo 2020" },
    glucose20: { pos: [1.95, 0.92, 4.11], neg: [0.66, 0.43, 1.02], basis: "Glucose, rise over 20 ppm", data: "7 studies, 333 patients", source: "Losurdo 2020" },
    glucoseLow: { pos: [3.20, 1.51, 6.75], neg: [0.54, 0.37, 0.78], basis: "Glucose, cut-offs of 10 to 15 ppm", data: "7 studies, 306 patients", source: "Losurdo 2020" },
    glucoseSurgery: { pos: [3.23, 1.52, 6.89], neg: [0.20, 0.04, 1.00], basis: "Glucose, after abdominal surgery", data: "3 studies, 93 patients", source: "Losurdo 2020" },
    /* LRs worked out from sensitivity 0.88 (0.85-0.90) and specificity 0.85 (0.82-0.87); the range uses the interval limits */
    lactose: { pos: [5.87, 4.72, 6.92], neg: [0.14, 0.11, 0.18], basis: "Lactose, against the lactase gene test", data: "17 studies", source: "Marton 2012 [V]" }
  };
  /* Published prevalence used as the probability before the test. Those found by breath test are circular. */
  const GROUPS = [
    { id: "ibs5", pct: 13.9, label: "IBS, by culture (10⁵ cut-off)", source: "Shah 2020" },
    { id: "ibs3", pct: 33.5, label: "IBS, by culture (10³ cut-off)", source: "Shah 2020" },
    { id: "fd", pct: 19.4, label: "Functional dyspepsia, by culture", source: "Tansel 2023" },
    { id: "older", pct: 15.6, label: "Community adults over 61, by breath test", source: "Tansel 2023" },
    { id: "coeliac", pct: 18.3, label: "Coeliac disease, combined methods", source: "Tansel 2023" },
    { id: "uc", pct: 14.3, label: "Ulcerative colitis, by breath test", source: "Tansel 2023" },
    { id: "crohns", pct: 25.4, label: "Crohn's disease, by breath test", source: "Tansel 2023" },
    { id: "ssc", pct: 34, label: "Systemic sclerosis, combined methods", source: "Tansel 2023" },
    { id: "liver", pct: 35.8, label: "Chronic liver disease, by breath test", source: "Tansel 2023" },
    { id: "panc", pct: 38.6, label: "Chronic pancreatitis, by breath test", source: "Tansel 2023" },
    { id: "pd", pct: 46, label: "Parkinson's disease, by breath test", source: "Tansel 2023" },
    { id: "rygb", pct: 73.4, label: "Gastric bypass with symptoms, by breath test", source: "Tansel 2023", surgery: true }
  ];
  const bayes = (pct, lr) => { const o = (pct / 100 / (1 - pct / 100)) * lr; return (100 * o) / (1 + o); };

  /* The chance before the test comes from the pre-test score (i.pa, from preTest) for SIBO.
     Each band stands for one figure, set on the Thresholds tab. Lactose uses the clinician's own estimate (i.ownPct),
     because the score is for SIBO. */
  function preFromScore(pa, S) { return !pa || pa.level === "red" ? null : S[{ low: "preLow", mid: "preMid", high: "preHigh" }[pa.level]]; }
  function postTest(i, r, S) {
    const lactose = i.substrate === "Lactose";
    const pre = lactose ? (has(i.ownPct) && i.ownPct >= 1 && i.ownPct <= 99 ? i.ownPct : null) : preFromScore(i.pa, S);
    const glucose = i.substrate === "Glucose", surgery = !lactose && !!(i.pre && i.pre.resection);
    const setFor = (rise) => (!glucose ? "lactulose" : surgery ? "glucoseSurgery" : rise >= 20 ? "glucose20" : "glucoseLow");
    const why = { borderline: "No accuracy figure was found for a borderline result.", ch4: "Methane points to IMO, which has no separate reference test, so no reliable figure exists.", nm: "Methane was not measured.", fructose: "No accepted reference test for " + i.substrate.toLowerCase() + " malabsorption was found." };
    const specs = {
      agip: [0, r.C.agip === "POSITIVE (alt)" ? setFor(S.agipAltRise) : setFor(S.agipRise)], nac: [1, setFor(S.nacRise)], ch4: [2, null], led: [3, setFor(S.ledRise)],
      eu: [4, setFor(S.euRise)], local: [5, setFor(S.localRise)], carb: [6, i.substrate === "Lactose" ? "lactose" : null]
    };
    const names = criteriaRows(r, S), rows = [];
    Object.keys(specs).forEach(function (k) {
      const result = r.C[k]; if (result === "n/a") return;
      const row = { key: k, name: names[specs[k][0]][0], result: result, none: "" };
      if (k === "ch4") row.none = result === "not measured" ? why.nm : why.ch4;
      else if (result === "BORDERLINE") row.none = why.borderline;
      else if (!specs[k][1]) row.none = why.fructose;
      else {
        const a = ACCURACY[specs[k][1]], positive = result.indexOf("POSITIVE") === 0, lr = positive ? a.pos : a.neg;
        row.lr = lr; row.basis = a.basis; row.positive = positive; row.unclear = lr[1] <= 1 && lr[2] >= 1;
        if (pre !== null) row.post = lr.map((x) => bayes(pre, x));
      }
      rows.push(row);
    });
    return { pre: pre, rows: rows, target: r.isSibo ? "SIBO" : i.substrate.toLowerCase() + " malabsorption", pa: lactose ? null : i.pa || null, alarm: !lactose && !!(i.pa && i.pa.level === "red"), anyUnclear: rows.some((x) => x.unclear), usable: rows.some((x) => x.lr) };
  }
  const pctText = (v) => (v < 1 ? "under 1%" : v > 99 ? "over 99%" : Math.round(v) + "%");

  /* ---- Pre-test matrix (author-proposed, unvalidated) ---- */
  const PRETEST = [
    { id: "motility", points: 3, label: "Anatomical or motility predisposition", hint: "Surgery, stasis, strictures, scleroderma, CIPO, diabetic neuropathy" },
    { id: "resection", points: 2, label: "Small-bowel resection, ileocaecal valve loss, or complex abdominal or bariatric surgery" },
    { id: "malabs", points: 2, label: "Diarrhoea with malabsorption signs", hint: "Weight loss, steatorrhoea, low B12 with high folate, fat-soluble vitamin deficiency" },
    { id: "bloating", points: 1, label: "Bloating-predominant IBS-D, or constipation with prominent bloating" },
    { id: "ppi", points: 1, label: "Long-term PPI or opioid use" },
    { id: "age65", points: 1, label: "Age 65 or over" },
    { id: "mimics", points: 1, label: "Mimic screen done and negative", hint: "Coeliac, calprotectin, bile acid malabsorption, pancreatic insufficiency" }
  ];
  function preTest(a, alarm) {
    const score = PRETEST.reduce((n, p) => n + (a[p.id] ? p.points : 0), 0);
    if (alarm) return { score: score, band: "Investigate first", level: "red", text: "An alarm feature is present. Investigate it before any breath test." };
    if (score >= 6) return { score: score, band: "High", level: "high", text: "Test, or treat empirically if testing is not feasible, and address the cause." };
    if (score >= 3) return { score: score, band: "Intermediate", level: "mid", text: "Test if the result would change management. Consider diet or a medication review first." };
    return { score: score, band: "Low", level: "low", text: "Do not test routinely. Manage as a disorder of gut-brain interaction." };
  }

  function summary(i, r, S) {
    const L = ["BREATH TEST INTERPRETATION"];
    L.push("Substrate: " + i.substrate + (has(i.dose) ? " " + i.dose + " g" : ", dose not recorded") + ". Analyser: " + ANALYSERS[i.analyser] + ". CO2 correction: " + (i.correct ? "yes, where CO2 entered" : "no"));
    L.push("Baseline H2 " + one(r.d.baseH2) + " ppm, CH4 " + (has(r.d.baseCH4) ? one(r.d.baseCH4) + " ppm" : "not recorded") + ". Duration " + r.d.duration + " min.");
    L.push("Peak H2 rise " + one(r.d.peak) + " ppm. " + (r.d.firstNac === null ? S.nacRise + " ppm rise not reached." : S.nacRise + " ppm rise first reached at " + r.d.firstNac + " min.") + (r.C.ch4 === "not measured" ? "" : " Maximum CH4 " + one(r.d.maxCH4) + " ppm."));
    L.push("", "PATTERN: " + r.pattern);
    if (r.borderline) L.push("BSG/AGIP borderline: rise first reached between " + S.agipBorder + " and " + S.agipWindow + " min. Clinical judgement or MDT; consider a glucose test.");
    L.push(r.concordance, "", "EACH CRITERION");
    criteriaRows(r, S).forEach((c) => { if (c[2] !== "n/a") L.push("- " + c[0] + " (" + c[1] + "): " + c[2]); });
    L.push("", "Symptoms: " + r.symptomText);
    SYMPTOMS.forEach((x) => { const v = r.d.sym[x[0]]; if (v) L.push("- " + x[1] + ": " + num(v.base) + " at baseline, peak " + num(v.peak) + " at " + v.at + " min" + (has(v.dH2) ? " (H2 rise " + one(v.dH2) + " ppm then)" : "")); });
    if (NO_GUIDE[i.substrate]) L.push("", NO_GUIDE[i.substrate]);
    const fl = r.flags.filter((f) => f.level === "flag");
    L.push("", "PITFALL FLAGS: " + (fl.length || "none"));
    fl.forEach((f) => L.push("- " + f.name + ": " + f.text));
    const missed = PREP.filter((p) => !i.prep[p.id]);
    if (missed.length) L.push("Preparation not met: " + missed.map((p) => p.label).join("; "));
    L.push("", "Positive means the trace meets that criterion, not that the patient has SIBO. No validated gold standard exists. [V] = verify against the primary source. Decision support only.");
    return L.join("\n");
  }

  const api = { SETTINGS, defaults, PREP, ANALYSERS, EXAMPLE, EXAMPLES, SYMPTOMS, SUBSTRATES, NO_GUIDE, row: toRow, PRETEST, evaluate, criteriaRows, preTest, preFromScore, summary, ACCURACY, GROUPS, bayes, postTest, pctText };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.SiboLogic = api;
})(typeof window !== "undefined" ? window : globalThis);
