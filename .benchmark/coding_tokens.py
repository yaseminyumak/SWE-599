"""Rebuild Coding usage for the five published SWE-599 experiments."""
import argparse
import csv
import io
import json
import sqlite3
from collections import Counter, defaultdict
from pathlib import Path
from decimal import Decimal

ROOT = Path(__file__).resolve().parent
EXPERIMENTS = ROOT / "experiments"
FIELDS = ("input", "cache_read", "cache_write", "input_with_cache", "output", "reasoning")
RAW = tuple(k for k in FIELDS if k != "input_with_cache")
TITLE = "## Coding token usage"
NEXT = "## AI Quality Findings"


def require(ok, message):
    if not ok:
        raise ValueError(message)


def read_run(db, path, seen):
    result = json.loads(path.read_text())
    evidence = json.loads(path.with_name("model-evidence.json").read_text())
    sid, model = result["child_session_id"], result["model_id"]
    require(sid and sid not in seen, "missing or repeated child session")
    seen.add(sid)
    require(result["run_id"] == path.parent.name and
            result["candidate_id"] == path.parents[1].name, "run path mismatch")
    for key in ("candidate_id", "parent_session_id", "child_session_id"):
        require(result[key] == evidence[key], f"{key} mismatch")
    require(result["model_verified"] and evidence["model_verified"] and
            evidence["expected_model"] == model and
            evidence["observed_child_models"] == [model], "model mismatch")
    child, = evidence["children"]
    require(child["child_session_id"] == sid and child["agent"] == "coding",
            "unexpected child")
    session = db.execute("""
        SELECT parent_id, agent, cost, tokens_input, tokens_cache_read, tokens_cache_write,
               tokens_output, tokens_reasoning FROM session_v2 WHERE id = ?
    """, (sid,)).fetchone()
    require(session and session["agent"] == "coding" and
            session["parent_id"] == result["parent_session_id"], "invalid Coding session")

    sums, snapshot = Counter(), Counter()
    cost = Decimal(0)
    count = 0
    for msg in db.execute("""
        SELECT time_created, json_extract(data,'$.model.providerID') AS provider,
               json_extract(data,'$.model.id') AS model,
               json_extract(data,'$.tokens') AS tokens, json_extract(data,'$.cost') AS cost
        FROM session_message WHERE session_id = ? AND type = 'assistant'
    """, (sid,)):
        require(f"{msg['provider']}/{msg['model']}" == model, "message model mismatch")
        require(result["start_ts"] * 1000 <= msg["time_created"] <= result["end_ts"] * 1000,
                "message outside run")
        t = json.loads(msg["tokens"])
        values = {k: t["cache"][k[6:]] if k.startswith("cache_") else t[k] for k in RAW}
        require(all(type(v) is int and v >= 0 for v in values.values()), "invalid counter")
        require(isinstance(msg["cost"], (int, float)) and msg["cost"] >= 0,
                "invalid message cost")
        cost += Decimal(str(msg["cost"]))
        sums.update(values)
        if msg["time_created"] <= child["time_updated"]:
            snapshot.update(values)
        count += 1
    require(count and all(sums[k] == session["tokens_" + k] for k in RAW),
            "message and session totals disagree")
    require(session["cost"] is not None and
            abs(cost - Decimal(str(session["cost"]))) < Decimal("1e-12"),
            "message and session costs disagree")
    original = (child["tokens_input"], child["tokens_output"])
    changed = original != (sums["input"], sums["output"])
    if changed:
        require(result["iterations"] > 0 and original == (snapshot["input"], snapshot["output"]),
                "unexplained difference from original evidence")
    sums["input_with_cache"] = sums["input"] + sums["cache_read"] + sums["cache_write"]
    return dict(task_id=path.parents[4].name, experiment_id=path.parents[3].name,
                candidate_id=result["candidate_id"], run_id=result["run_id"], model_id=model,
                iterations=result["iterations"], assistant_messages=count,
                original_io="before_correction" if changed else "match",
                **{k: sums[k] for k in FIELDS},
                opencode_cost_usd=cost.quantize(Decimal("0.000000001")))


