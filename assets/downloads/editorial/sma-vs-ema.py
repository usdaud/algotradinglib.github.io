import csv
import json
from math import isclose
from pathlib import Path
from statistics import mean


def averages(values, period):
    simple = mean(values[-period:])
    exponential = mean(values[:period])
    weight = 2 / (period + 1)
    for close in values[period:]:
        exponential += weight * (close - exponential)
    return simple, exponential, weight


with Path(__file__).with_name("kraken-daily-sample.csv").open(
    encoding="utf-8", newline=""
) as source:
    prices = [float(row["btc_close"]) for row in csv.DictReader(source)]

rows = []
for period in (5, 10, 20, 40):
    simple, exponential, weight = averages(prices, period)
    rows.append([period, round(simple, 2), round(exponential, 2),
                 round(exponential - simple, 2), round(100 * weight, 2)])

assert averages([100] * 10, 5)[:2] == (100, 100)
simple, exponential, _ = averages([100, 100, 100, 110], 3)
assert isclose(simple, 310 / 3)
assert exponential == 105
print(json.dumps(rows))
