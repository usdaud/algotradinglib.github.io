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

Look at two trading logs with the same [win rate](../../pedia/w/win_rate.md). If one earns a few dollars on wins and gives them back on a single loss, its [profit factor](../../pedia/p/profit_factor.md) will make that pattern visible.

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

### Find the point where a profitable set tips over

Sample B has gross net profit of six across ten trades, so at 0.60 per trade it breaks even. Its four wins stay positive, giving a win rate of 40% and profit factor exactly one. At one unit of cost every small winner in sample A reaches zero. It then has nine break-even trades, one loss of 11, win rate zero and profit factor zero. The same fee can affect systems very differently depending on the sizes of their marginal winners.

When comparing reports, align the definition of a trade and use fees and slippage from the same fill ledger. The code leaves profit factor blank when the loss total is zero.

## A win-rate headline can hide the size of the losses

Suppose eight wins are worth $25 each and two losses cost $120 each, before fees. The win rate is 80%, gross profits $200 and gross losses $240, so profit factor is about 0.83. A second set with four wins at $90 and six losses at $35 earns $360 against $210 of losses and has profit factor about 1.71 with only a 40% win rate. Keep dollars and trade counts visible with the ratios.

Fees can change which trades are wins. Add $10 per trade to the second set. The wins contribute $320 and the losses cost $270, reducing profit factor to about 1.19. If some winners initially earned less than the fee, the displayed win rate would fall as well. Decide whether your report uses pre-cost or net trade outcomes, and apply that consistently to both metrics.

### Review the source of a strong ratio

Remove the biggest winner once as a stress check. Compare whether another independent sample shows similar payoff sizes. A streak of winners may come from one market move across related instruments; treat the common exposure when interpreting sample size. If the loss side is zero, show the trade count and how the software handles the undefined denominator. A run with no observed losses gives very little information about what the next loss will cost.

Add the equity path and the amount held through losing days before you compare two strategies. Trades are an accounting choice when one idea consists of several fills or several exits. Use the same grouping rule and separate a change in labels from a change in trading performance.

## Keep break-even days and canceled orders straight

If five of ten completed trades win, four lose and one breaks even, the win rate is 50% when the flat trade stays in the denominator and about 55.6% when it is excluded. Profit factor does not change when zero P&L is included. A canceled order with no executions is a useful workflow outcome and sits outside the completed-trade count. Keep all three definitions visible when comparing journals.

Look at absolute P&L per trade, the median outcome and the biggest winner and loser. Two histories can share the same win rate and profit factor while one exposes the account to much larger swings. Counts and payoff size show where to look before treating the ratios as stable.
