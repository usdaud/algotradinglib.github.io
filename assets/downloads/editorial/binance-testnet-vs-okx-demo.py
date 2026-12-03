"""Validate limit-order requests against offline spot-filter fixtures."""

from dataclasses import dataclass
from decimal import Decimal as D
import json


@dataclass(frozen=True)
class Rules:
    tick: D
    step: D
    minimum: D
    min_notional: D


A = Rules(D(".01"), D(".00001"), D(".00001"), D("5"))
B = Rules(D(".1"), D(".00000001"), D(".00002"), D("0"))


def validate(price, quantity, rules):
    errors = []
    if price <= 0 or price % rules.tick:
        errors.append("PRICE_TICK")
    if quantity < rules.minimum:
        errors.append("MIN_QTY")
    if quantity % rules.step:
        errors.append("QTY_STEP")
    if price * quantity < rules.min_notional:
        errors.append("MIN_NOTIONAL")
    return ", ".join(errors) or "OK"


inputs = [
    ("1", "60000", ".0001"),
    ("2", "60000.03", ".0001"),
    ("3", "60000", ".00005"),
    ("4", "60000", ".000091"),
]
rows = [[name, price, quantity, validate(D(price), D(quantity), A),
         validate(D(price), D(quantity), B)] for name, price, quantity in inputs]
assert rows[1][3:] == ["OK", "PRICE_TICK"]
assert rows[2][3:] == ["MIN_NOTIONAL", "OK"]
assert rows[3][3:] == ["QTY_STEP", "OK"]
print(json.dumps(rows, indent=2))
