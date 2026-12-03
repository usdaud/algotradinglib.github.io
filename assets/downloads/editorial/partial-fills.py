import json
from decimal import Decimal as D


size = D(10)
records = {}
reported = None
rows = []
events = [
    ("A", 4, "100", "0.40"),
    ("B", 3, "101", "0.303"),
    ("B again", 3, "101", "0.303"),
    ("Cancel", 8, None, None),
    ("C", 1, "102", "0.102"),
]
for event, quantity, price, fee in events:
    if event == "Cancel":
        reported = D(quantity)
    else:
        trade_id = event.split()[0]
        records.setdefault(trade_id, (D(quantity), D(price), D(fee)))
    filled = sum(quantity for quantity, _, _ in records.values())
    notional = sum(quantity * price for quantity, price, _ in records.values())
    fees = sum(fee for _, _, fee in records.values())
    outstanding = size - filled if reported is None else D(0)
    missing = max(reported - filled, 0) if reported is not None else D(0)
    rows.append([event, int(filled), int(outstanding),
                 round(float(notional / filled), 4) if filled else None,
                 float(fees), int(missing)])

assert rows[1][1:] == rows[2][1:]
assert rows[3][5] == 1 and rows[4][5] == 0
assert filled == reported == 8 and size - filled == 2
assert notional + fees == D("805.805")
print(json.dumps(rows))
