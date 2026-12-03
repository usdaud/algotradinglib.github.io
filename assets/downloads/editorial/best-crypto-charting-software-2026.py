import argparse
from decimal import Decimal
import json


OBSERVATIONS = (
    ("12:00:00", 60_000, 60_180, "0.9980", 120),
    ("12:00:01", 60_020, 60_130, "0.9970", 220),
    ("12:00:02", 59_980, 59_940, "1.0005", 320),
    ("12:00:03", 60_100, 60_220, "0.9995", 1500),
)


def compare_quotes(max_skew_ms):
    rows = []
    for time, usd, usdt, rate, skew_ms in OBSERVATIONS:
        converted = usdt * Decimal(rate)
        raw_gap = (Decimal(usdt) / usd - 1) * 10_000
        usd_gap = (converted / usd - 1) * 10_000
        rows.append([time, usd, float(converted), round(float(raw_gap), 2), round(float(usd_gap), 2),
                     skew_ms, int(skew_ms <= max_skew_ms)])
    return rows


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Normalize two spot quotes to USD before comparing them.")
    parser.add_argument("--max-skew-ms", type=int, default=1000)
    args = parser.parse_args()
    if args.max_skew_ms < 0:
        parser.error("The maximum timestamp gap must be nonnegative.")
    print(json.dumps(compare_quotes(args.max_skew_ms)))
