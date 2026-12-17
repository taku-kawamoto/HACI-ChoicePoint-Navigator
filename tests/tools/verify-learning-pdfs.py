"""Independent PDF readback. Usage: python verify-learning-pdfs.py PDF_DIR EVIDENCE_DIR

Requires pdfplumber, Pillow and Poppler's pdftoppm. The CI-independent receipt
records the actual files read. It checks painted glyphs as well as Unicode text.
"""
import argparse
import hashlib
import json
import math
import re
import subprocess
from pathlib import Path

import pdfplumber
from pdfminer.pdftypes import resolve1
from PIL import Image


SENTINELS = ("PRIVATE_EXCLUDED_SENTINEL", "D0_CONSULT_ONLY_CANARY_731",
             "D1_WORKER_SOURCE_CANARY_419", "W_PRIVATE_EXAMPLE_DO_NOT_EXPORT",
             "SYNTHETIC_PRIVATE_CLOSURE_NOTE")
ROLES = {"worker": "W", "workplace": "O", "hr-organization": "R"}
TITLES = {"W": ("私の働き方と学びの記録", "My work and learning record"),
          "O": ("職場の支援と学びの記録", "Workplace support and learning record"),
          "R": ("組織の学びと職場改善サマリー", "Organizational learning and improvement summary")}
EARLY = {"deferred", "hold", "private", "decline", "stop"}


def compact(text):
    return "".join(text.split()).casefold()


def browser_evidence(path, body, text, sentinels):
    receipt = json.loads(path.with_suffix(".pdf.receipt.json").read_text(encoding="utf-8"))
    match = re.fullmatch(r"(guided|deferred|hold|private|stop|decline|pre-agreement)-"
                         r"(HACI-Circle-(worker|workplace|hr-organization)-learning-v2\.4-(ja|en)\.pdf)", path.name)
    assert match, ("unexpected browser filename", path)
    route, filename, slug, lang = match.groups()
    role = ROLES[slug]
    assert receipt["file"] == filename and receipt["role"] == role, path
    assert (receipt["pages"], receipt["width"], receipt["height"]) == (1, 960, 540), path
    assert receipt["sha256"] == hashlib.sha256(body).hexdigest() and receipt["bytes"] == len(body), path
    title = TITLES[role][lang == "en"]
    assert compact(title) in compact(text), (path, title)
    for other_role, titles in TITLES.items():
        if other_role != role:
            assert not any(compact(other) in compact(text) for other in titles), (path, other_role)
    preview = compact(receipt["preview"])
    assert not any(compact(needle) in preview for needle in sentinels), path
    # Check independent role and route facts in BOTH screen preview and painted text.
    if role == "R":
        expected = ["2027-03-31", "78/120", "18/60"]
        withheld = ["D14", "D84", "Day14", "Day84", "Golden Circle", "UC-013", "desk-UC",
                    "Coordinator learning", "担当者の学び", "Employee learning", "本人の学び"]
    elif route == "guided":
        expected = ["2027-03-29", "Day14", "Day56", "Day84",
                    {"W": ("本人の学び", "Employee learning"), "O": ("担当者の学び", "Coordinator learning")}[role][lang == "en"]]
        withheld = ["78/120", "18/60", "UC-013",
                    *({"W": ["担当者の学び", "Coordinator learning"],
                       "O": ["中断の少ない時間帯", "quieter time"]}[role])]
    else:
        assert role == ("O" if route == "pre-agreement" else "W"), path
        expected = ["2027-01-04"]
        withheld = ["D84", "Day84", "78/120", "18/60", "UC-013"]
    for marker in expected:
        assert all(compact(marker) in value for value in (compact(text), preview)), (path, marker)
    for marker in withheld:
        assert all(compact(marker) not in value for value in (compact(text), preview)), (path, marker)
    return dict(source="Playwright download + UI preview receipt", role=role, route=route, language=lang,
                source_receipt=path.name + ".receipt.json", expected_markers=expected, withheld_markers=withheld)


