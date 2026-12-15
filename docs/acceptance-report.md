# Acceptance report

## v0.5 WHY demo — 15 December 2026

The implementation starts from the latest reviewed v0.4 main revision, [`72b84bf`](https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator/commit/72b84bf6e37d57f4b9e7735ab34685011a248697). Its established suite is the baseline of 89 passing unit, domain and playback tests, three private-fixture skips and 25 passing Chromium scenarios. The baseline belongs to the reader-paced tutorial update. [Baseline verification](validation.md#reader-paced-tutorial--15-december-2026)

| ID | Where to verify v0.5 |
| --- | --- |
| WD-01–WD-02 | Start from a fresh page in Japanese and English and complete the WHY → case → recap → gallery → follow-up path with the predefined controls. The E2E journey checks same-origin GET traffic and reaches the end without the visitor providing personal data. Scope review covers the absence of microphone and speech-analysis features. |
| WD-03 | Observe the four-pane purpose/action/result prompts on desktop and at 390 px. Exercise Escape, reopen, step controls, keyboard focus and reduced motion. |
| WD-04 | Open the fixed representative dialogue and compare the follow-up explanation with the current session. Hold and non-sharing can proceed to recap. |
| WD-05 | Compare live changes with the recorded bilingual pairs for priority, resource feasibility, approval and sharing. Run the asset checks for timestamp, case/mode, action, viewport, entry-bundle SHA-256 and 36 PNG hashes. [Comparison pairs](demo.md#主要な操作前後--four-recorded-decisions) · [Manifest](../public/comparisons/manifest.json) |
| WD-06–WD-07 | Check all 36 stable candidate IDs against the sanitized handoff mapping and confirm their first-pass review and explanation content. Zero candidates pass the full case gate and zero are plot ready. The existing representative 3D and fallback logic remains tested. [Crosswalk](case-gallery.md) |
| WD-08 | Compare the current case/session/revision and inspect pending, held, rejected, revised and withdrawn states, scoped sharing, a support-driven revision and guided/hands-on separation. Confirm that the final fictional example preserves the difference between the worker’s effort and missing departmental time. |
| WD-09 | Read the research basis and future study, then verify the unmeasured effects and the 30-day denominator in English and Japanese. [Background and future research](why.md) |
| WD-10 | Use the v0.5 validation record for local results and Pages confirmation. The GitHub workflow runs tests, build and E2E before deploying. [Validation](validation.md#v05-why-demo) · [Pages workflow](https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator/actions/workflows/pages.yml) |

**AT-10: not run.** No first-time human participant took part in this verification. Automated checks cover operating the interface and seeing the intended state, while the human check asks whether someone can explain the WHY and the meaning of the choices. The proposed four-condition study and workplace effects are untested. [Questions for a future human session](validation.md#human-and-field-verification)

# v0.4 acceptance report

The later reader-paced tutorial and its 25 passing browser scenarios are recorded in [the tutorial verification update](validation.md#reader-paced-tutorial--15-december-2026). The following sections preserve the original v0.4 release and v0.3 acceptance history.

The owner requested implementation and replacement of the existing Pages deployment in the same repository on 15 December 2026 JST. The requirements and seven v0.3 comparison images were reviewed. The specification's baseline was `999044c`. The release branch starts at `ae77b50`, which preserves four later documentation commits. No source changes were present between those commits.

## Acceptance coverage

| ID | Evidence |
| --- | --- |
| AT-01 | The language page is first on a new tab and after reload. Japanese and English enter both modes only after explicit selection. The return control leads back to language selection. |
| AT-02 | The same workspace handlers perform D1–D6. Browser checks exercise nine checkpoints in each language, locate the pointer and check its target, observe live state changes, and measure the comparison hold. |
| AT-03 | Browser and deterministic scheduler tests exercise pause, Escape, resume, earlier and later steps, repeated controls, language changes, restart, and exit. Pending actions and scrolling are cancelled. An action committed before a pause is not repeated. |
| AT-04 | Entering hands-on after the guided approval and consent leaves the hands-on session separate. A hands-on plan changed before switching modes is restored on return. |
| AT-05 | Browser checks exercise question reordering, candidate and confirmation states, unregistered or edited replies, and ready, missing, and conflicting conditions. Domain checks verify current revision and actor authority. |
| AT-06 | Domain and browser tests cover recipient, purpose, selected fields, missing or stale consent, withdrawal, role projection, and actual downloads from hands-on. The Personal AI view excludes non-portable department resources. The guide does not invoke export. |
| AT-07 | Actual screenshots, alt text, display dimensions, and provenance hashes are in [the comparison manifest](../public/comparisons/manifest.json). Target and image failure tests check the visible error and retry. The role guide distinguishes an observable UI change, a fictional observation, and a future evaluation. |
| AT-08 | Browser tests exercise the 390 px layout, keyboard controls, reduced motion and no WebGL. A subpath fixture checks actual asset requests. Both guided browser sessions made zero third-party app requests. |
| AT-09 | Before UI integration the existing private-inclusive Vitest baseline passed 87 tests and the existing browser suite passed seven scenarios. After integration the same private fixtures and existing browsers are exercised alongside the new tests. |
| AT-10 | **Not run.** No independent first-time human participant was available in this work session. Automated Chrome actions do not assess comprehension. A future observer can ask who must approve, what HR can see with manager-only consent, and how a plan differs from an observation. |

## Reproduction and results

Environment: macOS with Node.js 24.22.2, npm 11.19.1 and Chrome 159.0.8154.59.

| Command | Final local result |
| --- | --- |
| `npm test` | Exit 0. 83 passed and three private placeholders skipped. |
| `HACI_RESEARCH_ROOT=<authorized-working-research-dir> npm test` | Exit 0. 97 passed, including the archived 12 numerical cases and the corrected 34-sentence corpus. |
| `npm run build` | Exit 0. TypeScript and Vite production build passed. The existing Three.js chunk triggered Vite's size advisory. |
| `HACI_CHROME=<Chrome executable> npm run test:e2e` | Exit 0. 20 passed against the built preview, including all seven existing automated browser scenarios and 13 v0.4 scenarios. |
| `HACI_CHROME=<Chrome executable> node --experimental-strip-types scripts/capture-v04.mjs` | Exit 0. Re-recorded 18 before/after pairs. The 36 PNG hashes and recorded entry-bundle hash were checked against the final build. |

The nine matched pairs per language include the seven comparison topics from v0.3, plus explicit candidate confirmation and the work-hours conflict. The manifest identifies the production entry bundle used for capture and the SHA-256 of each PNG. Each pair uses the same case and viewport before and after. The original Drive images and private research artifacts are excluded from the public release.

The app continues to use synthetic non-clinical data, in-memory workspaces and a simulated AI guide. No clinical validity, human comprehension, real-world improvement, or production access-control assurance is established by these checks.

# v0.3 local acceptance run

The unchanged concept overviews were compared byte for byte to their Drive originals. The private handoff's four listed SHA-256 values matched, including the nested research ZIP. The ZIP's CRCs and all 25 original paths were verified before extraction. The corrected private working copy includes a separate mock catalog for exact text matching.

| Local command | Checked output |
| --- | --- |
| `HACI_RESEARCH_ROOT=<working-research-dir> npm test` | Exit 0, 8 test files, 87 tests passed. The exact original 12 math inputs and corrected 34-sentence corpus are included. |
| `npm run build` | Exit 0, strict TypeScript and Vite build. Three.js loads as its own chunk. |
| `npm run test:e2e` with locally installed Chrome | Exit 0, all seven tests passed against the production build served locally, including real downloads, missing WebGL and organization editing. See [validation coverage](validation.md). |

The internal archive includes individual record statuses and a crosswalk. The public tests generate their own synthetic negative-control text. No test publishes or sends a record to a recipient service.
