"""Recalculate the complete 25-run cohort from frozen v1.10 evidence."""
import argparse
import csv
import hashlib
import json
from collections import defaultdict
from decimal import Decimal as D, ROUND_HALF_UP
from pathlib import Path

ROOT = Path(__file__).resolve().parent
EXP = ROOT / "experiments"
SPEC = ROOT.parent / "docs/benchmark-scorecard.md"
VERSION = "1.11"
DATE = "2026-12-20"
TAG = f"v{VERSION}-{DATE}"
SCORE = f"score-{TAG}.json"
CARD = f"scorecard-{TAG}.json"
HEADER = "## Weighted Scorecard Summary"
HISTORICAL = "## Original weighted scores (v1.10)"
MAX = D("10")


def points(x):
    return float(x.quantize(D(".01"), rounding=ROUND_HALF_UP))


def check(ok, reason):
    if not ok:
        raise ValueError(reason)


def ratio(reference, value):
    check(0 < reference <= value, "invalid efficiency reference")
    return MAX * reference / value


def evaluate(run, fastest, lowest, digest):
    folder, cost, result = run
    score = json.loads((folder / "score.json").read_text())
    parts = score["components"]
    check(score["scorecard_version"] == "1.10" and
          all(score[k] == result[k] for k in ("candidate_id", "model_id", "run_id", "total_score")),
          f"unexpected baseline in {folder}")
    duration = D(str(result["duration_s"]))
    base = sum(D(str(parts[k])) for k in ("task_success", "quality_maintainability_architecture",
                                          "quality_findings"))
    passed = result["task_success_score"] == 35
    outcomes = set(score["acceptance_criteria"].values())
    check(parts["task_success"] == result["task_success_score"] in (0, 35) and
          (outcomes == {"pass"} if passed else "fail" in outcomes), f"gate mismatch in {folder}")
    old_iter = D(str(parts["corrective_iterations"]))
    old_time = D(15) * D(str(score["details"]["fastest_verified_duration_s"])) / duration
    check((points(base + old_iter + old_time) if passed else 0) == score["total_score"],
          f"cannot reproduce v1.10 in {folder}")
    iterations = old_iter / 2
    time = ratio(fastest, duration) if passed else None
    efficiency = ratio(lowest, cost) if passed else None
    total = points(base + time + efficiency + iterations) if passed else 0
    parts.update(time_efficiency=points(time) if passed else None,
                 cost_efficiency=points(efficiency) if passed else None,
                 corrective_iterations=points(iterations))
    score["details"].update(opencode_cost_usd=float(cost), lowest_cost_usd=float(lowest),
                            fastest_verified_duration_s=float(fastest))
    score["notes"] = [n for n in score["notes"] if not n.startswith("Time efficiency")]
    score["notes"].append("Only successful Coding runs set or receive time and cost scores.")
    score.update(scorecard_version=VERSION, scorecard_sha256=digest, total_score=total,
                 previous_total=result["total_score"], recalculated_on=DATE,
                 acceptance_gate="pass" if passed else "fail")
    result.update(scorecard_version=VERSION, score_reference=SCORE, time_score=parts["time_efficiency"],
                  iterations_score=parts["corrective_iterations"],
                  cost_score=parts["cost_efficiency"], opencode_cost_usd=float(cost), total_score=total)
    return score


