# HACI — Choice Point Navigator v0.4

**A research prototype for reciprocal development planning.** HACI connects a worker's chosen learning goals with organizational opportunities that have a named owner, resources and a review date. The demo makes it possible to inspect the evidence, identify a feasible assignment, and agree on the same plan revision before sharing selected non-clinical fields.

[Open the web demo](https://taku-kawamoto.github.io/HACI-ChoicePoint-Navigator/) · [English concept overview](docs/HACI_Concept_Overview_EN.md) · [日本語の構想概要](docs/HACI_Concept_Overview_JA.md) · [日本語 README](README_JA.md) · [Three-minute interview demo](docs/demo.md)

Start with Japanese or English, then choose **Watch the AI-guided demo** or **Try it yourself**. The guided mode first explains the four panes. Its default tutorial follows **purpose → operation → verified result**: read the purpose, ask the guide to perform the action, inspect the change, then choose the next step. A spotlight shows the relevant control. Continuous autoplay is also available. Both use a separate fictional session with recorded before/after screens. [Tutorial design](docs/tutorial.md) · [v0.4 acceptance report](docs/acceptance-report.md)

## Executive summary

For employers, the opportunity is to turn a development conversation into a small, reviewable work assignment. For workers, the application preserves their priorities, shows which conditions an organization can provide, and supports a choice of follow-up. The portfolio prototype compares fictional occupational health, HR business partner, and organization development paths for the same worker. The first scenario pairs a worker's goal of learning data analysis with a department's need for a reusable monthly reporting template.

The revised concept overviews preserve the original December 2026 concept and present the published prototype first; links to the original revision are included. They set out potential business value, a future in-house pilot, and longer-term research. The implementation and verification status for this repository is recorded separately. [Validation and limits](docs/validation.md)

## What the demo implements

- Japanese and English research console with priorities, dynamic mock questions, and an evidence inspector.
- X (Learning Capital), Y (Wellbeing Alignment) and Z (Career Opportunity) with ordinal item profiles, an uncalibrated 3D visualization proxy, and an accessible comparison table. Time is a separate timeline.
- Before, Choice Point, Personal and Organizational After, Foothold, Negotiated After, Observed After, and conditional Beyond.
- Two-sided decisions, resource and constraint checks, versioned approval, optional follow-up with six support choices, and consent-scoped JSON and Markdown exports.
- A simulated role preview for the worker, manager, HR, nurse, and two AI support roles, with a separate allowlisted view of the demo data.

## Run locally

Use Node.js 24 as in CI, or Node.js 22.12 or later.

```sh
npm ci
npm test
npm run dev
```

Open the address printed by Vite. First-time installation uses the npm registry. The running demo uses local assets and synthetic data and needs no API credentials. For a production-style local check, run `npm run build` then `npm run preview`.

```sh
npm run build
npx playwright install chromium
npm run test:e2e
```

## Boundaries

**Demo / simulated AI / synthetic data / uncalibrated indices.** The browser role switch demonstrates disclosure rules and has no production identity or security protections. Use fictional inputs only. Health consultation, real LLMs, telemetry, persistent storage, production authorization, employment assessment, and pay integration are outside this version. The coordinate display supports inspecting a fictional scenario. It provides no calibrated clinical, employment, or effectiveness measure.

[Architecture and design decisions](docs/architecture.md) · [Validation](docs/validation.md) · [Desktop screenshot](assets/desktop.png) · [Mobile screenshot](assets/mobile.png)
