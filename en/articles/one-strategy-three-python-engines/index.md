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
worked_example: {"title": "Independent ledger for the four shared fills", "columns": ["Fill", "Price", "Fee", "Units held", "Marked equity", "Cash"], "equation": "\\begin{gathered}C_i=C_{i-1}-q_iP_i-\\lvert q_i\\rvert P_i f\\\\E_i=C_i+Q_iP_i\\end{gathered}", "expression": "Cash after fill = previous cash − signed quantity × price − commission. Equity = cash + marked inventory.", "chart": [4], "chart_title": "Equity marked at each execution", "chart_type": "line"}
---
Run a small known fixture before comparing the performance of libraries or strategies. We tested twelve synthetic daily candles with an initial balance of 1,000. Each engine started flat, held at most one unit and charged 0.10% of executed value on each side. There was no leverage or slippage in this fixture.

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

{% include editorial_example.html %}

### Trace a difference to the affected row

Try setting the exit fee to zero. Fill prices and quantities stay identical, but the first sale now leaves 0.100 more in cash, and the second leaves an additional 0.102. That makes the test appear 0.202 better. A per-fill cash and position trace distinguishes the missing fee from a wrong fill price. It can still catch this problem when a report rounds to whole currency units.

{% include editorial_example_code.html %}

Run this script alongside the full three-engine script above. If timing diverges, compare the fill log and stop at the first different side, price or size before comparing the running ledger.
