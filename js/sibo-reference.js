/* Reference tables, taken from SIBO_Breath_Test_Calculator.xlsx.
   {names in braces} are filled in live from the thresholds you set. */
window.SiboReference = {
 "criteria": [
  [
   "BSG/AGIP: baseline",
   "All substrates",
   "Baseline H2 and CH4 < {agipBase} ppm",
   "Fasting, time 0",
   "Acceptable baseline; interpret rises as delta from this value.",
   "Higher baseline may proceed only if stable across multiple measurements; otherwise reschedule or interpret with explicit caution.",
   "NAC practice allows a higher limit (≤20 ppm in Thresholds). A high baseline signals poor preparation, oral bacteria or a methane producer.",
   "AGIP 2019 (Interpretation)"
  ],
  [
   "BSG/AGIP: SIBO (main criterion)",
   "Lactulose (first line), glucose",
   "H2 rise ≥ {agipRise} ppm above baseline",
   "within first {agipWindow} min",
   "Normally considered positive for SIBO. With lactulose, an early rise may also reflect rapid transit; correlate with symptoms and predisposing factors.",
   "No SIBO by this criterion. Does not exclude methane overgrowth, non-hydrogen producers, or distal overgrowth when glucose is used.",
   "AGIP cites a commentary (not the North American Consensus) for the 20 ppm figure. Time to large-bowel rise should not be used as a small-bowel transit measure.",
   "AGIP 2019 (Interpretation)"
  ],
  [
   "BSG/AGIP: alternative early criterion (some centres)",
   "Lactulose",
   "H2 rise ≥ {agipAltRise} ppm",
   "within {agipAltWindow} min",
   "Positive under the 10 ppm/60 min (Ledochowski) policy used by some centres. Report which policy applies.",
   "Not met under this policy; later rise may still meet the main criterion.",
   "Using this policy alone raises early-transit and false-positive risk; a lab must state its policy. Local audit needed.",
   "AGIP 2019 (names Ledochowski cut-off)"
  ],
  [
   "BSG/AGIP: borderline zone",
   "Lactulose, glucose",
   "H2 rise ≥ {agipRise} ppm first reached after {agipBorder} min",
   "between {agipBorder} and {agipWindow} min",
   "Borderline: use clinical judgement or MDT discussion; a glucose HMBT may be undertaken.",
   "Not borderline.",
   "Do not treat on a borderline trace alone; consider glucose test or longer sampling.",
   "AGIP 2019 (Interpretation)"
  ],
  [
   "BSG/AGIP: methanogenesis",
   "Lactulose, glucose",
   "CH4 ≥ {agipCh4} ppm",
   "At baseline or any point",
   "Methanogenesis present. AGIP makes no SIBO statement without a concomitant hydrogen rise.",
   "No methanogenesis.",
   "Methane consumes hydrogen, so H2 may be low. Needs a methane-capable analyser.",
   "AGIP 2019 (Interpretation)"
  ],
  [
   "BSG/AGIP: carbohydrate malabsorption",
   "Lactose 25 g, fructose 25 g (≈300 mL water)",
   "H2 or CH4 rise ≥ {carbRise} ppm",
   "Any time; study at least 3 h",
   "Malabsorption of the sugar, in the absence of SIBO.",
   "No malabsorption by breath gas.",
   "Assess SIBO first (SIBO causes false-positive malabsorption results). Provoked symptoms needed to call intolerance.",
   "AGIP 2019"
  ],
  [
   "BSG/AGIP: sampling and duration",
   "All substrates",
   "Sample at least every {maxInterval} min for the first {agipWindow} min; ≥ {minDuration} min",
   "SIBO: at least 2 h until large-bowel rise or 3 h",
   "Adequate to capture early and late peaks.",
   "Early peak or late rise may be missed: interpret negatives cautiously.",
   "AGIP states 15 min intervals for the first 90 min; European guidance allows 15–30 min.",
   "AGIP 2019 (Performance)"
  ],
  [
   "BSG/AGIP: symptom recording",
   "All substrates",
   "Rise ≥ {symptomRise} points on 0–10 scale (author-proposed trigger)",
   "Baseline before substrate, then each sample",
   "Symptoms tracked against baseline: concordance supports clinical relevance.",
   "No clear provocation: positive trace may be less clinically relevant.",
   "AGIP requires recording on a 0–10 visual analogue scale; the 2-point trigger is author-proposed [C].",
   "AGIP 2019 (Performance)"
  ],
  [
   "BSG/AGIP: substrate choice",
   "SIBO testing",
   "Lactulose 10 g in 300 mL; glucose 75 g in 300 mL",
   "Not applicable",
   "Lactulose assesses the whole small bowel to caecum; glucose preferred first-line in partial small-bowel resection, gastroparesis or bariatric surgery, and when lactulose is equivocal.",
   "Not applicable.",
   "Glucose is absorbed proximally, so it may miss distal overgrowth but is highly sensitive when positive. Ready-to-drink 75 g glucose pouches may be used.",
   "AGIP 2019 (Performance)"
  ],
  [
   "BSG/AGIP: preparation",
   "All substrates",
   "Antibiotics 4 wk; colonoscopy/full cleansing 1 wk; laxatives and motility drugs 1 wk; probiotics 1 wk; fermentable food avoided 24 h; 12 h fast",
   "Before test",
   "Preparation met: results interpretable.",
   "Not met: rebook or interpret with explicit caution.",
   "AGIP: PPIs, no clear guidance; testing may proceed on PPI. Probiotic advice described as unclear.",
   "AGIP 2019 (Preparation)"
  ],
  [
   "NAC/ACG: SIBO (hydrogen)",
   "Lactulose, glucose",
   "H2 rise ≥ {nacRise} ppm above baseline",
   "by {nacWindow} min",
   "Hydrogen-pattern overgrowth supported. With lactulose, also consistent with rapid transit.",
   "No hydrogen SIBO by this criterion; does not exclude methane, non-producers or distal overgrowth with glucose.",
   "Rise after the window is colonic. 10 g vs 16 g lactulose changed positivity (42% vs 53%).",
   "North American Consensus 2017; ACG 2020 (conditional, very low quality)"
  ],
  [
   "NAC/ACG: IMO (methane)",
   "Lactulose, glucose",
   "CH4 ≥ {ch4} ppm (absolute)",
   "Any time",
   "Intestinal methanogen overgrowth pattern, typically with constipation. Site cannot be determined.",
   "No methane overgrowth.",
   "Requires methane-capable analyser.",
   "NAC / ACG 2020"
  ],
  [
   "Ledochowski parameters",
   "Lactulose",
   "H2 rise ≥ {ledRise} ppm",
   "within {ledWindow} min",
   "Early rise in the first hour: equivocal on its own; accepted by some UK centres (see AGIP alternative criterion).",
   "No early rise; a later rise meeting the main criterion is more likely colonic or distal.",
   "Primary 2008 paper not retrieved [V]; in a 2022 cohort 84 vs 113 of 200 positive vs NAC. Not defined for glucose.",
   "Dig Dis Sci 2022 cohort [V]; named in AGIP 2019"
  ],
  [
   "European: early hydrogen rise (SIBO)",
   "Glucose (NAC window); lactulose (early window)",
   "H2 rise ≥ {euRise} ppm",
   "Glucose: by {nacWindow} min. Lactulose: first {euWindow} min",
   "Relevant rise before substrate reaches caecum: supports small-bowel fermentation. Early lactulose peak also suggests rapid transit.",
   "No early rise: SIBO less likely by this criterion.",
   "Most used cut-off 10–12 ppm: exact value [V]. 30-minute sampling can miss early peak. Scintigraphic transit measurement improves specificity.",
   "European guideline 2022 (Hammer et al.)"
  ],
  [
   "European / NAC: carbohydrate malabsorption",
   "Lactose, fructose",
   "H2 or CH4 rise ≥ {carbRise} ppm",
   "Any single time point (lactose: after 60 min typical)",
   "Maldigestion or malabsorption of the test sugar; symptoms needed to call intolerance.",
   "No detectable malabsorption by breath gas; non-producers can be falsely negative (measure CH4).",
   "SIBO inflates these tests. FoodMarble study used 25 ppm (≈3.0 AU) for lactose [V]. Two-fold rise rule if baseline ≥10 ppm [V].",
   "European 2022; NAC 2017"
  ],
  [
   "Local laboratory criterion",
   "Lactulose, glucose",
   "H2 rise ≥ {localRise} ppm",
   "by {localWindow} min",
   "Meets your accredited laboratory definition: report alongside the other criteria.",
   "Does not meet local definition.",
   "Set to the accredited local criterion.",
   "Local policy"
  ],
  [
   "Sample quality (CO2)",
   "Breath samples",
   "Reference CO2 {co2Ref}%; minimum {co2Min}%",
   "Each sample",
   "End-expiratory sample: readings reliable; H2 corrected by reference CO2 / sample CO2.",
   "Low CO2: dead-space or room-air dilution can under-read gases.",
   "Reference CO2 5% vs 5.5% varies between sources [V].",
   "BMJ Open Gastro 2021 discussion [V]"
  ],
  [
   "Device range",
   "Hand-held analysers",
   "Readings below {handheldMax} ppm",
   "Each sample",
   "Peak captured.",
   "Reading at ceiling: peak truncated; AU scores are not ppm.",
   "AIRE: 10 AU maximum; 26% of readings at maximum in a lactose study.",
   "Nutrients 2019 validation"
  ]
 ],
 "patterns": [
  [
   "+",
   "−",
   "+",
   "+",
   "POSITIVE",
   "Early, strong hydrogen rise: proximal fermentation or rapid transit. Highest concordance.",
   "Correlate with predisposing factors and symptoms; treat cause plus antibiotic if symptoms compatible; consider glucose or transit assessment if surgery or fast transit.",
   "Higher"
  ],
  [
   "+",
   "−",
   "+",
   "−",
   "POSITIVE (alt) or POSITIVE",
   "Hydrogen rise within 90 min with early-hour rise but no very early peak: probable small-bowel or early colonic fermentation.",
   "Interpret with symptoms; antibiotic trial reasonable if pre-test probability high.",
   "Moderate. Typical of the calculator example trace."
  ],
  [
   "+",
   "−",
   "−",
   "−",
   "BORDERLINE",
   "Rise ≥20 ppm only between 60 and 90 min: borderline per AGIP; often colonic or slow-transit contribution.",
   "Clinical judgement or MDT; consider glucose HMBT or longer sampling before treating.",
   "Low–moderate"
  ],
  [
   "−",
   "−",
   "+",
   "±",
   "POSITIVE (alt) at centres using ≥10/60; else negative",
   "Early rise below main magnitude: equivocal.",
   "Check baseline, preparation and dose; repeat on a different platform if management hinges on it.",
   "Low. Ledochowski-only positives are unvalidated."
  ],
  [
   "−",
   "−",
   "−",
   "−",
   "negative",
   "No hydrogen or methane criterion met.",
   "If flat trace: non-producer or H2S producer possible; consider glucose test, clinical diagnosis and mimic screen.",
   "Moderate (method-limited). Does not exclude overgrowth in non-producers or distal bowel."
  ],
  [
   "−",
   "+",
   "±",
   "±",
   "Methanogenesis; no SIBO comment without H2 rise",
   "Methane-predominant pattern (IMO).",
   "Constipation-oriented assessment; combination antimicrobial per local practice; prokinetic and cause review.",
   "Moderate. H2 may be suppressed by methanogens."
  ],
  [
   "+",
   "+",
   "±",
   "±",
   "POSITIVE with methanogenesis",
   "Mixed hydrogen and methane overgrowth pattern.",
   "Consider combination regimen; investigate drivers (stasis, surgery, PPI/opioid); retest only if it will change management.",
   "Moderate"
  ],
  [
   "Any",
   "Any",
   "Any",
   "Any",
   "Any",
   "Baseline above AGIP/NAC limit, preparation failure, device saturation or CO2 failure.",
   "Repeat after correcting the fault before acting on the result.",
   "Invalid or low. See pitfall flags on the Interpret a test page."
  ]
 ],
 "frameworks": [
  [
   "Item",
   "BSG / AGIP (UK)",
   "North American Consensus 2017 / ACG 2020",
   "Ledochowski parameters",
   "European 2022 (EAGEN/ESNM/ESPGHAN)"
  ],
  [
   "Status",
   "Best-practice statement / standardised protocol (not a full guideline); BSG hosts",
   "Consensus (28 statements) and conditional-recommendation guideline",
   "Interpretation parameters used in published cohorts; primary source not retrieved [V]",
   "Delphi consensus, 88 statements, 44 experts, 18 countries"
  ],
  [
   "SIBO substrate",
   "Lactulose 10 g in 300 mL first line; glucose 75 g in 300 mL as alternative (equivocal lactulose; first line in partial small-bowel resection, gastroparesis, bariatric surgery)",
   "Lactulose 10 g or glucose 75 g",
   "Lactulose (as applied)",
   "Glucose 50 g in 250 mL (lactulose has confounders)"
  ],
  [
   "H2 positivity",
   "Rise ≥20 ppm within first 90 min normally positive; some centres use ≥10 ppm within 60 min; rises 60–90 min borderline (clinical judgement/MDT, consider glucose HMBT); baseline below 10 ppm",
   "Rise ≥20 ppm above baseline within 90 min",
   "Rise ≥10 ppm within 60 min of lactulose",
   "Early rise before substrate reaches caecum; most used cut-off 10–12 ppm; early peak in first 30 min suggestive"
  ],
  [
   "Methane",
   "CH4 ≥10 ppm at baseline or any time = methanogenesis; no SIBO comment without a concomitant H2 rise",
   "CH4 ≥10 ppm any time (IMO)",
   "CH4 rise ≥20 ppm used for malabsorption tests in the cohort",
   "Measure both gases; CH4 ≥10 ppm [V]"
  ],
  [
   "Carbohydrate malabsorption",
   "Lactose or fructose 25 g in about 300 mL; rise ≥20 ppm (H2 or CH4) at any time in the absence of SIBO; at least 3 h; assess SIBO first",
   "Exclude SIBO first; ≥20 ppm rise",
   ">20 ppm H2 or CH4 rise any time (cohort definition)",
   "≥20 ppm rise at a single time point; lactose positive if ≥20 ppm after 60 min"
  ],
  [
   "Sampling",
   "At least every 15 min for first 90 min; at least 2 h until large-bowel rise or 3 h; baseline symptoms then 0–10 scale",
   "Every 15–20 min for ≥2 h (consensus practice [C])",
   "Not specified here",
   "Every 15–30 min"
  ],
  [
   "Transit",
   "Time to large-bowel rise should not be used to estimate small-bowel transit",
   "Acknowledged",
   "Not addressed",
   "Highlights transit; combined OCTT scintigraphy improves specificity; 5 ppm cut-off with combined technique"
  ],
  [
   "Typical pitfall",
   "Assuming a protocol document is a diagnostic standard",
   "Applying 20 ppm/90 min to every substrate and device",
   "Short window may call fewer positives than NAC (84 vs 113 of 200 on 10 g lactulose)",
   "Wide 10–12 ppm range and low-evidence thresholds"
  ]
 ],
 "kits": [
  [
   "Attribute",
   "Hospital benchtop (e.g. QuinTron BreathTracker)",
   "Hand-held clinic analyser (e.g. Bedfont GastroCH4ECK)",
   "Mail-in home kit (lab analysed)",
   "App-connected personal device (e.g. FoodMarble AIRE)"
  ],
  [
   "Gases and readout",
   "H2, often CH4 and CO2 in ppm / %; CO2-corrected H2 available",
   "H2 and CH4 in ppm [V]",
   "H2 ± CH4 reported by lab in ppm",
   "H2 (AIRE) or H2+CH4 (AIRE 2) as 0–10 “score” in arbitrary units, not ppm"
  ],
  [
   "Sample collection",
   "Syringe/bag alveolar sample, clinic-supervised",
   "Direct exhalation into device [V]",
   "Patient-collected sample tubes posted to lab; storage and transit variables [C]",
   "Patient exhales into device, 3-second breath hold; app guides timing"
  ],
  [
   "CO2 / sample quality",
   "CO2 measured; correction possible",
   "Varies [V]",
   "Rarely reported",
   "Correction applied by device; end-tidal quality depends on technique"
  ],
  [
   "Upper limit / dynamic range",
   "Wide",
   "Device-specific [V]",
   "Lab analyser range",
   "Saturates: 10 AU maximum; upper limit ≈81 ppm; 26% of readings hit the maximum in a lactose study"
  ],
  [
   "Validation evidence",
   "Reference in many studies; CO2 and H2 agree closely with fast gas chromatography in a laboratory comparison",
   "Used in Dig Dis Sci 2022 cohort analyses",
   "Compared with AIRE: κ = 0.8 in 50 patients",
   "r >0.8 vs BreathTracker for lactose (Nutrients 2019); lab calibration mean absolute error 1.2 ppm (3–50 ppm); company-linked studies, conflicts declared"
  ],
  [
   "Main risks",
   "Access and waiting list",
   "Operator and sampling technique",
   "Timing, adherence, delayed analysis, no clinician at baseline",
   "Truncated peaks; AU not interchangeable with ppm; H2-only model misses methane"
  ],
  [
   "Best use",
   "Reference testing and complex or post-surgical cases",
   "Routine clinic testing",
   "Convenience when physiology capacity limited",
   "Symptom monitoring and carbohydrate malabsorption; use cautiously for SIBO diagnosis"
  ]
 ]
};
