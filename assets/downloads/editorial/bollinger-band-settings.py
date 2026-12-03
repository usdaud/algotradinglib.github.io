import csv
import json
from math import isclose
from pathlib import Path
from statistics import mean, pstdev


def bands(values, period, multiplier):
    window = values[-period:]
    center = mean(window)
    offset = multiplier * pstdev(window)
    upper, lower = center + offset, center - offset
    width = 100 * (upper - lower) / center
    percent_b = (window[-1] - lower) / (upper - lower) if offset else None
    return center, lower, upper, percent_b, width


with Path(__file__).with_name("kraken-daily-sample.csv").open(
    encoding="utf-8", newline=""
) as source:
    prices = [float(row["btc_close"]) for row in csv.DictReader(source)]

rows = []
for period, multiplier in [(20, 1), (20, 2), (20, 2.5), (40, 2)]:
    values = bands(prices, period, multiplier)
    rounded = [round(x, 3 if i > 2 else 2) if x is not None else None
               for i, x in enumerate(values)]
    rows.append([f"{period} × {multiplier}", *rounded])

assert bands([100] * 20, 20, 2) == (100, 100, 100, None, 0)
assert isclose(bands(prices, 20, 2)[4], 2 * bands(prices, 20, 1)[4])
print(json.dumps(rows))