def guided_chart(page, role, lang, text):
    """Sample the painted table cells independently against the published UC-013 pilot."""
    rings = [curve for curve in page.curves if 110 < curve["top"] < 240 and curve["x0"] < 125]
    if role == "R":
        assert not rings and not re.search(r"D(14|28|42|56|70|84)", text)
        return {"circle_radii_pt": [], "chart_rows": [], "scope": "reviewed organization aggregates only"}
    radii = [round(curve["width"] / 2) for curve in rings]
    assert radii == [43, 29, 15], (role, radii)
    assert all(abs(curve["x0"] + curve["width"] / 2 - 75) < 0.1 for curve in rings)
    source = Path(__file__).resolve().parents[2] / "docs/circle-model/enterprise-v2/fixtures/UC-013-phase-b-12weeks.synthetic.json"
    pilot = json.loads(source.read_text(encoding="utf-8"))
    allowed_peer = {ref for grant in pilot["grants"] if role == "O" and
                    (grant["purpose"], grant["grantor"], grant["recipient"], grant["status"]) ==
                    ("condition_review", "demo_worker", "demo_manager", "fictional_grant")
                    for ref in grant["resources"]}
    rows = []
    for i, cycle in enumerate(pilot["cycles"]):
        goal = next(g for g in cycle["goals"] if g["side"] == {"O": "organization", "W": "worker"}[role])
        observations = [entry for entry in cycle["observations"] if entry["goal_id"] == goal["id"]]
        own = next(entry for entry in observations if entry["perspective"] == "self")
        peer = next((entry for entry in observations if entry["perspective"] == "other" and entry["id"] in allowed_peer), None)
        top = 326 + 16 * i
        def cell(left, right):
            return compact(page.crop((left, top, right, top + 14)).extract_text() or "")
        # The guided scenario begins its follow-up on the second joint plan version.
        revision = 2 + cycle["plan_revision"] - pilot["cycles"][0]["plan_revision"]
        assert cell(31, 103) == f'day{cycle["review_day"]}v{revision}', (role, i, "day/version")
        target = cell(104, 155)
        assert target == str(goal["target"]) + ("回" if lang == "ja" else "times"), (role, i, target)
        own_cell, peer_cell = cell(156, 237), cell(238, 322)
        assert re.match(r"^\d+", own_cell).group() == str(own["actual"]), (own, own_cell)
        if peer:
            assert re.match(r"^\d+", peer_cell).group() == str(peer["actual"]), (peer, peer_cell)
        else:
            assert not peer_cell, ("unexpected peer data", role, i, peer_cell)
        rows.append(dict(day=cycle["review_day"], approved_plan=revision, goal_id=goal["id"], target=goal["target"],
                         own_observation=own["id"], own=own["actual"], shared_observation=peer and peer["id"],
                         shared=peer and peer["actual"]))
    return {"circle_radii_pt": radii, "chart_rows": rows, "fixture": source.name,
            "fixture_sha256": hashlib.sha256(source.read_bytes()).hexdigest()}


