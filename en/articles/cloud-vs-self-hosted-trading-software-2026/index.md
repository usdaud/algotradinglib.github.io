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
software_screens: [{"key": "quantconnect", "product": "QuantConnect"}, {"key": "ctrader", "product": "cTrader"}, {"key": "freqtrade", "product": "Freqtrade"}]
worked_example: {"title": "Example monthly costs for one strategy", "columns": ["Self-host support, min", "Fixed self-host cost, USD", "Self-host labor, USD", "Self-host total, USD", "Managed total, USD", "Self-host minus managed, USD"], "equation": "\\begin{gathered}C=C_{\\mathrm{compute}}+C_{\\mathrm{data}}+wt\\\\t_*=\\frac{C_{\\mathrm{hosted}}-C_{\\mathrm{self,fixed}}}{w}\\end{gathered}", "expression": "Monthly cost adds compute, data and hours of operating work at rate w.", "chart": [3, 4], "chart_title": "Monthly cost compared with self-hosted support time", "chart_type": "line"}
---

Hosting determines who keeps the process running, where logs are retained and how much you can control during a restart. Start with the target connector and any dependencies the strategy needs. Then decide whether to compare a managed runtime, a self-hosted deployment or both.

| Setup | What to test | What to keep for recovery |
| --- | --- | --- |
| QuantConnect Cloud or local LEAN CLI | Verify the brokerage, data entitlement and settings used by the chosen target. Repeat one strategy startup after pinning versions. | Project revision, configuration and reconciliation record for the account. |
| Self-hosted StockSharp Runner | Start the strategy on the target Windows or Linux host. After a restart, check market-data subscriptions and reconcile open orders. | Runner version, strategy file, connection configuration and reconciliation log. |
| cTrader Cloud or local cBot | Check whether the bot's dependencies and execution requirements are compatible with the chosen mode. | Tested build of the cBot, symbol, parameter export and account history. |
| Freqtrade on Docker | Start the selected image and restore its user-data directory from a backup. Verify the configuration and trade database. | Image tag, persistent strategy and database, configuration and secret references. |

[QuantConnect cloud deployment](https://www.quantconnect.com/docs/v2/cloud-platform/live-trading/deployment) · [LEAN local and cloud deployment](https://www.quantconnect.com/docs/v2/lean-cli/api-reference/lean-live-deploy) · [StockSharp Runner command line](https://doc.stocksharp.com/en/topics/runner/command_line) · [cTrader cloud execution](https://help.ctrader.com/ctrader-algo/documentation/cloud-features/) · [Freqtrade Docker setup](https://www.freqtrade.io/en/stable/docker_quickstart/)

## Add one operational rehearsal to the cost spreadsheet

Run on a demo account, interrupt the process with an open order, and time the next usable update. Reconcile the order and position before releasing new actions. Recover a second copy from the backup on a separate machine or instance and verify that only one instance can send submissions. Record restoration time, log retention and how many operator minutes the exercise took. These are inputs to the hosting decision.

{% include software_screenshots.html screenshots=page.editorial_screenshots %}

## Count the time spent operating the bot

{% include editorial_example.html %}

The example prices are assumptions in USD per month, not vendor quotes. The managed runtime costs 55, data costs 25 in either option, and half an hour of managed support is valued at 30 per hour. The total is 95 USD. Self-hosting starts with a 20 instance and the same data, so its fixed cost is 45. At 100 minutes of monthly work it reaches the same 95. At three hours it reaches 135.

### Price the work measured during the rehearsal

Measure routine upgrades and recovery separately. Add backup storage and extra data connections if the deployment requires them. If a low-cost configuration necessitates a second live process during an upgrade, include the extra runtime and the work of preventing duplicate submissions. Cost comparisons are useful once the operating procedures are feasible for the same strategy.

{% include editorial_example_code.html %}

Change the price and support inputs before applying the break-even formula. [Recovery and missing decisions](/en/articles/best-algorithmic-trading-software-2026/) · [Prevent repeat submissions after timeouts](/en/articles/prevent-duplicate-orders/).
