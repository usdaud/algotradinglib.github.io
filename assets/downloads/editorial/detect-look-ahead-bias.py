import json
from statistics import mean


prices = [100, 101, 102, 150, 110, 109, 111]


def trailing(values, index):
    return mean(values[index - 2:index + 1]) if index >= 2 else None


def centered(values, index):
    if index == 0 or index + 1 >= len(values):
        return None
    return mean(values[index - 1:index + 2])


def close_signal(close, average):
    return int(close > average) if average is not None else None


rows = []
for i in range(2, len(prices) - 1):
    available = prices[:i + 1]
    good, bad = trailing(prices, i), centered(prices, i)
    good_as_of, bad_as_of = trailing(available, i), centered(available, i)
    assert good == good_as_of and bad_as_of is None
    rows.append([i, round(good, 2), close_signal(prices[i], good),
                 round(bad, 2), close_signal(prices[i], bad),
                 bad_as_of])

assert rows[0][1:5] == [101, 1, 117.67, 0]
print(json.dumps(rows))
