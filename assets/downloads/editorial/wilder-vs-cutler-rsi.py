import csv
import json
from pathlib import Path


with Path(__file__).with_name("kraken-daily-sample.csv").open(
    encoding="utf-8", newline=""
) as source:
    prices = [float(row["btc_close"]) for row in csv.DictReader(source)]


def score(gain, loss):
    return 100 * gain / (gain + loss) if gain + loss else 50


def compare(values, period):
    moves = [b - a for a, b in zip(values, values[1:])]
    gains = [max(move, 0) for move in moves]
    losses = [max(-move, 0) for move in moves]
    gain, loss = sum(gains[:period]) / period, sum(losses[:period]) / period
    for up, down in zip(gains[period:], losses[period:]):
        gain = (gain * (period - 1) + up) / period
        loss = (loss * (period - 1) + down) / period
    return score(gain, loss), score(sum(gains[-period:]), sum(losses[-period:]))


rows = []
for period in (7, 14, 28, 50):
    wilder, cutler = compare(prices, period)
    rows.append([period, round(wilder, 2), round(cutler, 2),
                 round(wilder - cutler, 2)])

assert compare([100] * 20, 14) == (50, 50)
assert compare(list(range(20)), 14) == (100, 100)
# With no updates after the seed, both methods use the same moves.
assert compare([100, 105, 102], 2) == (62.5, 62.5)
print(json.dumps(rows))
