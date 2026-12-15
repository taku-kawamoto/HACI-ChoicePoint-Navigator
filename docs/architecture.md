# Architecture and design decisions

```mermaid
flowchart LR
  G["Worker priorities"] --> Q["Mock question templates"]
  Q --> E["Registered synthetic response and exact span"]
  E --> R["Version-bound confirmation"]
  R --> D["Fixed reference frame and ordinal profile"]
  D --> UI["Inspector, 3D eligibility and comparison table"]
  G --> F["Worker goals and department proposal"]
  F --> M["Non-compensatory resource and constraint gate"]
  M --> V["Same-revision approval by two parties"]
  V --> S["Recipient, purpose, version, selection and consent"]
  S --> P["Allowed view and JSON / Markdown projection"]
  V -- "Optional support choices" --> N["Versioned follow-up actions"]
```

## Decisions

- **Domain first.** The six functions in `src/domain` accept explicit inputs and have no UI, storage, clock, randomness or network dependency. Separate schema-level checks cover duplicate items, invalid scores, source version, SHA-256, Unicode spans, date and claim type.
- **Ordinal first.** Equal weights belong to a fixed synthetic frame, separate from priority order and workplace role demands. Distribution, lower median and item stages are primary. The 3D coordinate uses a mean proxy only when all three axes have complete, eligible data. Missing information stays unknown. The 3×5 table remains available on devices without WebGL2. Coordinates are displayed with fixed stage units and no ranking or distance statistic.
- **Evidence and provenance.** The mock adapter recognizes an exact versioned text catalog. Candidate extraction and human confirmation are distinct. An edited or unregistered reply falls back to a quotation with no classification. Binding uses SHA-256 and half-open Unicode code-point offsets. The app includes a synthetic role path catalog and a small artificial adapter catalog. The private original evaluation corpus is loaded only by opt-in tests.
- **Reciprocal agreement.** Required resources and constraints are non-compensatory. The model distinguishes unknown availability, explicit conflicts and authority-checked commitments. Approvals must match the case and revision, and can be withdrawn. Changing the proposal or support choices creates a new revision. Simulated support affects suggested work and resources.
- **Role view and exports.** The view builder intersects case, revision, recipient, purpose, field selection and consent. A provenance traversal rejects unknown or restricted ancestors and cycles. The browser unmounts the worker view and resets transient state on role change. Export re-runs the same projection.
- **Static deployment.** Vite builds a relative-path bundle. Three.js loads separately. GitHub Pages receives only `dist/`, while the repository contains source, public tests and documentation. The internal handoff and corrected research working copy stay outside the public distribution.

The occupational health scenario belongs to optional career development. The application handles synthetic non-clinical development content and has no health consultation workflow.
