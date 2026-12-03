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
worked_example: {"title": "Spread, fees and one-sided inventory in the same fixture", "columns": ["Quoted spread, bp", "Gross, USD", "Fees, USD", "Both fills, USD", "Buy only at later mark, USD"], "equation": "\\begin{gathered}P_{\\mathrm{net}}=q(P_{\\mathrm{sell}}-P_{\\mathrm{buy}})\\\\\\quad-qf(P_{\\mathrm{sell}}+P_{\\mathrm{buy}})\\end{gathered}", "expression": "Net round trip = sold value − bought value − fees on both fills.", "chart": [3, 4], "chart_title": "Net outcome with two fills or a single buy", "chart_type": "line"}
---

Choose a bot framework by which event changes the next decision. A completed candle often suffices for trend signals. A quoting strategy needs updates to inventory and working orders while the candle remains open. A custom event-driven model may need the order book as part of the historical input.

| Framework | A good first experiment | Inspect before going further |
| --- | --- | --- |
| Freqtrade | Backtest a candle-based strategy and reproduce its signals in dry-run | Closed candle timing, look-ahead checks, the venue's order rules and the configured fill assumptions. |
| Hummingbot | Run a compatible market-making controller in a paper environment | Connector capabilities, refresh rules, position limits and the action after an incomplete pair of fills. |
| NautilusTrader | Replay historical quotes, trades or order-book updates in an event-driven strategy | Whether the historical data and target adapter cover the same instrument, book depth and order types. |

[Freqtrade backtesting](https://www.freqtrade.io/en/stable/backtesting/) · [Hummingbot controllers](https://hummingbot.org/strategies/v2-strategies/controllers/) · [Hummingbot paper mode](https://hummingbot.org/client/global-configs/paper-trade/) · [NautilusTrader event inputs](https://nautilustrader.io/docs/latest/concepts/backtesting/data-and-venues/)

## Give the first trial a failure case

A candle system should handle one delayed data refresh without submitting duplicate entries. A market-making trial should deliberately fill just one side. Verify what the bot does when the order price is stale and when its inventory approaches the allowed limit. In an event engine, replay one book gap and check that trading only resumes once the data is usable. Store the input and decision log before using profitability as a comparison.

The dashboards below illustrate the products. Their displayed metrics are separate from the exercise.

{% include software_screenshots.html screenshots=page.editorial_screenshots %}

## Stress-test the economics of a two-sided quote

{% include editorial_example.html %}

The synthetic order quotes symmetrically around 100 USD for 50 units on each side. Each fill costs 8 basis points of its own notional. With both orders filled, break-even spread is 16 basis points. At 25 basis points the gross capture is 12.50 USD and the net is 4.50 USD. If only the buy fills and the market is marked at 99.80, the same quote shows −7.745 USD after the one fee. The last column includes that mark-to-market change and assumes no closing fill.

### Save an inventory limit beside the signal

A two-sided outcome is conditional on the fills. Decide whether an incomplete pair should leave the inventory exposed, amend the next quote, or trigger a separate hedge in your test. Include the actual policy of the strategy and log which route was taken. Changing a quote when the market moves may change its queue priority. Use the exercise as a check on the ledger before interpreting any historical fill model.

{% include editorial_example_code.html %}

Vary the fee and the post-fill mark in the script to find the sensitivity for your own inputs. [Track partial fills without double-counting](/en/articles/partial-fills/) · [Measure the cost of a fill](/en/articles/compare-exchange-trading-costs/).
