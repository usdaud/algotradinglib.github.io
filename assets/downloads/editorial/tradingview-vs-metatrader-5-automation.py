import json


def classify(events, max_age_ms):
    accepted = set()
    rows = []
    for label, strategy, close_ms, receive_ms, side in events:
        age = receive_ms - close_ms
        key = (strategy, close_ms, side)
        if key in accepted:
            outcome = "DUP"
        elif age < 0:
            outcome = "EARLY"
        elif age > max_age_ms:
            outcome = "STALE"
        else:
            outcome = "OK"
            accepted.add(key)
        rows.append([label, close_ms, receive_ms, age, outcome, len(accepted)])
    return rows


def run():
    arrivals = [
        ("E1", "A", 0, 950, "buy"),
        ("E2", "A", 0, 1450, "buy"),
        ("E3", "B", 1000, 4100, "buy"),
        ("E4", "A", 4000, 4650, "sell"),
        ("E5", "A", 8000, 7500, "buy"),
        ("E6", "A", 8000, 10000, "buy"),
    ]
    rows = classify(arrivals, 2000)
    assert [row[4] for row in rows] == ["OK", "DUP", "STALE", "OK", "EARLY", "OK"]
    assert [row[5] for row in rows] == [1, 1, 1, 2, 2, 3]
    return rows


if __name__ == "__main__":
    print(json.dumps(run()))
