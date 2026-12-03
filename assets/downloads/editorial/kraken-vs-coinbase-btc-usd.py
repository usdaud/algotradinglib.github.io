"""Test different buy sizes on two fictional BTC/USD order books."""

from decimal import Decimal as D
import json

MID = D("60000")
A = [("60010", ".03"), ("60040", ".04"), ("60120", ".02")]
B = [("60020", ".06"), ("60065", ".08"), ("60100", ".06")]


def price_impact(book, amount):
    remaining = amount
    notional = D(0)
    for price, volume in sorted((D(p), D(v)) for p, v in book):
        fill = min(remaining, volume)
        remaining -= fill
        notional += D(price) * fill
        if remaining == 0:
            average = notional / amount
            bps = (average / MID - 1) * 10_000
            return [float(round(average, 2)), float(round(bps, 4)), 0]
    return [None, None, float(remaining)]


rows = [[amount, *price_impact(A, D(amount)), *price_impact(B, D(amount))]
        for amount in [".02", ".05", ".08", ".12"]]
assert rows[1][1:4] == [60022, 3.6667, 0]
assert rows[3][1:4] == [None, None, .03]
assert rows[3][4] == 60042.50
print(json.dumps(rows, indent=2))
