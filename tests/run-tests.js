/* Safety checks. In the VS Code terminal run:  node tests/run-tests.js  (needs Node.js, optional) */
const S = require("../js/sibo-logic.js");
let pass = 0, fail = 0;
const is = (name, got, want) => { if (got === want) pass++; else { fail++; console.log("FAILED: " + name + "\n   expected " + want + "\n   got      " + got); } };
const okPrep = {}; S.PREP.forEach((p) => (okPrep[p.id] = true));
const D = S.defaults(), rows = (a) => a.map((r) => ({ t: r[0], h2: r[1], ch4: r[2] === undefined ? null : r[2], co2: r[3] === undefined ? null : r[3], s: { bloat: r[4] === undefined ? null : r[4] } }));
const sibo = (a, o) => S.evaluate(Object.assign({ substrate: "Lactulose", dose: 10, analyser: "bench", correct: true, prep: okPrep, rows: rows(a) }, o), D);
const ex = sibo(S.EXAMPLE.rows);
is("example pattern", ex.pattern, "Hydrogen-predominant SIBO pattern (NAC)"); is("example count", ex.nPos + "/" + ex.nApp, "4/5"); is("example AGIP", ex.C.agip, "POSITIVE (alt)"); is("example peak", ex.d.peak.toFixed(2), "53.85"); is("example first 20 ppm", ex.d.firstNac, 90);
is("borderline", sibo([[0, 5, 2], [30, 6, 2], [60, 10, 2], [90, 26, 2], [120, 30, 2]]).C.agip, "BORDERLINE");
is("exactly 20 counts", sibo([[0, 5, 2], [60, 25, 2], [120, 25, 2]]).C.nac, "POSITIVE");
is("no methane entered is not negative", sibo([[0, 5], [60, 6], [120, 6]]).C.ch4, "not measured");
is("glucose AGIP-only is equivocal", sibo([[0, 5, 2], [60, 16, 2], [120, 16, 2]], { substrate: "Glucose", dose: 75 }).pattern, "Equivocal: positive only by a non-NAC criterion");
is("lactose late rise has no colonic flag", sibo([[0, 5, 2], [90, 6, 2], [120, 40, 2]], { substrate: "Lactose", dose: 25 }).flags[4].level, "ok");
is("no baseline blocked", sibo([[15, 5, 2], [30, 6, 2]]).ready, false);
is("pre-test high", S.preTest({ motility: true, bloating: true, ppi: true, mimics: true }, false).band, "High");
is("pre-test alarm", S.preTest({ motility: true }, true).band, "Investigate first");

