"""Audit a downloadable Kraken candle snapshot and summarize the last six rows."""

import csv
from datetime import date, timedelta
from decimal import Decimal as D
import json
from pathlib import Path

FILE = Path(__file__).with_name("kraken-daily-sample.csv")
with FILE.open(encoding="utf-8", newline="") as stream:
    candles = list(csv.DictReader(stream))

previous_day = None
previous_close = None
results = []
for candle in candles:
    day = date.fromisoformat(candle["date"])
    open_, high, low, close, volume = (
        D(candle["btc_" + field]) for field in ("open", "high", "low", "close", "volume")
    )
    assert low <= min(open_, close) <= max(open_, close) <= high
    assert volume >= 0 and low > 0
    if previous_day is not None:
        assert day == previous_day + timedelta(days=1), f"Gap before {day}"
        change_pct = 100 * (close / previous_close - 1)
        results.append([day.isoformat(), float(close), float(high - low),
                        float(round(change_pct, 4)), float(round(volume, 3))])
    previous_day, previous_close = day, close

assert len(candles) == 120 and previous_day == date(2026, 11, 29)
assert results[-1][1:3] == [59953.9, 2733.1]
print(json.dumps(results[-6:], indent=2))
