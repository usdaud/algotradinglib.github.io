---
layout: editorial_article
lang: en
permalink: /en/articles/macd-periods/
title: "MACD with three adjustable periods"
description: "Change the fast, slow and signal EMA periods and inspect the effect on the MACD lines and histogram."
author: gromo-zeka
topic: indicators
editorial_order: 4
reviewed: "2026-12-03"
worked_example: {"title": "Four MACD settings at the final close", "columns": ["Fast / slow / signal", "MACD, USD", "Signal, USD", "Histogram, USD"], "equation": "\\begin{gathered}M_t=EMA_{\\mathrm{fast},t}-EMA_{\\mathrm{slow},t}\\\\S_t=EMA_{\\mathrm{signal}}(M)_t\\\\H_t=M_t-S_t\\end{gathered}", "expression": "MACD = fast EMA − slow EMA. Histogram = MACD − signal EMA.", "chart": [1, 2, 3], "chart_title": "MACD, signal and histogram by setting", "chart_type": "line", "dataset": true}
---
MACD subtracts the slow EMA from the fast EMA. The signal line is an EMA of those differences, and the histogram is MACD minus signal. If the fast EMA is 105, the slow EMA is 102 and signal is 2.4, MACD is 3 and the histogram is 0.6. The values are in price units. [MACD indicator reference](https://www.tradingview.com/support/solutions/43000502344-moving-average-convergence-divergence-macd-indicator/)

{% include indicator_chart.html id="MovingAverageConvergenceDivergenceHistogram" %}

## Isolate the effect of each control

Start with fast 12, slow 26 and signal 9. Change just the fast period to 6 and look at the next sharp price move. A shorter fast period weights the new close more. Reset it, then try a slow period of 40. Finally change the signal period to 5. This changes the signal and histogram while leaving the MACD line tied to the same two price averages.

Compare the histogram zero crossing with the MACD line crossing its own zero. The first means MACD has crossed the signal line. The second occurs when fast and slow price EMAs meet. To compare exact timestamps across platforms, align EMA seeds and the treatment of the unanswered warm-up rows.

Read [SMA vs EMA](/en/articles/sma-vs-ema/) for the weighting and initialization used in a simple example.

## Change one EMA period and keep the inputs fixed

Use the Kraken daily BTC/USD sample through 29 November 2026. Start each price EMA at the simple mean of its first available window. Calculate the first MACD only at the close where both averages exist. The signal line starts when there are enough MACD points for its first average. With 12/26/9, the first histogram occurs at close 34, counting from one.

{% include editorial_example.html %}

The baseline MACD is −4,147.72 USD, while its histogram is +223.17 USD. The fast price EMA is below the slow one, and MACD itself is above the signal. Keeping the price EMA periods and shortening only the signal takes the histogram to +230.11 USD. Slowing the price EMA to 40 can move the histogram to the other side of zero on that same close.

### Separate the origin of each change

The final row keeps 12 and 26 and changes signal from nine to five. Its MACD must match the baseline exactly. Its signal and histogram can change because the smoothing acts on the past MACD path. Rows that change either price EMA can affect all three series. Keep these invariants in a test so a short signal does not accidentally alter alignment of the price averages.

{% include editorial_example_code.html %}

The example rounds USD only for display. To debug a discrepancy, compare the first valid date of each series and the dates where a difference crosses zero. Matching only the final plotted value can hide a shift by one candle.
