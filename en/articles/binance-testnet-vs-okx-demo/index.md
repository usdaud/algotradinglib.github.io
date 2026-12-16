---
layout: editorial_article
lang: en
permalink: /en/articles/binance-testnet-vs-okx-demo/
title: "Binance Spot Testnet vs OKX Demo Trading"
description: "Compare Binance Spot Testnet and OKX Demo for BTC/USDT. Check routing, interpret OKX’s live instrument status and test size filters without sending orders."
author: gromo-zeka
topic: platforms
editorial_order: 3
reviewed: "2026-12-16"
software_screens: [{"key": "binance_testnet", "product": "Binance Spot Testnet"}, {"key": "okx_demo", "product": "OKX Demo Trading"}]
---

You run an OKX demo check and the instrument response says **`live`**. Did the program connect to a real trading account?

That field describes the instrument. A public BTC/USDT lookup has no way to tell you which account a later [limit order](../../pedia/l/limit_order.md) will reach. The same uncertainty applies when the Binance response says `TRADING`. The useful test is to separate three questions. Where does the [trading API](../../pedia/a/api_trading.md) request go? Does the proposed order fit the market rules? Can you find that order in the intended demo account?

The two Python examples below cover the public instrument lookup and local rule checks. Neither requires an API key or sends an order.

| Check | Binance Spot Testnet | OKX Demo Trading |
| --- | --- | --- |
| REST | `testnet.binance.vision` | API host for the account region with `x-simulated-trading: 1` |
| Instrument | `BTCUSDT` | `BTC-USDT` |
| Market rules | `PRICE_FILTER`, `LOT_SIZE` and notional filters in `exchangeInfo` | `tickSz`, `lotSz` and `minSz` in public instruments |
| Private calls | Spot Test Network credentials | Demo credentials, demo header and private demo WebSocket |

## What each platform looks like in use

### Binance Spot Testnet

Binance Spot Testnet is an API-oriented practice environment with separate credentials and virtual balances. It is suited to rehearsing requests, filters and responses for spot order handling.

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** You can automate checks around request validation, accepted states and cancel/fill reconciliation without a funded account.

**Limitations.** Resets can remove existing state and the supported endpoint set differs from production. Market behavior there is unsuitable for estimating live fill quality.

