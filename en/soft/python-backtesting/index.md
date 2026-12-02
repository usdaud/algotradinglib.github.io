---
layout: software_guide
lang: en
permalink: /en/soft/python-backtesting/
title: Python backtesting libraries
description: Compare Backtrader, NautilusTrader and QuantConnect LEAN by how they run strategies, handle market data and model order execution.
---
# Python backtesting libraries

All three tools run strategies on historical data. The choice depends on the data you have, the execution details you need to model and where you want your strategy to run.

| Tool | How it runs a strategy | When it fits | Documentation |
| --- | --- | --- | --- |
| [Backtrader](/en/pedia/b/backtrader.html) | Python strategies run in Cerebro. You attach a historical data feed, a simulated broker and any analyzers you need. | You want a local backtest using your own CSV or pandas data and a straightforward strategy loop. | [Backtrader quick start](https://www.backtrader.com/docu/quickstart/quickstart/) |
| [NautilusTrader](/en/pedia/n/nautilustrader.html) | An event-driven engine processes historical market events through core components shared with live trading. | Your strategy responds to quotes, trades or order-book updates and needs a more detailed execution simulation. | [NautilusTrader backtesting](https://nautilustrader.io/docs/latest/concepts/backtesting/) |
| [QuantConnect / LEAN](/en/pedia/q/quantconnect.html) | LEAN executes Python or C# algorithms in QuantConnect or as a local backtest through the LEAN CLI. | You need the engine's data integrations and configurable fill, fee and slippage models. | [LEAN engine](https://www.quantconnect.com/docs/v2/lean-engine/getting-started) |

For a fair comparison, use the same instruments, period and bar interval and check how each framework timestamps bars. Match commissions, slippage and fill assumptions before comparing results. An order filled at a bar's close can produce different results from the same order filled at the next bar's open.

[Browse all trading software](/en/soft/)
