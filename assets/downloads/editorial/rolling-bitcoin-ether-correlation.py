import csv
import json
from datetime import date, timedelta
from math import isclose, sqrt
from pathlib import Path
from statistics import mean


def pearson(x, y):
    if len(x) != len(y) or len(x) < 2:
        return None
    x_mean, y_mean = mean(x), mean(y)
    dx, dy = [a - x_mean for a in x], [b - y_mean for b in y]
    denominator = sqrt(sum(a * a for a in dx) * sum(b * b for b in dy))
    return sum(a * b for a, b in zip(dx, dy)) / denominator if denominator else None


with Path(__file__).with_name("kraken-daily-sample.csv").open(
    encoding="utf-8", newline=""
) as source:
    prices = list(csv.DictReader(source))

dates = [date.fromisoformat(row["date"]) for row in prices]
assert all(b - a == timedelta(days=1) for a, b in zip(dates, dates[1:]))


def changes(column):
    series = [float(row[column]) for row in prices]
    return [b / a - 1 for a, b in zip(series, series[1:])]


btc, eth = changes("btc_close"), changes("eth_close")
rows = []
for period in (14, 30, 60, 90):
    aligned = pearson(btc[-period:], eth[-period:])
    lagged = pearson(btc[-period:], eth[-period - 1:-1])
    rows.append([period, round(aligned, 4), round(lagged, 4),
                 dates[-period].isoformat(), dates[-1].isoformat()])

assert isclose(pearson([1, 2, 3], [3, 2, 1]), -1)
assert pearson([1, 1, 1], [3, 2, 1]) is None
print(json.dumps(rows))
