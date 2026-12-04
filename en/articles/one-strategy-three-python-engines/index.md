---
layout: editorial_article
lang: en
permalink: /en/articles/one-strategy-three-python-engines/
title: "One strategy in three Python backtesting engines"
description: "Run the same next-open orders and commission model in Backtrader, Backtesting.py and vectorbt."
author: gromo-zeka
topic: backtesting
editorial_order: 1
reviewed: "2026-12-03"
software_screens: [{"key": "backtrader", "product": "Backtrader"}, {"key": "backtestingpy", "product": "Backtesting.py"}, {"key": "vectorbt", "product": "vectorbt"}]
---

Before comparing end balances, take one order produced by the [backtest](../../pedia/b/backtesting.md) and line up its signal and [execution time](../../pedia/e/execution.md) in the three engines. A one-bar difference here can dwarf differences in fees or order rounding.

Run a small known fixture before comparing the performance of libraries or strategies. We tested twelve synthetic daily candles with an initial balance of 1,000. Each engine started flat, held at most one unit and charged 0.10% of executed value on each side. There was no leverage or slippage in this fixture.

## How the engines handle the same task

### Backtrader

Backtrader runs a Python strategy in Cerebro. You attach data feeds, a simulated broker and any analyzers you need, then handle the bar and order callbacks.

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** Multiple feeds and an explicit order lifecycle make it easier to see where the signal, acceptance and fill diverge. It works with your own local data.

**Limitations.** Feed synchronization and broker options deserve attention. An old example may assume a connector or Python environment different from yours, and OHLC bars leave intrabar order unknown.

**Try it.** Feed in a small CSV with one large opening gap. Log `next` and `notify_order` with the timestamp and price, then reconcile the gap-day entry against the broker notification. [Documentation](https://www.backtrader.com/docu/quickstart/quickstart/)

### Backtesting.py

Backtesting.py wraps a pandas OHLC table and a small `Strategy` class in an interactive local report. Start here if you have one time series and want to inspect the trades behind an idea.

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** The strategy and trade chart stay close together. A short function can be inspected against the candles and the equity series without building a reporting stack.

**Limitations.** The default market-order fill is at the next bar's open. With candle data alone, competing intrabar orders and multi-asset execution need more careful modeling.

**Try it.** Run a 10/30 moving-average crossover on the bundled GOOG sample. Pick the first marked entry, read the preceding bar's crossover, and verify that the reported entry uses the following open. [Documentation](https://kernc.github.io/backtesting.py/doc/backtesting/backtesting.html)

### vectorbt

vectorbt builds signals and portfolios out of aligned arrays. It is particularly useful when the question involves a parameter neighborhood or several instruments with compatible data.

{% assign product_screenshot = page.editorial_screenshots[2] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** Broadcasting a grid lets you inspect many nearby settings and export orders or portfolio traces for a selected run. You can spot a fragile isolated result quickly.

**Limitations.** A large parameter cube still consumes memory and invites overfitting. Signal timing, shared cash and same-bar order precedence need an explicit configuration.

**Try it.** Sweep fast periods 8, 10 and 12 against slow periods 24, 30 and 36. Select a configuration near the center, open the orders plot and check its first execution timestamp against the original price series. [Documentation](https://vectorbt.dev/getting-started/usage/)

## Match the clock before running the strategy

Once three closes are available, hold one unit when the latest close is above their simple average. Otherwise hold cash. Decide at the close and execute a state change at the **next** open. Equality means flat. The candles were chosen to end with no open position.

| Run | Timing mechanism | Ending equity |
| --- | --- | --- |
| Backtrader | Market order queued during `next()` | 990.587 |
| Backtesting.py | `trade_on_close=False` | 990.587 |
| vectorbt | Signal shifted one row and order price set to the open | 990.587 |

All three produced the same four fills. The first round trip bought at 105 and sold at 100. The second bought at 106 and sold at 102. The gross loss was 9 and total commission was 0.413. The script checks fill sides and prices as well as equity.

## Run the comparison

Save [backtest-three-engines.py](/assets/downloads/backtest-three-engines.py) and run the commands in a Python 3.12 virtual environment.

```text
python -m pip install backtrader==1.9.78.123 backtesting==0.6.6 vectorbt==1.2.2 pandas==3.1.2
python backtest-three-engines.py
```

If a result drifts, compare the first divergent fill. Inspect the signal timestamp, warm-up, quantity interpretation and exit commission before inspecting performance metrics. With positions open at the end, choose and document a liquidation or mark-to-market convention before rerunning.

[Backtrader order execution](https://www.backtrader.com/docu/order-creation-execution/order-creation-execution/) · [Backtesting.py reference](https://kernc.github.io/backtesting.py/doc/backtesting/backtesting.html) · [vectorbt portfolio reference](https://vectorbt.dev/api/portfolio/base/)

Continue with [a side-by-side close and next-open example](/en/articles/close-vs-next-open/).

## Reconcile every fill outside the engines

The three engines report the same ending equity. A separate ledger can establish where the money moved. Start with 1,000 cash and use a signed quantity of +1 for a buy and −1 for a sale. Apply a fee of 0.10% on each actual fill. Mark the remaining unit at that fill’s price. The table shows the account with the same mark at every fill. When the position is zero, cash and equity coincide.

### Trace a difference to the affected row

Try setting the exit fee to zero. Fill prices and quantities stay identical, but the first sale now leaves 0.100 more in cash, and the second leaves an additional 0.102. That makes the test appear 0.202 better. A per-fill cash and position trace distinguishes the missing fee from a wrong fill price. It can still catch this problem when a report rounds to whole currency units.

[Download the Python check](../../../assets/downloads/editorial/one-strategy-three-python-engines.py)

Run this script alongside the full three-engine script above. If timing diverges, compare the fill log and stop at the first different side, price or size before comparing the running ledger.
