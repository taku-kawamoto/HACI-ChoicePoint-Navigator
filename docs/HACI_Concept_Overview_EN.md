# HACI — Concept Overview

**Human–AI Coordination Infrastructure**  
**Healthcare × Human Capital × AI Governance**  
Proposed by Taku Kawamoto | Registered Nurse and Public Health Nurse (Japan)  
15 December 2026 | Career portfolio — v0.4 published prototype edition

## 1. Start with the working prototype and its practical value

HACI is a proposed human–AI coordination framework that connects employee learning goals with organizational business needs to form mutually agreed development plans. Its first prototype, **Choice Point Navigator v0.4**, is now published as an interactive bilingual web application. Starting from occupational health, it demonstrates employee choice, organizational opportunities, resource commitments, two-sided decisions, and purpose-limited information sharing in a single workflow.

[Open the web demo](https://taku-kawamoto.github.io/HACI-ChoicePoint-Navigator/) · [Three-minute walkthrough](demo.md) · [Source code](https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator) · [v0.4 before-and-after screenshots](../public/comparisons/manifest.json) · [日本語](HACI_Concept_Overview_JA.md)

**Illustrative use case:** An employee wants to learn data analysis, while a department needs to improve monthly reporting. They explore creating a reusable reporting template with non-confidential sample data during working hours.

| Action | Before | After / decision enabled |
| --- | --- | --- |
| Review goals and evidence | Current experience, personal goals, and departmental needs are separate | Distinguish observations, aspirations, and proposals with visible evidence and review status |
| Check foothold conditions | Learning time or a reviewer may be unconfirmed | Once resources and constraints are satisfied, both parties can approve the same revision |
| Choose support and sharing | Recipient and consent have not been established | Preview or export only the non-clinical fields selected and permitted for the recipient |
| Review later observations | The agreed plan is a prospective commitment | Compare fictional observed outcomes separately from the plan and consider further support |

The demonstration verifies how information and decisions change state under the specified rules. It does not establish real-world intervention effects or improvements in human capital.

## 2. HACI's broader value and first use case: occupational health

HACI is a proposed framework for designing human–AI collaboration to enhance the value-creation capabilities of individuals and organizations.

Alongside operational efficiency and economic return on investment, HACI treats learning capital, capability development, wellbeing, and human agency as distinct dimensions of AI investment outcomes. It does not assume that these non-financial outcomes can already be converted into monetary returns.

HACI builds on existing occupational health functions, including statutory health management, preventive guidance, and health consultations. Where employees choose to participate, it connects preventive support with opportunities for capability development.

The conceptual background is Margaret Newman's nursing theory, *Health as Expanding Consciousness*, particularly its emphasis on pattern recognition. Through reflection on experience and relationships with their environment, an employee may identify new possibilities for action. HACI calls such an emerging decision opportunity a **Choice Point**. This is a proposed application of nursing theory, not a validated clinical scale or competency measurement instrument.

Optional development support following a consultation would help employees identify opportunities to expand their capabilities, self-concept, and career choices. Statutory health management and voluntary development planning remain separate in purpose, information handling, and access authority.

## 3. Choice Point Navigator design

Choice Point Navigator is the first published prototype within HACI. It compares in-house scenarios across three professional roles: occupational health nurse, HR business partner (HRBP), and organization and talent development consultant.

Visitors choose a language, then select the AI-guided demo or the hands-on workspace. The guided mode runs a fictional case and uses nine before-and-after screenshot pairs per language to explain each choice, what changes on screen, and who decides. Visitors can pause, resume, move between steps, or switch to hands-on. Simulated approvals and sharing consent stay separate from hands-on state. The role guide explains what each person receives and reviews, what AI may suggest, and which decisions require human approval.

- Employees select their own goals and priorities. A simulated AI generates reflective questions.
- The system distinguishes the current state (Before), personal aspirations (Personal After), organizational proposals (Organizational After), the agreed plan (Negotiated After), fictional observations (Observed After), and conditional future possibilities (Beyond).
- It identifies a potential **Foothold**: a concrete assignment or learning opportunity that could benefit both the employee and the organization. Resources, responsible parties, authority, deadlines, deliverables, and non-negotiable conditions are made explicit. An agreement requires both parties to approve the same version.
- Employees choose their follow-up support: self-management, personal AI, internal or departmental AI, an occupational health nurse, a direct manager, or an HR professional or mentor. They may combine these options or decline additional support.

The shared visualization framework uses three dimensions: **X — Learning Capital; Y — Wellbeing Alignment**, meaning alignment between an individual's stated preferences and the conditions provided; and **Z — Career Opportunity**, meaning access to relevant opportunities. Role-specific skill requirements are displayed separately. Item-level ordinal profiles and distributions are primary. 3D coordinates are uncalibrated visualization proxies and require eligible evidence across all axes. The comparison table and 3×5 distribution remain available without WebGL. The coordinates are not used for talent rankings, health scores, or promotion probabilities.

## 4. From human capital enhancement to business value

Employees can develop capabilities through selected learning and work opportunities. With their permission, relevant non-clinical development information can be connected to internal learning resources, projects, and talent pools. Organizational commitments of time, authority, and other resources create a reciprocal relationship between individual career development and operational improvement.

An in-house pilot would examine agreement execution, actual resource provision, reuse of learning assets and work products, employee-reported acceptability, operational workload, and AI's contribution to exploration and convergence, including the cost of corrections and rework.

Subject to demonstrated feasibility and effectiveness, the workflow, methodology, software, and evaluation framework could be packaged as a **Human Capital Enhancement Solution** for external consulting and implementation services.

## 5. Governance, individual contribution, and current status

Confidential health consultation information is separated from development information. Sharing is limited by purpose, recipient, the employee's selected fields, approved version, and access permissions. Refusal, non-participation, and withdrawal should not lead to disadvantage. AI supports proposals, organization of evidence, and review; it does not substitute for human authorization.

**Individual contribution:** I defined the problem and business hypothesis drawing on my nursing and public health nursing background, the Choice Point and reciprocal negotiation structure, information-sharing boundaries, demonstration scope, and publication decisions. I used AI (including ChatGPT, Gemini, and Codex) for requirements, research, design review, code generation, and test implementation. The CTO and CAE labels refer to internal AI review roles, not an external audit or independent certification.

**Published v0.4 implementation**

The React, TypeScript, Vite and Three.js web demo includes Japanese and English language selection, guided and hands-on modes, three fictional role scenarios, evidence review, resource and constraint checks, same-revision two-sided approval, optional follow-up, role-scoped sharing previews, individual consent and withdrawal, and manual JSON/Markdown exports. GitHub hosts the source, tests, screenshots, bilingual READMEs, and design documentation.

**Verification scope**

The [validation report](validation.md) and [acceptance report](acceptance-report.md) distinguish public CI from local verification with authorized private research fixtures. At the audited commit, public CI passed 83 unit and domain tests and 20 browser tests, with three private-fixture skips. After the audit fix, the local run in public configuration passed 86 tests with three skips. The local run with authorized private research fixtures passed 100 tests, and all 20 browser tests passed against the corrected build. First-time visitor comprehension (AT-10) remains unrun pending a human session. The demo uses fictional data and deterministic simulated AI. Production identity and authorization, live LLMs, real data, persistence, employment assessment, general-purpose NLP accuracy, clinical validity, legal compliance, effectiveness, and commercial viability are unimplemented or unestablished.

## 6. Longer-term research and strategic development

Once an external solution business has been established, a subsequent research direction would investigate an intent-difference archive: capturing why people accept, revise, or reject AI proposals, and using separately authorized information to improve AI evaluation and learning. The objective is to create differentiated human–AI collaboration quality and enhance the commercial value of the company's AI solutions.

Following qualification as a Certified Social Insurance and Labor Consultant in Japan, I also intend to investigate and publish research on AI delegation authority, employer responsibility, employee agency, ownership and formation of AI learning assets, and potential remuneration for contributions to those assets through salary supplements, bonuses, or retirement benefits. This could help the company establish a technical and institutional leadership position in AI orchestration. These are research questions, not established legal entitlements or implemented capabilities.

This is a revised portfolio-level concept overview. Proprietary algorithms, internal specifications, the full research archive, and real employee or company information are not disclosed. The original concept is preserved while the presentation and implementation status have been updated. [Original concept document (revision history)](https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator/blob/999044c7217d0ec3ffd73e3e666b366da1907d51/docs/HACI_Concept_Overview_EN.md) · [v0.3 published prototype edition](https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator/blob/ae77b503c16e88d28ba9fbcfb9cf9f16d5c763ea/docs/HACI_Concept_Overview_EN.md)
