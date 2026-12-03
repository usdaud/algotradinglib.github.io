import json


# Synthetic (open, close) pairs. Signals are available at the close.
bars = [(98, 100), (104, 107), (109, 110), (109, 108),
        (106, 102), (99, 103), (106, 108), (110, 109)]


def fill(index, next_open):
    if next_open:
        return bars[index + 1][0] if index + 1 < len(bars) else None
    return bars[index][1]


rows = []
for number, (entry, exit_) in enumerate([(0, 2), (4, 6)], 1):
    close_entry, close_exit = fill(entry, False), fill(exit_, False)
    open_entry, open_exit = fill(entry, True), fill(exit_, True)
    by_close = close_exit - close_entry
    by_open = open_exit - open_entry
    entry_gap, exit_gap = open_entry - close_entry, open_exit - close_exit
    assert by_open - by_close == exit_gap - entry_gap
    rows.append([number, by_close, by_open, entry_gap, exit_gap, by_open - by_close])

assert [row[2] for row in rows] == [5, 11]
assert fill(len(bars) - 1, True) is None
print(json.dumps(rows))