/* ---- Reports ---- */
global.SiboReference = undefined;
const R = require("../js/report-logic.js");
const si = (a, o) => { const i = Object.assign({ substrate: "Lactulose", dose: 10, analyser: "bench", correct: true, prep: okPrep, rows: rows(a) }, o); return { i, r: S.evaluate(i, D) }; };
const out = (x, alt) => R.siboOutcome(x.r, D, alt !== false);
const exi = si(S.EXAMPLE.rows), late = [[0, 5, 2, 5], [15, 6, 2, 5], [60, 10, 2, 5], [90, 26, 2, 5], [120, 30, 2, 5]];
is("report: example is positive", out(exi), "positive"); is("report: example unclear if alternative not accepted", out(exi, false), "unclear");
is("report: borderline is unclear", out(si(late)), "unclear");
is("report: poor prep needs repeating", out(si(S.EXAMPLE.rows, { prep: Object.assign({}, okPrep, { diet: false }) })), "repeat");
is("report: methane only", out(si([[0, 5, 2, 5], [15, 6, 9, 5], [60, 8, 14, 5], [120, 12, 15, 5]])), "methane");
is("report: plain negative", out(si([[0, 5, 2, 5], [15, 6, 2, 5], [60, 8, 2, 5], [120, 12, 2, 5]])), "negative");
is("report: short negative needs repeating", out(si([[0, 5, 2, 5], [15, 6, 2, 5], [60, 11, 2, 5]])), "repeat");
is("report: flat trace is unclear", out(si([[0, 5, 2, 5], [15, 6, 2, 5], [120, 6, 2, 5]])), "unclear");
/* ---- Post-test probability ---- */
is("post-test: published example, positive", S.bayes(28, 2.45).toFixed(1), "48.8"); is("post-test: published example, negative", S.bayes(28, 0.6).toFixed(1), "18.9");
const LOW = S.preTest({ ppi: true }, false), MID = S.preTest({ malabs: true, bloating: true }, false), HIGH = S.preTest({ motility: true, resection: true, ppi: true }, false);
const pp = (x, o) => { const i = Object.assign({ pa: LOW, pre: {}, ownPct: null }, x.i, o); return S.postTest(i, x.r, D); }, ppr = (p) => p.rows.map((x) => x.key + (x.post ? Math.round(x.post[0]) : "-")).join(" ");
is("post-test: lactulose example", ppr(pp(exi)), "agip15 nac15 ch4- led15 eu10 local15");
const gl = si([[0, 5, 2, 5], [15, 8, 2, 5], [60, 27, 2, 5], [90, 30, 2, 5], [120, 30, 2, 5]], { substrate: "Glucose", dose: 75 });
is("post-test: glucose positive", ppr(pp(gl)), "agip21 nac21 ch4- eu30 local21"); is("post-test: glucose after resection, high score", ppr(pp(gl, { pa: HIGH, pre: { resection: true } })), "agip73 nac73 ch4- eu73 local73");
is("post-test: nothing ticked, no number", pp(exi, { pa: null }).pre, null); is("post-test: alarm gives no number", pp(exi, { pa: S.preTest({ ppi: true }, true) }).pre, null);
is("post-test: bands use the thresholds", [LOW, MID, HIGH].map((x) => pp(exi, { pa: x }).pre).join(" "), "12 25 45");
is("post-test: borderline has no figure", pp(si(late)).rows[0].none.includes("borderline"), true);
const lc = si([[0, 5, 2, 5], [90, 6, 2, 5], [120, 40, 2, 5]], { substrate: "Lactose", dose: 25 });
is("post-test: lactose estimate must be 1 to 99", pp(lc, { ownPct: 100 }).pre, null); is("post-test: lactose uses own estimate", ppr(pp(lc, { ownPct: 50 })), "carb85"); is("post-test: fructose has none", pp(si([[0, 5], [60, 40]], { substrate: "Fructose", dose: 25 })).usable, false);
is("post-test: never in the patient report", /probab|%/i.test(R.toText(R.siboPatient(Object.assign({ pa: LOW }, exi.i), exi.r, D, { next: "x", outcome: "positive" }), {})), false);
/* ---- Pre-test and post-test in the doctor report ---- */
const dr = (x, o) => R.toText(R.siboDoctor(Object.assign({ pa: LOW, pre: {}, ownPct: null }, x.i, o), x.r, D, { acceptAlt: true }), {});
is("report: shows before and after", /Chance before the test: About 12%, from the low score band/.test(dr(exi)) && /before 12%, after 15% \(10–23%\)/.test(dr(exi)), true);
is("report: pre-test score included", /Pre-test score: 4 points, intermediate/.test(dr(exi, { pa: S.preTest({ malabs: true, bloating: true, ppi: true }, false) })), true);
is("report: says when no chance chosen", /not calculated/i.test(dr(exi, { pa: null })), true);
/* ---- Five symptoms, scored separately ---- */
const sx = S.evaluate({ substrate: "Lactose", dose: 25, analyser: "bench", correct: true, prep: {}, pre: {}, rows: [[0,3,2,5,[0,1,0,0,0]],[30,4,2,5,[0,1,0,0,0]],[60,30,2,5,[1,1,0,4,0]],[90,40,2,5,[1,2,0,2,0]]].map(S.row) }, D);
is("symptoms: each scored on its own", sx.d.sym.diar.rise === 4 && sx.d.sym.diar.at === 60 && sx.d.sym.pain.rise === 1 && sx.d.sym.naus.rise === 0, true);
is("symptoms: gas rise recorded at the symptom peak", Math.round(sx.d.sym.diar.dH2), 27);
is("symptoms: provoked names the symptom", /Provoked: diarrhoea/.test(sx.symptomText) && !/pain/.test(sx.symptomText), true);
is("symptoms: a symptom with no baseline is not recorded", S.evaluate({ substrate: "Lactose", dose: 25, analyser: "bench", correct: true, prep: {}, pre: {}, rows: [[0,3,2,5,[null,0]],[30,30,2,5,[5,0]]].map(S.row) }, D).d.sym.bloat, null);
is("symptoms: score over 10 refused", S.evaluate({ substrate: "Lactose", dose: 25, analyser: "bench", correct: true, prep: {}, pre: {}, rows: [[0,3,2,5,[0,0,0,0,11]],[30,30,2,5]].map(S.row) }, D).ready, false);
is("sorbitol: flagged as having no guideline cut-off", S.evaluate({ substrate: "Sorbitol", dose: 10, analyser: "bench", correct: true, prep: {}, pre: {}, rows: [[0,3,2,5],[30,30,2,5]].map(S.row) }, D).flags.some((f) => f.name === "Guideline cut-off" && f.level === "info"), true);
/* ---- The six examples ---- */
S.EXAMPLES.forEach(function (x) {
  const prep = {}; S.PREP.forEach((p) => (prep[p.id] = true)); const pre = {}; S.PRETEST.forEach((p) => (pre[p.id] = (x.pre || []).indexOf(p.id) > -1));
  const i = { substrate: x.substrate, dose: x.dose, analyser: x.analyser, correct: true, prep, pre, pa: x.pre ? S.preTest(pre, false) : null, ownPct: x.ownPct || null, rows: x.rows.map(S.row) };
  const r = S.evaluate(i, D);
  is("example " + x.id, r.pattern, { lactulose: "Hydrogen-predominant SIBO pattern (NAC)", glucose: "Hydrogen-predominant SIBO pattern (NAC)", lactose: "Carbohydrate malabsorption pattern (exclude SIBO first)", fructose: "No carbohydrate malabsorption by this criterion" , sorbitol: "Carbohydrate malabsorption pattern (exclude SIBO first)", inulin: "Carbohydrate malabsorption pattern (exclude SIBO first)"}[x.id]);
  is("example " + x.id + " has no quality flags", r.flags.filter((f) => f.level === "flag" && f.name !== "Criteria disagree").length, 0);
});

console.log(pass + " checks passed, " + fail + " failed."); process.exit(fail ? 1 : 0);

