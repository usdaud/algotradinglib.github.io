---
layout: "editorial_article"
lang: "en"
permalink: "/en/articles/lean-vs-stocksharp-csharp/"
title: "LEAN vs StockSharp for C# algorithmic trading"
description: "Compare LEAN and StockSharp for C# bots. Follow two partial fills, replay a duplicate and check fees and lot sizes with a downloadable C# example."
author: "gromo-zeka"
topic: "software"
editorial_order: 5
reviewed: "2026-12-24"
software_screens: [{"key": "lean_cli", "product": "LEAN CLI"}, {"key": "stocksharp_api", "product": "StockSharp API"}]
---

An order to buy **0.100 BTC** finishes. Your bot tries to sell the same amount. The exchange says there is insufficient balance. Does the C# strategy have a bug, or did the backtest miss a fee?

With a 0.10% fee, the answer can depend on one field in the fill record. A $5 charge leaves 0.100 BTC in the account. A charge worth the same $5 taken in BTC leaves 0.0999 BTC. Now give the instrument a 0.001 BTC quantity step. Only **0.099 BTC** fits the next order.

That is how we compare these two [algorithmic trading platforms](../../pedia/a/algorithmic_trading_platforms.md). **LEAN** is a useful starting point for a team that wants the engine to host an algorithm and control how orders fill during a backtest. **StockSharp** fits a team building a .NET application around its own connection, event handling and historical storage. Either team needs to explain the missing quantity.

## What to compare on the same input

Start with the same two executions, the same opening balances and the same rounding rule. This isolates accounting. In a separate test, give the engines identical market data and order instructions. That tests the execution models. Two engines can produce different fills from the same candles and still account for every fill correctly.

