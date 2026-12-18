# IntentDiff: Turning changes in intent into reusable graph knowledge

**Status:** Concept report and exploratory findings. This is not a product specification or a claim of validated performance.

![IntentDiff concept canvas: design history becomes a sourced and scoped graph, then feeds permission-aware retrieval and handoff](intentdiff-concept-canvas.svg)

## What IntentDiff captures

A code diff tells a reader what changed. IntentDiff is a proposed complementary record of **why a decision changed, when the new decision applies, and who may rely on it**. Its unit is a choice point, such as approving a narrower sharing permission, rather than a transcript or an entire specification. Each record can hold the before and after decisions, rationale, rejected alternatives, evidence references, effective version, and scope. An explicit decision, an inference, and an unresolved proposal are kept distinct. Missing evidence stays missing.

## What changes when the record becomes a graph

Treat the record as input, not as the output schema. Convert each supported claim into named nodes and typed relationships, keeping provenance and decision status on the assertions. The same graph schema can also represent facts extracted from prose.

| Source record | Graph representation | What a reader can ask |
| --- | --- | --- |
| A decision changes | A newer decision `supersedes` an earlier one, within a stated scope | What governs this case now? |
| Evidence or a rationale supports a decision | The claim links to its evidence and rationale | Why was this option chosen? |
| An option was explicitly rejected | The alternative links to its rejection reason and decision version | Has this already been ruled out, and under what conditions? |
| A requirement affects implementation or testing | The requirement links to implementation and acceptance tests | What must be checked if this changes? |

For example, suppose a fictional workplace adjustment initially allows two roles to view a summary. A later, explicitly approved revision limits the summary to the worker. The graph retains both versions for authorized review, but current retrieval applies the later permission. The graph is not itself an access-control mechanism. Retrieval must enforce role, permission and purpose before returning nodes, edges or evidence. If a source is restricted, an edge or its label must not reveal its contents. An assistant cannot grant consent by inferring it from the record.

## Implications for discovery and agent handoff

- **Search by relationship and scope, not just by wording.** A workflow change can be traced from rationale to requirement, implementation and test without assuming that a nearby passage is authoritative.
- **Keep historical decisions without making them active.** Version and scope let a later agent distinguish an older valid answer from what applies now. Where versions conflict and authority is unknown, the right answer is to flag the conflict.
- **Hand off a bounded evidence set.** A receiving agent can work from a permitted subgraph without getting the entire conversation, and identify what it cannot establish from that subgraph. This is a design hypothesis, not a demonstrated handoff result.

## What the pilot supports

The [pilot note](intentdiff-pilot-findings.md) records one deterministic retrieval trial on one HACI Circle case with five questions: code and requirements alone, **3/5**; natural-language history, structured history, and structured history with indexed retrieval, **5/5 each**. This is a reason to preserve design history. It does not establish that the representation or index improves retrieval, that the formats are equivalent, or that the graph improves agent handoff.

To isolate those effects, a formal comparison would hold meaning constant between prose and IntentDiff, use the same graph schema and pre-fixed evaluation, and compare retrieval on the **same** graph with and without the added mechanism. Agent handoff should be evaluated separately, with the receiving agent limited to the permitted graph and a common task brief. None of the 18 planned independent generation runs was performed. No new experiment was run for this report.
