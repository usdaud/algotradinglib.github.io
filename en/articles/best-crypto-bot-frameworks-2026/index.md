---
layout: "editorial_article"
lang: "en"
permalink: "/en/articles/best-crypto-bot-frameworks-2026/"
title: "Best crypto trading bot frameworks in 2026"
description: "Compare Freqtrade, Hummingbot and NautilusTrader on BTC/USDT. Test an order below the minimum, a one-sided fill and a gap in the order book."
author: "gromo-zeka"
topic: "software"
editorial_order: 3
reviewed: "2026-12-22"
software_screens: [{"key": "freqtrade", "product": "Freqtrade"}, {"key": "hummingbot", "product": "Hummingbot"}, {"key": "nautilustrader", "product": "NautilusTrader"}]
---

Give a crypto bot a budget of 5 USDT and a perfectly good buy signal. Sometimes the right result is **no order at all**. With the spot rules in our example, one valid quantity falls a cent below the exchange minimum. The next one costs almost 10% more than the budget.

That is where I would start a comparison. Can you tell why an order never appeared, why only one side of a quote filled or why a replay kept trading with a stale book? Each of these [trading bots](../../pedia/a/automated_trading_bots.md) gives you a different place to look first.

* **Freqtrade is our pick for candle strategies.** Start here if you want to compare a historical signal with what the same strategy does while new candles arrive.
* **Hummingbot is our pick for two-sided quoting.** Start here if an inventory change should alter your next bid or ask before the candle closes.
* **NautilusTrader is our pick for event replay.** Start here if the order of individual trades, quote updates and cancellations could change the result.

We checked the three projects' documentation, looked at the screens below, requested public symbol rules and ran an independent accounting example. We did not place orders or measure live execution speed. The screenshots illustrate three different sessions. Ranking their P&L would be meaningless.

## First make sure the bots mean the same market

