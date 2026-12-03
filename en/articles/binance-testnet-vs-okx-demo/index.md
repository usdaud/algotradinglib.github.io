---
layout: editorial_article
lang: en
permalink: /en/articles/binance-testnet-vs-okx-demo/
title: "Binance Spot Testnet vs OKX Demo Trading"
description: "Compare spot API sandboxes and reproduce the BTC/USDT instrument rule check."
author: gromo-zeka
topic: platforms
editorial_order: 3
reviewed: "2026-12-03"
worked_example: {"title": "Four client-side limit-order validation cases", "columns": ["Case", "Limit price", "Quantity (BTC)", "Fixture A", "Fixture B"], "equation": "\\begin{gathered}p\\bmod\\Delta_p=0,\\quad q\\bmod\\Delta_q=0\\\\q\\ge q_{\\min},\\quad pq\\ge N_{\\min}\\end{gathered}", "expression": "Check price increment, quantity step, minimum quantity and the configured minimum notional."}
---
The first useful sandbox test checks whether the client can read price and quantity rules before it submits an order. The platforms configure demo traffic differently.

| Check | Binance Spot Testnet | OKX Demo Trading |
| --- | --- | --- |
| REST | `testnet.binance.vision` | API host for the account region with `x-simulated-trading: 1` |
| Instrument | `BTCUSDT` | `BTC-USDT` |
| Market rules | `PRICE_FILTER`, `LOT_SIZE` and notional filters in `exchangeInfo` | `tickSz`, `lotSz` and `minSz` in public instruments |
| Private calls | Spot Test Network credentials | Demo credentials, demo header and private demo WebSocket |

## Reproduce the public check

[Download sandbox-preflight.py](/assets/downloads/sandbox-preflight.py) and run `python sandbox-preflight.py`. It makes two public GET requests. One goes to Binance’s testnet exchange information, the other to OKX public instruments with the demo header. Signed order submission and account events need separate tests with demo credentials.

On December 3, 2026, both endpoints returned the requested instrument. Binance reported a 0.01 price increment and a 0.00001 BTC lot increment. OKX reported 0.1 and 0.00000001 BTC. Read the metadata fresh for each run, including minimum order value and any order-specific filters.

## Use the same scenarios on both

1. Enter a price between ticks. Check that the client explains the rejected input and preserves the quantity.
2. In demo, submit an admissible limit order. Save the client ID, acknowledgement and final status. Cancel a resting order and resolve a possible fill during cancellation.
3. Replay a dropped connection after acknowledgement. Reconcile the order and its fills before resuming. Begin each run with known virtual balances and no working orders.

Compare how the client handles the events. The execution prices and frequency depend on each simulated book. [Binance Spot Testnet](https://developers.binance.com/en/docs/products/spot/testnet/general-info) · [OKX Demo Trading API](https://www.okx.com/docs-v5/en/#overview-demo-trading-services)

See [specific market and limit order test cases](/en/articles/market-vs-limit-orders-sandbox/).

## Verify rounding before sending a demo order

The instrument requests in the article provide live metadata. Copy selected rules into a small fixture and test how your client uses them. A uses a 0.01 price step, a 0.00001 BTC lot step and a 5-unit minimum notional. B uses a 0.1 price step and a 0.00000001 BTC lot step with a 0.00002 BTC minimum size. For this offline B fixture the minimum notional check is disabled. An actual account may have additional rules. The output “OK” means that the local subset of checks passed.

Case 2 is 60,000.03 for 0.0001 BTC. The amount is above the configured minimum in A and the price is on its cent grid. The same price misses the 0.1 grid in B. Case 3 would cost 3 quote units at the limit, below A’s notional floor even though the quantity itself is on the grid. Case 4 isolates the quantity-step rule. Its notional is 5.46, while its 0.000091 quantity fails A’s step of 0.00001.

{% include editorial_example.html %}

### What to verify before you round anything

Use decimals or exchange-defined integer ticks. Rounding a buy towards a higher price changes the limit the caller authorized, and rounding down on size can drop the amount below the minimum. Keep the original request and return a distinct reason so the user or strategy can pick a revised limit. Store the instrument rules with a retrieval time and refresh on a rule rejection. Price, size and notional validation still leave checks for balances, market state, order type and price bands to the venue.

{% include editorial_example_code.html %}

The four local cases can run in a unit test without a demo key. Start the connected demo test after these checks make sense. Save the venue response next to the local decision and compare fields on each failure. [Binance spot filters](https://developers.binance.com/en/docs/products/spot/filters) · [Market and limit test scenarios](/en/articles/market-vs-limit-orders-sandbox/)
