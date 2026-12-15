# Validation

## v0.5 WHY demo

### Verified locally on 15 December 2026 JST

| Check | Local result |
| --- | --- |
| `npm test` with public inputs | 99 passed, three private-fixture tests skipped |
| `HACI_RESEARCH_ROOT=<authorized-working-research-dir> npm test` | 113 passed, including the archived numerical and annotated-sentence fixtures |
| `npm run build` after capture | TypeScript and Vite passed. The existing separately loaded Three.js chunk still triggers the size advisory. |
| `npm run test:e2e` against the final production preview | 32 passed in 2.8 minutes. All 25 prior scenarios and seven v0.5 scenarios ran. Separate smoke checks passed in Japanese at 1380 px and English at 390 px. |
| Targeted Chromium probes | Four keyboard step targets at 390 px and hands-on Escape after focus dropped passed. All 36 candidate details opened in Japanese on desktop and in English at mobile width. |
| v0.5 comparison capture | 18 pairs, nine per language, recorded from 22:36:49 through 22:37:08 JST. All 36 PNG hashes match the manifest and the final build copy. |

The recorder used entry-bundle SHA-256 `e122322da7095b6fc14791a883317f3fc82205a2709f637d490e98c0cdb8e197` and recorded the matching HTML, each action, and each capture’s timestamp, locale, viewport, target and image hash. The four JA/EN role-preview PNGs were recaptured and byte-identical to their prior versions, so Git shows only their new provenance. [Comparison pairs](demo.md#主要な操作前後--four-recorded-decisions) · [Capture manifest](../public/comparisons/manifest.json)

The first integrated browser run identified a mobile guide overlay that covered a target and an Escape shortcut that missed focus after a control disappeared. The targeted checks above were repeated after fixing both issues. The public Pages workflow uses the public test configuration. Private fixtures were verified in a separate local run and remain outside the public tree. [GitHub Pages runs](https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator/actions/workflows/pages.yml)

### Acceptance coverage

| Requirement | Verification target |
| --- | --- |
| WD-01–WD-03 | Bilingual three-choice entry, both modes, the four-pane tutorial, playback and reopen controls, keyboard, 390 px and reduced motion. The main journey uses fixed choices, fictional conversations and local assets. |
| WD-04 and WD-08 | The representative action and the resulting case/session/revision agree. Hold, decline, missing resources, withdrawn permission and no sharing stay visible. An independent fictional follow-up example retains the department’s delivery gap. |
| WD-05 | Priority and question, resource eligibility, one-sided versus two-sided approval, and recipient/purpose-scoped sharing are shown in live state and in actual JA/EN screenshots. The capture manifest links each image to the built app and capture context. |
| WD-06 and WD-07 | The handoff’s 36 stable candidate IDs and source links are mapped to the public gallery. All 36 have explanation data and first-pass primary-source checks. Full-case approvals and plot readiness are both 0. Existing coverage and WebGL fallback tests still cover the three demo scenarios. [Crosswalk](case-gallery.md) |
| WD-09 | The bilingual content distinguishes existing research, a design hypothesis, fictional records, observed UI state and the unrun four-condition study. [Background and evaluation](why.md) |
| WD-10 | The tested revision, test counts, capture manifest, CI and Pages runs, and public browser confirmation are reported separately from v0.4 history. |

### Human and field verification

- **AT-10 — first-time human understanding: not run.** Browser automation checks whether controls and expected state work. It cannot establish whether a first-time visitor understands the WHY.
- A human session would ask the visitor to explain the purpose, the unconfirmed learning-time gate, same-revision approval, recipient limits, missing coordinates, the difference between planning and fictional observations, choices to decline or withdraw, and the value of follow-up. Record path, language, answers and misunderstandings.
- The four-condition evaluation and the 30-day verified departmental delivery rate are future research. No real-world learning, wellbeing, workload or operational effect was measured for this release. [Future evaluation](why.md#future-evaluation)

## Reader-paced tutorial — 15 December 2026

The tutorial now explains the four panes and follows **purpose → action → verified result**. Its default mode waits before the primary action and again after its result. Continuous autoplay remains an explicit choice. The tested implementation is [`f72eb70`](https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator/commit/f72eb70d848d4d9765a43648ad22d09250b33d2a).

| Check | Verified result |
| --- | --- |
| [Public GitHub Actions run](https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator/actions/runs/49485873174) | Successful |
| Unit, domain and playback tests | 89 passed; three private-fixture cases skipped |
| Production build | TypeScript and Vite passed |
| Chromium browser tests | 25 passed: all 20 existing scenarios and five new tutorial scenarios |
| First-time human comprehension, AT-10 | Not run; remains a separate human check |

The new browser scenarios verify Japanese and English pane explanations, explicit action and result gates, actual question/sample/approval changes, language and Escape behavior, previous-step reconstruction, mode re-entry, 390 px keyboard use, non-overlapping targets and popups, and image-error recovery. The initial candidate exposed a mobile comparison-image layout regression; the corrected run above verifies that the images stack vertically again. Existing assertions were retained; the old autoplay tests now explicitly select autoplay at entry.

The 36 recorded comparison images and their capture provenance are preserved. They document the synthetic hands-on case; the current tutorial verifies its live UI result separately. No private research fixtures were available in this workspace, and the historical private-fixture results below were not rerun for this change. The Pages workflow checks the public tests and production build again before deployment. [Tutorial requirements](tutorial.md)

## v0.4 acceptance results

The public GitHub Actions workflow installs from the lockfile, runs the public tests, builds the app and runs Chromium against that build. The separate local run evaluates the original research fixtures from the authorized private working copy. The local verification environment used Node.js 24, TypeScript 5.9, Vitest 5 and Chrome on macOS.

| Verification of the audited commit `1c4d6e1` | Result |
| --- | --- |
| [Public GitHub Actions run](https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator/actions/runs/49475387017) | 83 passing unit and domain tests, three private-fixture skips, 20 passing browser tests, successful build and Pages deployment |
| [Local run with authorized research fixtures](acceptance-report.md#reproduction-and-results) | 97 passing tests, including 12 archived numerical cases and 34 corrected original-sentence cases |
| [AT-10 human comprehension](acceptance-report.md#acceptance-coverage) | Not run. A human first-time visitor session is still pending. |

### Local verification after the audit fix

| Command | Verified result |
| --- | --- |
| `npm test` (public configuration) | 86 passed and three private-fixture cases skipped |
| `HACI_RESEARCH_ROOT=<authorized-working-research-dir> npm test` | 100 passed, including the 12 archived numerical cases and verification of the 34 corrected original sentences |
| `npm run build` | TypeScript and Vite production build succeeded |
| `npm run test:e2e` | All 20 browser tests passed against the corrected production build |

Deployment runs for the follow-up and subsequent commits are listed in the [GitHub Pages workflow](https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator/actions/workflows/pages.yml).

### Test coverage

| Coverage | Verification |
| --- | --- |
| T01–T08 | Fixed coverage, missing and zero stages, version/evidence and claim-kind gates, invalid inputs, ordinal tie handling, rank-reversal example, comparison constraints |
| T09–T13 | Mandatory resource/constraint gate, conflicts and unknowns, authorized same-version approval, revision and withdrawal |
| T14–T16 | Domain projections, plus browser checks for role changes, consent and purpose/version mismatch, and actual JSON/Markdown downloads |
| T17 | 34 source sentences checked via the mock adapter against corrected expectations, plus independent public fixtures and browser tests for editing and explicit confirmation |
| T18 | Invalid or incomplete coordinates suppressed, with a 3×5 ordinal fallback tested in the domain layer and in Chromium with WebGL disabled |
| Archived hand calculations | 12/12 verified against the original expected values in TypeScript: 10 axis cases and 2 GAS cases. M3 is covered independently by T09–T13. |
| AT-01–AT-05, AT-07–AT-09 | Japanese and English entry, both modes, guided playback and recovery, state separation, evidence and approval, 390 px layout, keyboard, reduced motion, WebGL fallback, subpath assets, and existing regressions |
| AT-06 | Role-scoped consent, withdrawal, selection and purpose checks, and actual JSON/Markdown downloads in hands-on mode |
| AT-10 | Human first-time visitor comprehension. Automated browser checks cover whether the controls and expected states work. |

In the archived replay, CASE-07 exercises the historical positive-weight-only guard. The current domain's nonnegative-weight policy is tested independently with a nonzero total. The numerical GAS outputs 54.0161 and 37.9517 are research checks. The visualization does not use GAS.

The private annotated material preserves all 34 original sentences, with full SHA-256 bindings, Unicode code-point ranges and axis-specific evidence authority. Its comparison with the deterministic mock establishes fixture agreement. General-purpose NLP accuracy was outside the test.

Reproduce the public checks with `npm ci`, `npm test`, `npm run build`, and `npm run test:e2e` after installing the Playwright Chromium build. Where the authorized research working copy is available, set `HACI_RESEARCH_ROOT` to its research directory to include the archived arithmetic cases and original-sentence checks. The public workflow omits the private inputs, so the three private-fixture test cases are reported as skips.

## Audit follow-up: Organizational After evidence

Before the fix, the new regression tests reproduced the missing first Z item in HRBP and organizational development. With the fix, Organizational After attributes planned Z stages below 3 to a department proposal with an authorized organization reviewer.

| Profession | Expected and verified Z stages | Z coverage |
| --- | --- | --- |
| Occupational health nurse | 3, 3, 3 | 3/3 |
| HR business partner | 2, 3, 4 | 3/3 |
| Organizational development | 2, 3, 4 | 3/3 |

Y still requires the worker's own confirmation. Z stages from 3 onward still require resource evidence verified by an authorized organization reviewer. All axes must have 100% eligible coverage for a 3D coordinate.

## Source and licensing review

- The working archive separates the legal provisions for information handling, confidentiality, stress-check disclosure and health education, and uses the current terminology for the nursing-law confidentiality penalty. The demo's restriction to synthetic non-clinical data is a product decision. [Industrial Safety and Health Act](https://www.mhlw.go.jp/web/t_doc?dataId=74001000) · [Public Health Nurses, Midwives and Nurses Act](https://www.mhlw.go.jp/web/t_doc?dataId=80078000) · [MHLW handling guideline](https://www.mhlw.go.jp/content/000922318.pdf)
- The 2020 ACL paper concerns claim provenance. SkillSpan concerns extraction from English job postings. The articles have CC BY 4.0 terms. Dataset and third-party rights are separate, and no dataset is bundled. These references do not establish Japanese interview scoring validity. [Claim provenance paper](https://aclanthology.org/2020.acl-main.406/) · [SkillSpan](https://aclanthology.org/2022.naacl-main.366/) · [ACL terms](https://aclanthology.org/faq/copyright/)
- The occupational-health nursing studies from 2019, 2021 and 2023 address distinct instruments or questions. Article access terms do not establish permission to republish scale items. HACI uses its own synthetic anchors and does not reproduce those items. [2019 scale development](https://doi.org/10.32271/jaohn.6.1_1) · [2021 content validity](https://doi.org/10.32271/jaohn.8.1_11) · [2023 Delphi study](https://doi.org/10.32271/jaohn.10.2_23) · [J-STAGE terms](https://www.jstage.jst.go.jp/static/pages/TermsAndPolicies/ForIndividuals/-char/ja)
- The concept's nursing-theory reference is conceptual. The application reproduces no book passages or figures. [Newman book record](https://ndlsearch.ndl.go.jp/en/books/R100000136-I1970586434858985101) · [Pattern recognition discussion](https://journals.sagepub.com/doi/10.1177/089431849000300109)

The corrected working inventory resolves 29 legacy IDs into 59 individual source records. Three relevant primary texts, five primary metadata or abstract records, and one bibliographic record were checked within defined limits. Fifty source candidates remain unverified. The archive and original handoff are private.

## Unestablished or outside scope

- Construct calibration, agreement between human reviewers in practice, statistical equivalence across job roles, real-world AI effects, clinical validity, legal compliance and commercial viability.
- Real employee data, production identity and authorization, database persistence, incident response, telemetry, pay, appraisal and learning from employee records.
- The Three.js portion is separately loaded. Vite reports its minified chunk above the default size advisory. The built-in accessible comparison remains available without WebGL2.
