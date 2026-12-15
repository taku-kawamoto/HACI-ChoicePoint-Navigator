# Validation

## Acceptance results

The local verification environment used Node.js 24, TypeScript 5.9, Vitest 5 and Chrome on macOS. The public CI runs the dependency lock, tests, build and Chromium against the built bundle. The original research fixtures were evaluated locally from the private working copy.

| Coverage | Verification |
| --- | --- |
| T01–T08 | Fixed coverage, missing and zero stages, version/evidence and claim-kind gates, invalid inputs, ordinal tie handling, rank-reversal example, comparison constraints |
| T09–T13 | Mandatory resource/constraint gate, conflicts and unknowns, authorized same-version approval, revision and withdrawal |
| T14–T16 | Domain projections, plus browser checks for role changes, consent and purpose/version mismatch, and actual JSON/Markdown downloads |
| T17 | 34 source sentences checked via the mock adapter against corrected expectations, plus independent public fixtures and browser tests for editing and explicit confirmation |
| T18 | Invalid or incomplete coordinates suppressed, with a 3×5 ordinal fallback tested in the domain layer and in Chromium with WebGL disabled |
| Archived hand calculations | 12/12 verified against the original expected values in TypeScript: 10 axis cases and 2 GAS cases. M3 is covered independently by T09–T13. |

In the archived replay, CASE-07 exercises the historical positive-weight-only guard. The current domain's nonnegative-weight policy is tested independently with a nonzero total. The numerical GAS outputs 54.0161 and 37.9517 are research checks. The visualization does not use GAS.

The private annotated material preserves all 34 original sentences, with full SHA-256 bindings, Unicode code-point ranges and axis-specific evidence authority. Its comparison with the deterministic mock establishes fixture agreement. General-purpose NLP accuracy was outside the test.

Reproduce the public checks with `npm ci`, `npm test`, `npm run build`, and `npm run test:e2e` after installing the Playwright Chromium build. Where the authorized research working copy is available, set `HACI_RESEARCH_ROOT` to its research directory to include the archived arithmetic cases and original-sentence checks. The public run reports 73 passed tests and three skipped placeholders across two private suites.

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
