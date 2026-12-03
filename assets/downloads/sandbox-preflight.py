"""Read public instrument settings for Binance Spot Testnet and OKX.

The OKX read carries the documented demo header. No keys or order requests
are needed for this check.
"""

import json
from urllib.request import Request, urlopen


def get_json(url, headers=None):
    request = Request(url, headers={
        "Accept": "application/json",
        "User-Agent": "AlgoTradingLib examples/1.0",
        **(headers or {}),
    })
    with urlopen(request, timeout=15) as response:
        return json.load(response)


def binance_testnet():
    result = get_json("https://testnet.binance.vision/api/v3/exchangeInfo?symbol=BTCUSDT")
    [instrument] = result["symbols"]
    filters = {rule["filterType"]: rule for rule in instrument["filters"]}
    notional = filters.get("NOTIONAL") or filters.get("MIN_NOTIONAL", {})
    return {
        "symbol": instrument["symbol"],
        "status": instrument["status"],
        "price_increment": filters["PRICE_FILTER"]["tickSize"],
        "quantity_increment": filters["LOT_SIZE"]["stepSize"],
        "minimum_quantity": filters["LOT_SIZE"]["minQty"],
        "minimum_notional": notional.get("minNotional"),
    }


def okx_demo_metadata():
    result = get_json(
        "https://openapi.okx.com/api/v5/public/instruments?instType=SPOT&instId=BTC-USDT",
        {"x-simulated-trading": "1"},
    )
    if result["code"] != "0":
        raise ValueError(result["msg"])
    [instrument] = result["data"]
    return {
        "symbol": instrument["instId"],
        "status": instrument["state"],
        "price_increment": instrument["tickSz"],
        "quantity_increment": instrument["lotSz"],
        "minimum_quantity": instrument["minSz"],
    }


if __name__ == "__main__":
    print(json.dumps({
        "binance_spot_testnet": binance_testnet(),
        "okx_public_instruments_with_demo_header": okx_demo_metadata(),
    }, indent=2))
