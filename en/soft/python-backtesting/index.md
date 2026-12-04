---
layout: software_guide
lang: en
permalink: /en/soft/python-backtesting/
title: Python backtesting libraries
description: Compare Backtrader, NautilusTrader and QuantConnect LEAN by how they run strategies, handle market data and model order execution.
software_screens: [{"key": "backtrader", "product": "Backtrader"}, {"key": "nautilustrader", "product": "NautilusTrader"}, {"key": "lean_cli", "product": "LEAN CLI"}]
---

# Python backtesting libraries

All three tools run strategies on historical data. The choice depends on the data you have, the execution details you need to model and where you want your strategy to run.

| Tool | How it runs a strategy | When it fits | Documentation |
| --- | --- | --- | --- |
| [Backtrader](../../pedia/b/backtrader.md) | Python strategies run in Cerebro. You attach a historical data feed, a simulated broker and any analyzers you need. | You want a local backtest using your own CSV or pandas data and a straightforward strategy loop. | [Backtrader quick start](https://www.backtrader.com/docu/quickstart/quickstart/) |
| [NautilusTrader](../../pedia/n/nautilustrader.md) | An event-driven engine processes historical market events through core components shared with live trading. | Your strategy responds to quotes, trades or order-book updates and needs a more detailed execution simulation. | [NautilusTrader backtesting](https://nautilustrader.io/docs/latest/concepts/backtesting/) |
| [QuantConnect / LEAN](../../pedia/q/quantconnect.md) | LEAN executes Python or C# algorithms in QuantConnect or as a local backtest through the LEAN CLI. | You need the engine's data integrations and configurable fill, fee and slippage models. | [LEAN engine](https://www.quantconnect.com/docs/v2/lean-engine/getting-started) |

For a fair comparison, use the same instruments, period and bar interval and check how each framework timestamps bars. Match commissions, slippage and fill assumptions before comparing results. An order filled at a bar's close can produce different results from the same order filled at the next bar's open.

## Practical walkthroughs

### Backtrader

Backtrader runs a Python strategy in Cerebro. You attach data feeds, a simulated broker and any analyzers you need, then handle the bar and order callbacks.

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** Multiple feeds and an explicit order lifecycle make it easier to see where the signal, acceptance and fill diverge. It works with your own local data.

**Limitations.** Feed synchronization and broker options deserve attention. An old example may assume a connector or Python environment different from yours, and OHLC bars leave intrabar order unknown.

**Try it.** Feed in a small CSV with one large opening gap. Log `next` and `notify_order` with the timestamp and price, then reconcile the gap-day entry against the broker notification. [Documentation](https://www.backtrader.com/docu/quickstart/quickstart/)

### NautilusTrader

NautilusTrader runs strategies against timed market events and can replay feeds from a data catalog. Pick it when a strategy's behavior depends on the difference between a quote, a trade and a book update.

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** A detailed event stream supports tests of order lifetime and fill behavior that a single closing price cannot express. Engine, clock and execution inputs can be controlled separately.

**Limitations.** The result inherits the quality and ordering of the event dataset. Constructing a catalog and matching an adapter can take more work than loading a daily CSV.

**Try it.** Replay the same instrument through a gap in your recorded feed. Log the final update before the gap, the next valid state and the first order the strategy is allowed to place. [Documentation](https://nautilustrader.io/docs/latest/concepts/backtesting/)

### LEAN CLI

LEAN CLI runs a LEAN project locally using the configured Docker image and data. Use it when you want to repeat a run on a machine you operate or store the output alongside your project revision.

{% assign product_screenshot = page.editorial_screenshots[2] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** Containerized runs make it easier to pin an engine version and compare output files across machines. You can inspect the input and reporting paths independently.

**Limitations.** The machine needs a working Docker environment, the right data files or provider, and enough storage. Data access and the brokerage settings still need to be aligned across environments.

**Try it.** Backtest one instrument with a pinned image, then repeat on a clean workspace with the same data. Diff the first fill and the fees before looking at total return. [Documentation](https://www.quantconnect.com/docs/v2/lean-cli/api-reference/lean-backtest)

[Browse all trading software](/en/soft/)

## One file can expose the hardest default

Start with twelve daily candles and an opening gap. Decide after the third close, submit a market order on the first crossing of a three-session average and let it fill on the next eligible open. Size at one unit. Charge a known fee on each side. Write the expected entry, exit and cash movement by hand for one round trip, then use the same costs and timestamps in each engine.

Backtrader's broker notifications can show the time when queued orders become fills. NautilusTrader expects a time and instrument model consistent with the events you replay. A LEAN run needs the same symbol mapping, data normalization and market-hours configuration used for the example. Each report is useful once its fill policy matches a named test. Inspect the very first divergence before comparing total returns across hundreds of bars.

### Measure the work you need next

For a single local CSV, record how much code and setup you need to get one verifiable trade. At the next stage, add one missing candle, a second asynchronous series or an event-level dataset. Pick the extra case based on where your strategy is going. A team deploying live benefits from tracing how the historical event conventions carry into the target adapter. A research-only project might care more about a well-defined local data snapshot and parameter runs completed on one machine.

Run a second test on the same first twelve candles after installing on a clean environment. Store package versions, the clock, data hash and a small ledger. An engine choice becomes easier to defend when a colleague can obtain the same trades and point to the settings that would need changing for real quote or order-book data. For a runnable, single-rule comparison, see [one strategy in three Python engines](/en/articles/one-strategy-three-python-engines/).
