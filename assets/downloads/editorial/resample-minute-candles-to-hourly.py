"""Aggregate a complete UTC hour and withhold the next hour with a missing minute."""

from collections import defaultdict
from decimal import Decimal as D
import json

minutes = defaultdict(dict)
for offset in range(120):
    if offset == 71:  # Missing 01:11 UTC.
        continue
    hour, minute = divmod(offset, 60)
    open_ = D(100) + D(offset) / 10
    minutes[hour][minute] = (open_, open_ + D(".5"), open_ - D(".5"), open_ + D(".2"), 2)

rows = []
for hour, bucket in sorted(minutes.items()):
    if bucket.keys() != set(range(60)):
        rows.append([f"{hour:02}:00", len(bucket), None, None, None, None, None])
        continue
    data = [bucket[i] for i in range(60)]
    rows.append([f"{hour:02}:00", len(data), float(data[0][0]), float(max(row[1] for row in data)),
                 float(min(row[2] for row in data)), float(data[-1][3]), sum(row[4] for row in data)])

assert rows[0] == ["00:00", 60, 100.0, 106.4, 99.5, 106.1, 120]
assert rows[1] == ["01:00", 59, None, None, None, None, None]
print(json.dumps(rows, indent=2))
