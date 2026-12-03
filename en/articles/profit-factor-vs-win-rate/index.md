---
layout: editorial_article
lang: en
permalink: /en/articles/profit-factor-vs-win-rate/
title: "Profit factor versus win rate"
description: "Compare two simulated trade samples and calculate both metrics after execution costs."
author: gromo-zeka
topic: risk
editorial_order: 4
reviewed: "2026-12-03"
worked_example: {"title": "Cost sweep for two sets of ten trades", "columns": ["Cost per trade", "Profit factor A", "Profit factor B", "Win rate A, %", "Win rate B, %", "Net A", "Net B"], "equation": "\\begin{gathered}x_i=g_i-c,\\qquad W=\\frac{\\sum_i\\mathbf{1}\\{x_i>0\\}}{N}\\\\PF=\\frac{\\sum_i\\max(x_i,0)}{\\sum_i\\max(-x_i,0)}\\end{gathered}", "expression": "Classify each trade after costs. Profit factor divides positive net outcomes by absolute negative net outcomes.", "chart": [1, 2], "chart_title": "Profit factor as the round-trip cost increases", "chart_type": "line"}
---
Win rate measures the fraction of trades with positive results. Profit factor divides the sum of gains by the magnitude of the sum of losses. For either metric, define a trade consistently and apply execution costs before classifying wins and losses.

## Compare two sets of ten trades

| Sample | Positive trades | Negative trades | Win rate | Profit factor | Net |
| --- | --- | --- | --- | --- | --- |
| A | 9 × 1 | 1 × −10 | 90% | 0.90 | −1 |
| B | 4 × 3 | 6 × −1 | 40% | 2.00 | 6 |

The calculator starts with sample B. Enter sample A as nine rows of 1 followed by one row of −10. Keep all ten trades selected. If there are zero-loss rows, classify them as break-even and include them in the count. The plot leaves profit factor undefined when there are no negative results.

{% include formula_chart.html id="trade-outcome-summary" %}

Also report trade count and the largest gain and loss. The ratio is sensitive to a few outsized trades. Compare metrics using the same costs, attribution window and trade grouping. [Profit Factor in the MetaTrader testing report](https://www.metatrader5.com/en/terminal/help/algotrading/testing_report) · [Model fees and slippage](/en/articles/backtesting-fees-and-slippage/).

## Hold the trades fixed and change the cost

Start with samples A and B above. Deduct a fixed round-trip cost from every outcome before constructing either metric. Run four costs per trade, from zero through one quote unit. The denominator counts the absolute sum of all negative trades. A trade that reaches exactly zero remains in the win-rate denominator and contributes zero to both profit factor totals.

{% include editorial_example.html %}

### Find the point where a profitable set tips over

Sample B has gross net profit of six across ten trades, so at 0.60 per trade it breaks even. Its four wins stay positive, giving a win rate of 40% and profit factor exactly one. At one unit of cost every small winner in sample A reaches zero. It then has nine break-even trades, one loss of 11, win rate zero and profit factor zero. The same fee can affect systems very differently depending on the sizes of their marginal winners.

{% include editorial_example_code.html %}

When comparing reports, align the definition of a trade and use fees and slippage from the same fill ledger. The code leaves profit factor blank when the loss total is zero.
