import argparse
from decimal import Decimal
import json


TRADES = (
    ("B1", "Breakout", ((60, "100"), (40, "100.25")), ((50, "101"), (50, "101.20"))),
    ("P1", "Pullback", ((100, "50"),), ((60, "49.80"), (40, "50.10"))),
    ("B2", "Breakout", ((80, "25"),), ((80, "24.50"),)),
    ("P2", "Pullback", ((40, "80"),), ((40, "81.25"),)),
)


def ledger(fee_per_fill):
    cumulative_net = Decimal(0)
    rows = []
    for trade_id, tag, buys, sells in TRADES:
        assert sum(quantity for quantity, _ in buys) == sum(quantity for quantity, _ in sells)
        entry_value = sum(quantity * Decimal(price) for quantity, price in buys)
        exit_value = sum(quantity * Decimal(price) for quantity, price in sells)
        gross = exit_value - entry_value
        fees = (len(buys) + len(sells)) * fee_per_fill
        net = gross - fees
        cumulative_net += net
        rows.append([trade_id, tag, float(gross), float(fees), float(net), float(cumulative_net)])
    return rows


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Reconcile gross and net P&L from partial fills.")
    parser.add_argument("--fee-per-fill", type=Decimal, default=Decimal("0.65"))
    args = parser.parse_args()
    if args.fee_per_fill < 0:
        parser.error("The fill fee must be nonnegative.")
    print(json.dumps(ledger(args.fee_per_fill)))
