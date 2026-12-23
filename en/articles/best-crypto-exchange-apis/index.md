---
layout: editorial_article
lang: en
permalink: /en/articles/best-crypto-exchange-apis/
title: "Best crypto exchange APIs for spot trading bots"
description: "Compare Binance, OKX, Kraken and Coinbase Advanced on test environments, rate limits and how to recover fills after a lost connection."
author: gromo-zeka
topic: platforms
editorial_order: 13
reviewed: "2026-12-23"
editorial_thumbnail: /assets/images/editorial-thumbnails/api-sandbox.webp
software_screens: [{"key":"okx_demo","product":"OKX Demo Trading"},{"key":"binance_spot","product":"Binance Spot"},{"key":"coinbase_advanced","product":"Coinbase Advanced"},{"key":"kraken_pro","product":"Kraken Pro"}]
---

At 12:01:03 your bot asks the exchange to cancel a buy for ten units. A reply arrives, then the connection drops. One second later the open order list is empty. Your local records show two fills for a total of seven units. **How many did you buy?**

That is the test we used to compare four [trading APIs](../../pedia/a/api_trading.md). Can you reconstruct a trade after a disconnect, work out what could still fill and explain the change in your balance? The answer depends on what you can test in advance and what evidence you can recover afterwards.

## Which API suits your first test?

- **OKX Demo Trading** is a useful starting point for testing cancellation. You can distinguish a reply to the request from the order’s eventual state.
- **Binance Spot Testnet** lets you exercise an order workflow with virtual funds. Execution reports give you the latest fill and a running total to reconcile.
- **Coinbase Advanced** is a good fit for testing a REST parser against repeatable responses. Its private feed also presents a useful exercise in rebuilding a large list of open orders.
- **Kraken Spot** is particularly useful for assessing a bot that frequently replaces orders. Its published rules let you calculate how much of a rate limit a short-lived order can consume.

We compared published spot API behavior and constructed a local example. We placed no real orders and did not measure execution speed. For trading pairs, regional eligibility and fees, start with the [broader crypto exchange comparison](/en/articles/best-crypto-exchanges/).

## OKX and the meaning of a successful cancel request

The first two fills in our example are four units at 100 and three at 101. The bot asks to cancel the remaining three and receives `sCode: "0"`. At that instant it still has an open question about the size of its position.

