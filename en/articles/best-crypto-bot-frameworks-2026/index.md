---
layout: "editorial_article"
lang: "en"
permalink: "/en/articles/best-crypto-bot-frameworks-2026/"
title: "Best crypto trading bot frameworks in 2026"
description: "Compare Freqtrade, Hummingbot and NautilusTrader against candle signals, quoting and event replay."
author: "gromo-zeka"
topic: "software"
editorial_order: 3
reviewed: "2026-12-03"
software_screens: [{"key": "freqtrade", "product": "Freqtrade"}, {"key": "hummingbot", "product": "Hummingbot"}, {"key": "nautilustrader", "product": "NautilusTrader"}]
---

A bot that buys after a candle closes and one that keeps two quotes in the book need different inputs. Decide what your [trading bot](../../pedia/a/automated_trading_bots.md) has to see before you compare frameworks. A test of [market making](../../pedia/m/market_making_algorithms.md), for example, starts with what the bot does after only one quote fills.

Choose a bot framework by which event changes the next decision. A completed candle often suffices for trend signals. A quoting strategy needs updates to inventory and working orders while the candle remains open. A custom event-driven model may need the order book as part of the historical input.

| Framework | A good first experiment | Inspect before going further |
| --- | --- | --- |
| Freqtrade | Backtest a candle-based strategy and reproduce its signals in dry-run | Closed candle timing, look-ahead checks, the venue's order rules and the configured fill assumptions. |
| Hummingbot | Run a compatible market-making controller in a paper environment | Connector capabilities, refresh rules, position limits and the action after an incomplete pair of fills. |
| NautilusTrader | Replay historical quotes, trades or order-book updates in an event-driven strategy | Whether the historical data and target adapter cover the same instrument, book depth and order types. |

[Freqtrade backtesting](https://www.freqtrade.io/en/stable/backtesting/) · [Hummingbot controllers](https://hummingbot.org/strategies/v2-strategies/controllers/) · [Hummingbot paper mode](https://hummingbot.org/client/global-configs/paper-trade/) · [NautilusTrader event inputs](https://nautilustrader.io/docs/latest/concepts/backtesting/data-and-venues/)

## Practical walkthroughs

### Freqtrade

Freqtrade is a self-hosted crypto bot whose strategies usually start from candles, pair lists and exit rules. Historical tests and dry runs cover different parts of the same workflow.

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** The backtest export, persistent trade records and dry-run logs provide several checkpoints before an exchange account is involved.

**Limitations.** The owner is responsible for the runtime and data. Candle assumptions leave queue position ambiguous, and every exchange still has its own order rules and precision.

**Try it.** Run one pair and a documented timeframe. Pick a trade close to a candle's high or low, compare the exported price with the assumed exit rule, and look for that decision in a later dry-run log. [Documentation](https://www.freqtrade.io/en/stable/backtesting/)

### Hummingbot

Hummingbot supplies connectors and strategy components for exchange-driven bots. Market making exposes its workflow clearly because the bot must maintain working orders, refresh quotes and track inventory together.

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** The connector and controller split helps isolate an inventory rule from exchange details. A quote log tells you which side moved and why.

**Limitations.** Connector capabilities vary by venue. A paper run can reveal state errors while saying little about queue priority, adverse selection or on-chain transaction delays.

**Try it.** Simulate a bid fill while an ask is still working. Follow the new inventory through the next refresh and check how the controller reprices, cancels or keeps that ask. [Documentation](https://hummingbot.org/strategies/v2-strategies/controllers/)

### NautilusTrader

NautilusTrader runs strategies against timed market events and can replay feeds from a data catalog. Pick it when a strategy's behavior depends on the difference between a quote, a trade and a book update.

{% assign product_screenshot = page.editorial_screenshots[2] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** A detailed event stream supports tests of order lifetime and fill behavior that a single closing price cannot express. Engine, clock and execution inputs can be controlled separately.

**Limitations.** The result inherits the quality and ordering of the event dataset. Constructing a catalog and matching an adapter can take more work than loading a daily CSV.

**Try it.** Replay the same instrument through a gap in your recorded feed. Log the final update before the gap, the next valid state and the first order the strategy is allowed to place. [Documentation](https://nautilustrader.io/docs/latest/concepts/backtesting/)

## Give the first trial a failure case

A candle system should handle one delayed data refresh without submitting duplicate entries. A market-making trial should deliberately fill just one side. Verify what the bot does when the order price is stale and when its inventory approaches the allowed limit. In an event engine, replay one book gap and check that trading only resumes once the data is usable. Store the input and decision log before using profitability as a comparison.

The dashboards below illustrate the products. Their displayed metrics are separate from the exercise.

## Stress-test the economics of a two-sided quote

The synthetic order quotes symmetrically around 100 USD for 50 units on each side. Each fill costs 8 basis points of its own notional. With both orders filled, break-even spread is 16 basis points. At 25 basis points the gross capture is 12.50 USD and the net is 4.50 USD. If only the buy fills and the market is marked at 99.80, the same quote shows −7.745 USD after the one fee. The last column includes that mark-to-market change and assumes no closing fill.

### Save an inventory limit beside the signal

A two-sided outcome is conditional on the fills. Decide whether an incomplete pair should leave the inventory exposed, amend the next quote, or trigger a separate hedge in your test. Include the actual policy of the strategy and log which route was taken. Changing a quote when the market moves may change its queue priority. Use the exercise as a check on the ledger before interpreting any historical fill model.

Check the fee and the price after a fill on your demo feed. [Track partial fills without double-counting](/en/articles/partial-fills/) · [Measure the cost of a fill](/en/articles/compare-exchange-trading-costs/).
