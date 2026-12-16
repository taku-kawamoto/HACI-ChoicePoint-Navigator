## Phase B integrated specification (2026-12-17 JST)
Phase A v1.1 is accepted as a synthetic pilot by the user, with first-use/device/effectiveness tests still outstanding. For the next explicitly authorized Phase B implementation, read [integrated requirements](docs/circle-model/enterprise-v2/PHASE_B_INTEGRATED_REQUIREMENTS.md) and [Phase B handoff](docs/circle-model/enterprise-v2/PHASE_B_CODEX_PROMPT.md). Keep A intact; no real recordings, LLM, data, auth, DB, dispatch, employee ranking or automated placement/RTW decision. This is a specification submission, not authorization to begin coding or publish. Older instructions below remain historical/domain context; current B requirements govern B only.

## Current design direction — Enterprise Case & Reciprocal Development (2026-12-16 JST)

**Next task reference: [enterprise-v2/CODEX_PROMPT.md](docs/circle-model/enterprise-v2/CODEX_PROMPT.md).** The new design supersedes previous visual and scope guidance for Phase A only: numbered Circle, keyword overview, mobile half-circle pages, original enterprise editorial design. Preserve the v1.0 domain/governance contracts and UC-013 autoplay. Phase B is a specified future synthetic case/follow-up system; do not automatically implement it before A review. Phase C live enterprise data/AI/auth/DB/dispatch is not authorized. Prior instructions below are retained for historical/domain context; reuse rates are provenance, not goals.

**Next UX implementation: [PRODUCT_EXPERIENCE_v1.0.md](docs/circle-model/PRODUCT_EXPERIENCE_v1.0.md) and [CODEX_PRODUCT_PASS_PROMPT.md](docs/circle-model/CODEX_PRODUCT_PASS_PROMPT.md). These supersede v0.9 only for first-use product experience and demonstration sequencing; preserve its domain/governance contracts. No new functionality or reuse-rate target.**

# HACI Circle Model — Alter development

This branch is the alternative Circle Model development line. Read `docs/circle-model/README.md`, then **`REQUIREMENTS_v0.9.md`**, **`REUSE_POLICY.md` v2**, and **`CODEX_PROMPT.md`** in that directory.

## Binding correction: UI reference and reuse scope

- The user wants every visible screen and interaction to follow the v0.7 Circle Site created in this conversation: `https://haci-v06-action-preview.dappledlime.chatgpt.site/`. Its fixed source is archived under `docs/circle-model/reference/prototype-v07`, source commit `8c9c7aa76190ac9efb19ca6f81eeddf0151a7365`. Check `SOURCE.json` for file hashes. The URL slug is not the reference version.
- Preserve that light theme, spacing, one-question-at-a-time cards, per-request organization reply, and concentric-circle layout with a central WHY. Extend the same design to language entry, automatic and hands-on modes, organization context, follow-up and the tutorial. The existing v0.8 dark shell, bulk forms and rectangular output layout are not the design authority.
- Reuse means compatible background/domain behavior, not retaining legacy UI. JSX, CSS, layouts, navigation and tutorial presentation can be rebuilt to match the reference. Do not force the interface to fit legacy components.
- Reuse percentages are provenance observations, never optimization goals, minimum thresholds, quality scores or release gates. A lower percentage is acceptable when the requested UI requires rewriting. Record actual background reuse and reasons; do not add measurement work to every minor visual change.
- See `docs/circle-model/intentdiff/2026-12-16-ui-reuse-scope.md` for the recorded mismatch and correction. Append implementation evidence; do not erase the original record.

## Working agreement

- Work on `alter/circle-model` or an explicitly requested child branch. Inspect the current remote head and preserve other contributors' work. Commits and pushes to Alter are authorized. This does not instruct merging into main or overwriting the original v0.7 Site.
- Inspect existing source before adding background logic. Reuse compatible domain, consent, revision, case access, localization and playback control. Add a small adapter or replace incompatible logic when needed, documenting why.
- Main baseline `623156bcb96af3904f5bf6c8e54f79c2bc72ff4b` and the v0.7 prototype are distinct provenance sources. Do not treat the prototype as already integrated into main.
- The prototype is the visual reference and contains known domain defects. Do not copy original requests into confirmed organization commitments or treat filled response fields as proof of fulfillment or execution. Preserve the existing fixes for UC-008, final worker-choice projection and per-observation organization views.
- Keep proposal, purpose agreement, plan approval, sharing consent, delivery reports, observations and the next worker choice distinct. Non-sharing, holding, declining and stopping remain valid outcomes.
- Use fictional data and simulated assistance. No live LLM calls, recordings, persistent database, real dispatch, telemetry or employee assessment is part of this assignment.
- Preserve the 36 case IDs and source limitations. Keep automatic UC-008 and hands-on 36-case coverage distinct. Both modes must use the same new UI.
- Freeze the old mixed UI/background reuse manifest, measurement script and reports as historical evidence. New background-only provenance follows REUSE_POLICY v2; an undefined or unverified rate is null/N/A. Do not compare it with the old 25.90% or game either number.
- Preserve applicable domain/governance tests and verify the new UI acceptance criteria UI-01–14. The archived `.test.cjs` tests are not automatically included by Vitest. Old passing tests or snapshots do not prove the revised UI meets the reference.
- Compare reference and implementation screenshots at the same case, state, color and viewport. Report functional validation and visual/interaction agreement separately. Correctness and accessibility improvements may differ from prototype bugs and must be explained.
- Report specified, implemented, tested, pushed and deployed states separately. Documentation completion is not code completion.

## Instruction precedence

The user's current correction, REQUIREMENTS_v0.9.md and REUSE_POLICY v2 govern UI, reuse scope and acceptance. v0.8 remains the source of retained domain, sharing, revision and follow-up behavior only where it does not conflict. Files in `reference` and earlier prompts are historical evidence, not active instructions to preserve old UI, maximize reuse or publish to main.
