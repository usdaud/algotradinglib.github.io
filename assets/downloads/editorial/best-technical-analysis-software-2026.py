import argparse
import json
from statistics import mean


PREVIOUS_CLOSES = (97, 98, 99, 99, 100, 101)
BARS = (
    ("09:45", 103, 99), ("10:00", 102, 102), ("10:15", 105, 101),
    ("10:30", 104, 100), ("10:45", 101, 101), ("11:00", 105, 104),
)


def compare_alerts(period):
    closes = list(PREVIOUS_CLOSES)
    rows = []
    for bar_end, high, close in BARS:
        level = mean(closes[-period:])
        rows.append([bar_end, round(level, 4), high, close, int(high > level), int(close > level)])
        closes.append(close)
    return rows


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Compare intrabar and close alerts against a lagged SMA.")
    parser.add_argument("--period", type=int, choices=range(1, len(PREVIOUS_CLOSES) + 1), default=3)
    args = parser.parse_args()
    print(json.dumps(compare_alerts(args.period)))
