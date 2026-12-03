import json
from bisect import bisect_right


# Synthetic arrivals sorted by local receipt, then by trade ID.
trades = [(100, 101, 60000), (130, 102, 60002), (750, 103, 60003),
          (1100, 104, 60001), (1100, 105, 60004), (1430, 106, 60006),
          (2100, 107, 60005)]
times = [arrival for arrival, _, _ in trades]
previous_count = 0
sampled, rows = set(), []
for poll in range(0, 2501, 500):
    count = bisect_right(times, poll)
    new = count - previous_count
    if count:
        arrival, trade_id, price = trades[count - 1]
        sampled.add(trade_id)
        age = poll - arrival
    else:
        trade_id = price = age = None
    rows.append([poll, trade_id, price, new, max(0, new - 1), age])
    previous_count = count

assert sampled == {102, 103, 106, 107}
assert sum(row[4] for row in rows) == len(trades) - len(sampled) == 3
assert rows[-3][1] == rows[-2][1] == 106
print(json.dumps(rows))