def verify(path, output, browser=False, sentinels=SENTINELS):
    stem = path.stem
    render = output / stem
    dpi = 110
    subprocess.run(["pdftoppm", "-r", str(dpi), "-png", "-singlefile",
                    str(path), str(render)], check=True)
    with pdfplumber.open(path) as doc, Image.open(output / (stem + ".png")) as bitmap:
        assert len(doc.pages) == 1, path
        page = doc.pages[0]
        assert (page.width, page.height) == (960, 540), path
        text = page.extract_text() or ""
        assert doc.metadata["Author"] == "HACI Circle · Powered by CAVAM", path
        assert compact(doc.metadata["Title"]) in compact(text), path
        assert doc.metadata["Subject"].startswith("HACI Circle v2.4 · "), path
        assert all(compact(marker) in compact(text) for marker in ("HACI Circle", "Powered by CAVAM")), path
        for ref in resolve1(page.page_obj.resources["Font"]).values():
            descendant = resolve1(resolve1(ref)["DescendantFonts"][0])
            assert "FontFile2" in resolve1(descendant["FontDescriptor"]), (path, "font not embedded")
        assert text and not any(x in text for x in ("\ufffd", "(cid:")), path
        body = path.read_bytes()
        for secret in sentinels:
            assert compact(secret) not in compact(text), path
            assert all(secret.encode(codec) not in body for codec in ("utf-8", "utf-16be", "utf-16le")), path
        acquisition = browser_evidence(path, body, text, sentinels) if browser else {}
        if acquisition.get("route") == "guided":
            acquisition["chart_facts"] = guided_chart(page, acquisition["role"], acquisition["language"], text)
        metadata = path.with_suffix(".pdf.json")
        if metadata.exists():
            record = json.loads(metadata.read_text(encoding="utf-8"))
            projection = record["projection"]
            assert record["sha256"] == hashlib.sha256(body).hexdigest() and record["bytes"] == len(body), path
            assert compact(projection["title"]) in compact(text), path
            if stem.startswith("rare-"):
                assert "梱包手順を確認した" in compact(text), path
            if stem.startswith("long-source-"):
                assert "詳細は権限内の記録を確認" in compact(text) and "梱包の作業手順" not in compact(text), path
        (output / (stem + ".txt")).write_text(text + "\n", encoding="utf-8")
        scale = dpi / 72
        luminance = bitmap.convert("L")
        checked = 0
        runs = []
        for char in page.chars:
            x0, top, x1, bottom = (char[k] for k in ("x0", "top", "x1", "bottom"))
            assert 31 <= x0 <= x1 <= 930 and 8 <= top <= bottom <= 537, (path, char)
            if char["text"].isalnum():
                box = (math.floor(x0 * scale), math.floor(top * scale),
                       math.ceil(x1 * scale), math.ceil(bottom * scale))
                assert luminance.crop(box).getextrema()[0] < 160, (path, "blank glyph", char)
                checked += 1
            if runs and abs(runs[-1][2] - x0) < 0.2 and abs(runs[-1][1] - top) < 0.2:
                runs[-1][2] = x1
            else:
                runs.append([x0, top, x1, bottom])
        assert checked > 100
        for i, a in enumerate(runs):
            for b in runs[i + 1:]:
                intersection_width = min(a[2], b[2]) - max(a[0], b[0])
                intersection_height = min(a[3], b[3]) - max(a[1], b[1])
                assert intersection_width <= 0.8 or intersection_height <= 1.2, (path, "overlap", a, b)
        return dict(file=path.name, sha256=hashlib.sha256(body).hexdigest(),
                    bytes=path.stat().st_size, pages=1, width_pt=page.width, height_pt=page.height,
                    minimum_font_pt=min(c["size"] for c in page.chars), painted_glyph_checks=checked,
                    text_runs=len(runs), out_of_bounds=0, overlapping_runs=0,
                    excluded_sentinels=list(sentinels), **acquisition)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pdf_dir", type=Path)
    parser.add_argument("output_dir", type=Path)
    parser.add_argument("--browser", action="store_true", help="Require all 13 role-bound browser downloads and their UI receipts")
    parser.add_argument("--forbid", action="append", default=[], metavar="TEXT", help="Additional test canary to exclude")
    args = parser.parse_args()
    args.output_dir.mkdir(parents=True, exist_ok=True)
    rows = [verify(p, args.output_dir, args.browser, (*SENTINELS, *args.forbid)) for p in sorted(args.pdf_dir.glob("*.pdf"))]
    assert rows, "No PDFs found"
    if args.browser:
        required = {("guided", role, lang) for role in ROLES.values() for lang in ("ja", "en")}
        required.update((route, "W", "en") for route in EARLY)
        required.update({("deferred", "W", "ja"), ("pre-agreement", "O", "en")})
        seen = {(r["route"], r["role"], r["language"]) for r in rows}
        assert seen == required, ("browser coverage mismatch", sorted(required - seen), sorted(seen - required))
    (args.output_dir / "pdf-readback.json").write_text(json.dumps(rows, indent=2) + "\n", encoding="utf-8")
    print(f"{len(rows)} PDFs independently extracted and rendered; checks passed")