The screenshot shows the **Spot Test Network** and a table mapping the usual REST address to `testnet.binance.vision`. Binance also documents [Spot Demo Mode](https://github.com/binance/binance-spot-api-docs/blob/master/demo-mode/general-info.md) at `demo-api.binance.com`. Those are different environments. If two developers cannot find the same order, compare the hosts in their test runs first.

The [Spot Testnet rules](https://github.com/binance/binance-spot-api-docs/blob/master/testnet/general-info.md) cover `/api` endpoints and exclude `/sapi`. Periodic resets clear resting and executed orders and refresh virtual balances. API keys can survive a reset. Keep a local record of the symbol, timestamp, client order ID and final response if you need to repeat a test later.

### OKX Demo Trading

OKX Demo Trading is the exchange's simulated trading context. Its API workflow uses demo credentials and the documented simulated trading flag for applicable requests.

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** A separate app/web mode and test API help verify that orders appear in the intended workspace and your application recognizes the returned status.

**Limitations.** Market and endpoint availability can differ by region and account mode. Treat queue behavior and execution prices as simulation results.

The **Demo trading** switch in the screenshot changes the web workspace. An independent API client needs its own settings. The [global OKX documentation](https://www.okx.com/docs-v5/en/#overview-demo-trading-services) lists the same REST host, `openapi.okx.com`, for both environments. Demo requests carry `x-simulated-trading: 1`. Private demo calls require demo credentials. The global private demo stream is `wss://wspap.okx.com/ws/v5/private`.

Check the [regional domain instructions](https://www.okx.com/docs-v5/en/#overview) first. OKX directs EU users registered at `my.okx.com` to `eea.okx.com` and US or Australian users registered at `app.okx.com` to `us.okx.com`. The downloadable public example uses the global host. If your registration requires another domain, use that region's documentation for the endpoint and available products.

## Reproduce the public check without an account

[Download sandbox-preflight.py](/assets/downloads/sandbox-preflight.py) and run `python sandbox-preflight.py`. It makes two public GET requests. It reads `exchangeInfo` on Binance Spot Testnet and [public instruments on OKX](https://www.okx.com/docs-v5/en/#public-data-rest-api-get-instruments) with the demo header.

On December 16, 2026 we repeated the December 3 check. The price and quantity increments were unchanged.

- **Binance BTCUSDT** returned `TRADING`. The [price tick](../../pedia/t/tick_size.md) was 0.01 USDT. The minimum quantity and step were both 0.00001 BTC. The minimum order value was 5 USDT.
- **OKX BTC-USDT** returned `live` in `state`. The price tick was 0.1 USDT. The step was 0.00000001 BTC, while the minimum size was 0.00002 BTC. A quantity of 0.00001 BTC lands exactly on a step but misses the minimum. The [lot size example](../../pedia/l/lot_size.md) shows why the checks are independent.

Our check ended with those two reads. The OKX value came from the instrument's `state`, which the script labels `status`. This response identifies neither an account nor the credentials that a private order request would use.

## Catch a routing error before sending a demo order

First, disconnect the network client and inspect the request your application would build. Log the destination, the environment label and whether the demo header is present. Leave credentials and signatures out of the log. For a useful negative test, remove the OKX demo flag from the **offline copy**. The client should stop before any network call. For Binance, try giving a Spot Testnet configuration the Demo Mode address. A check that accepts anything labelled “demo” will miss that mistake.

Only after confirming the demo configuration should you test private events. These are separate exercises for an isolated demo account.

1. Begin with known virtual balances and no open orders. Enter a price between ticks and check that local validation preserves the quantity and explains the error.
2. With valid parameters, record a demo order's client ID, exchange ID and acknowledgement. Look up the same order in the demo account. If it rests, cancel the remainder and check for fills that arrived during cancellation.
3. Replay a recorded disconnect after acknowledgement. On reconnect, reconcile the original order and fills before retrying. An empty screen alone cannot distinguish a missed event, a reset or a different environment.

For a worked execution example, use the [market and limit order scenarios](/en/articles/market-vs-limit-orders-sandbox/). Fills on a simulated book tell you how your client handled events. They do not measure production liquidity.

## Verify rounding before sending a demo order

The second download runs entirely offline. It freezes a subset of rules so that changing a venue setting tomorrow will not change today's test results. A uses a 0.01 price step, a 0.00001 BTC lot step and a 5-unit minimum notional. B uses a 0.1 price step, a 0.00000001 BTC lot step and a 0.00002 BTC minimum size. The test deliberately omits a minimum notional for B. A result of `OK` means only that the local checks passed.

Case 2 is 60,000.03 for 0.0001 BTC. The amount is above the configured minimum in A and the price is on its cent grid. The same price misses the 0.1 grid in B. Case 3 would cost 3 quote units at the limit, below A’s notional floor even though the quantity itself is on the grid. Case 4 isolates the quantity-step rule. Its notional is 5.46, while its 0.000091 quantity fails A’s step of 0.00001.

### What to verify before you round anything

Use decimals or exchange-defined integer ticks. Rounding a buy towards a higher price changes the limit the caller authorized, and rounding down on size can drop the amount below the minimum. Keep the original request and return a distinct reason so the user or strategy can pick a revised limit. Store the instrument rules with a retrieval time and refresh on a rule rejection. Price, size and notional validation still leave checks for balances, market state, order type and price bands to the venue.

[Download the Python check](/assets/downloads/editorial/binance-testnet-vs-okx-demo.py)

Compare the demo response with the local decision when you investigate a rejection. [Binance spot filters](https://developers.binance.com/en/docs/products/spot/filters)
