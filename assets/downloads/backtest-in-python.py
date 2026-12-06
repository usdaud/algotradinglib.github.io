"""Run a single-position strategy on the supplied synthetic daily candles."""

from collections import deque
from csv import DictReader
from decimal import Decimal
from pathlib import Path


def run_backtest(csv_path):
    cash = Decimal("1000")
    fee_rate = Decimal("0.001")
    closes = deque(maxlen=3)
    position = 0
    target = 0

    with csv_path.open(encoding="utf-8-sig", newline="") as source:
        for bar in DictReader(source):
            # Execute the position change decided at the previous close.
            quantity = target - position
            if quantity:
                price = Decimal(bar["Open"])
                fee = abs(quantity) * price * fee_rate
                cash_required = quantity * price + fee
                if cash_required > cash:
                    raise ValueError(f"Insufficient cash on {bar['Date']}")
                cash -= cash_required
                position = target
                side = "BUY" if quantity > 0 else "SELL"
                print(f"{bar['Date']} {side} {price:.2f} fee={fee:.3f}")

            # Form the signal only after this candle closes.
            closes.append(Decimal(bar["Close"]))
            if len(closes) == closes.maxlen:
                average = sum(closes) / len(closes)
                target = int(closes[-1] > average)

    if not closes:
        raise ValueError("The CSV contains no candles")

    final_equity = cash + position * closes[-1]
    print(f"Final equity: {final_equity:.3f}")


if __name__ == "__main__":
    run_backtest(Path(__file__).with_name("backtest-example.csv"))