def report(text, card):
    start = text.index("## Weighted Scorecard Summary")
    tail = text[text.index(HISTORICAL if HISTORICAL in text else HEADER, start):]
    tail = tail.replace(HEADER, HISTORICAL, 1)
    tail = tail.replace("## Human Selection & Integration Decision\n",
                        "## Human Selection & Integration Decision (original v1.10)\n", 1)
    intro = text[:start].replace("**Scorecard version:**", "**Original scorecard version:**")
    intro = "\n".join(line for line in intro.splitlines() if not line.startswith("- **Fastest verified Coding duration:"))
    winner = card["weighted_score_winner"]
    selected = card["selected_candidate"]
    match = "matches" if card["matches_weighted_winner"] else "differs from"
    lines = [intro.rstrip(), "", HEADER + " (v1.11)", "",
             f"Retrospective comparison on {DATE}. [All tasks](../../../results.md) · "
             f"[Scorecard]({CARD}). Only successful runs set the references. "
             f"Fastest: {card['fastest_verified_duration_s']:.3f} s (`{card['fastest_candidate']}`). Lowest estimate: "
             f"USD {card['lowest_cost_usd']:.9f} (`{card['lowest_cost_candidate']}`).",
             "", "| Rank | Candidate | Model | Task /35 | Quality /25 | Findings /15 | Time /10 | Cost /10 | Iter /5 | Total /100 |",
             "|---:|---|---|---:|---:|---:|---:|---:|---:|---:|"]
    for rank, row in enumerate(card["candidates"], 1):
        c = row["components"]
        cells = " | ".join(f"{c[k]:.2f}" if c[k] is not None else "—" for k in ("task_success", "quality_maintainability_architecture",
                         "quality_findings", "time_efficiency", "cost_efficiency", "corrective_iterations"))
        lines.append(f"| {rank} | `{row['candidate_id']}` | {row['model_id'].split('/')[-1]} | "
                     f"{cells} | **{row['total_score']:.2f}** |")
    lines.extend(["", f"The original owner selection `{selected}` {match} the v1.11 winner "
                  f"`{winner['candidate_id']}` ({winner['total_score']:.2f}/100). "
                  "Totals use unrounded components."])
    if card["task_id"] == "TASK-0005":
        lines.append("Candidate-03 failed acceptance. Its raw time and cost remain recorded, its efficiency scores are inapplicable and its total is zero.")
    return "\n".join(lines) + "\n\n" + tail


