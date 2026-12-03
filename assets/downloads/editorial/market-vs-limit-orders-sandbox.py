import json
from decimal import Decimal as D


asks = [(D(101), 2), (D(102), 3)]


def buy(size, limit, time_in_force):
    remaining, amount = size, D(0)
    for price, available in asks:
        if limit is not None and price > limit:
            break
        fill = min(available, remaining)
        amount += price * fill
        remaining -= fill
        if remaining == 0:
            break
    executed = size - remaining
    resting = remaining if time_in_force == "GTC" else 0
    cancelled = remaining - resting
    average = round(float(amount / executed), 4) if executed else None
    return [executed, resting, cancelled, float(amount), average]


rows = [
    ["Market 3", *buy(3, None, "IOC")],
    ["Limit 101 GTC", *buy(3, D(101), "GTC")],
    ["Limit 101 IOC", *buy(3, D(101), "IOC")],
    ["Limit 100 GTC", *buy(3, D(100), "GTC")],
    ["Market 6", *buy(6, None, "IOC")],
]
assert rows[0][1:] == [3, 0, 0, 304.0, 101.3333]
assert rows[1][1:4] == [2, 1, 0] and rows[2][1:4] == [2, 0, 1]
assert rows[3][-1] is None and rows[4][1:4] == [5, 0, 1]
print(json.dumps(rows))
