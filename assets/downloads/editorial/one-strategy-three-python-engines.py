import json
from decimal import Decimal


def replay(fills, entry_rate, exit_rate):
    cash, position = Decimal("1000"), 0
    ledger = []
    for number, (side, text) in enumerate(fills, 1):
        price = Decimal(text)
        quantity = 1 if side == "buy" else -1
        rate = entry_rate if side == "buy" else exit_rate
        fee = price * abs(quantity) * rate
        cash -= quantity * price + fee
        position += quantity
        equity = cash + position * price
        ledger.append([number, float(price), float(fee), position,
                       float(equity), float(cash)])
    return cash, ledger


fills = [("buy", "105"), ("sell", "100"), ("buy", "106"), ("sell", "102")]
commission = Decimal("0.001")
ending_cash, rows = replay(fills, commission, commission)
missing_exit_fee, _ = replay(fills, commission, Decimal(0))

assert rows[-1][3] == 0
assert ending_cash == Decimal("990.587")
assert missing_exit_fee - ending_cash == Decimal("0.202")
print(json.dumps(rows))
