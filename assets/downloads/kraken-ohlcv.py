"""Export closed Kraken spot candles to standard output as CSV."""

import argparse
from contextlib import nullcontext
import csv
from datetime import datetime, timezone
from decimal import Decimal
import json
from pathlib import Path
import sys
from urllib.parse import urlencode
from urllib.request import urlopen


def closed_candles(pair, interval):
    query = urlencode({"pair": pair, "interval": interval})
    with urlopen(f"https://api.kraken.com/0/public/OHLC?{query}", timeout=20) as response:
        payload = json.load(response)
    if payload["error"]:
        raise ValueError(", ".join(payload["error"]))

    records = payload["result"]
    [candles] = [rows for key, rows in records.items() if key != "last"]
    previous_time = None
    for time, open_, high, low, close, _, volume, trades in candles[:-1]:
        if time % (interval * 60) or (previous_time is not None and time <= previous_time):
            raise ValueError(f"Misaligned or unordered candle at {time}")
        prices = [Decimal(price) for price in (open_, high, low, close)]
        if not all(price.is_finite() and price > 0 for price in prices):
            raise ValueError(f"Invalid price at {time}")
        if not prices[2] <= min(prices[0], prices[3]) <= max(prices[0], prices[3]) <= prices[1]:
            raise ValueError(f"Invalid high/low at {time}")
        amount = Decimal(volume)
        if not amount.is_finite() or amount < 0 or not isinstance(trades, int) or trades < 0:
            raise ValueError(f"Invalid volume or trade count at {time}")
        previous_time = time
        yield datetime.fromtimestamp(time, timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), open_, high, low, close, volume, trades


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--pair", choices=("XBTUSD", "ETHUSD"), default="XBTUSD")
    parser.add_argument("--interval", type=int, choices=(1, 5, 15, 30, 60, 240, 1440), default=1440)
    parser.add_argument("--output", type=Path, help="UTF-8 CSV file to create")
    args = parser.parse_args()

    rows = list(closed_candles(args.pair, args.interval))
    if not rows:
        parser.error("The API returned no closed candles")
    destination = args.output.open("x", encoding="utf-8", newline="") if args.output else nullcontext(sys.stdout)
    with destination as output:
        writer = csv.writer(output, lineterminator="\n")
        writer.writerow(("time_utc", "open", "high", "low", "close", "volume_base", "trades"))
        writer.writerows(rows)


if __name__ == "__main__":
    main()
