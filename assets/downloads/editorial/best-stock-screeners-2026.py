import argparse
from decimal import Decimal
import json


SNAPSHOTS = (
    ("ALFA", 240_000, (110_000, 120_000, 100_000, 140_000, 130_000), 600_000),
    ("BETA", 100_000, (120_000, 130_000, 100_000, 140_000, 135_000), 400_000),
    ("GAMA", 30_000, (12_000, 15_000, 16_000, 14_000, 18_000), 180_000),
    ("DELT", 150_000, (95_000, 100_000, 120_000, 85_000, 100_000), 500_000),
)


def screen(min_rvol, min_shares):
    rows = []
    for ticker, current, samples, average_daily_volume in SNAPSHOTS:
        average_at_time = Decimal(sum(samples)) / len(samples)
        relative_at_time = current / average_at_time
        relative_to_full_day = Decimal(current) / average_daily_volume
        passes = relative_at_time >= min_rvol and current >= min_shares
        rows.append([ticker, current, float(average_at_time), round(float(relative_at_time), 4),
                     round(float(relative_to_full_day), 4), int(passes)])
    return rows


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Compare two relative-volume denominators.")
    parser.add_argument("--min-rvol", type=Decimal, default=Decimal("1.5"))
    parser.add_argument("--min-shares", type=int, default=50_000)
    args = parser.parse_args()
    if args.min_rvol < 0 or args.min_shares < 0:
        parser.error("The volume thresholds must be nonnegative.")
    print(json.dumps(screen(args.min_rvol, args.min_shares)))
