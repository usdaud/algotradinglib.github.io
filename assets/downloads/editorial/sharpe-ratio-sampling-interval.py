import csv
import json
from datetime import date, timedelta
from math import isclose, prod, sqrt
from pathlib import Path
from statistics import mean, stdev


with Path(__file__).with_name("kraken-daily-sample.csv").open(
    encoding="utf-8", newline=""
) as source:
    marks = [(date.fromisoformat(row["date"]), float(row["btc_close"]))
             for row in csv.DictReader(source)]

assert all(right[0] - left[0] == timedelta(days=1)
           for left, right in zip(marks, marks[1:]))
returns = [(right[0], right[1] / left[1] - 1) for left, right in zip(marks, marks[1:])]
start = next(i for i, (day, _) in enumerate(returns) if day.weekday() == 0)
daily = [value for _, value in returns[start:]]
daily = daily[:len(daily) // 7 * 7]
weekly = [prod(1 + r for r in daily[i:i + 7]) - 1
          for i in range(0, len(daily), 7)]
assert len(daily) == 119 and len(weekly) == 17
assert isclose(prod(1 + r for r in daily), prod(1 + r for r in weekly))

rows = []
for step, values in [(1, daily), (7, weekly)]:
    benchmark = 1.04 ** (step / 365) - 1
    excess = [r - benchmark for r in values]
    average, deviation = mean(excess), stdev(excess)
    ratio = average / deviation
    rows.append([f"{step}D", len(values), round(100 * benchmark, 4),
                 round(100 * average, 4), round(100 * deviation, 4),
                 round(ratio, 4), round(ratio * sqrt(365 / step), 4)])

print(json.dumps(rows))
