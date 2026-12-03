import json
from decimal import Decimal as D


def percent(value):
    return round(float(100 * value), 4)


def run():
    sessions = [
        ("D1", {"A": D("0.02"), "B": D("0.01"), "C": D("0.01")}),
        ("D2", {"A": D("0.01"), "B": D("-0.28"), "C": D("0.02")}),
        ("D3", {"A": D("0"), "C": D("-0.01")}),
    ]
    survivors = {"A", "C"}
    historical_nav = current_nav = D(1)
    rows = []
    for day, returns in sessions:
        recent = [returns[symbol] for symbol in sorted(survivors & returns.keys())]
        past_r = sum(returns.values()) / len(returns)
        recent_r = sum(recent) / len(recent)
        historical_nav *= 1 + past_r
        current_nav *= 1 + recent_r
        rows.append([day, len(returns), len(recent), percent(past_r), percent(recent_r),
                     percent(historical_nav - 1), percent(current_nav - 1)])

    assert rows[1][3:5] == [-8.3333, 1.5]
    assert rows[-1][5:] == [-7.5756, 2.5074]
    return rows


if __name__ == "__main__":
    print(json.dumps(run()))