def table(rows):
    lines = ["| Model | Input | Cache read | Cache write | Input incl. cache | Output | Reasoning | Est. cost (USD) |",
             "|---|---:|---:|---:|---:|---:|---:|---:|"]
    for label, values in rows:
        lines.append(f"| {label} | " + " | ".join(f"{values[k]:,}" for k in FIELDS)
                     + f" | {values['opencode_cost_usd']:.6f} |")
    return "\n".join(lines)


def outputs(db):
    rows, seen, files = [], set(), {}
    totals = defaultdict(Counter)
    for number in range(1, 6):
        task = EXPERIMENTS / f"TASK-{number:04d}"
        report, = task.glob("*/report.md")
        group = []
        for path in sorted(report.parent.glob("runs/candidate-*/run-*/result.json")):
            try:
                row = read_run(db, path, seen)
            except (ValueError, KeyError, TypeError, sqlite3.Error) as exc:
                raise ValueError(f"{path.relative_to(ROOT)}: {exc}") from exc
            group.append(row)
            totals[row["model_id"]].update({k: row[k] for k in (*FIELDS, "opencode_cost_usd")})
        require(len(group) == len({r["model_id"] for r in group}) == 5, f"incomplete {task}")
        rows.extend(group)
        text = report.read_text()
        if TITLE in text:
            intro, block = text.split(TITLE)
            _, after = block.split("\n## ", 1)
        else:
            intro, after = text.split(NEXT)
            after = NEXT[3:] + after
        intro = intro.rstrip()
        section = table((f"`{r['candidate_id']}` · {r['model_id'].split('/')[-1]}", r)
                        for r in group)
        note = ("Coding totals include corrections. Estimated cost contributes up to 10 points in v1.11. "
                "OpenCode cost estimates have not been verified against GitHub Copilot bills. "
                "[Method and all runs](../../../coding-tokens.md).")
        for r in group:
            if r["original_io"] == "before_correction":
                note += f" The original `{r['candidate_id']}` counters precede the correction."
        files[report] = f"{intro}\n\n{TITLE} and estimated cost\n\n{note}\n\n{section}\n\n## {after}"
    require(len(totals) == 5, "models differ between tasks")
    buf = io.StringIO()
    writer = csv.DictWriter(buf, fieldnames=rows[0].keys(), lineterminator="\n")
    writer.writeheader()
    writer.writerows(rows)
    files[EXPERIMENTS / "coding-tokens.csv"] = buf.getvalue()
    summary = ROOT / "coding-tokens.md"
    header = summary.read_text().split("<!-- totals -->")[0].rstrip()
    totals["**Tüm koşular**"] = sum(totals.values(), Counter())
    files[summary] = header + "\n\n<!-- totals -->\n\n" + table(totals.items()) + "\n"
    matrix = ["", "## Görev ve model bazında tahmini maliyet (USD)", "",
              "| Model | TASK-0001 | TASK-0002 | TASK-0003 | TASK-0004 | TASK-0005 | Toplam |",
              "|---|---:|---:|---:|---:|---:|---:|"]
    for model, total in totals.items():
        costs = [sum(r["opencode_cost_usd"] for r in rows if r["task_id"] == task
                     and (model == "**Tüm koşular**" or r["model_id"] == model))
                 for task in sorted({r["task_id"] for r in rows})]
        matrix.append(f"| {model} | " + " | ".join(f"{v:.6f}" for v in costs)
                      + f" | {total['opencode_cost_usd']:.6f} |")
    files[summary] += "\n".join(matrix) + "\n"
    return files


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("backup", type=Path, help="Static SQLite backup, not a live database")
    parser.add_argument("--write", action="store_true", help="Update the CSV and Markdown tables")
    args = parser.parse_args()
    uri = args.backup.resolve().as_uri() + "?mode=ro&immutable=1"
    db = sqlite3.connect(uri, uri=True)
    db.row_factory = sqlite3.Row
    try:
        require(db.execute("PRAGMA integrity_check").fetchone()[0] == "ok", "invalid backup")
        files = outputs(db)
    finally:
        db.close()
    for path, content in files.items():
        if args.write:
            path.write_text(content)
        elif not path.exists() or path.read_text() != content:
            raise SystemExit(f"Out of date: {path.relative_to(ROOT)}")
    print("Verified 25 Coding sessions across 5 tasks.")
