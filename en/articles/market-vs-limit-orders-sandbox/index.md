---
layout: editorial_article
lang: en
permalink: /en/articles/market-vs-limit-orders-sandbox/
title: "Test market and limit orders in a sandbox"
description: "Use a known book fixture to verify price constraints, fills and the remaining order quantity."
author: gromo-zeka
topic: execution
editorial_order: 4
reviewed: "2026-12-03"
software_screens: [{"key": "binance_testnet", "product": "Binance Spot Testnet"}, {"key": "okx_demo", "product": "OKX Demo Trading"}]
---

Put the same buy size through two copies of one demonstration book. The [market order](../../pedia/m/market_order.md) can take available prices immediately. With the [limit order](../../pedia/l/limit_order.md), watch what remains when the next ask exceeds your cap.

A market order seeks available liquidity immediately under the venue’s rules. A limit buy can fill up to its limit price. Its remainder depends on time in force, available liquidity and venue rules. Use an isolated book fixture for deterministic assertions, then repeat status checks in a demo environment.

## Where to try the workflow

### Binance Spot Testnet

Binance Spot Testnet is an API-oriented practice environment with separate credentials and virtual balances. It is suited to rehearsing requests, filters and responses for spot order handling.

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** You can automate checks around request validation, accepted states and cancel/fill reconciliation without a funded account.

**Limitations.** Resets can remove existing state and the supported endpoint set differs from production. Market behavior there is unsuitable for estimating live fill quality.

**Try it.** In a test account, start by requesting symbol metadata. Build one valid and one intentionally invalid lot-size request and record how your order tracker distinguishes a validation rejection from a working order. [Documentation](https://developers.binance.com/docs/binance-spot-api-docs/faqs/testnet)

### OKX Demo Trading

OKX Demo Trading is the exchange's simulated trading context. Its API workflow uses demo credentials and the documented simulated trading flag for applicable requests.

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** A separate app/web mode and test API help verify that orders appear in the intended workspace and your application recognizes the returned status.

**Limitations.** Market and endpoint availability can differ by region and account mode. Treat queue behavior and execution prices as simulation results.

**Try it.** Verify mode and instrument type before opening a test order. Read it back by ID, cancel any remaining quantity and check the final status in the same demo context. [Documentation](https://www.okx.com/help/how-do-i-use-demo-trading)

## Work through the same buy size

The artificial ask side offers 2 units at 101 and 3 at 102. For an unrestricted immediate buy of 3, the model consumes 2 at 101 and 1 at 102, averaging 101.3333. A buy limit at 101 can consume 2 at the first level and leaves 1 unfilled. In a resting-order scenario that unit remains open. With immediate-or-cancel it cancels.

Check the order quantity unit before comparing. Some APIs accept market buy input in quote currency, while limit quantities often represent base units. Record the rule for the product and order type. Use a fresh instrument metadata read to choose supported tick and lot increments. [Binance spot order reference](https://developers.binance.com/en/docs/products/spot/rest-api/trading-endpoints) · [OKX trade API](https://www.okx.com/docs-v5/en/#order-book-trading-trade-post-place-order)

## Run the demo checks

First reject an invalid size or price. Then observe acceptance, fills or expiry and reconciliation. Test cancellation of the remainder and a fill received before the terminal state. Use the demo environment’s virtual inventory and record its mode beside the logs, since the book and fills may differ from the fixture.

[Compare Binance Spot Testnet and OKX Demo](/en/articles/binance-testnet-vs-okx-demo/).

## Replay each order against a fresh copy of the book

The fixed ask side contains two units at 101 and three at 102. The example restarts from that same depth for each row. For a market buy of three, the model pays 304 in all. For a buy capped at 101 it pays 202, gets two units, and leaves one unit for the time-in-force rule. The display uses base units for size and quote units for prices and total cost.

### Verify state and cash independently

The limit at 100 gets no immediate fill, so an average price is undefined. The market order of six exhausts the five available units and cancels its remainder under this simulation’s immediate-execution rule. Confirm that executed, resting and cancelled amounts add up to the requested quantity for every row. This catches status mapping errors even when the calculated average price is correct.

[Download the Python check](../../../assets/downloads/editorial/market-vs-limit-orders-sandbox.py)

The fixture uses static asks and tracks the amount that could rest after the immediate match. A demo account can reproduce status handling with its own book. Match the venue's handling of time in force and protective price bounds when comparing the results.

## Keep the first failure simple

Set a hypothetical buy limit just below the displayed ask and let it rest in your test. Confirm that accepted status leaves the position unchanged. Now deliver one fill for part of the order, with a fee in the quote currency. Verify that cash moves for the executed amount and fee, holdings rise by only that amount, and the order can still be found. Cancel the rest and check the final quantity independently of the cancellation message.

Use a different case for the market order. Suppose the ticket takes a budget of 250 quote units and each unit costs 101 at the first level. With whole units, only two fit before fees, leaving 48 in cash from that budget. If the API field is instead a base quantity of 250, the implication is very different. Write the units beside the order on the screen and in the local log.

### Try a non-fill as a first-class result

Repeat a limit with the same cap in a book that never reaches it. A good test covers an empty fill list, reserved funds while active and their release on cancellation according to the model. When your simulator fills at a touch, record whether the fixture assumes the order is first in the queue. Compare that with a case in which the visible market reaches the price but leaves the order untouched. Both paths tell you whether downstream balances, alerts and analytics can safely interpret the terminal status.
