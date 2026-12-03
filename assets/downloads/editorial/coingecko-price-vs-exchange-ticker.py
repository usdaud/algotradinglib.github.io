"""Normalize hypothetical BTC quote snapshots before comparing providers."""

from decimal import Decimal as D
import json

snapshots = [
    ("10:00", "60000", "60030", "60100", ".998"),
    ("10:01", "60040", "60010", "60080", ".999"),
    ("10:02", "60020", "60012", "60035", "1.000"),
]
rows = []
for time, composite, venue, price_usdt, usdt_usd in snapshots:
    reference = D(composite)
    normalized = D(price_usdt) * D(usdt_usd)
    raw_bps = (D(price_usdt) / reference - 1) * 10_000
    normalized_bps = (normalized / reference - 1) * 10_000
    rows.append([time, float(reference), float(venue), float(normalized),
                 float(round(raw_bps, 4)), float(round(normalized_bps, 4))])
assert rows[0][3:] == [59979.8, 16.6667, -3.3667]
print(json.dumps(rows, indent=2))
