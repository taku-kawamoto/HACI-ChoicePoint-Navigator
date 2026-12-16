# HACI Circle Model — Alter development

This branch is the alternative Circle Model development line. Start with `docs/circle-model/README.md`, then read `REQUIREMENTS_v0.8.md`, `REUSE_POLICY.md`, and `CODEX_PROMPT.md` in that directory.

## Working agreement

- Work on `alter/circle-model` or an explicitly requested child branch. Preserve other contributors' work. This assignment authorizes commits and pushes to the Alter branch; it does not request merging into main or publishing over the existing site.
- Inspect existing source before adding code. Reuse the current domain, consent, revision, localization, demo and test infrastructure where compatible. Record why a new implementation is needed when existing code does not fit.
- Main baseline: `623156bcb96af3904f5bf6c8e54f79c2bc72ff4b`. The independent v0.7 Circle prototype is included under `docs/circle-model/reference/prototype-v07`; its source commit is `8c9c7aa76190ac9efb19ca6f81eeddf0151a7365`. Do not treat the prototype as already integrated into main.
- The prototype contains known audit defects. In particular, never copy an original request into a confirmed organization commitment, and never treat populated response fields as proof of request fulfillment or execution.
- Keep proposal, purpose agreement, plan approval, sharing consent, actual delivery, observations and the worker's next choice distinct. Non-sharing, holding, declining and stopping remain valid outcomes.
- Use fictional data and simulated assistance. No live LLM calls, recordings, persistent database, real dispatch, telemetry or employee assessment is part of this assignment.
- Keep the 36 case IDs and their source limitations. Do not increase reuse percentages by importing unused legacy visualization or leaving duplicate logic active.
- Record code reuse at each completed implementation milestone and the final handoff. Follow `REUSE_POLICY.md`; produce CSV, JSON and Markdown reports tied to exact source and target versions. Before implementation, all usage percentages remain null / N/A.
- Existing tests are not a substitute for new acceptance cases. Preserve applicable domain and governance tests; add meaningful checks for the specified new transitions and the observed UC-008 defect. The archived `.test.cjs` tests are not automatically included by the current Vitest configuration.
- Report implemented, tested, pushed and deployed states separately. A plan, archived snapshot, passing old test or high reuse percentage is not implementation evidence.

## Instruction precedence within this branch

The user's current request and this revised Circle Model specification govern this work. Earlier portfolio or v0.7 handoff documents may mention publishing to main; those instructions are historical context and are not the delivery scope of this Alter assignment. Requirements may be refined by explicit user instructions without asking for the same authorization again.
