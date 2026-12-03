"""Compare one simulated spot purchase across four fictional USD order books."""

from decimal import Decimal as D
import json

SIZE = D("0.05")  # BTC
MID = D("60000")   # USD per BTC at the decision timestamp

BOOKS = {
    "A": (10, [("60015", "0.02"), ("60060", "0.06")]),
    "B": (25, [("60012", "0.08"), ("60100", "0.05")]),
    "C": (40, [("60008", "0.03"), ("60020", "0.05")]),
    "D": (80, [("60010", "0.10")]),
}


def sweep(asks, size):
    remaining = size
    notional = D(0)
    for price, available in sorted((D(p), D(q)) for p, q in asks):
        fill = min(available, remaining)
        notional += price * fill
        remaining -= fill
        if remaining == 0:
            return notional
    raise ValueError(f"Insufficient depth: {remaining} BTC unfilled")


def usd(value):
    return float(round(value, 4))


rows = []
for venue, (fee_bps, asks) in BOOKS.items():
    notional = sweep(asks, SIZE)
    price_cost = notional - SIZE * MID
    commission = notional * fee_bps / 10_000
    full_cost = price_cost + commission
    rows.append([
        venue, fee_bps, usd(notional / SIZE), usd(price_cost),
        usd(commission), usd(full_cost), usd(10_000 * full_cost / (SIZE * MID)),
    ])

assert rows[0][2:6] == [60042.0, 2.1, 3.0021, 5.1021]
assert rows[0][5] < rows[-1][5]
try:
    sweep(BOOKS["A"][1], D("1"))
except ValueError:
    pass
else:
    raise AssertionError("Insufficient depth must be visible")

print(json.dumps(rows, indent=2))