| Decision | LEAN | StockSharp |
| --- | --- | --- |
| Where the strategy runs | In the algorithm model, with the brokerage and security models selected for the run. | In a strategy hosted by your application with a [connector](https://doc.stocksharp.com/en/topics/api/connectors) supplying market data and order events. |
| Where to capture fills | Inspect `OnOrderEvent` and identify events that carry an execution. | At strategy level, capture `NewMyTrade`. Track changes to the order separately. |
| How to reproduce a result | Pin the engine image, dataset and fill model. Record the [normalization mode](https://www.quantconnect.com/docs/v2/writing-algorithms/universes/settings) for adjusted data. | Record the connector, historical storage, message types and emulation settings. |
| What to investigate first | A fill arrives in full when the example requires two separate fills. | The order balance changes and a trade arrives for the same execution. Only one should change inventory. |

## Following a fill in LEAN

The [LEAN CLI](https://www.quantconnect.com/docs/v2/lean-cli/api-reference/lean-backtest) lets you run a project locally with Docker. Save the exact image version with the data snapshot. The CLI accepts `--image`, so two developers can run the same engine build. The Local Platform report below shows where you can review a run. Keep the underlying event log alongside it.

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

In [`OnOrderEvent`](https://www.quantconnect.com/docs/v2/writing-algorithms/trading-and-orders/order-events), record `OrderId`, `Id`, `UtcTime` and `Status`. An order can generate several events. When an event carries a fill, record its `FillQuantity` and `FillPrice`. Counting the full order quantity every time would book the purchase twice.

Two details matter when exporting those fields. [`OrderEvent.Id`](https://github.com/QuantConnect/Lean/blob/b07eecfc0dfcb1cf375acface16fa080288327cb/Common/Orders/OrderEvent.cs) identifies an event **within an order**. Group it with the order and run. The [fee object](https://github.com/QuantConnect/Lean/blob/b07eecfc0dfcb1cf375acface16fa080288327cb/Common/Orders/Fees/OrderFee.cs) exposes `OrderFee.Value.Amount` and `OrderFee.Value.Currency`. Preserve both fields even when the report displays everything in dollars.

**What you gain.** You can explicitly change the execution model and compare logs before and after the change. **What to budget for.** LEAN's [prebuilt backtest fill models](https://www.quantconnect.com/docs/v2/writing-algorithms/reality-modeling/trade-fills/key-concepts) assume complete fills. To test a two-part fill inside the engine, configure a custom fill model that produces both pieces. A backtest with one fill never exercised the partial-fill branch of your code.

## Following the same fill in StockSharp

For a C# application that already owns its connection and storage, [historical emulation](https://doc.stocksharp.com/en/topics/api/testing/historical_data) lets it replay stored market data through `HistoryEmulationConnector`. Keep the historical input type in the run record. A candle cannot tell you where your resting order stood in a queue. The screenshot shows a strategy in the debugger, a useful place to inspect the first fill.

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

At strategy level, the [`NewMyTrade` event](https://doc.stocksharp.com/en/api/StockSharp.Algo.Strategies.Strategy) supplies a [`MyTrade`](https://github.com/StockSharp/StockSharp/blob/085fc220d6578aef47a3c77350499b547d3c1db8/BusinessEntities/MyTrade.cs). Inspect `Trade.Volume` and `Trade.Price` for the execution, `Order.Side` for the side of your order, and `Commission` and `CommissionCurrency` for the charge. A missing commission is still unknown. Preserve that distinction when comparing a log with a statement.

Why keep both the order and the trade? After the first 0.060 BTC fills, [`Order.Balance`](https://github.com/StockSharp/StockSharp/blob/085fc220d6578aef47a3c77350499b547d3c1db8/BusinessEntities/Order.cs) can show 0.040 BTC remaining. The [order update and the own trade](https://doc.stocksharp.com/en/topics/api/orders_management/orders_states) describe the same activity. If you also book the 0.060 decrease in the open amount as a second purchase, your local inventory will already exceed the original order size.

**What you gain.** You can compare the messages arriving from the connector with what the strategy recorded. **What to budget for.** Confirm which [trade fields](https://github.com/StockSharp/StockSharp/blob/085fc220d6578aef47a3c77350499b547d3c1db8/Messages/ITickTradeMessage.cs) the connector populates and whether it preserves a numeric or string [identifier](https://github.com/StockSharp/StockSharp/blob/085fc220d6578aef47a3c77350499b547d3c1db8/Messages/IComplexIdMessage.cs) across reconnections. Where a venue supplies no reliable ID, reconcile against its execution history before treating two records as the same fill.

## A replay that catches two opposite bugs

Give the application one order for 0.100 BTC at $50,000. Here is a synthetic feed with two execution IDs. The exchange collects 0.10% of each purchase in BTC. Assume no other activity and an empty starting BTC balance.

| Message | What the account should show |
| --- | --- |
| A buys 0.060 BTC | Credit 0.05994 BTC after the 0.00006 BTC fee. The open order still has 0.040 BTC to fill. |
| The connection recovers and repeats A unchanged | The account still has 0.05994 BTC. Save the repeated message for the audit trail. |
| B buys 0.040 BTC | Credit 0.03996 BTC. The order is complete and the net position is **0.09990 BTC**. |

Now change A and B to 0.050 BTC each at the same price. If the code throws away any pair of records with equal price and size, it will lose half of this purchase. If the code trusts every delivery, it will count the repeated A again. A repeated ID with different economics needs investigation for a correction or reversal.

We ran a separate accounting check over 99 ways to split the order in increments of 0.001 BTC. For each split we tried six message sequences against the three cases below. We sent `AB`, `BA`, `AAB`, `BBA`, `ABAB` and `BABA`, with each letter standing for a delivery of that fill. All **1,782 combinations** produced the expected balances when exact repeats with stable IDs were ignored. We supplied the IDs in this test. It measures the ledger rules independently of either engine or a broker connection.

## Reproduce the balances in C#

Start with $10,000 and buy 0.100 BTC at $50,000. Sell as much as the lot step permits at $51,000, paying a 0.10% exit fee in dollars. Value any remaining BTC at $51,000. The [C# example](/assets/downloads/editorial/lean-vs-stocksharp-csharp.cs) uses `decimal` and rounds the sell quantity down to the allowed step.

```shell
dotnet run --file lean-vs-stocksharp-csharp.cs
```

Run it with the .NET 10 SDK. Each output row gives the case, BTC after the purchase fee, BTC sold, BTC remaining, final cash and profit including the marked remainder. The [Python version](/assets/downloads/editorial/lean-vs-stocksharp-csharp.py) returned the same three rows. The downloads calculate the totals for one purchase per case. To test message handling, feed your application the sequence above and compare its final balances with these totals.

| Purchase fee and sell step | Cash and remaining inventory |
| --- | --- |
| A. $5 fee, step 0.0001 BTC | $10,089.90 cash, no BTC left. Profit $89.90. |
| B. 0.0001 BTC fee, step 0.0001 BTC | $10,089.8051 cash, no BTC left. Profit $89.8051. |
| C. 0.0001 BTC fee, step 0.001 BTC | $10,043.951 cash and 0.0009 BTC worth $45.90. Marked profit $89.851. |

Case C appears slightly more profitable than B. The difference is **$0.0459**, exactly the selling fee on the $45.90 still invested. You have not collected that value in cash. If your strategy must end flat, case C fails even though its marked result looks better.

For a migration, ask each implementation for the first row in the [order log](../../pedia/o/order_management_systems_%28oms%29.md) where the quantities diverge. Different executions point to the data or fill model. Identical executions with different balances point to units, fees or repeated messages. The [partial-fill walkthrough](/en/articles/partial-fills/) shows how to follow a missing trade after cancellation. For a broader shortlist, see [trading software by strategy](/en/articles/best-algorithmic-trading-software-2026/).
