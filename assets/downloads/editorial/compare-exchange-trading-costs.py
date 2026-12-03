"""Find the break-even price impact for two hypothetical venues."""

from decimal import Decimal as D
import json

FEE_A = D(12)
FEE_B = D(7)
PRICE_A = D(4)
sizes = [(1000, 1), (2500, 4), (5000, 9), (10000, 15)]
break_even_impact = FEE_A + PRICE_A - FEE_B

rows = []
for notional, price_b in sizes:
    cost_a = FEE_A + PRICE_A
    cost_b = FEE_B + price_b
    rows.append([notional, price_b, int(cost_a), int(cost_b),
                 float(D(notional) * cost_a / 10_000),
                 float(D(notional) * cost_b / 10_000)])

assert break_even_impact == 9
assert rows[2][2:] == [16, 16, 8.0, 8.0]
assert rows[-1][4:] == [16.0, 22.0]
print(json.dumps(rows, indent=2))
