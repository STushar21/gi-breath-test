# GI Breath Test: notes for Claude

The owner is a gastroenterology clinician with no coding experience. Explain in plain English and make the edits yourself.

- This site holds only the SIBO breath test calculator, split from GI Calculators (repository gi-calculators). Keep the two separate.
- Plain HTML, CSS and JavaScript. No build step, no frameworks, no packages. `index.html` must open by double-click.
- Hosted on GitHub Pages from the main branch. Keep all paths relative.
- Medical rules live only in `js/*-logic.js`, which must not touch the page. Page code lives in `js/*-page.js`.
- Never change a threshold, interval or guideline rule unless asked. State the source. Mark unverified values [V] and author additions as such.
- After any rule change, update `tests/run-tests.js` and run `node tests/run-tests.js`.
- Never store, send or log patient data. No analytics, no outside scripts or fonts.
- Reports: wording in `js/report-logic.js`, one shared template in `js/report-page.js`. Patient reports never show probabilities, and stay locked until a clinician has reviewed them.
- Report layout A (letterhead): `js/report-page.js` is one template shared by GI Decision Making Tools, GI Breath test and Liver Fibrosis. Keep the three copies identical apart from `SITE` (name, logo, colours) and `TOOLS`; change all three together. Patient and clinician details are typed in the report window and live only in memory (cleared on close, never in localStorage); only the letterhead (department, hospital, address, phone, email, clinical lead) is saved on the device. Signature and date are left for pen. The NHS number gets a modulus 11 check (a warning, not a block). Doctor reports print at 9pt and should fit one A4 page where the content allows.
- Saved settings use the keys `gi-breath-test-thresholds` and `gi-breath-test-report-details`. Both sites share the stushar21.github.io address, so keep these names distinct.
- Keep WCAG 2.2 AA: label every input, keep input edges on `--field`, 44 px targets, no colour-only meaning. Update the accessibility statement date when you retest.
- Wide windows (1100 px wide and 640 px tall or more) use the fit-to-screen layout at the end of `css/styles.css`: the page never scrolls; two form panels (`<div class="fcol">` inside the form) and a results panel 1.3 times as wide, each scrolling inside. Smaller windows and phones use the normal layout, where `.fcol` does nothing. A new form needs its sections split into two `.fcol` divs (the IBD and Dysphagia builder does this itself).
- Check phone width (390 px) and dark mode after layout changes.
- Wording: British English, sentence case, short.
- Breath readings rows are `{t, h2, ch4, co2, s: {bloat, pain, naus, diar, wind}}` (`SiboLogic.SYMPTOMS`). Worked-example rows are `[t, h2, ch4, co2, [five scores]]`, converted with `SiboLogic.row`. Per-symptom results are in `r.d.sym`. Symptom graphs: `symCharts` in sibo-page.js (gases on one ppm scale, symptom in its own shaded lane: never a second axis).
- Substrates and default doses are in `SiboLogic.SUBSTRATES`; `NO_GUIDE` holds the warning for sorbitol and inulin.
