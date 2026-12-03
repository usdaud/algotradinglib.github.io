"""Replay an L2 snapshot, duplicate and sequence gap without showing a stale book."""

import json

bids = {100: 2, 99: 1}
asks = {101: 3, 102: 2}
last = 100
usable = True
rows = [["100", max(bids), min(asks), bids[max(bids)], "SNAPSHOT"]]

updates = [(101, 100, 0), (102, 100, 4), (102, 100, 4), (104, 101, 5)]
for sequence, price, quantity in updates:
    if sequence <= last:
        rows.append([f"{sequence} again", max(bids), min(asks), bids[max(bids)], "DUPLICATE"])
        continue
    if not usable or sequence != last + 1:
        usable = False
        rows.append([str(sequence), None, None, None, "RESYNC"])
        continue
    if quantity == 0:
        bids.pop(price, None)
    else:
        bids[price] = quantity
    last = sequence
    rows.append([str(last), max(bids), min(asks), bids[max(bids)], "APPLIED"])

# Replace both sides completely with the new authoritative snapshot.
bids, asks, last = {100: 2, 99: 2}, {102: 3, 103: 1}, 105
rows.append([str(last), max(bids), min(asks), bids[max(bids)], "SNAPSHOT"])
assert rows[1][1] == 99
assert rows[2][1:4] == rows[3][1:4] == [100, 101, 4]
assert rows[4][1:4] == [None, None, None]
print(json.dumps(rows, indent=2))
