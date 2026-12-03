import json
from decimal import Decimal as D


HOURLY_RATE = D(30)
DATA = D(25)
HOSTED_PLAN, INSTANCE = D(55), D(20)
HOSTED_MINUTES = D(30)


def monthly(plan, minutes):
    support = D(minutes) * HOURLY_RATE / 60
    return plan + DATA + support


def run():
    hosted = monthly(HOSTED_PLAN, HOSTED_MINUTES)
    rows = []
    for minutes in (30, 60, 100, 120, 180):
        self_hosted = monthly(INSTANCE, minutes)
        support = D(minutes) * HOURLY_RATE / 60
        rows.append([minutes, float(INSTANCE + DATA), float(support),
                     float(self_hosted), float(hosted), float(self_hosted - hosted)])

    break_even_minutes = (hosted - INSTANCE - DATA) * 60 / HOURLY_RATE
    assert break_even_minutes == 100
    assert rows[2][-1] == 0 and rows[-1][-1] == 40
    return rows


if __name__ == "__main__":
    print(json.dumps(run()))
