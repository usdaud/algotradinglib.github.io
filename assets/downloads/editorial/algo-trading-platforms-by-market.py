"""Score fictional platform options after a hard data-access check."""

import json

# Data for the required instrument, reproducibility, execution, ease of operation.
options = {
    "A": (True, 5, 2, 4),
    "B": (True, 4, 5, 2),
    "C": (False, 5, 5, 5),
}
research = (.60, .20, .20)
execution = (.25, .60, .15)


def evaluate(option, weights):
    usable, *ratings = option
    assert abs(sum(weights) - 1) < 1e-10
    return round(sum(value * weight for value, weight in zip(ratings, weights)), 2) if usable else None


rows = [[name, *option[1:], evaluate(option, research), evaluate(option, execution)]
        for name, option in options.items()]
assert rows[0][4] > rows[1][4]
assert rows[1][5] > rows[0][5]
assert rows[2][4:] == [None, None]
print(json.dumps(rows, indent=2))
