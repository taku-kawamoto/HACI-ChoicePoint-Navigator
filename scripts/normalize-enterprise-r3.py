"""Project the validated private R3 dataset into a synthetic, read-only demo fixture.

Run with the received HACI_PhaseB_Research_Dataset_R3.json and an output directory.
The manifest identifies the input and output. No utterances, notes, identities,
private research tables, audit events, consents, or links are exported.
"""

import argparse
import hashlib
import json
from datetime import date
from pathlib import Path

DATASET = "HACI-PB-REBUILD-R3-20261217"
PAIR = "PAIR-002"
UNITS = {
    "trial": "sessions",
    "slot": "uninterrupted_slots",
    "cover": "cover_blocks",
    "task": "tallies_rescheduled",
}
STATUSES = {
    "reported",
    "partial",
    "not_provided",
    "unobserved",
    "unentered",
    "not_applicable",
    "no_opportunity",
    "declined",
    "not_needed",
    "not_due",
}
STAGES = {"planned", "offered", "delivered"}
DECISIONS = {"continue", "request_reduction", "hold_increase", "finish"}


def calendar_date(value):
    if not isinstance(value, str):
        raise ValueError("Expected an ISO calendar date")
    parsed = date.fromisoformat(value)
    if parsed.isoformat() != value:
        raise ValueError("Expected YYYY-MM-DD")
    return parsed


