"""Inspect local development evidence. No model fitting, record export or new network access."""

import argparse
from collections import Counter, defaultdict

import numpy as np

from analytics.ability_sample import NAME
from analytics.ability_study import batches
from analytics.cohort import GRID_REVISION, ROOT, Index, Offline, authorize, load, save
from analytics.prefixes import INPUT, SHARD
from analytics.store import lock
from backend.fusion import digest
from benchmarks.expanded import REG, binary, matrix, project
from benchmarks.utility_calibration import probabilities

REVIEW = "phase7-review-2"


def sequence_scores(labels, predicted, unknown):
    """Teacher-forced adjacent tokens. An unknown target never counts as a correct ability."""
    truth = [-1 if v == unknown else v for v in labels]
    prior = list(range(len(truth) + 1))
    for i, token in enumerate(predicted, 1):
        row = [i]
        for j, target in enumerate(truth, 1):
            row.append(min(row[-1] + 1, prior[j] + 1, prior[j - 1] + int(target != token)))
        prior = row
    return [int(prior[-1] == 0), prior[-1] / max(1, len(truth), len(predicted))]


def utility_review():
    tuned = load(NAME + "-frozen")
    model = load(REG + "-frozen")["cast"]
    assert tuned["test"] == load(NAME + "-reservation")
    result = [[], []]
    classes = [Counter(), Counter()]
    truth = Counter()
    length = 0
    unknown = len(model["vocab"])
    for sid in tuned["test"]:
        games = load(NAME + "-" + sid)["sequences"]
        study = next(batches(model, [(sid, games)]))
        _, _, y, base, factor = study
        p = probabilities(base, factor, tuned["tuned"]["power"], tuned["tuned"]["temperature"])
        start = 0
        windows = []
        for *_, seq in games:
            chain = 0
            for event in seq + [None]:
                if event is not None:
                    chain += 1
                else:
                    if chain >= 2:
                        end = start + chain - 1
                        windows.append(slice(start, end))
                        start = end
                    chain = 0
        assert start == len(y)
        length += start
        truth.update(y.tolist())
        for i, probs in enumerate((p, base)):
            labels = probs.argmax(axis=1)
            classes[i].update((int(a), int(b)) for a, b in zip(y, labels, strict=True))
            for w in windows:
                result[i].append(sequence_scores(y[w], labels[w], unknown))
    summary = []
    for tally, seq in zip(classes, result, strict=True):
        tp = sum(v for (a, b), v in tally.items() if a == b and a != unknown)
        predicted = Counter()
        for (_, b), v in tally.items():
            predicted[b] += v
        macro = np.mean([2 * tally[a, a] / (n + predicted[a]) for a, n in truth.items() if a != unknown])
        exact, distance = np.mean(seq, axis=0)
        summary.append(
            dict(
                n=length,
                chains=len(seq),
                exact=float(exact),
                edit=float(distance),
                microF1=tp / length,
                macroF1=float(macro),
            )
        )
    return summary


def participants(index, sid):
    members = defaultdict(set)
    for r in index.roster(sid):
        if r["participation_status"] == "active" and r["player_id"]:
            members[r["game_id"], r["team_id"]].add(r["player_id"])
    return {key: tuple(sorted(group)) for key, group in members.items() if len(group) == 5}


def roster_review(data, built):
    # Observed participation is used as a post-hoc slice, never a pregame feature.
    idx = Index(store=Offline(), rev=GRID_REVISION)
    training, _, test = data["split"]
    base = set()
    for sid in training:
        base.update((team, ids) for (_, team), ids in participants(idx, sid).items())
    sides = {}
    exposed = {}
    for sid in test:
        members = participants(idx, sid)
        for game in idx.games[sid]:
            gid = game["game_id"]
            for side in ("team1", "team2"):
                team = game[side + "_id"]
                roster = members.get((gid, team))
                sides[gid, team] = game[side + "_side"]
                exposed[gid, team] = None if not roster else (team, roster) in base
    rows = defaultdict(list)
    for r in data["rows"]:
        if r[0] in test and r[1] == "map":
            rows["map"].append(r)
    for sid in sorted(set(test) & set(data["events"])):
        for r in load(SHARD + sid)["rows"]:
            if r[1] in ("recovery", "opening"):
                rows[r[1]].append(r)
    result = {}
    for task, sample in rows.items():
        x, y = matrix(sample)
        model = built["models"][task]
        p = project(model["model"], x)
        q = project(model["baseline"], x[:, model["simpleFeatures"]])
        slices = defaultdict(list)
        for i, r in enumerate(sample):
            gid = r[3].split("/")[0]
            known = [exposed.get((gid, t)) for t in r[6:8]]
            label = "incomplete" if None in known else "both seen" if all(known) else "new lineup"
            slices["roster/" + label].append(i)
            slices["initial side/" + sides.get((gid, r[6]), "unknown")].append(i)
        result[task] = {
            name: dict(
                model=binary(y[ii], p[ii]),
                simple=binary(y[ii], q[ii]),
                series=len({sample[i][0] for i in ii}),
            )
            for name, ii in slices.items()
        }
    return result


def build():
    authorize()
    data = load(INPUT)
    built = load(REG + "-frozen")
    assert built["signature"]["inputs"] == digest(data)
    pin = digest([built["signature"], load(NAME)["signature"]])
    if (ROOT / (REVIEW + ".pack")).exists():
        report = load(REVIEW)
        assert report["pin"] == pin
        return report
    result = dict(pin=pin, utility=utility_review(), rosters=roster_review(data, built), release=False)
    save(REVIEW, result)
    return result


def show(report, task):
    print("Withheld local evaluation. No player or strategy recommendations.")
    if task in ("all", "utility"):
        print("Recorded tokens • next event conditioned on an observation")
        for name, values in zip(("calibrated", "first-order"), report["utility"], strict=True):
            print(name, {k: round(v, 5) for k, v in values.items()})
    for k, output in load(REG)["results"].items():
        if task not in ("all", k):
            continue
        print(k, output["series"], "independent series", output["split"], "observations by split")
        slices = {
            **output["subgroups"],
            **{a: v["model"] for a, v in report["rosters"].get(k, {}).items()},
        }
        for label, m in sorted(slices.items()):
            print(
                label,
                m["n"],
                "rows • loss",
                round(m["logLoss"], 4),
                "• Brier",
                round(m["brier"], 4),
                "• ECE",
                round(m["ece"], 4),
            )
        print("Top confidence vs observed accuracy")
        for i, (n, total, hits) in enumerate(output["metrics"]["bins"]):
            if n:
                print(
                    f"{i / 10:.1f}–{(i + 1) / 10:.1f} {int(n):>6}  {total / n:.3f} {hits / n:.3f}  "
                    + "▮" * round(hits / n * 24)
                )


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--task",
        choices=("map", "match", "recovery", "opening", "round", "utility", "all"),
        default="all",
    )
    with lock(ROOT / (REVIEW + "-lock")):
        show(build(), parser.parse_args().task)
