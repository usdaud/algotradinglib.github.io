import json
from decimal import Decimal as D


MID = D(100)
QUANTITY = D(50)
FEE = D("0.0008")
AFTER_BUY_MARK = D("99.80")


def outcome(spread_bps):
    offset = MID * D(spread_bps) / 20_000
    buy, sell = MID - offset, MID + offset
    gross = QUANTITY * (sell - buy)
    fees = QUANTITY * (sell + buy) * FEE
    mark_after_buy = QUANTITY * (AFTER_BUY_MARK - buy) - QUANTITY * buy * FEE
    return gross, fees, gross - fees, mark_after_buy


def run():
    rows = [[spread, *(round(float(value), 4) for value in outcome(spread))]
            for spread in (8, 16, 25, 40)]
    assert outcome(16)[2] == 0
    assert outcome(25)[2:] == (D("4.50"), D("-7.745"))
    assert rows[0][3] < 0 < rows[-1][3]
    return rows


if __name__ == "__main__":
    print(json.dumps(run()))
