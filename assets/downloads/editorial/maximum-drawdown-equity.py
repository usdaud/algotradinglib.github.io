import csv
import json
from math import isclose
from pathlib import Path


def drawdowns(marks):
    peak, peak_date = marks[0][1], marks[0][0]
    for date, equity in marks:
        if equity >= peak:
            peak, peak_date = equity, date
        yield date, equity, peak, 100 * (equity / peak - 1), peak_date


with Path(__file__).with_name("kraken-daily-sample.csv").open(
    encoding="utf-8", newline=""
) as source:
    prices = [(row["date"], float(row["btc_close"])) for row in csv.DictReader(source)]

units = 1000 / prices[0][1]
path = [(day, price * units) for day, price in prices]
measurements = list(drawdowns(path))
worst = min(measurements, key=lambda row: row[3])
assert worst[0] == "2026-11-20" and worst[-1] == "2026-09-21"
assert isclose(worst[3], -32.089479847286984)
assert min(row[3] for row in drawdowns([(1, 100), (2, 120), (3, 90)])) == -25

rows = [[day, round(equity, 2), round(peak, 2), round(drawdown, 3), peak_date]
        for day, equity, peak, drawdown, peak_date in measurements]
print(json.dumps(rows))
