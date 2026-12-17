"""Run with the re-received dataset JSON as argv[1]. No source rows are printed."""

from copy import deepcopy
import hashlib
import json
from pathlib import Path
import runpy
import sys

ROOT = Path(__file__).resolve().parents[2]
normalize = runpy.run_path(str(ROOT / "scripts/normalize-enterprise-r3.py"))[
    "normalize"
]
fixture_dir = ROOT / "docs/circle-model/enterprise-v2/fixtures/r3"
raw = Path(sys.argv[1]).read_bytes()
source = json.loads(raw)
manifest = json.loads((fixture_dir / "projection-manifest.json").read_text())
fixture = (fixture_dir / manifest["output"]).read_bytes()
assert hashlib.sha256(raw).hexdigest() == manifest["source_sha256"]
assert hashlib.sha256(fixture).hexdigest() == manifest["normalized_sha256"]
assert normalize(source) == json.loads(fixture)
print("PASS received source hash, checked-in output hash and regeneration equality")

sentinel = "excluded field sentinel"
augmented = deepcopy(source)
for rows in augmented["tables"].values():
    for row in rows:
        row["new_private_field"] = sentinel
assert normalize(augmented) == json.loads(fixture)
print("PASS additive source fields are excluded by the output allowlist")

mutations = [
    ("mixed dataset", "OBSERVATIONS", "dataset_id", "different"),
    ("non-synthetic row", "OBSERVATIONS", "synthetic", False),
    ("unapproved plan", "PLANS", "worker_approved_at", None),
    ("post-dated approval", "PLANS", "workplace_approved_at", "2099-10-30"),
    ("wrong context", "PLANS", "snapshot_id", "different"),
    ("unapproved context", "SNAPSHOTS", "organization_confirmed", False),
    ("wrong goal plan", "MILESTONES", "plan_id", "different"),
    ("unknown resource key", "MILESTONES", "kind", "?"),
    ("goal owner", "MILESTONES", "owner_role", "A"),
    ("cross-plan slot", "OBSERVATIONS", "plan_revision", 99),
    ("unknown state", "OBSERVATIONS", "state", "?"),
    ("zero substituted for missing", "OBSERVATIONS", "state", "unobserved"),
    ("future-dated observation", "OBSERVATIONS", "observed_at", "2099-10-30"),
    ("unknown recipient", "GRANTS", "recipient", "H"),
    ("wrong consent purpose", "GRANTS", "purpose", "export"),
    ("wrong shared plan", "GRANTS", "plan_id", "different"),
    ("wrong observation", "GRANTS", "observation_id", "different"),
    ("stale status", "GRANTS", "status", "revoked"),
    (
        "extra disclosure field",
        "GRANTS",
        "fields",
        ["goal_id", "state", "value", "unit", "period", "notes"],
    ),
    ("grant starts before record", "GRANTS", "valid_from", "2000-01-01"),
    ("reversed grant window", "GRANTS", "valid_until", "2000-01-01"),
    ("invalid grant date", "GRANTS", "valid_from", "2027-02-30"),
    ("invalid delivery source", "FULFILLMENT_EVENTS", "classification", "D1"),
    ("unknown delivery stage", "FULFILLMENT_EVENTS", "stage", "assumed"),
    ("future-dated review", "REVIEW_EVENTS", "recorded_at", "2099-10-30"),
]
for name, table, key, bad in mutations:
    mutated = deepcopy(source)
    rows = mutated["tables"][table]
    for row in rows:
        if table == "SNAPSHOTS" and row["phase"] != "after":
            continue
        if table == "REVIEW_EVENTS" and row["kind"] != "period_review":
            continue
        row[key] = bad
    try:
        normalize(mutated)
    except ValueError:
        print("PASS rejects", name)
    else:
        raise AssertionError(name)
print(f"{len(mutations)} mutation checks and 2 independent readback checks passed")
