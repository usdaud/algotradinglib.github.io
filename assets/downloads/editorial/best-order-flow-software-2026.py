import json
from collections import defaultdict


def totals(tape):
    by_price = defaultdict(lambda: {"ask": 0, "bid": 0, "unknown": 0})
    for ticks, side, size in tape:
        by_price[ticks][side] += size

    def summarize(label, group):
        buy, sell, unknown = group["ask"], group["bid"], group["unknown"]
        delta = buy - sell
        return [label, buy, sell, unknown, delta, delta - unknown, delta + unknown]

    rows = [summarize(f"{ticks * 0.25:.2f}", group) for ticks, group in sorted(by_price.items())]
    combined = {side: sum(group[side] for group in by_price.values())
                for side in ("ask", "bid", "unknown")}
    rows.append(summarize("Σ", combined))
    return rows


def run():
    tape = [
        (400, "ask", 5), (400, "bid", 3), (400, "unknown", 4),
        (401, "ask", 2), (401, "bid", 7), (401, "unknown", 1),
        (402, "ask", 8), (402, "bid", 1),
    ]
    rows = totals(tape)
    assert rows[1][1:] == [2, 7, 1, -5, -6, -4]
    assert rows[-1][1:] == [15, 11, 5, 4, -1, 9]
    return rows


if __name__ == "__main__":
    print(json.dumps(run()))
