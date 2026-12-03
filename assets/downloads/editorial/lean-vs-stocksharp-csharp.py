import json
from decimal import Decimal as D


START, BUY, SELL = D(10_000), D(50_000), D(51_000)
BOUGHT, FEE = D("0.10"), D("0.001")


def replay(label, fee_in_base, step):
    fee_base = BOUGHT * FEE if fee_in_base else D(0)
    fee_quote = D(0) if fee_in_base else BOUGHT * BUY * FEE
    balance = BOUGHT - fee_base
    sold = (balance // step) * step
    remainder = balance - sold
    cash = START - BOUGHT * BUY - fee_quote + sold * SELL * (1 - FEE)
    profit = cash + remainder * SELL - START
    return [label, balance, sold, remainder, cash, profit]


def run():
    rows = [
        replay("A", False, D("0.0001")),
        replay("B", True, D("0.0001")),
        replay("C", True, D("0.001")),
    ]
    assert rows[0][-1] == D("89.90")
    assert rows[1][-1] == D("89.8051")
    assert rows[2][3] == D("0.0009") and rows[2][-1] == D("89.851")
    return [[row[0], *(float(value) for value in row[1:])] for row in rows]


if __name__ == "__main__":
    print(json.dumps(run()))
