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
worked_example: {"title": "Reconcile one EUR/USD round trip from two exports", "columns": ["Run", "EUR units", "Exit bid", "Gross USD", "Fees USD", "Net USD"], "equation": "\\begin{gathered}G=N_{\\mathrm{EUR}}(p_{\\mathrm{sell,bid}}-p_{\\mathrm{buy,ask}})\\\\\\mathrm{PnL}_{\\mathrm{USD}}=G-C_{\\mathrm{in}}-C_{\\mathrm{out}}\\end{gathered}", "expression": "Net EUR/USD profit = base units × (exit bid − entry ask) − entry fee − exit fee.", "chart": [5], "chart_title": "Net result after unit and fee normalization", "chart_type": "bar"}
---
MetaTrader 5 EAs use MQL5. cTrader Algo runs cBots and offers server-tick, bar and local CSV test data options. Start with the broker and symbol you intend to test, then match the venue data and simulator settings on both platforms. [MetaTrader 5 Strategy Tester](https://www.metatrader5.com/en/terminal/help/algotrading/testing) · [cTrader backtesting settings](https://help.ctrader.com/ctrader-algo/backtesting-and-optimizing-cbots/)

| Choice | What to record |
| --- | --- |
| Strategy runtime | Use one bar-close trigger and the same indicator seed in the EA and the cBot |
| Price feed | Broker server, instrument name, tick or bar mode and date range |
| Size and costs | Units per lot, minimum size, spread, commission and any overnight charges |
| Fill assumptions | Order timestamp, available bid or ask, slippage and whether positions are closed at the end |

## Build a parity test before optimizing

Use one deterministic entry and exit. For example, after the first fully observed session, place one entry at the next available ask and request an exit after a specified number of closed bars. Export the decision time, fill time, price and base units. Compare the first fill before looking at the final balance. An EA using each tick and a cBot triggering once at bar close must agree on the checkpoint that permits submission.

As a cost check, a position of 10,000 EUR/USD units moves by 1 USD for a price move of 0.0001. Compare actual base units and the account’s currency conversion before lining up reports. A commission entered per million traded units must be converted to the same trade amount on both sides.

Choose the environment where the required symbol, account type and operating setup match your intended strategy. See the [platform comparison by market](/en/articles/algo-trading-platforms-by-market/).

## Reconcile an actual fill format before comparing reports

Build a comparison around one price path and two intentionally small exports. In this synthetic case the EA reports lots, and the cBot report uses base units. With a contract size of 100,000 EUR per lot, 0.10 lots represent 10,000 EUR. The entry pays the ask of 1.1002 and the exit hits the bid of 1.1018. The 0.0016 move corresponds to 16 USD. A hypothetical 75 USD per million EUR units per side adds 0.75 USD for entry and 0.75 for exit, leaving 14.50 USD.

We deliberately change one thing at a time. An exit at 1.1016 in a second feed gives 12.50 USD after the same charges. A volume typo of 0.01 lots leaves only a tenth of the position and the net becomes 1.45 USD. These are signatures to look for in a report: one discrepancy shifts the price while size matches, the other scales all cashflows by the same factor.

{% include editorial_example.html %}

### Read the journal from signal to balance

Export normalized signal time, order submission time, fill time, direction, units and currency for the first mismatching trade. When the signal is already different, compare the bar construction and indicator initialization. When only the fill changes, check bid/ask selection, tick sequence and spread mode. If the price and quantity match, check whether the fee field describes one side of execution or the whole round trip. Apply any currency conversion at a documented timestamp. The commission convention above is an explicit input; read the unit basis and account currency from your own tester.

{% include editorial_example_code.html %}

The script can serve as a golden trade test before you move an EA or cBot to a large history. Once the exports agree, compare drawdown and exposure by time rather than matching only final balances. [Cross-check three Python engines](/en/articles/one-strategy-three-python-engines/).
