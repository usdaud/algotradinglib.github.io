import argparse
from decimal import Decimal
import json


OLD_CONTRACT = (100, 102, 101)
NEXT_CONTRACT_ON_ROLL = 105
NEW_CONTRACT = (104, 106, 105)


def splice_contracts(point_value):
    gap = NEXT_CONTRACT_ON_ROLL - OLD_CONTRACT[-1]
    raw = OLD_CONTRACT + NEW_CONTRACT
    adjusted = tuple(price + gap for price in OLD_CONTRACT) + NEW_CONTRACT
    rows = [["D1", raw[0], adjusted[0], None, None, None]]
    for index in range(1, len(raw)):
        raw_change = raw[index] - raw[index - 1]
        adjusted_change = adjusted[index] - adjusted[index - 1]
        rows.append([f"D{index + 1}", raw[index], adjusted[index], raw_change, adjusted_change,
                     float(adjusted_change * point_value)])
    return rows


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Compare raw and additive back-adjusted futures prices.")
    parser.add_argument("--point-value", type=Decimal, default=Decimal(50))
    args = parser.parse_args()
    if args.point_value <= 0:
        parser.error("The point value must be positive.")
    print(json.dumps(splice_contracts(args.point_value)))