def build():
    digest = hashlib.sha256(SPEC.read_bytes()).hexdigest()
    files, groups, models = {}, defaultdict(list), defaultdict(list)
    with (EXP / "coding-tokens.csv").open() as source:
        for row in csv.DictReader(source):
            folder = EXP / row["task_id"] / row["experiment_id"] / "runs" / row["candidate_id"] / row["run_id"]
            result = json.loads((folder / "result.json").read_text())
            check(all(row[k] == result[k] for k in ("model_id", "candidate_id", "run_id")),
                  f"wrong CSV row for {folder}")
            groups[folder.parents[2]].append((folder, D(row["opencode_cost_usd"]), result))
    check(len(groups) == 5, "expected five tasks")
    links = []
    for directory, runs in sorted(groups.items()):
        old = json.loads((directory / "scorecard.json").read_text())
        task = old["task_id"]
        check(len(runs) == len({r["model_id"] for _, _, r in runs}) == 5 and
              {r["candidate_id"] for _, _, r in runs} == {r["candidate_id"] for r in old["candidates"]},
              f"incomplete cohort for {task}")
        eligible = [run for run in runs if run[2]["task_success_score"] == 35]
        check(eligible, f"no successful run to rank in {task}")
        quickest = min(eligible, key=lambda r: r[2]["duration_s"])[2]
        fastest = D(str(quickest["duration_s"]))
        _, lowest, cheapest = min(eligible, key=lambda r: r[1])
        rows = []
        for run in runs:
            folder, _, result = run
            score = evaluate(run, fastest, lowest, digest)
            files[folder / SCORE] = score
            files[folder / f"evaluated-{TAG}.json"] = result
            rows.append({k: score[k] for k in ("candidate_id", "model_id", "run_id", "components",
                                               "previous_total", "total_score", "acceptance_gate")})
            rows[-1].update(duration_s=result["duration_s"], opencode_cost_usd=result["opencode_cost_usd"],
                            evidence=str((folder / SCORE).relative_to(directory)))
            models[score["model_id"]].append(D(str(score["total_score"])))
        rows.sort(key=lambda r: -r["total_score"])
        winner = {k: rows[0][k] for k in ("candidate_id", "model_id", "run_id", "total_score")}
        selected = old["human_selection"]["selected_candidate"]
        card = dict(task_id=task, experiment_id=directory.name, scorecard_version=VERSION,
                    scorecard_sha256=digest, recalculated_on=DATE, original="scorecard.json",
                    fastest_candidate=quickest["candidate_id"],
                    fastest_verified_duration_s=float(fastest), lowest_cost_usd=float(lowest),
                    lowest_cost_candidate=cheapest["candidate_id"], candidates=rows,
                    weighted_score_winner=winner, selected_candidate=selected,
                    matches_weighted_winner=selected == winner["candidate_id"])
        files[directory / CARD] = card
        path = directory / "report.md"
        files[path] = report(path.read_text(), card)
        links.append(f"| [{task}]({path.relative_to(ROOT)}) | {old['weighted_score_winner']['candidate_id']} "
                     f"| {winner['candidate_id']} | {winner['model_id'].split('/')[-1]} "
                     f"| {winner['total_score']:.2f} | {selected} |")
    check(len(models) == 5 and all(len(v) == 5 for v in models.values()), "unequal task sets")
    lines = ["# Coding karşılaştırması · 1.11", "",
             "20 Aralık 2026 tarihli geriye dönük hesaplamada görev başarısı 35, kod kalitesi 25, "
             "bulgular 15, süre 10, tahmini maliyet 10 ve düzeltmeler 5 puandır. Kullanıcı seçimleri korunur.", "",
             "## Beş görevde puanlar", "",
             "| Model | TASK-0001 | TASK-0002 | TASK-0003 | TASK-0004 | TASK-0005 | Ortalama |",
             "|---|---:|---:|---:|---:|---:|---:|"]
    for name, scores in sorted(models.items(), key=lambda item: -sum(item[1])):
        lines.append(f"| {name.split('/')[-1]} | " + " | ".join(f"{s:.2f}" for s in scores)
                     + f" | **{points(sum(scores)/5):.2f}** |")
    lines.extend(["", "## Görev bazında sonuçlar", "",
                  "| Rapor | 1.10 birincisi | 1.11 birincisi | Model (1.11) | Puan | Kullanıcı seçimi |",
                  "|---|---|---|---|---:|---|", *links, "",
                  "Her görevde süre puanı `10 × en kısa süre / aday süresi`, maliyet puanı "
                  "`10 × en düşük tahmini maliyet / aday maliyeti` olarak hesaplanır. "
                  "Düzeltmeler dahildir. Referanslar yalnızca kabul kriterlerini geçen koşular arasından ayrı ayrı seçilir. "
                  "Toplam, bileşenler yuvarlanmadan hesaplanır. Ortalama beş görev puanını kapsar.", "",
                  "TASK-0005’te candidate-03 kabul kriterlerini geçemedi. Süre ve maliyette referans "
                  "alınmadı. Sıfır puanı beş görev ortalamasına dahildir. Süre referansı Sonnet "
                  "(117,222 sn), maliyet referansı Terra (0,17457645 USD) oldu.", "",
                  "[Puanlama kuralları](../docs/benchmark-scorecard.md) · [Maliyet ve tokenlar](coding-tokens.md)", "",
                  "Repo kökünde `python3 .benchmark/rescore.py` ile kayıtlı CSV ve 1.10 verilerini "
                  "kullanarak doğrula. Veritabanı gerekmez. `--write` sürümlü JSON kayıtlarını ve "
                  "raporları üretir. Orijinal score.json, result.json ve scorecard.json 1.10’a aittir. "
                  f"1.11 kayıtları `-{TAG}.json` ile biter."])
    files[ROOT / "results.md"] = "\n".join(lines) + "\n"
    return files


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    for path, value in build().items():
        content = value if isinstance(value, str) else json.dumps(value, indent=2, ensure_ascii=False) + "\n"
        if path.exists() and path.read_text() == content:
            continue
        if not args.write:
            raise SystemExit(f"Missing or inconsistent record: {path}")
        path.write_text(content)
    print("Verified 25 v1.11 scores and five task rankings.")
