import json
from decimal import Decimal as D


outcomes = [4, -6, -3, 7]
risk = D("0.03")
stop = 6
equities = [1000, 1000, 1000]
rows = [[0, None, None, *equities]]
for step, profit_per_unit in enumerate(outcomes, 1):
    dynamic = int(D(equities[2]) * risk / stop)
    sizes = [5, 10, dynamic]
    assert dynamic * stop <= D(equities[2]) * risk
    equities = [equity + size * profit_per_unit
                for equity, size in zip(equities, sizes)]
    rows.append([step, profit_per_unit, dynamic, *equities])


def max_drawdown(values):
    peak, worst = values[0], 0
    for value in values:
        peak = max(peak, value)
        worst = max(worst, (peak - value) / peak)
    return round(100 * worst, 2)


assert [row[2] for row in rows[1:]] == [5, 5, 4, 4]
assert equities == [1010, 1020, 1006]
assert [max_drawdown([row[i] for row in rows]) for i in (3, 4, 5)] == [4.41, 8.65, 4.12]
print(json.dumps(rows))
