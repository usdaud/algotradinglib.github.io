---
layout: editorial_article
lang: en
permalink: /en/articles/backtesting-fees-and-slippage/
title: "Model fees and slippage in a backtest"
description: "Reconcile realistic entry and exit prices, percentage commissions and net performance."
author: gromo-zeka
topic: backtesting
editorial_order: 3
reviewed: "2026-12-03"
worked_example: {"title": "Five scenarios for the same 10-unit trade", "columns": ["Case", "Fee per side, %", "Adverse slip per unit", "Fill-based gross", "Commission", "Net profit"], "equation": "\\begin{gathered}F=q(P_{\\mathrm{buy}}+P_{\\mathrm{sell}})f\\\\P_{\\mathrm{net}}=q(P_{\\mathrm{sell}}-P_{\\mathrm{buy}})-F\\end{gathered}", "expression": "Fee = quantity × total executed unit prices × rate. Net = gross executed profit − fee."}
---

A strategy makes one dollar per trade before costs. Start with one buy and one sell and account for the [fees](../../pedia/t/transaction_costs.md) and [slippage](../../pedia/s/slippage.md) on both. That short ledger can explain why an entire backtest changed sign.

Keep a reference price, simulated fill price and fee for each execution. The reference may be the midpoint when the order decision occurs. Fill prices can model spread, delay and depth. Compute explicit commissions on actual simulated notional per fill.

## Reconcile a round trip

Use 10 units, reference prices of 100 on entry and 101 on exit, and a 0.10% fee on each side. With adverse price changes of 0.10 per unit, the fills are 100.10 and 100.90.

| Item | Amount |
| --- | --- |
| Ideal reference-price profit | 10.00 |
| Profit at simulated fills before fees | 8.00 |
| Entry commission on 1,001 | 1.001 |
| Exit commission on 1,009 | 1.009 |
| Net profit | 5.99 |

The strategy loses 4.01 to simulated friction compared with ideal fills. If your fill price already models the ask on buys and the bid on sells, count the spread through that price. Keep costs in one quote currency and tag modeled versus measured inputs.

## Sweep the assumptions

Use at least a low, base and high cost scenario. Keep signals and market-data windows fixed and record when a cost change alters available cash and future size. A strategy with more turnover can lose more under the same fee change. Report volume, fill count and costs next to net performance.

[Single-fill cost calculator](/en/articles/compare-exchange-trading-costs/) · [Next-open versus close timing](/en/articles/close-vs-next-open/)

## Find the transaction-cost break-even point

Re-run the synthetic trade at five combinations of per-side commission and adverse slippage. In each row the buy is 100 plus slippage and the sale is 101 minus slippage. The quantity stays at 10 and the fee is charged on the resulting notional on both sides. Holding the signal and size fixed shows exactly how much of the change is caused by friction.

{% include editorial_example.html %}

### Compare cases D and E

The two fills total 201 per unit in either case. With slippage of 0.25 per unit on each side, gross profit is 0.50 per unit. Break-even fee is 0.50 / 201, about 0.249% per side. At 0.20% the trade earns 0.98 on ten units. At 0.30% it loses 1.03. In the grid this shift comes from fees alone.

The example uses decimal arithmetic and excludes tier changes, variable spread and order-book depth. On a set of real trades, tag each fill’s cost model and export realized turnover. A change in average trade size can invalidate a cost estimate derived from trade count alone.

## A cheaper fee schedule can still cost more

Imagine two runs of the same $10,000 order. In the first, fills consume five basis points per side in price concessions and fees add two. In the second, commissions are zero and prices concede ten per side. Ignoring changes in notional between sides, the first round trip costs about $14 and the second about $20. Lower commissions are valuable when the execution quality holds up. A report with just a fee column gives the wrong ranking here.

Start your estimate at the time the strategy committed to the order. If you measure from the first fill instead, you may miss a move while the request was in flight. Estimate the price concession using the buy or sell direction and keep it separate from the explicit commission. A wider spread already included in the historical bid or ask should be counted once. If you apply a spread approximation to a midpoint, keep that choice beside the source price.

### Size and market conditions change the result

Try a second run at twice the original size. With a flat percentage commission the money charge roughly doubles. The average fill can worsen if the larger order reaches another book level. Keep both the fraction filled and the average price in the experiment. A cost report that drops unfilled orders may favor the model that declines to trade under pressure.

Use the same set of dates to model a calm hour and a fast market. Save gross P&L, fees and price concessions per trade, with the time and side. In a high-turnover strategy, estimate costs across both the ordinary and expensive parts of the day before tuning entries. A rate that looks tolerable when tested in the easiest conditions may dominate on precisely the orders the strategy is counting on.
