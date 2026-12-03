import csv
import json
from pathlib import Path
from statistics import mean


def ema(values, period):
    current = mean(values[:period])
    points = [current]
    weight = 2 / (period + 1)
    for value in values[period:]:
        current += weight * (value - current)
        points.append(current)
    return points


def macd(prices, fast, slow, signal):
    short = ema(prices, fast)[slow - fast:]
    long = ema(prices, slow)
    line = [a - b for a, b in zip(short, long)]
    trigger = ema(line, signal)
    return line[-1], trigger[-1], line[-1] - trigger[-1]


with Path(__file__).with_name("kraken-daily-sample.csv").open(
    encoding="utf-8", newline=""
) as source:
    prices = [float(row["btc_close"]) for row in csv.DictReader(source)]

rows = []
settings = [(12, 26, 9), (6, 26, 9), (12, 40, 9), (12, 26, 5)]
for fast, slow, signal in settings:
    values = macd(prices, fast, slow, signal)
    rows.append([f"{fast}/{slow}/{signal}", *(round(x, 2) for x in values)])

assert rows[0][1] == rows[-1][1] and rows[0][2] != rows[-1][2]
assert macd([100] * 60, 12, 26, 9) == (0, 0, 0)
assert len(ema(ema(prices, 26), 9)) == len(prices) - 26 - 9 + 2
print(json.dumps(rows))
