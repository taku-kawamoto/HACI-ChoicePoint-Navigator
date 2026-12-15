# Local acceptance run

The unchanged concept overviews were compared byte for byte to their Drive originals. The private handoff's four listed SHA-256 values matched, including the nested research ZIP. The ZIP's CRCs and all 25 original paths were verified before extraction. The corrected private working copy includes a separate mock catalog for exact text matching.

| Local command | Checked output |
| --- | --- |
| `HACI_RESEARCH_ROOT=<working-research-dir> npm test` | Exit 0, 8 test files, 87 tests passed. The exact original 12 math inputs and corrected 34-sentence corpus are included. |
| `npm run build` | Exit 0, strict TypeScript and Vite build. Three.js loads as its own chunk. |
| `npm run test:e2e` with locally installed Chrome | Exit 0, all seven tests passed against the production build served locally, including real downloads, missing WebGL and organization editing. See [validation coverage](validation.md). |

The internal archive includes individual record statuses and a crosswalk. The public tests generate their own synthetic negative-control text. No test publishes or sends a record to a recipient service.
