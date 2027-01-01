# GI Breath Test: setup guide

The SIBO breath test calculator, as its own website. It was split from GI Calculators, which keeps the polyp and endoscopy 75+ calculators.

## 1. Put it on GitHub (once)

1. Move the `gi-breath-test` folder into your home folder (`tushar`), next to `gi-calculators`. Keep it out of iCloud, Desktop, Documents and Downloads.
2. In VS Code, choose **File > Open Folder** and pick `gi-breath-test`.
3. Click **Source Control** on the left, then **Publish to GitHub**. Name it `gi-breath-test` and choose **public repository**.
4. On github.com, open the new repository, go to **Settings > Pages**, choose **main** and **/ (root)**, and click **Save**.

The address will be `https://stushar21.github.io/gi-breath-test/`.

## 2. Add it to your iPhone and Mac

- **iPhone:** open the address in Safari, tap **Share**, then **Add to Home Screen**. It appears as **Breath Test**.
- **MacBook:** open it in Safari, then **File > Add to Dock**.

## 3. Make changes later

Copy the files from inside Claude's new zip into this folder, choosing **Replace**. Then, in the VS Code terminal, run these one at a time:

    git add -A
    git commit -m "What I changed"
    git push

## What each file does

| File | Purpose |
|---|---|
| `index.html` | The page frame |
| `css/styles.css` | Colours and layout |
| `js/sibo-logic.js` | Criteria, thresholds, pitfall flags and post-test probability |
| `js/sibo-page.js` | Form, chart and results |
| `js/sibo-reference.js` | Reference tables from the workbook |
| `js/report-logic.js` | Report wording |
| `js/report-page.js` | Report window and template |
| `js/app.js` | Copying and the phone results bar |
| `sw.js`, `manifest.webmanifest`, `icons/` | Home screen icon and offline use |
| `tests/run-tests.js` | Checks of the rules (`node tests/run-tests.js`) |

## Reports

- BSG/AGIP decides the patient's result.
- **Load example** opens a menu with one worked example per substrate: lactulose (SIBO pattern where criteria disagree), glucose (early rise after resection, high pre-test score), lactose (late rise, malabsorption) and fructose (negative). None is a real patient. The examples live in `EXAMPLES` in `js/sibo-logic.js`.
- The pre-test score is part of the test form, under "Before the test" (there is no separate Before testing tab). Its band sets the chance of SIBO before the test: low 12%, intermediate 25%, high 45% by default, editable on the Thresholds tab. These figures are author-proposed, placed near published prevalence (Shah 2020, Tansel 2023), and unvalidated.
- An alarm feature gives no post-test probability: investigate first. Ticking "small-bowel resection" uses the glucose-after-surgery accuracy figures. For lactose, the score doesn't apply, so you enter your own estimate.
- The doctor report shows the pre-test score, the chance before the test it stands for, and the post-test probability for each criterion.
- The patient report never shows probabilities.
- Patient results are positive, raised methane, negative, unclear or needs repeating. The clinician can change the suggestion.
- A rise of 10 ppm within 60 minutes counts as positive unless you untick it under **Local policy**.
- A patient report can't be printed until a clinician adds what happens next and ticks the review box.

## Clinical points to review

**SIBO: four deliberate differences from the workbook**

1. Methane-capable analyser but no methane entered: shows "not measured". The workbook says negative.
2. No baseline symptom score: shows "not recorded". The workbook treats it as zero.
3. A glucose test positive only on the BSG/AGIP alternative criterion: shows "equivocal". The workbook says negative by all criteria.
4. The "late-only rise, likely colonic" flag is off for lactose and fructose, where a late rise is expected.

**SIBO: post-test probability**

- No guideline checked (North American Consensus, European 2022) publishes post-test probabilities. The site applies published likelihood ratios to each guideline's criterion. The figures are `ACCURACY` and `GROUPS` in `js/sibo-logic.js`.
- Lactulose studies pooled mixed criteria, so every lactulose row uses the same ratio.
- No figure is given for methane, fructose or a BSG/AGIP borderline result, because no reliable accuracy figure was found. For methane, one study of 80 people (Ghoshal 2014) found it did not pick out culture-proven SIBO, and IMO has no reference test apart from the breath test itself.
- The lactose ratios are worked out from pooled sensitivity and specificity in the abstract. The full paper was not opened.
- It is in the doctor report only, never in the patient report.

## Layout on computers

On a window at least 1100 pixels wide and 640 tall, the site fills the screen and the page itself never scrolls: two form panels and a wider results panel, the same grid on every page, each panel scrolling inside if needed. Smaller windows (for example a 1280 × 720 laptop, or browser zoom at 200%) and phones keep the normal scrolling layout. Checked at 1366 × 768, 1536 × 864, 1440 × 900, 1710 × 1112, 1920 × 1080 and 2560 × 1440.

## Accessibility (WCAG 2.2 AA)

The site was checked on 21 December 2026 against WCAG 2.2 AA, the UK public sector minimum: automated axe-core checks of every tab, tool and report in light and dark mode, keyboard-only use, reflow at 320 px and 200% zoom, text spacing and contrast. No failures were found on screen.
- `accessibility.html` is the accessibility statement, linked from the footer. **Fill in the three highlighted items** (who runs the site, a contact email, and the review date) before sharing the site.
- Built in: a skip link, arrow keys on the sub-tabs, input edges with 3:1 contrast, results announced to screen readers when typing pauses, and focus never hidden behind the top bar or the results bar.
- Known gap: PDFs saved from some browsers (Safari on iPhone) are not tagged. This is stated in the statement.
- Not yet done: testing by people who use assistive technology, and an independent audit.

## Privacy and governance

- Nothing typed about a patient is saved or sent. Only edited thresholds and the report heading are remembered, on that device.
- Do not add names or NHS numbers, and do not add patient storage without your Trust's information governance team.
- Software that gives patient-specific recommendations can count as a medical device in the UK, whatever its disclaimer says. Ask your Trust's digital or clinical safety team before colleagues use it for patient care.

**Logo (December 2026):** the "Curving under" mark: stomach, duodenum and small bowel curving under, with bubbles from the oesophagus. `icons/logo.svg` is the master (header, report, browser tab); `icon-180.png` (iPhone home screen), `icon-192.png` and `icon-512.png` (Android and browsers) are square copies, because phones round the corners themselves; `favicon-32.png` is for older browsers. The design is on the design canvas, "Logos 8".

## Reports

Every report uses the same letterhead layout: the site name and logo top left, your hospital details top right, then patient and clinician details, the result in a box, the detail in ruled tables, and lines for signature and date at the end.

- **Report heading** (in the report window): department, hospital, address, phone, email and clinical lead. Filled in once and remembered on this device.
- **Patient details** (name, date of birth, NHS number, hospital number) and **clinician details** are typed in for each report. They are never saved: they disappear when you close the report window.
- Sign and date the printed copy by pen.

## Symptoms and substrates

- Five symptoms are scored 0 to 10 at every sample: bloating, abdominal pain, nausea, diarrhoea, and wind or gas. Each one gets its own small graph against the hydrogen and methane trace, on screen and in the doctor report, with a table of baseline, peak, time of peak and the hydrogen rise at that moment.
- A symptom counts as provoked when it rises by the symptom threshold (default 2 points) from its baseline.
- Substrates: lactulose, glucose, lactose, fructose, sorbitol (default 10 g) and inulin (default 5 g). Sorbitol and inulin have no guideline cut-off for malabsorption, so the carbohydrate rule (20 ppm rise) is used as a local convention, and the report says so.
