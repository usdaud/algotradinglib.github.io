import json


# Times in milliseconds after 12:00:00 UTC. id, event, receive, price, size.
trades = [
    (201, 900, 940, 100, 1),
    (202, 990, 1080, 102, 2),
    (203, 1005, 1030, 101, 1),
    (204, 1100, 1120, 103, 3),
]


def candle(available_through, bucket):
    observed = [trade for trade in trades
                if trade[2] <= available_through and trade[1] // 1000 == bucket]
    ordered = sorted(observed, key=lambda trade: (trade[1], trade[0]))
    prices = [trade[3] for trade in ordered]
    return [prices[0], max(prices), min(prices), prices[-1],
            sum(trade[4] for trade in ordered)]


rows = [[cutoff, f"12:00:0{bucket}", *candle(cutoff, bucket)]
        for cutoff in (1050, 1150) for bucket in (0, 1)]
assert rows[0][-2:] == [100, 1] and rows[2][-2:] == [102, 3]
assert rows[1][-2:] == [101, 1] and rows[3][-2:] == [103, 4]
late_trade = trades[1]
assert late_trade[2] - late_trade[1] == 90
print(json.dumps(rows))
