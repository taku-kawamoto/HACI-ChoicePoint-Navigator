# HACI — Concept Overview

**Human–AI Coordination Infrastructure**  
**Healthcare × Human Capital × AI Governance**  
Proposed by Taku Kawamoto | Registered Nurse and Public Health Nurse (Japan)  
15 December 2026 | Career portfolio — v0.5 WHY demo edition

## 1. Start with the working prototype and its practical value

HACI is a proposed human–AI coordination framework that connects employee learning goals with organizational business needs to form mutually agreed development plans. **Choice Point Navigator v0.5** presents the purpose of the proposal before asking visitors to explore a fictional case. Starting from occupational health, it links worker choice, resource commitments, decisions on the same plan revision, limited sharing and review after a work adjustment.

[Open the web demo](https://taku-kawamoto.github.io/HACI-ChoicePoint-Navigator/) · [Three-minute walkthrough](demo.md) · [Source code](https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator) · [v0.5 before-and-after screenshots](../public/comparisons/manifest.json) · [日本語](HACI_Concept_Overview_JA.md)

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

Japanese occupational health practice already includes consultation, workplace coordination and evaluation. HACI asks when an adjustment identified through a consultation is actually carried out by a department and reviewed with the worker. [Occupational health nursing competency review](https://pubmed.ncbi.nlm.nih.gov/41995282/)

**Betty Neuman’s Systems Model** is the central design reference for v0.5. It connects the worker’s circumstances, interpersonal relationships and working conditions, and informs goal negotiation and evaluation following intervention. The earlier concept cited Margaret Newman’s separate theory, *Health as Expanding Consciousness*, as a historical influence on reflection and the definition of a **Choice Point**, a moment when a new action becomes possible. [Neuman and Fawcett’s official overview](https://www.neumansystemsmodel.org/nsm-powerpoint)

The proposed AI follow-up organizes what people agreed to, compares deadlines and resources with actual delivery, and prepares questions for review. The worker can choose whether to take part and what to share. The supervisor coordinates priorities and coverage. The department provides resources and reviews recurring operational barriers. The interviewer helps the worker review their goals and decide what to do next.

Voluntary development support would connect learning chosen by the worker with suitable working conditions and a practical opportunity, while examining wellbeing, capability, self-concept and career options. Statutory health management, optional development and research participation have independent purposes, participation choices and information permissions.

HACI brings this proposed workflow into a prototype. The conceptual application of nursing theory, parallel workplace actions and AI follow-up inform hypotheses about the design. [Research background and original sources](why.md#english)

## 3. Choice Point Navigator design

Choice Point Navigator is the first published prototype within HACI. It compares in-house scenarios across three professional roles: occupational health nurse, HR business partner (HRBP), and organization and talent development consultant.

Visitors choose a language and read the WHY, HOW and WHAT. They then use a guided or hands-on version of the same representative case. A four-pane tutorial presents the purpose, action and verified result. Visitors can pause, reopen the explanation, move between steps or switch modes. Guided and hands-on sessions maintain separate approvals and consent. The role guide explains what each person receives and reviews, what simulated AI can suggest and which decisions people make.

The Golden Circle recap reflects the active case, session and revision. It can show a hold, declined support and no sharing, and keeps the fixed follow-up example separate from current choices. Visitors can then open the 36 explanation candidates and read why further follow-up matters, including an example where a worker practiced and the department failed to provide the time it had promised. [Three-minute walkthrough](demo.md)

- Employees select their own goals and priorities. A simulated AI generates reflective questions.
- The system distinguishes the current state (Before), personal aspirations (Personal After), organizational proposals (Organizational After), the agreed plan (Negotiated After), fictional observations (Observed After), and conditional future possibilities (Beyond).
- It identifies a potential **Foothold**: a concrete assignment or learning opportunity that could benefit both the employee and the organization. Resources, responsible parties, authority, deadlines, deliverables, and non-negotiable conditions are made explicit. An agreement requires both parties to approve the same version.
- Employees choose their follow-up support: self-management, personal AI, internal or departmental AI, an occupational health nurse, a direct manager, or an HR professional or mentor. They may combine these options or decline additional support.

The shared visualization framework uses three dimensions: **X — Learning Capital; Y — Wellbeing Alignment**, meaning alignment between an individual's stated preferences and the conditions provided; and **Z — Career Opportunity**, meaning access to relevant opportunities. Role-specific skill requirements are displayed separately. Item-level ordinal profiles and distributions are primary. 3D coordinates are uncalibrated visualization proxies and require eligible evidence across all axes. The comparison table and 3×5 distribution remain available without WebGL. The coordinates are not used for talent rankings, health scores, or promotion probabilities.

## 4. From human capital enhancement to business value

Employees can develop capabilities through selected learning and work opportunities. With their permission, relevant non-clinical development information can be connected to internal learning resources, projects, and talent pools. Organizational commitments of time, authority, and other resources create a reciprocal relationship between individual career development and operational improvement.

An in-house pilot would examine agreement execution, actual resource provision, reuse of learning assets and work products, employee-reported acceptability, operational workload, and AI's contribution to exploration and convergence, including the cost of corrections and rework.

The research proposal compares usual support, worker-facing AI follow-up, structured departmental coordination without AI, and the same coordination plus AI. All four conditions retain usual occupational health support and pathways for needed adjustments. The primary measure counts verified departmental delivery by 30 days from the day the need was identified, among all cases confirmed to need an adjustment before assignment. Cases without an agreement remain in the denominator. The pilot would track resource delivery, burdens and outcomes separately. [Proposed evaluation](why.md#future-evaluation)

Subject to demonstrated feasibility and effectiveness, the workflow, methodology, software, and evaluation framework could be packaged as a **Human Capital Enhancement Solution** for external consulting and implementation services.

## 5. Governance, individual contribution, and current status

Confidential health consultation information is separated from development information. Sharing is limited by purpose, recipient, the employee's selected fields, approved version, and access permissions. Refusal, non-participation, and withdrawal should not lead to disadvantage. AI supports proposals, organization of evidence, and review; it does not substitute for human authorization.

**Individual contribution:** I defined the problem and business hypothesis drawing on my nursing and public health nursing background, the Choice Point and reciprocal negotiation structure, information-sharing boundaries, demonstration scope, and publication decisions. I used AI (including ChatGPT, Gemini, and Codex) for requirements, research, design review, code generation, and test implementation. The CTO and CAE labels refer to internal AI review roles, not an external audit or independent certification.

**v0.5 implementation**

The React, TypeScript, Vite and Three.js demo includes a bilingual purpose-first journey, the four-pane tutorial and actual-state recap. It retains the three fictional profession scenarios, evidence review, resource checks, same-revision approval, optional follow-up and role-scoped consent, withdrawal and hands-on JSON/Markdown export. The 36 gallery explanations have first-pass source checks, with zero full case gates and zero plot-ready candidates. The earlier three-role sandbox can still render gated coordinates or the non-WebGL comparison.

**Verification scope**

The [validation report](validation.md) distinguishes public automation, local verification with any authorized private fixtures and human first-time visitor comprehension. AT-10 remains unrun pending a human session. The demo uses fictional data and simulated AI. The four-condition study and workplace effects remain unmeasured. Production identity, authorization, persistence, real data, live LLMs and employment assessment are outside the prototype.

## 6. Longer-term research and strategic development

Once an external solution business has been established, a subsequent research direction would investigate an intent-difference archive: capturing why people accept, revise, or reject AI proposals, and using separately authorized information to improve AI evaluation and learning. The objective is to create differentiated human–AI collaboration quality and enhance the commercial value of the company's AI solutions.

Following qualification as a Certified Social Insurance and Labor Consultant in Japan, I also intend to investigate and publish research on AI delegation authority, employer responsibility, employee agency, ownership and formation of AI learning assets, and potential remuneration for contributions to those assets through salary supplements, bonuses, or retirement benefits. This could help the company establish a technical and institutional leadership position in AI orchestration. These are research questions, not established legal entitlements or implemented capabilities.

This is a revised portfolio-level concept overview. Proprietary algorithms, internal specifications, the full research archive, and real employee or company information are not disclosed. The original concept is preserved while the presentation and implementation status have been updated. [Original concept document (revision history)](https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator/blob/999044c7217d0ec3ffd73e3e666b366da1907d51/docs/HACI_Concept_Overview_EN.md) · [v0.3 published prototype edition](https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator/blob/ae77b503c16e88d28ba9fbcfb9cf9f16d5c763ea/docs/HACI_Concept_Overview_EN.md) · [v0.4 published prototype edition](https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator/blob/72b84bf6e37d57f4b9e7735ab34685011a248697/docs/HACI_Concept_Overview_EN.md)
