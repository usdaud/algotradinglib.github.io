import csv
import json
from pathlib import Path
from statistics import mean


with Path(__file__).with_name("kraken-daily-sample.csv").open(
    encoding="utf-8", newline=""
) as source:
    prices = [(float(row["btc_open"]), float(row["btc_close"]))
              for row in csv.DictReader(source)]

closes = [close for _, close in prices]
first_trade_bar = 40
capital = 10_000


def run(fast, slow, fee):
    cash, units = capital, 0.0
    peak, max_drawdown, fills = capital, 0.0, 0
    for index in range(first_trade_bar, len(prices)):
        open_, close = prices[index]
        long = mean(closes[index - fast:index]) > mean(closes[index - slow:index])
        if long and not units:
            units = cash / (open_ * (1 + fee))
            cash = 0
            fills += 1
        elif not long and units:
            cash, units = units * open_ * (1 - fee), 0
            fills += 1
        equity = cash + units * close
        peak = max(peak, equity)
        max_drawdown = max(max_drawdown, 1 - equity / peak)
    return fills, 100 * (equity / capital - 1), 100 * max_drawdown, units


rows = []
for fast in (5, 10, 15):
    for slow in (20, 30, 40):
        fills, base_return, drawdown, units = run(fast, slow, 0.001)
        stress_fills, stress_return, _, _ = run(fast, slow, 0.0025)
        assert fills == stress_fills and stress_return <= base_return
        rows.append([f"{fast}/{slow}", fills, round(base_return, 2),
                     round(stress_return, 2), round(drawdown, 2), round(units, 5)])
assert len(rows) == 9 and any(row[1] > 2 for row in rows)
print(json.dumps(rows))
