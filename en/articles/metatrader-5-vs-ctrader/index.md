---
layout: editorial_article
lang: en
permalink: /en/articles/metatrader-5-vs-ctrader/
title: "MetaTrader 5 vs cTrader for automated strategies"
description: "Compare Expert Advisors and cBots and align data, lots, spreads and execution for an honest test."
author: gromo-zeka
topic: platforms
editorial_order: 4
reviewed: "2026-12-03"
software_screens: [{"key": "metatrader5", "product": "MetaTrader 5", "index": 1}, {"key": "ctrader", "product": "cTrader"}]
---

For a [forex](../../pedia/f/foreign_exchange.md) strategy on these two terminals, keep one line from the broker statement beside the two tester reports. Check its time, size and fees first. Those three fields give you a concrete starting point for comparing a [backtest](../../pedia/b/backtesting.md).

MetaTrader 5 EAs use MQL5. cTrader Algo runs cBots and offers server-tick, bar and local CSV test data options. Start with the broker and symbol you intend to test, then match the venue data and simulator settings on both platforms. [MetaTrader 5 Strategy Tester](https://www.metatrader5.com/en/terminal/help/algotrading/testing) · [cTrader backtesting settings](https://help.ctrader.com/ctrader-algo/backtesting-and-optimizing-cbots/)

| Choice | What to record |
| --- | --- |
| Strategy runtime | Use one bar-close trigger and the same indicator seed in the EA and the cBot |
| Price feed | Broker server, instrument name, tick or bar mode and date range |
| Size and costs | Units per lot, minimum size, spread, commission and any overnight charges |
| Fill assumptions | Order timestamp, available bid or ask, slippage and whether positions are closed at the end |

## What each platform looks like in use

### MetaTrader 5

The MetaTrader 5 Strategy Tester runs Expert Advisors against a broker symbol and configurable history model. Test mode, account convention and the data available from that server matter to the result.

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** The tester and terminal are useful together when you already have an EA and want to inspect simulated fills before trying it on a broker demo. Real-tick tests can expose effects hidden by bar-only data.

**Limitations.** Broker symbols, volume minimums and account types can differ. A test on an alternate server or on generated ticks may produce another fill sequence.

**Try it.** Choose one EUR/USD symbol on the intended server. Check its volume step and a trade across a spread change. Save tester mode, quote source and the order timestamps. [Documentation](https://www.metatrader5.com/en/terminal/help/algotrading/testing)

### cTrader

cTrader Algo connects a cBot to a terminal, a broker account and its symbol conventions. The terminal workflow is useful for observing quotes and order events while you check a new strategy settings file.

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** You can use a broker demo to examine whether the account accepts the intended order type and volume. The same cBot's detailed journal helps explain what the test report shows.

**Limitations.** Every broker symbol can carry a different lot conversion and trading schedule. A hosted launch also needs a compatibility check for the bot's dependencies and local files.

**Try it.** Create one order with intended size on demo, then export the execution. Compare the base-unit quantity with the intent and check the position after a cancel or restart. [Documentation](https://help.ctrader.com/ctrader-algo/how-tos/cbots/backtest-a-trading-bot/)

## Build a parity test before optimizing

Use one deterministic entry and exit. For example, after the first fully observed session, place one entry at the next available ask and request an exit after a specified number of closed bars. Export the decision time, fill time, price and base units. Compare the first fill before looking at the final balance. An EA using each tick and a cBot triggering once at bar close must agree on the checkpoint that permits submission.

As a cost check, a position of 10,000 EUR/USD units moves by 1 USD for a price move of 0.0001. Compare actual base units and the account’s currency conversion before lining up reports. A commission entered per million traded units must be converted to the same trade amount on both sides.

Choose the environment where the required symbol, account type and operating setup match your intended strategy. See the [platform comparison by market](/en/articles/algo-trading-platforms-by-market/).

## Reconcile an actual fill format before comparing reports

Build a comparison around one price path and two intentionally small exports. In this synthetic case the EA reports lots, and the cBot report uses base units. With a contract size of 100,000 EUR per lot, 0.10 lots represent 10,000 EUR. The entry pays the ask of 1.1002 and the exit hits the bid of 1.1018. The 0.0016 move corresponds to 16 USD. A hypothetical 75 USD per million EUR units per side adds 0.75 USD for entry and 0.75 for exit, leaving 14.50 USD.

We deliberately change one thing at a time. An exit at 1.1016 in a second feed gives 12.50 USD after the same charges. A volume typo of 0.01 lots leaves only a tenth of the position and the net becomes 1.45 USD. These are signatures to look for in a report: one discrepancy shifts the price while size matches, the other scales all cashflows by the same factor.

### Read the journal from signal to balance

Export normalized signal time, order submission time, fill time, direction, units and currency for the first mismatching trade. When the signal is already different, compare the bar construction and indicator initialization. When only the fill changes, check bid/ask selection, tick sequence and spread mode. If the price and quantity match, check whether the fee field describes one side of execution or the whole round trip. Apply any currency conversion at a documented timestamp. The commission convention above is an explicit input; read the unit basis and account currency from your own tester.

Save that one known trade to check the two exports before running a longer history. Once the exports agree, compare drawdown and exposure by time rather than matching only final balances. [Cross-check three Python engines](/en/articles/one-strategy-three-python-engines/).
