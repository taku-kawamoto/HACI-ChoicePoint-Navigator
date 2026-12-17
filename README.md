# HACI — Choice Point Navigator v0.5

[Open the web demo](https://taku-kawamoto.github.io/HACI-ChoicePoint-Navigator/) · [日本語 README](README_JA.md) · [English concept](docs/HACI_Concept_Overview_EN.md) · [日本語の構想](docs/HACI_Concept_Overview_JA.md) · [Three-minute walkthrough](docs/demo.md)

**Enterprise v2.4** · [Try HACI Circle without signing in](https://weave-circle-v24-review.dappledlime.chatgpt.site/app/?model=enterprise) · [Screenshots and validation](docs/circle-model/reports/external-review-2026-12-17/README.md)

## Executive summary

HACI explores how an occupational health consultation can lead to a concrete workplace adjustment and a later decision with the worker. Occupational health nurses already consult, coordinate and evaluate support. The research question is which conditions allow a department to deliver what it agreed to and how the worker can decide what to do next.

Betty Neuman’s Systems Model informs how the proposal considers the worker, relationships and workplace conditions together. The proposed AI follow-up compares commitments with delivery and organizes questions for review. Workers who choose development support can connect a learning goal to paid time and resources. The prototype brings these ideas into a fictional decision path and displays the conditions, approvals and sharing choices it can verify. [Research background and proposed evaluation](docs/why.md#english)

## What the demo implements

- Choose Japanese or English, read **WHY / HOW / WHAT**, then try one representative monthly-reporting case. The four-pane tutorial guides **purpose → action → verified result** and supports pausing, reopening and switching to hands-on. The guided and hands-on sessions keep separate state.
- Check priorities and evidence, confirm resources and constraints, and decide whether to approve the same plan revision on both sides. Optional support and the worker’s purpose-limited sharing choice are separate. The viewer can proceed after holding, declining or withholding sharing.
- Review the active case, session and revision in the Golden Circle recap. Later fictional observations and real-world effects do not enter the current result.
- Browse **36 fictional candidate explanations**, all with a first-pass source check. **0** meet the full case gate and **0** have plot-ready coordinates. Each explanation states why plotting is on hold. The original three-role sandbox retains its evidence-gated 3D proxy and non-WebGL table.
- Finish by reviewing why follow-up matters. The worker may have completed a step even when the department has not delivered the promised learning time. The demo shows what each party can review and describes a future four-condition study. [Case gallery and source mapping](docs/case-gallery.md) · [Bilingual before/after images and provenance](public/comparisons/manifest.json)

## Run locally

Use Node.js 24 as in CI, or Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

Open the address printed by Vite. The running demo uses local assets and fictional data. It needs no API credentials.

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

## Scope and verification

The demo uses simulated AI and uncalibrated indices. The role preview demonstrates sharing rules inside a browser. The research scenario concerns optional, non-clinical development planning. Health consultation, recording, speech analysis, new free-text input, live LLMs, production authentication and authorization, telemetry, persistence, employment assessment and payroll are outside this release. Workplace effects and first-time human comprehension (AT-10) remain unverified. [Architecture](docs/architecture.md) · [Validation and limits](docs/validation.md)
