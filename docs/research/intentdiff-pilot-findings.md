# IntentDiff: What the pilot suggests

In a single-case, five-question evidence-retrieval pilot using HACI Circle at commit `0712475415f88587feedb7e63d3cf1ae6faf1fde`, the code-and-requirements baseline answered **3 of 5** questions correctly. Adding design history raised the score to **5 of 5**. The natural-language history, structured IntentDiff, and structured IntentDiff with indexed retrieval all scored **5 of 5**.

**The practical takeaway:** preserve the reasons behind decisions, not just the decisions themselves. In this pilot, having that history available mattered more than how it was represented. The tie at 5 of 5 does not establish equivalence or rule out a benefit from structure or indexing on harder tasks.

This was a deterministic retrieval pilot, not an independent model comparison or a test of agent-to-agent handoff. The six original cases and a verified way to keep the model runs blinded to other conditions and their results were unavailable, so none of the 18 planned comparison runs was performed. No claim is made about graph-generation quality, handoff accuracy, or performance at scale.

**Companion materials:** [Concept report](intentdiff-concept-report.md) · [Concept canvas](intentdiff-concept-canvas.svg)
