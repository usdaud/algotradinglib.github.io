import argparse
from decimal import Decimal
import json


LONG_STRIKE, SHORT_STRIKE = Decimal(100), Decimal(110)
LONG_PREMIUM, SHORT_PREMIUM = Decimal("5.20"), Decimal("1.80")
MULTIPLIER = 100
EXPIRY_PRICES = ("95", "100", "105", "110", "115")


def expiry_payoff(fees):
    debit = (LONG_PREMIUM - SHORT_PREMIUM) * MULTIPLIER
    rows = []
    for price in map(Decimal, EXPIRY_PRICES):
        long_value = max(price - LONG_STRIKE, 0) * MULTIPLIER
        short_liability = max(price - SHORT_STRIKE, 0) * MULTIPLIER
        net = long_value - short_liability - debit - fees
        rows.append([float(price), float(long_value), float(short_liability), float(debit), float(net)])
    return rows


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Compute expiration P&L for one call debit spread.")
    parser.add_argument("--fees", type=Decimal, default=Decimal("1.30"))
    args = parser.parse_args()
    if args.fees < 0:
        parser.error("Fees must be nonnegative.")
    print(json.dumps(expiry_payoff(args.fees)))
