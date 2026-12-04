---
layout: "editorial_article"
lang: "en"
permalink: "/en/articles/cloud-vs-self-hosted-trading-software-2026/"
title: "Cloud vs self-hosted trading software in 2026"
description: "Compare managed bot runtimes with self-hosting, then calculate the support time that changes the monthly cost."
author: "gromo-zeka"
topic: "software"
editorial_order: 11
reviewed: "2026-12-03"
software_screens: [{"key": "quantconnect", "product": "QuantConnect", "index": 1}, {"key": "lean_cli", "product": "LEAN CLI"}, {"key": "stocksharp_runner", "product": "StockSharp Runner"}, {"key": "ctrader", "product": "cTrader"}, {"key": "freqtrade", "product": "Freqtrade"}]
---

Picture an update with an order still working. Whichever [hosting option](../../pedia/c/cloud_computing_in_trading.md) you choose, you need to know where the [order state](../../pedia/o/order_management_systems_%28oms%29.md) lives and which copy of the bot may send the next request.

Hosting determines who keeps the process running, where logs are retained and how much you can control during a restart. Start with the target connector and any dependencies the strategy needs. Then decide whether to compare a managed runtime, a self-hosted deployment or both.

| Setup | What to test | What to keep for recovery |
| --- | --- | --- |
| QuantConnect Cloud or local LEAN CLI | Verify the brokerage, data entitlement and settings used by the chosen target. Repeat one strategy startup after pinning versions. | Project revision, configuration and reconciliation record for the account. |
| Self-hosted StockSharp Runner | Start the strategy on the target Windows or Linux host. After a restart, check market-data subscriptions and reconcile open orders. | Runner version, strategy file, connection configuration and reconciliation log. |
| cTrader Cloud or local cBot | Check whether the bot's dependencies and execution requirements are compatible with the chosen mode. | Tested build of the cBot, symbol, parameter export and account history. |
| Freqtrade on Docker | Start the selected image and restore its user-data directory from a backup. Verify the configuration and trade database. | Image tag, persistent strategy and database, configuration and secret references. |

[QuantConnect cloud deployment](https://www.quantconnect.com/docs/v2/cloud-platform/live-trading/deployment) · [LEAN local and cloud deployment](https://www.quantconnect.com/docs/v2/lean-cli/api-reference/lean-live-deploy) · [StockSharp Runner command line](https://doc.stocksharp.com/en/topics/runner/command_line) · [cTrader cloud execution](https://help.ctrader.com/ctrader-algo/documentation/cloud-features/) · [Freqtrade Docker setup](https://www.freqtrade.io/en/stable/docker_quickstart/)

## Practical walkthroughs

### QuantConnect

QuantConnect gives a LEAN research project a browser-based workflow for writing strategies and inspecting backtests. Open a result and trace a change in equity back to the corresponding orders.

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** Keeping orders, logs and the equity curve together makes one suspect fill easier to explain. A saved project also gives colleagues a common starting point for a review.

**Limitations.** Reproducing a result depends on recording the data entitlement, universe, normalization and brokerage model. A cloud backtest and a local run need the same inputs.

**Try it.** Pick a stock that split during your sample. Compare position size and cash immediately before and after the event, then confirm the fill and fee assumptions in the order record. [Documentation](https://www.quantconnect.com/docs/v2/cloud-platform/backtesting/results)

### LEAN CLI

LEAN CLI runs a LEAN project locally using the configured Docker image and data. Use it when you want to repeat a run on a machine you operate or store the output alongside your project revision.

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** Containerized runs make it easier to pin an engine version and compare output files across machines. You can inspect the input and reporting paths independently.

**Limitations.** The machine needs a working Docker environment, the right data files or provider, and enough storage. Data access and the brokerage settings still need to be aligned across environments.

**Try it.** Backtest one instrument with a pinned image, then repeat on a clean workspace with the same data. Diff the first fill and the fees before looking at total return. [Documentation](https://www.quantconnect.com/docs/v2/lean-cli/api-reference/lean-backtest)

### StockSharp Runner

Runner launches a StockSharp strategy from the command line, including historical tests and configured live operation. It is suited to deployments where a software process runs on a separate machine and the configuration lives beside the strategy.

{% assign product_screenshot = page.editorial_screenshots[2] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** A saved command and strategy file make repeated runs easier to recover and audit. You can test the invocation independently of the graphical editor.

**Limitations.** You own the server, connection settings and supervision. Store credentials separately from the strategy and check how the order ledger is restored after a host interruption.

**Try it.** First run one historical test with the target configuration. On a separate demo deployment, stop and start the process with a working order and reconcile it before resuming. [Documentation](https://doc.stocksharp.com/en/topics/runner/command_line)

### cTrader

cTrader Algo connects a cBot to a terminal, a broker account and its symbol conventions. The terminal workflow is useful for observing quotes and order events while you check a new strategy settings file.

{% assign product_screenshot = page.editorial_screenshots[3] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** You can use a broker demo to examine whether the account accepts the intended order type and volume. The same cBot's detailed journal helps explain what the test report shows.

**Limitations.** Every broker symbol can carry a different lot conversion and trading schedule. A hosted launch also needs a compatibility check for the bot's dependencies and local files.

**Try it.** Create one order with intended size on demo, then export the execution. Compare the base-unit quantity with the intent and check the position after a cancel or restart. [Documentation](https://help.ctrader.com/ctrader-algo/how-tos/cbots/backtest-a-trading-bot/)

### Freqtrade

Freqtrade is a self-hosted crypto bot whose strategies usually start from candles, pair lists and exit rules. Historical tests and dry runs cover different parts of the same workflow.

{% assign product_screenshot = page.editorial_screenshots[4] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** The backtest export, persistent trade records and dry-run logs provide several checkpoints before an exchange account is involved.

**Limitations.** The owner is responsible for the runtime and data. Candle assumptions leave queue position ambiguous, and every exchange still has its own order rules and precision.

**Try it.** Run one pair and a documented timeframe. Pick a trade close to a candle's high or low, compare the exported price with the assumed exit rule, and look for that decision in a later dry-run log. [Documentation](https://www.freqtrade.io/en/stable/backtesting/)

## Add one operational rehearsal to the cost spreadsheet

Run on a demo account, interrupt the process with an open order, and time the next usable update. Reconcile the order and position before releasing new actions. Recover a second copy from the backup on a separate machine or instance and verify that only one instance can send submissions. Record restoration time, log retention and how many operator minutes the exercise took. These are inputs to the hosting decision.

## Count the time spent operating the bot

The example prices are assumptions in USD per month, not vendor quotes. The managed runtime costs 55, data costs 25 in either option, and half an hour of managed support is valued at 30 per hour. The total is 95 USD. Self-hosting starts with a 20 instance and the same data, so its fixed cost is 45. At 100 minutes of monthly work it reaches the same 95. At three hours it reaches 135.

### Price the work measured during the rehearsal

Measure routine upgrades and recovery separately. Add backup storage and extra data connections if the deployment requires them. If a low-cost configuration necessitates a second live process during an upgrade, include the extra runtime and the work of preventing duplicate submissions. Cost comparisons are useful once the operating procedures are feasible for the same strategy.

Change the price and support inputs before applying the break-even formula. [Recovery and missing decisions](/en/articles/best-algorithmic-trading-software-2026/) · [Prevent repeat submissions after timeouts](/en/articles/prevent-duplicate-orders/).
