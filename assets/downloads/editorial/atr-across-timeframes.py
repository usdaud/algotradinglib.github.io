import csv
import json
from pathlib import Path
from statistics import mean


def read(name):
    with Path(__file__).with_name(name).open(encoding="utf-8", newline="") as source:
        return [(float(row["btc_high"]), float(row["btc_low"]),
                 float(row["btc_close"])) for row in csv.DictReader(source)]


def true_range(high, low, previous):
    return max(high - low, abs(high - previous), abs(low - previous))


def atr(bars, period):
    ranges = [true_range(high, low, prior[2])
              for prior, (high, low, _) in zip(bars, bars[1:])]
    value = mean(ranges[:period])
    for observed in ranges[period:]:
        value += (observed - value) / period
    return value


daily = read("kraken-daily-sample.csv")
four_hour = read("kraken-btc-four-hour-sample.csv")
assert daily[-1][2] == four_hour[-1][2] == 59953.9
assert true_range(110, 105, 98) == 12
assert atr([(105, 95, 100)] * 20, 14) == 10

rows = []
for label, bars, length, hours in (
    ("1D × 14", daily, 14, 336),
    ("4H × 14", four_hour, 14, 56),
    ("4H × 84", four_hour, 84, 336),
):
    value = atr(bars, length)
    rows.append([label, hours, round(value, 2),
                 round(100 * value / bars[-1][2], 3)])
print(json.dumps(rows))
