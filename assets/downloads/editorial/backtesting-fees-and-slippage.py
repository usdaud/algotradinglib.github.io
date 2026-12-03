import json
from decimal import Decimal as D


def round_trip(fee, slip):
    quantity = D(10)
    buy, sell = D(100) + slip, D(101) - slip
    gross = quantity * (sell - buy)
    commission = quantity * (buy + sell) * fee
    return gross, commission, gross - commission


rows = []
for name, rate, slip in [
    ("A", "0", "0"), ("B", "0.0005", "0.05"),
    ("C", "0.001", "0.10"), ("D", "0.002", "0.25"),
    ("E", "0.003", "0.25"),
]:
    fee, shift = D(rate), D(slip)
    gross, commission, net = round_trip(fee, shift)
    rows.append([name, float(100 * fee), float(shift), float(gross),
                 float(commission), float(net)])

assert round_trip(D("0.001"), D("0.10"))[-1] == D("5.99")
assert rows[-2][-1] == 0.98 and rows[-1][-1] == -1.03
break_even_rate = D("0.50") / D(201)
assert D("0.002") < break_even_rate < D("0.003")
print(json.dumps(rows))