For a common reference, take Binance spot BTC/USDT. The public symbol is `BTCUSDT`. In the [Freqtrade configuration](https://www.freqtrade.io/en/stable/configuration/) you will see `BTC/USDT`. In [Hummingbot Dashboard](https://hummingbot.org/dashboard/backtest/) the pair is `BTC-USDT`. The [NautilusTrader adapter](https://nautilustrader.io/docs/latest/integrations/binance/) identifies the spot instrument as `BTCUSDT.BINANCE`. The similar-looking `BTCUSDT-PERP.BINANCE` is a perpetual contract.

An adapter in a project's catalog tells you what the software can connect to. Separately check the service, product and permissions available to your account. The following test needs only public data.

### Why the 5 USDT order disappears

On December 21, 2026, at 08:50 UTC, the [public symbol response](https://api.binance.com/api/v3/exchangeInfo?symbol=BTCUSDT) listed a price tick of 0.01 USDT, a quantity step and minimum of 0.00001 BTC and a minimum order value of 5 USDT. To repeat the check, read the [exchange information endpoint](https://github.com/binance/binance-spot-api-docs/blob/master/rest-api.md#exchange-information) and find `PRICE_FILTER`, `LOT_SIZE` and `NOTIONAL` in the [spot filter definitions](https://github.com/binance/binance-spot-api-docs/blob/master/filters.md). These settings can change.

Use a hypothetical limit price of **49,900 USDT**. Keep the 5 USDT cap separate from any fees. Dividing the budget by the price gives a quantity between two valid steps.

| Quantity | Value at 49,900 |
| --- | --- |
| 0.00010 BTC | 4.99 USDT, below the minimum |
| 0.00011 BTC | 5.489 USDT, above the budget |

There is no quantity between them that the specified step allows. For this test, the bot should record the reason and skip the order. A bot that always rounds up has silently changed your risk limit.

To isolate a price error, try a limit of 49,900.005. Half a cent is off the allowed tick even if your quantity is valid.

Now change only the original hypothetical price to 50,000. The smaller quantity reaches exactly 5 USDT. It passes these three checks, though the venue can still reject it for other reasons. Save both examples alongside the strategy. If you later change your connector, the same inputs should produce the same sizing decision when the rules are held fixed.

### The rounding bug you can reproduce in Python

The response returns the step as `0.00001000`. Those three trailing zeros matter if you pass the value directly to [Decimal.quantize](https://docs.python.org/3/library/decimal.html#decimal.Decimal.quantize). That method uses the decimal exponent. It can leave eight decimal places while the resulting quantity still falls between valid exchange steps.

```python
from decimal import Decimal as D, ROUND_DOWN

step = D("0.00001000")
price, budget = D("49900"), D("5")
raw = budget / price
rounded = raw.quantize(step, rounding=ROUND_DOWN)
assert rounded == D("0.00010020")
assert rounded % step != 0

units = budget // (price * step)
qty = units * step
assert qty == D("0.00010")
assert price * qty == D("4.99")
assert price * (qty + step) == D("5.489")
```

Counting whole steps affordable within the budget gives the quantity we can actually check against the minimum. The example uses positive amounts and the three filters above. A real order also needs the other applicable trading rules and a fee policy.

## Freqtrade for a signal at the close

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

On the FreqUI screen you can inspect a five-minute BTC/USDT candle, indicators and open trades together. If a signal appears but the trade list stays empty, begin with the timestamp of the completed candle. Then inspect the allowed pair, available stake, unused trade slots and the proposed quantity after rounding.

The [exchange notes](https://www.freqtrade.io/en/stable/exchanges/) cover Binance spot. The [historical simulator](https://www.freqtrade.io/en/stable/backtesting/) can fill an order at its requested price when that price lies inside the applicable candle's range. A later dry run with `dry_run` enabled uses a simulated wallet and simulated orders while fresh exchange data arrives. For a resting limit, the price reaching the level and the configured timeout both matter.

**The useful comparison** is the first point where the two runs disagree. Export a historical trade and log the next dry-run decision under the same settings. If the order was never created, check sizing. If it was created and timed out, inspect arrival time and [slippage](../../pedia/s/slippage.md) assumptions. Keeping the two databases separate makes those records easier to interpret.

This workflow is convenient for testing many candle signals. A strategy that relies on its place in a queue needs more evidence than the high and low of a candle. The [paper trading software comparison](/en/articles/best-paper-trading-software-2026/) covers another useful test, an order that starts filling after a delay.

## Hummingbot when one side fills

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

The Hummingbot screen reports a historical controller run. A [V2 controller](https://hummingbot.org/strategies/v2-strategies/controllers/) can react to market data and start or stop executors. The [Binance connector page](https://hummingbot.org/exchanges/binance/) distinguishes spot from perpetuals. For a compatible client strategy, the spot paper connector is `binance_paper_trade`. Verify the configured paper exchange and use `balance paper` to inspect virtual balances as described in the [paper trading instructions](https://hummingbot.org/client/global-configs/paper-trade/).

A Dashboard backtest gives you a time range, resolution and trading cost to vary. A paper session lets you observe how the bot reacts as its state changes. Keep these records separate. It is quite possible to have a profitable historical report and a quoting rule that mishandles an open order.

**Test the moment after a purchase.** Leave the old ask working while the next refresh begins. Save the original order ID, size still open, newly acquired units and any cancel acknowledgement. If the bot offers more inventory than it owns, a good-looking spread will not rescue the implementation. For a short reproduction, [reverse two trades inside the same candle](/en/articles/freqtrade-vs-hummingbot/).

Hummingbot makes it natural to ask inventory questions. The limitation is what a particular connector and simulation can tell you about order priority and partial execution. Before comparing refresh rates, see whether you can reconstruct a single incomplete pair of fills from the logs.

## NautilusTrader when the order of events matters

{% assign product_screenshot = page.editorial_screenshots[2] %}
{% include software_screenshot.html screenshot=product_screenshot %}

This equity curve belongs to a simulated BTC/USD run. The different quote currency is one reason to avoid comparing its result with the BTC-USDT report above. For a controlled test, load the same spot instrument and time interval throughout.

The [backtesting APIs](https://nautilustrader.io/docs/latest/concepts/backtesting/) let you configure a venue and supply historical data directly or through a catalog. Start with a top-of-book feed if you need only the best bid and ask. If you select a depth book, supply the matching [order book updates](https://nautilustrader.io/docs/latest/concepts/backtesting/data-and-venues/). Quotes and candles alone will leave a depth simulation without the book it needs.

**Try a deliberate interruption.** In a copy of the input, omit an update from a sequenced feed. Record the last valid sequence, when your strategy marks the book unreliable and what fresh state it requires before quoting again. A missing sequence should be observable in your own test. Whether the adapter detects or repairs it depends on the feed. A historical replay and a venue-operated demo environment answer different questions.

NautilusTrader earns its extra setup when you need to explain an individual match. Building and checking that history is a real cost. For a weekly signal, a simpler candle test may already answer the question. See [how NautilusTrader handles orders that predate a candle](../../pedia/n/nautilustrader.md) for a useful middle ground.

## What a 25-basis-point spread leaves you

The following example uses a **fictional instrument** quoted in dollars with a price tick of $0.001. Its fees and increments are independent of the BTC/USDT rules above. The [standalone Python script](/assets/downloads/editorial/best-crypto-bot-frameworks-2026.py) calculates both outcomes at four spreads. It uses only the standard library.

The midpoint is $100. The bot quotes 50 units on each side and pays 0.08% of the value of every fill. At a full spread of 25 basis points the bid is $99.875 and the ask is $100.125.

* **Both sides fill.** The gross difference is $12.50. Purchase and sale fees total $8, leaving **$4.50**.
* **Only the buy fills.** Mark the 50 units at $99.80. They have lost $3.75. The purchase cost another $3.995 in fees, giving **−$7.745** before any exit.

At 16 basis points the paired trade breaks even. A wider spread changes the arithmetic but can also change the chance of getting both fills. The script makes no estimate of that probability.

Run `python best-crypto-bot-frameworks-2026.py`. Each row gives the spread in basis points, gross capture, total fees on the paired trade, paired net result and value change after the buy alone. Match these against the [cost calculator](/en/articles/compare-exchange-trading-costs/) or your own ledger. Then check [how much more a market maker can quote while a cancellation is pending](../../pedia/m/market_making_algorithms.md).

## Which framework would you keep?

Keep the one that lets you explain the first missing order. If changing a quantity by one step reveals the problem, Freqtrade's configuration and exports may be enough. If the problem appears when a bid fills during a refresh, examine the controller and executor records in Hummingbot. If you need the exact sequence of messages around that fill, start with the event history in NautilusTrader. Whichever you choose, retain one example of a [partial fill](/en/articles/partial-fills/) as a regression test.
