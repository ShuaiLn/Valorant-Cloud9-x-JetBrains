"""V2 scoring of independently reviewed, pseudonymous trials only. No collection or publication."""

from collections import Counter
from dataclasses import dataclass
from math import isfinite
from statistics import median

TASKS = ("setup", "compare", "contingency", "sparse")
VIEWS = ("detail", "brief")
OUTCOMES = ("submitted", "timeout", "abandoned", "failed")


@dataclass(frozen=True)
class Trial:
    participant: int
    task: str
    view: str
    case: str
    first: bool
    status: str
    elapsed: float
    load: float
    correct: bool
    link: bool
    caveat: bool
    misread: bool
    hints: int = 0
    errors: int = 0
    utility: int | None = None

    @property
    def success(self):
        return (
            self.status == "submitted"
            and self.correct
            and self.link
            and self.caveat
            and not self.misread
        )


def stats(values):
    if not values:
        return {"n": 0, "median": None, "limits": None}
    return {"n": len(values), "median": median(values), "limits": [min(values), max(values)]}


def score(rows):
    if not rows:
        return {"status": "NOT_RUN", "attempts": 0, "tasks": {}}
    trials = {}
    for t in rows:
        if (
            t.task not in TASKS
            or t.view not in VIEWS
            or t.case not in ("A", "B")
            or t.status not in OUTCOMES
            or type(t.participant) is not int
            or not 1 <= t.participant <= 5
            or not 0 <= t.elapsed <= 300
            or not isfinite(t.load)
            or t.load < 0
            or t.status == "timeout"
            and t.elapsed != 300
            or any(type(v) is not bool for v in (t.first, t.correct, t.link, t.caveat, t.misread))
            or any(type(n) is not int or n < 0 for n in (t.hints, t.errors))
            or t.utility is not None
            and t.utility not in range(1, 6)
        ):
            raise ValueError("Invalid trial")
        key = t.participant, t.task, t.view
        if key in trials:
            raise ValueError("Keep first trial and record errors within it")
        trials[key] = t
    people = {t.participant for t in rows}
    complete = 3 <= len(people) <= 5
    tasks = {}
    for task in TASKS:
        result = {}
        for view in VIEWS:
            sample = [t for t in rows if (t.task, t.view) == (task, view)]
            complete &= (
                len(sample) == len(people) and abs(sum(1 if t.first else -1 for t in sample)) <= 1
            )
            result[view] = {
                "attempts": len(sample),
                "successes": sum(t.success for t in sample),
                "statuses": dict(Counter(t.status for t in sample)),
                "seconds": stats([t.elapsed for t in sample if t.success]),
                "load": stats([t.load for t in sample]),
                "errors": sum(t.errors for t in sample),
                "hints": sum(t.hints for t in sample),
                "misreads": sum(t.misread for t in sample),
                "utility": stats([t.utility for t in sample if t.utility is not None]),
            }
        paired = []
        for person in people:
            a, b = (trials.get((person, task, v)) for v in VIEWS)
            if a and b:
                if a.first == b.first or a.case == b.case:
                    raise ValueError("Require equivalent disjoint cases and one first view")
                if a.success and b.success:
                    paired.append(b.elapsed - a.elapsed)
        result["briefMinusDetailSeconds"] = stats(paired)
        tasks[task] = result
    return {
        "status": "SCORED" if complete else "INCOMPLETE",
        "attempts": len(rows),
        "interpretationReview": any(t.misread for t in rows),
        "tasks": tasks,
    }
