---
layout: "editorial_article"
lang: "en"
permalink: "/en/articles/lean-vs-stocksharp-csharp/"
title: "LEAN vs StockSharp for C# algorithmic trading"
description: "Compare C# integration, historical replay and order events using a common fee-and-lot acceptance test."
author: "gromo-zeka"
topic: "software"
editorial_order: 5
reviewed: "2026-12-03"
software_screens: [{"key": "lean_cli", "product": "LEAN CLI"}, {"key": "stocksharp_api", "product": "StockSharp API"}]
---

Compare both [algorithmic trading platforms](../../pedia/a/algorithmic_trading_platforms.md) on one C# strategy and a fill that posts in pieces. In the [order log](../../pedia/o/order_management_systems_%28oms%29.md) you can check the quantities, fees and position even when the two runtimes report events in different forms.

A C# team can start a strategy inside the LEAN algorithm model or build it into a .NET trading application around a connector. Both paths should first prove that fill messages, fee currencies and tradable quantities enter the same portfolio ledger. A one-sample fill trace is more specific than checking whether a venue appears in an integration list.

| Area | LEAN | StockSharp |
| --- | --- | --- |
| Entry point | Strategy code runs in the algorithm model. Process fills in `OnOrderEvent` and tie them to the appropriate order ticket. | Select a connector and build the strategy against the corresponding market-data and trading interfaces. |
| Historical rehearsal | Run the same strategy with a pinned dataset, brokerage model and security normalization mode. | Set up historical storage and replay through `HistoryEmulationConnector`. Verify the storage source and emulation settings. |
| Deployment check | Inspect the brokerage-specific order fields and cash handling in the intended deployment. | Inspect connector translation of symbol, quantity, commission and the records available after reconnection. |

[LEAN order events](https://www.quantconnect.com/docs/v2/writing-algorithms/trading-and-orders/order-events) · [LEAN normalization modes](https://www.quantconnect.com/docs/v2/writing-algorithms/universes/settings) · [StockSharp connectors](https://doc.stocksharp.com/en/topics/api/connectors) · [Historical emulation](https://doc.stocksharp.com/en/topics/api/testing/historical_data)

## Practical walkthroughs

### LEAN CLI

LEAN CLI runs a LEAN project locally using the configured Docker image and data. Use it when you want to repeat a run on a machine you operate or store the output alongside your project revision.

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** Containerized runs make it easier to pin an engine version and compare output files across machines. You can inspect the input and reporting paths independently.

**Limitations.** The machine needs a working Docker environment, the right data files or provider, and enough storage. Data access and the brokerage settings still need to be aligned across environments.

**Try it.** Backtest one instrument with a pinned image, then repeat on a clean workspace with the same data. Diff the first fill and the fees before looking at total return. [Documentation](https://www.quantconnect.com/docs/v2/lean-cli/api-reference/lean-backtest)

### StockSharp API

StockSharp API gives a .NET application connectors, a strategy runtime and historical emulation. The library exposes execution events so a C# application can keep its own order and position ledger.

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** You control how the application consumes fills, records identifiers and recovers state. The historical test can use data gathered and stored for the same application.

**Limitations.** The integration owns symbol mapping, historical storage, execution assumptions and restart logic. Budget time to verify both the chosen connector and the account behavior.

**Try it.** On one instrument, segment an accepted order into two fills and compare the running position with the broker's statement. Repeat the setup on recorded input before changing connectors. [Documentation](https://doc.stocksharp.com/en/topics/api/testing/historical_data)

## Log the units before converting the fees

Use a fill identity, order identity, exchange time, receipt time, signed size, price, fee amount and fee currency as the common record. Preserve the venue symbol and the internal mapping. A fee deducted from BTC reduces directly how much BTC can be placed into the next sell order. The quote-currency value of the fee is useful for reporting, while the ledger still needs the BTC debit. Use decimal types for fees and lot increments and assert the remaining quantity after each operation.

On an actual connector, run one trade in a test environment or replay saved messages. Build an export for each engine from its own execution events. Reconcile the order and position before comparing summaries.

## Run the same accounting check in Python and C#

The fixture buys 0.10 BTC at 50,000 USD and marks the exit at 51,000. The fee rate is 0.10% and the exit fee uses USD in every case. In A the entry fee is 5 USD, so the full 0.10 BTC can be sold. In B the entry fee is 0.0001 BTC, so only 0.0999 BTC is available. Case C uses the same fee currency and a 0.001 BTC lot step. It sells 0.099 BTC and keeps 0.0009 BTC, worth 45.90 USD at the tested mark.

The row with the smaller sale can report a slightly higher marked result because the retained inventory did not incur the exit fee. That inventory remains part of the portfolio. Use a separate liquidation report if you are testing realized P&L or the ability to close all residual positions.

[Download the Python check](../../../assets/downloads/editorial/lean-vs-stocksharp-csharp.py)

The [C# version of this fixture](/assets/downloads/editorial/lean-vs-stocksharp-csharp.cs) uses `decimal` and asserts the same outcomes. Run it with `dotnet run --file lean-vs-stocksharp-csharp.cs` on .NET 10. Both scripts implement the ledger independently of the two platforms. [Partial fill reconciliation](/en/articles/partial-fills/) · [Software choices by strategy](/en/articles/best-algorithmic-trading-software-2026/).
