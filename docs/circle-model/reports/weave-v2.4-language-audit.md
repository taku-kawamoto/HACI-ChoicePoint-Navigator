# Weave Circle 2.4 · Language and layout audit

The audit covers the Enterprise route, its learning records and its offline entry. Each inventory record identifies the source file, symbol or element, display context, conditional guard when present, prior and current Japanese/English text or dynamic formula, disposition, and basis for the wording. The complete bilingual inventory, matched screenshots and release-specific acceptance evidence accompany the private handoff.

## Reproduce the copy inventory

From the checkout, supply the verified v2.4 Markdown source and the release commit. A source-definition row identifies the file and each locale. A moved label without an unambiguous predecessor is recorded as a new location, and the previous location is retained separately. A null locale in a raw-text row indicates a fragment or a separately defined string. Case inputs never enter the extraction process.

```sh
node scripts/inventory-enterprise-copy.mjs /tmp/copy-inventory.json a1abe774e6b8a67489985f65b5f56bbe121bb0a1 HEAD /path/to/verified-requirements.md
```

`translation` rows record paired calls, including formulas for dates, counts and choices. The inventory also indexes literal pairs, locale branches, JSX, accessible attributes and PDF metadata. Imported synthetic fixtures and font coverage are included as source references. Build diagnostics are marked separately. The ledger captures source expressions; the browser checks exercise their resulting projections.

## Compare two verified builds

Each input directory contains the CI artifact's `index.html`, chunks and `source.json`. The capture script serves it on loopback and checks the commit in that manifest. It starts a fresh Chromium context for each combination of Japanese or English, 320, 390 or 1280 CSS pixels, and 100% or 200% document zoom.

```sh
node scripts/capture-weave-language.mjs /path/to/v2.3-ci-dist /tmp/weave-screens/v23 a1abe774e6b8a67489985f65b5f56bbe121bb0a1
node scripts/capture-weave-language.mjs /path/to/v2.4-ci-dist /tmp/weave-screens/v24 "$(git rev-parse HEAD)"
python3 scripts/compare-weave-screens.py /tmp/weave-screens/v23 /tmp/weave-screens/v24 /tmp/weave-screens/comparisons
```

The comparison command uses Pillow. Set `HACI_CHROME` to an installed Chrome executable when needed. Each layout exercises all 11 tutorial scenes, all 21 guided scenes and the selected manual, restricted, handoff and R3 views. Each checkpoint has a navigation record, viewport geometry, label check and accessibility-description reference check. The retained PNGs show the corresponding desktop, mobile and enlarged layouts. The side-by-side images use the original screenshot pixels and record both source hashes.

Automated checks cover the rendered product and synthetic role boundaries. First-reader comprehension in Japanese and English, an observed assistive-device session, physical-device usability, and commercial brand clearance require separate review. Historical missing-source conditions remain on the acceptance matrix. HR continues to use an independent authorized example and aggregate.
