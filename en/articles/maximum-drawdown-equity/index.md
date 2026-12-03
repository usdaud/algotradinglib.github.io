---
layout: editorial_article
lang: en
permalink: /en/articles/maximum-drawdown-equity/
title: "Maximum drawdown from an equity curve"
description: "Compute a running peak, mark the deepest decline and change the example equity curve."
author: gromo-zeka
topic: risk
editorial_order: 1
reviewed: "2026-12-03"
worked_example: {"title": "Daily BTC buy-and-hold drawdown in the sample", "columns": ["Close date, UTC", "Equity, USD", "Peak equity, USD", "Drawdown, %", "Peak date, UTC"], "equation": "\\begin{gathered}M_t=\\max_{s\\le t}E_s\\\\D_t=100\\left(\\frac{E_t}{M_t}-1\\right)\\\\MDD=-\\min_t D_t\\end{gathered}", "expression": "Drawdown% = 100 × (equity / running peak − 1). MDD is the magnitude of the worst point.", "chart": [3], "chart_title": "Daily drawdown throughout the 120-candle history", "chart_type": "line", "dataset": true}
---
For each equity value, find the highest observed equity up to that date. The signed drawdown is `100 × (equity / running peak − 1)`. The maximum drawdown is the magnitude of the most negative point. Use marked-to-market equity at regular timestamps and define how deposits and withdrawals are treated. [Drawdown measures in the MetaTrader testing report](https://www.metatrader5.com/en/terminal/help/algotrading/testing_report)

## Check a five-point path

| Observation | Equity | Running peak | Drawdown |
| --- | --- | --- | --- |
| 1 | 100 | 100 | 0% |
| 2 | 120 | 120 | 0% |
| 3 | 90 | 120 | −25% |
| 4 | 105 | 120 | −12.5% |
| 5 | 130 | 130 | 0% |

The maximum drawdown is 25%. The last point is at a new high and its current drawdown is zero. Move the observation slider to 3 and 5, then edit the third equity value and compare the peak and maximum decline.

{% include formula_chart.html id="equity-drawdown" %}

A daily equity curve measures declines at daily marks. Intraday monitoring can observe a deeper trough. As a check, record the observation frequency along with the measured peak and trough dates. Use [drawdown recovery time](/en/articles/drawdown-recovery-time/) to describe how long the account stayed below its peak.

## Find the exact peak and trough on market history

Imagine allocating 1,000 USD to BTC at the Kraken sample's first close on 2 August 2026. The example holds those units at every daily close through 29 November and ignores fees. The running peak grows when equity makes a high. Its value and date are carried forward through all lower closes. Each row reports both to make the denominator independently checkable.

{% include editorial_example.html %}

### A bounce and a recovery are different events

The largest close-to-close drawdown was **32.089%**, from the observed peak on 21 September to the trough on 20 November. The last close remained **30.764% below** the earlier peak. The underwater chart shows that the account bounced from the trough and stayed below the high. The dates are selected from the same 120 closes used to draw the figure.

{% include editorial_example_code.html %}

The account starts from the first marked value in this sample. An earlier high omitted from the file could change the denominator, peak date and every subsequent drawdown. Keep enough history to support the period and peak convention you intend to report.
