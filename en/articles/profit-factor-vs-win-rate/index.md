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
