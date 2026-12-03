"""Reconcile fictional EUR/USD trade exports using common base units."""

from decimal import Decimal as D
import json

FEE_PER_MILLION = D("75")
LOT_UNITS = 100_000
ENTRY = D("1.1002")

exports = [
    ("EA", D(".10") * LOT_UNITS, D("1.1018")),
    ("cBot", D("10000"), D("1.1018")),
    ("Alt exit", D("10000"), D("1.1016")),
    ("Wrong lot", D(".01") * LOT_UNITS, D("1.1018")),
]
rows = []
for name, units, exit_bid in exports:
    gross = units * (exit_bid - ENTRY)
    fees = units * FEE_PER_MILLION * 2 / 1_000_000
    rows.append([name, int(units), float(exit_bid), float(gross),
                 float(fees), float(gross - fees)])
assert rows[0][1:] == rows[1][1:]
assert rows[0][5] == 14.5 and rows[2][5] == 12.5
assert rows[3][5] == 1.45
print(json.dumps(rows, indent=2))
