import json
from decimal import Decimal as D


def summarize(gross, cost):
    net = [D(trade) - cost for trade in gross]
    gain = sum(max(trade, 0) for trade in net)
    loss = sum(max(-trade, 0) for trade in net)
    factor = round(float(D(gain) / D(loss)), 4) if loss else None
    win_percent = 100 * sum(trade > 0 for trade in net) / len(net)
    return factor, win_percent, float(sum(net))


a = [1] * 9 + [-10]
b = [3] * 4 + [-1] * 6
rows = []
for cost in map(D, ("0", "0.25", "0.50", "1.00")):
    a_factor, a_wins, a_net = summarize(a, cost)
    b_factor, b_wins, b_net = summarize(b, cost)
    rows.append([float(cost), a_factor, b_factor, a_wins, b_wins, a_net, b_net])

assert summarize([1, 2, 3], D(0)) == (None, 100.0, 6.0)
assert summarize(b, D("0.60")) == (1.0, 40.0, 0.0)
assert rows[-1][1:5] == [0.0, 0.6667, 0.0, 40.0]
print(json.dumps(rows))
