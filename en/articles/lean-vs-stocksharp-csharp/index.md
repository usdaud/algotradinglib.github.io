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
software_screens: [{"key": "quantconnect", "product": "QuantConnect"}, {"key": "stocksharp", "product": "StockSharp Designer"}]
worked_example: {"title": "Portfolio after a buy and an exit at 51,000 USD", "columns": ["Case", "Available BTC", "Sold BTC", "Remaining BTC", "Cash, USD", "Marked P&L, USD"], "equation": "\\begin{gathered}Q_{\\mathrm{sell}}=h\\left\\lfloor\\frac{Q-F_{\\mathrm{base}}}{h}\\right\\rfloor\\\\E=C_{\\mathrm{end}}+P_{\\mathrm{mark}}Q_{\\mathrm{remain}}\\end{gathered}", "expression": "Subtract any base-asset fee before rounding the sell size down. Equity adds marked inventory to cash."}
---

A C# team can start a strategy inside the LEAN algorithm model or build it into a .NET trading application around a connector. Both paths should first prove that fill messages, fee currencies and tradable quantities enter the same portfolio ledger. A one-sample fill trace is more specific than checking whether a venue appears in an integration list.

| Area | LEAN | StockSharp |
| --- | --- | --- |
| Entry point | Strategy code runs in the algorithm model. Process fills in `OnOrderEvent` and tie them to the appropriate order ticket. | Select a connector and build the strategy against the corresponding market-data and trading interfaces. |
| Historical rehearsal | Run the same strategy with a pinned dataset, brokerage model and security normalization mode. | Set up historical storage and replay through `HistoryEmulationConnector`. Verify the storage source and emulation settings. |
| Deployment check | Inspect the brokerage-specific order fields and cash handling in the intended deployment. | Inspect connector translation of symbol, quantity, commission and the records available after reconnection. |

[LEAN order events](https://www.quantconnect.com/docs/v2/writing-algorithms/trading-and-orders/order-events) · [LEAN normalization modes](https://www.quantconnect.com/docs/v2/writing-algorithms/universes/settings) · [StockSharp connectors](https://doc.stocksharp.com/en/topics/api/connectors) · [Historical emulation](https://doc.stocksharp.com/en/topics/api/testing/historical_data)

## Log the units before converting the fees

Use a fill identity, order identity, exchange time, receipt time, signed size, price, fee amount and fee currency as the common record. Preserve the venue symbol and the internal mapping. A fee deducted from BTC reduces directly how much BTC can be placed into the next sell order. The quote-currency value of the fee is useful for reporting, while the ledger still needs the BTC debit. Use decimal types for fees and lot increments and assert the remaining quantity after each operation.

On an actual connector, run one trade in a test environment or replay saved messages. Build an export for each engine from its own execution events. Reconcile the order and position before comparing summaries.

{% include software_screenshots.html screenshots=page.editorial_screenshots %}

## Run the same accounting check in Python and C#

{% include editorial_example.html %}

The fixture buys 0.10 BTC at 50,000 USD and marks the exit at 51,000. The fee rate is 0.10% and the exit fee uses USD in every case. In A the entry fee is 5 USD, so the full 0.10 BTC can be sold. In B the entry fee is 0.0001 BTC, so only 0.0999 BTC is available. Case C uses the same fee currency and a 0.001 BTC lot step. It sells 0.099 BTC and keeps 0.0009 BTC, worth 45.90 USD at the tested mark.

The row with the smaller sale can report a slightly higher marked result because the retained inventory did not incur the exit fee. That inventory remains part of the portfolio. Use a separate liquidation report if you are testing realized P&L or the ability to close all residual positions.

{% include editorial_example_code.html %}

The [C# version of this fixture](/assets/downloads/editorial/lean-vs-stocksharp-csharp.cs) uses `decimal` and asserts the same outcomes. Run it with `dotnet run --file lean-vs-stocksharp-csharp.cs` on .NET 10. Both scripts implement the ledger independently of the two platforms. [Partial fill reconciliation](/en/articles/partial-fills/) · [Software choices by strategy](/en/articles/best-algorithmic-trading-software-2026/).
