import csv
import json
from pathlib import Path


with Path(__file__).with_name("kraken-daily-sample.csv").open(
    encoding="utf-8", newline=""
) as source:
    prices = [float(row["btc_close"]) for row in csv.DictReader(source)]


def wilder_rsi(values, period):
    changes = [b - a for a, b in zip(values, values[1:])]
    gains = [max(move, 0) for move in changes]
    losses = [max(-move, 0) for move in changes]
    gain = sum(gains[:period]) / period
    loss = sum(losses[:period]) / period

    def reading(up, down):
        return 100 * up / (up + down) if up + down else 50

    result = [reading(gain, loss)]
    for up, down in zip(gains[period:], losses[period:]):
        gain = (gain * (period - 1) + up) / period
        loss = (loss * (period - 1) + down) / period
        result.append(reading(gain, loss))
    return result


def location(current, low, high):
    return (current - low) / (high - low) if high != low else None


rsi = wilder_rsi(prices, 14)
rows = []
for length in (7, 14, 28):
    window = rsi[-length:]
    low, high = min(window), max(window)
    raw = location(rsi[-1], low, high)
    assert 0 <= raw <= 1
    rows.append([length, round(rsi[-1], 4), round(low, 4),
                 round(high, 4), round(raw, 4)])
assert location(50, 50, 50) is None
assert location(60, 40, 65) == 0.8
assert len(rsi) == len(prices) - 14
print(json.dumps(rows))