Under the [OKX cancellation rules](https://www.okx.com/docs-v5/en/#order-book-trading-trade-post-cancel-order), the code means the server accepted the request. Check the orders channel or [look up the individual order](https://www.okx.com/docs-v5/en/#order-book-trading-trade-get-order-details) for the outcome. Consider three fields in a hypothetical reply.

- `state = canceled`. No quantity remains working.
- `accFillSz = 8`. Eight units traded over the lifetime of the order.
- `fillSz = 1`. The latest fill was for one unit. That unit is already in the eight.

One more unit traded before cancellation took effect. You missed its notification during the disconnect. Those three fields tell you the executed quantity, but you still need the trade records to account for fees. Looking only at open orders would miss the whole story.

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

The **Demo trading** option opens the simulated workspace on the website. A separate API client has its own configuration. Private calls in the [global OKX demo environment](https://www.okx.com/docs-v5/en/#overview-demo-trading-services) require demo credentials and the `x-simulated-trading: 1` header. Check the domain for your registration region. Our [test environment walkthrough](/en/articles/binance-testnet-vs-okx-demo/) includes a way to check the instrument rules without submitting an order.

### One pair, two minimum sizes

On December 22, 2026 at 20:45 UTC we queried the global [BTC-USDT instrument endpoint](https://www.okx.com/docs-v5/en/#public-data-rest-api-get-instruments) twice with the demo header and twice without it. Try these two requests in Bash. Both read public data without keys.

```bash
url='https://openapi.okx.com/api/v5/public/instruments?instType=SPOT&instId=BTC-USDT'
curl -fsS "$url"
curl -fsS -H 'x-simulated-trading: 1' "$url"
```

Compare `data[0]` in the two replies. Both returned `state = live` and a size increment of `lotSz = 0.00000001` BTC. The minimum size `minSz` was **0.00001 BTC** without the header and **0.00002 BTC** with the demo header.

Take a quantity of 0.000015 BTC. That is exactly 1,500 increments. It cleared the first minimum and fell short of the second. This checks only two size rules. Fetch the current values when you repeat the exercise and keep separate instrument settings for each environment.

### When two connections spend the same allowance

Imagine one user placing 35 single orders via REST and 30 via WebSocket for the same instrument within one two-second window. That makes **65**. The published limit for [ordinary single spot order placement](https://www.okx.com/docs-v5/en/#order-book-trading-trade-post-place-order) is 60 requests per two seconds for each user and instrument combination.

Both connections draw from that allowance. Placement, amendment and cancellation have separate counters. Subaccount and special trading rules can also apply. Read the [shared limit rules](https://www.okx.com/docs-v5/en/#overview-rate-limits) before sizing a queue that serves several processes on the same account.

## Binance Spot and the extra fill that never happened

Replay the same purchase and deliver the second fill twice. Your first message has `l = 4` and `z = 4`. The next one has `l = 3` and `z = 7`. Then the client receives that second execution again with the same trade ID. A bot that always adds `l` will already show ten units bought.

In a [Binance `executionReport`](https://github.com/binance/binance-spot-api-docs/blob/master/user-data-stream.md), lowercase `l` gives the latest executed quantity and `z` gives the running total. Lowercase `x` describes the event and uppercase `X` gives the order status. For a trade, store its ID `t` alongside the venue, account, pair and order. A replay of that trade should leave both inventory and fees unchanged.

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

Area **9** in the screenshot puts **Open Orders**, **Order History** and **Trade History** side by side. These are useful places to check what remains working, how an order ended and which individual trades belong in the account. The separate **Market Trades** panel shows activity across the market.

[Spot Testnet](https://github.com/binance/binance-spot-api-docs/blob/master/testnet/general-info.md) gives you virtual funds and an order workflow. Save a local copy of any events you plan to replay because periodic resets clear the history. Include one run in which a request times out with `-1007`. Its outcome is unknown. Here is [how to reconcile it before retrying](/en/articles/prevent-duplicate-orders/).

Binance tracks [request weight by IP](https://github.com/binance/binance-spot-api-docs/blob/master/rest-api.md) and an [unfilled order count per account or subaccount](https://github.com/binance/binance-spot-api-docs/blob/master/faqs/order_count_decrement.md). Cancellation takes an order off the book, but cancellation alone does not reduce the second counter. Budget enough request weight for recovery queries after a disconnect. If you receive a `429` response, respect the wait specified in `Retry-After`.

### Same symbol, different minimum order value

Suppose a client keeps one set of rules under the key `BTCUSDT`. It loads the Binance.com settings in the morning. Later a data job refreshes that entry using Binance.US. The symbol stays the same and every price still fits the tick. What changed?

We read the spot symbol rules from both public APIs on December 22, 2026 at 08:56 UTC and again at 20:43 UTC. The relevant fields agreed across the two checks for each host.

* The [Binance.US response](https://api.binance.us/api/v3/exchangeInfo?symbol=BTCUSDT) included `MIN_NOTIONAL` with `minNotional` of **1 USDT**. The [US API documentation](https://docs.binance.us/) explains both notional filter types.
* The [Binance.com response](https://api.binance.com/api/v3/exchangeInfo?symbol=BTCUSDT) included `NOTIONAL` with `minNotional` of **5 USDT**. See the [exchange information request](https://github.com/binance/binance-spot-api-docs/blob/master/rest-api.md#exchange-information) and [spot filters](https://github.com/binance/binance-spot-api-docs/blob/master/filters.md) for the fields and their scope.

Both responses gave a price increment of 0.01 USDT, a quantity increment of 0.00001 BTC and a minimum quantity of 0.00001 BTC. Try a hypothetical [limit order](../../pedia/l/limit_order.md) at 50,000 USDT for 0.00004 BTC. The quantity is four steps. Multiplying price by quantity gives **2 USDT**. The US minimum value check passes and the global one fails. This isolates three static constraints and the minimum value. Other filters, price bands, account eligibility and balances can still prevent an order. We sent none.

A useful regression test loads both responses into separate entries, then refreshes them in reverse order. The results for the same two orders should stay the same. Include the venue, API host, environment, market type and symbol in the lookup. Store the observation time with the rules. If a reader only understands `MIN_NOTIONAL`, encountering `NOTIONAL` should trigger a check of the parser. Treating a missing field as zero would erase the minimum.

For a second control we checked [OKX's US host](https://us.okx.com/api/v5/public/instruments?instType=SPOT&instId=BTC-USDT) and [the international host](https://openapi.okx.com/api/v5/public/instruments?instType=SPOT&instId=BTC-USDT) without a demo header. Both returned a spot minimum of 0.00001 BTC and a size increment of 0.00000001 BTC on those checks. Here changing the host left the two size fields unchanged, while adding the demo header on the international host changed the minimum. Keep the environment in the lookup even when the two hosts currently agree.

## Coinbase Advanced and the test that passes with 49 orders and fails with 51

Suppose you are building a REST client and want to check whether it reads the status, filled size and pending cancellation flag correctly. The [Coinbase Advanced static sandbox](https://docs.cdp.coinbase.com/coinbase-app/advanced-trade-apis/sandbox) returns predefined responses. You can run the same parser test after every change.

That leaves a separate problem. How will your client react to partial fills arriving as the market moves? For that exercise, replay a sequence of messages locally. A good first test is the snapshot of open orders.

{% assign product_screenshot = page.editorial_screenshots[2] %}
{% include software_screenshot.html screenshot=product_screenshot %}

Look for the **% Filled** and **Status** columns at the bottom of the Coinbase Advanced screen. Try to reconstruct both after a dropped connection. For an individual order, [Get Order](https://docs.cdp.coinbase.com/api-reference/advanced-trade-api/rest-api/orders/get-order) exposes `status`, `filled_size` and `pending_cancel`. For an order sized in base units, divide the filled quantity by the original quantity in those same units to get the filled fraction.

The private [user channel](https://docs.cdp.coinbase.com/api-reference/advanced-trade-api/websocket/user) allows one connection per user. It sends its initial snapshot of open orders in groups of 50. The first message with fewer than 50 orders marks the end of the snapshot.

Give your test account 107 open orders. Replay a group of 50, another 50 and a final seven. Put the order you care about in the third message. A program that finishes reconciliation after the first group will miss 57 orders. After the second it is still missing seven. Even after the third, you will need history to find any order that filled completely while the connection was down.

## Kraken Spot and two bots that send the same number of requests

For a first check of an order request, Kraken’s [WebSocket v2 add_order](https://docs.kraken.com/exchange/api-reference/spot-websocket-v2/add_order) supports `validate: true`. The exchange can validate the parameters without matching the order. You will need a separate replay to test what happens after a trade.

{% assign product_screenshot = page.editorial_screenshots[3] %}
{% include software_screenshot.html screenshot=product_screenshot %}

The Kraken Pro workspace separates **Open orders**, **Closed orders** and **Trades**. On the [executions channel](https://docs.kraken.com/exchange/api-reference/spot-websocket-v2/executions), locate the order status `order_status`, the event type `exec_type` and cumulative quantity `cum_qty`. After a long gap, check whether the available snapshot covers the whole period you missed.

Now take two logs. Each shows six orders placed and six canceled on one pair. The first bot canceled each order after two seconds, the second after twelve. Under [Kraken’s spot trading limits](https://docs.kraken.com/exchange/guides/general/ratelimits), a new order adds one point to the counter. Canceling after two seconds adds eight more. Canceling after twelve adds five.

That gives **54 points** for the first bot and **36** for the second before the counter decays. Both took twelve actions. The final counter value depends on how the events were spaced and on the client tier. The counter runs per pair across REST, WebSocket and FIX. When testing a strategy that keeps moving its quotes, preserve the age of each order when it was canceled.

## What should the account show at the end?

Back to the ten-unit buy. The third trade turns up at 102. Four units at 100, three at 101 and one at 102 cost 805 in total. Eight units traded, two were canceled and zero remain open. The change in your available balance also depends on which asset paid the fee.

Keep those events in your test. Replay the second fill, deliver the third fill after the cancellation report and restart the client. A full reconciliation should still give **805 before fees** regardless of that delivery order. If you have seven units, step through the [partial fill ledger and Python replay](/en/articles/partial-fills/). If the eight units agree but the balance is off, check [how the entry fee was charged](/en/articles/compare-exchange-trading-costs/).
