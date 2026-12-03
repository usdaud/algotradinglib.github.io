"""Audit duplicates and gaps in a miniature UTC hourly series."""

from collections import Counter
import json

observations = [(0, 100), (1, 102), (1, 102), (3, 108), (4, 107)]
counts = Counter(hour for hour, _ in observations)
closes = {}
for hour, close in observations:
    if hour in closes and closes[hour] != close:
        raise ValueError(f"Conflicting versions at {hour:02}:00")
    closes[hour] = close

rows = []
for hour in range(min(closes), max(closes) + 1):
    close, previous = closes.get(hour), closes.get(hour - 1)
    result = round(100 * (close / previous - 1), 4) if close and previous else None
    rows.append([f"{hour:02}:00", close, counts[hour], result])

assert rows[1] == ["01:00", 102, 2, 2.0]
assert rows[2] == ["02:00", None, 0, None]
assert rows[3][3] is None
print(json.dumps(rows, indent=2))