def normalize(dataset):
    t = dataset["tables"]
    if dataset["dataset_id"] != DATASET:
        raise ValueError("Unexpected dataset")
    pair = next(r for r in t["CASE_PAIRS"] if r["pair_id"] == PAIR)
    if pair["template_id"] != "UC-013":
        raise ValueError("Unexpected case")
    for table in (
        "CASE_PAIRS",
        "SNAPSHOTS",
        "CYCLES",
        "PLANS",
        "MILESTONES",
        "OBSERVATIONS",
        "GRANTS",
        "FULFILLMENT_EVENTS",
        "REVIEW_EVENTS",
    ):
        for row in t[table]:
            if row["dataset_id"] != DATASET or row["synthetic"] is not True:
                raise ValueError("Unexpected provenance")
    periods = []
    for cycle in sorted(t["CYCLES"], key=lambda r: r["cycle_number"]):
        if cycle["pair_id"] != PAIR:
            continue
        start, end = calendar_date(cycle["start"]), calendar_date(cycle["end"])
        if start >= end:
            raise ValueError("Invalid cycle dates")
        number = cycle["cycle_number"]
        plans = [
            p
            for p in t["PLANS"]
            if p["pair_id"] == PAIR and p["cycle_id"] == cycle["cycle_id"]
        ]
        if len(plans) != 1 or any(
            not plans[0][k] or calendar_date(plans[0][k]) > start
            for k in ("worker_approved_at", "workplace_approved_at")
        ):
            raise ValueError("Missing same-period approvals")
        plan = plans[0]
        contexts = [
            s for s in t["SNAPSHOTS"] if s["snapshot_id"] == plan["snapshot_id"]
        ]
        if len(contexts) != 1 or not (
            contexts[0]["pair_id"] == PAIR
            and contexts[0]["phase"] == "after"
            and contexts[0]["personal_confirmed"] is True
            and contexts[0]["organization_confirmed"] is True
        ):
            raise ValueError("Unapproved or unrelated context")
        goals = {}
        for g in t["MILESTONES"]:
            if g["pair_id"] != PAIR or g["cycle_id"] != cycle["cycle_id"]:
                continue
            key = g["kind"]
            if (
                g["plan_id"] != plan["plan_id"]
                or g["plan_revision"] != plan["revision"]
                or key not in UNITS
                or g["unit"] != UNITS[key]
                or g["owner_role"] != ("W" if key == "trial" else "O")
                or key in goals
                or type(g["target"]) is not int
                or g["target"] <= 0
                or g["denominator"] != g["target"]
            ):
                raise ValueError("Unexpected goal definition")
            projected = {
                "target": g["target"],
                "W": None,
                "O": None,
                "shareWindow": None,
                "delivery": None,
            }
            slots = [o for o in t["OBSERVATIONS"] if o["goal_id"] == g["goal_id"]]
            if len(slots) != 2 or {o["reporter_role"] for o in slots} != {"W", "O"}:
                raise ValueError("Both independent slots required")
            for o in slots:
                actor = o["reporter_role"]
                if (
                    o["pair_id"] != PAIR
                    or o["plan_id"] != plan["plan_id"]
                    or o["plan_revision"] != plan["revision"]
                    or o["cycle_id"] != cycle["cycle_id"]
                    or o["period_start"] != cycle["start"]
                    or o["period_end"] != cycle["end"]
                    or o["state"] not in STATUSES
                    or o["unit"] != g["unit"]
                    or o["denominator"] != g["target"]
                    or o["classification"] != ("D1" if actor == "W" else "D3")
                    or o["perspective"]
                    != ("self" if actor == g["owner_role"] else "counterpart")
                ):
                    raise ValueError("Unexpected observation scope or code")
                if o["state"] in ("reported", "partial"):
                    if (
                        type(o["value"]) is not int
                        or o["value"] < 0
                        or not o["observed_at"]
                        or not start <= calendar_date(o["observed_at"]) < end
                        or calendar_date(o["observed_at"])
                        > calendar_date(o["recorded_at"])
                    ):
                        raise ValueError(
                            "A numeric report requires its dated nonnegative count"
                        )
                elif o["value"] is not None:
                    raise ValueError("Illegal value in an empty slot")
                if o["state"] != "unentered":
                    if not o["recorded_at"] or calendar_date(o["recorded_at"]) < start:
                        raise ValueError("An entry must have a recording date")
                    projected[actor] = {
                        "state": o["state"],
                        "value": o["value"],
                        "recorded": o["recorded_at"],
                    }
                elif o["recorded_at"] is not None or o["observed_at"] is not None:
                    raise ValueError("Unexpected dates for an unentered slot")
                if o["grant_id"] is None:
                    if o["shared_projection"] != "owner_only":
                        raise ValueError("Unscoped sharing")
                    continue
                grants = [x for x in t["GRANTS"] if x["grant_id"] == o["grant_id"]]
                if len(grants) != 1:
                    raise ValueError("Unexpected grant count")
                gr = grants[0]
                if (
                    key != "slot"
                    or actor != "W"
                    or gr["observation_id"] != o["observation_id"]
                    or gr["grantor"] != "W"
                    or gr["recipient"] != "O"
                    or gr["pair_id"] != PAIR
                    or gr["plan_id"] != plan["plan_id"]
                    or gr["purpose"] != "condition_review"
                    or gr["status"] != "active_in_scenario"
                    or gr["projection_classification"] != "D2"
                    or o["shared_projection"] != "value_and_period"
                    or set(gr["fields"])
                    != {"goal_id", "state", "value", "unit", "period"}
                ):
                    raise ValueError("Unexpected grant scope")
                issued, expires = calendar_date(gr["valid_from"]), calendar_date(
                    gr["valid_until"]
                )
                if issued >= expires or issued < calendar_date(o["recorded_at"]):
                    raise ValueError("Invalid grant window")
                projected["shareWindow"] = [gr["valid_from"], gr["valid_until"]]
            events = [
                e for e in t["FULFILLMENT_EVENTS"] if e["goal_id"] == g["goal_id"]
            ]
            for event in sorted(events, key=lambda e: e["recorded_at"]):
                if (
                    event["actor_role"] != "O"
                    or event["plan_id"] != plan["plan_id"]
                    or event["pair_id"] != PAIR
                    or event["stage"] not in STAGES
                    or event["classification"] != "D3"
                    or event["units"] != UNITS[key]
                    or event["resource_id"] not in g["resource_refs"]
                    or calendar_date(event["event_at"])
                    > calendar_date(event["recorded_at"])
                ):
                    raise ValueError("Unexpected delivery event")
                if event["recorded_at"] <= cycle["end"]:
                    projected["delivery"] = event["stage"]
            goals[key] = projected
        if set(goals) != set(UNITS):
            raise ValueError("Expected all four goals")
        reviews = [
            r
            for r in t["REVIEW_EVENTS"]
            if r["plan_id"] == plan["plan_id"] and r["kind"] == "period_review"
        ]
        if (
            len(reviews) != 1
            or reviews[0]["actor_role"] != "W"
            or reviews[0]["pair_id"] != PAIR
            or calendar_date(reviews[0]["actual_review_at"])
            > calendar_date(reviews[0]["recorded_at"])
            or calendar_date(reviews[0]["recorded_at"]) > end
            or reviews[0]["decision"] not in DECISIONS
        ):
            raise ValueError("Unexpected review decision")
        periods.append(
            {
                "number": number,
                "day": cycle["review_day"],
                "start": cycle["start"],
                "end": cycle["end"],
                "revision": plan["revision"],
                "snapshot": plan["snapshot_id"],
                "workerDecision": reviews[0]["decision"],
                "goals": goals,
            }
        )
    if [p["number"] for p in periods] != list(range(1, 7)) or len(
        {p["snapshot"] for p in periods}
    ) != 1:
        raise ValueError("Expected six periods with a single post-meeting context")
    # All six plans reference one approved context. Represent its local version with 1.
    for p in periods:
        del p["snapshot"]
        p["contextRevision"] = 1
    checkpoints = []
    plan_ids = {r["plan_id"] for r in t["PLANS"] if r["pair_id"] == PAIR}
    for review in t["REVIEW_EVENTS"]:
        if review["pair_id"] != PAIR or review["kind"] != "delivery_checkpoint":
            continue
        planned = calendar_date(review["planned_review_at"])
        filed = calendar_date(review["recorded_at"])
        held = review["actual_review_at"]
        minutes = review["coordination_minutes"]
        if (
            review["actor_role"] != "O"
            or review["plan_id"] not in plan_ids
            or filed < planned
        ):
            raise ValueError("Unexpected checkpoint scope")
        if review["status"] == "deferred":
            if held is not None or minutes is not None:
                raise ValueError("Deferred checkpoint cannot represent attendance")
        elif review["status"] == "held":
            if (
                not held
                or not planned <= calendar_date(held) <= filed
                or type(minutes) is not int
                or minutes < 0
            ):
                raise ValueError(
                    "Held checkpoint requires actual date and coordination time"
                )
        else:
            raise ValueError("Unknown checkpoint status")
        checkpoints.append(
            {
                "status": review["status"],
                "planned": review["planned_review_at"],
                "held": held,
                "minutes": minutes,
                "recorded": review["recorded_at"],
            }
        )
    if len(checkpoints) != 2:
        raise ValueError("Expected separate deferred and held checkpoint records")
    return {
        "datasetId": DATASET,
        "synthetic": True,
        "template": "UC-013",
        "periods": periods,
        "checkpoints": sorted(checkpoints, key=lambda r: r["recorded"]),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("dataset", type=Path)
    parser.add_argument("out", type=Path)
    args = parser.parse_args()
    raw = args.dataset.read_bytes()
    payload = normalize(json.loads(raw))
    args.out.mkdir(exist_ok=True, parents=True)
    output = args.out / "uc013.synthetic.json"
    output.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n")
    manifest = {
        "dataset_id": DATASET,
        "source_sha256": hashlib.sha256(raw).hexdigest(),
        "normalized_sha256": hashlib.sha256(output.read_bytes()).hexdigest(),
        "output": output.name,
        "periods": len(payload["periods"]),
        "goals": 24,
        "report_slots": 48,
        "mapping": {
            "observation_states": {
                code: code for code in sorted(STATUSES - {"unentered"})
            },
            "goal_units": UNITS,
            "checkpoints": "Workplace-only deferred and held records, independent of goal observations; minutes are synthetic coordination time.",
            "W": "worker report",
            "O": "workplace report",
            "partial": "partial with authored count",
            "unentered": "no observation record",
            "unit": "count, limited to the definition of each goal",
            "delivery": "latest independent D3 event through period end, workplace only",
            "shareWindow": "W slot to O for condition review on [from,until), bound to this plan, observation and fields",
            "contextRevision": "local version 1 for the single source post-meeting snapshot",
            "workerDecision": "selected action in the worker review, visible to the worker only",
        },
    }
    (args.out / "projection-manifest.json").write_text(
        json.dumps(manifest, indent=2) + "\n"
    )


if __name__ == "__main__":
    main()
