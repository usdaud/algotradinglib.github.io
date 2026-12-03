import json


def episodes(values):
    peak, high = 1, values[0]
    trough, low = None, None
    for step, equity in enumerate(values[1:], 2):
        if equity >= high:
            if trough is not None:
                yield [peak, trough, step, step - peak, step - trough,
                       round(100 * (1 - low / high), 2)]
            peak, high, trough, low = step, equity, None, None
        elif low is None or equity < low:
            trough, low = step, equity
    if trough is not None:
        yield [peak, trough, None, len(values) - peak, None,
               round(100 * (1 - low / high), 2)]


marks = [100, 120, 120, 112, 105, 120, 130, 110, 125, 130, 135, 127, 121, 128]
rows = list(episodes(marks))
assert rows[0][:5] == [3, 5, 6, 3, 1]
assert rows[1][:5] == [7, 8, 10, 3, 2]
assert rows[2][:5] == [11, 13, None, 3, None]
assert list(episodes([1, 1, 2])) == []
print(json.dumps(rows))
