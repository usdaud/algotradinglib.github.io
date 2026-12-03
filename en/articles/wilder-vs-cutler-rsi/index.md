---
layout: editorial_article
lang: en
permalink: /en/articles/wilder-vs-cutler-rsi/
title: "Wilder RSI vs Cutler RSI on the same candles"
description: "Compare recursively smoothed RSI with a finite-window variant and walk through a hand calculation."
author: gromo-zeka
topic: indicators
editorial_order: 3
reviewed: "2026-12-03"
worked_example: {"title": "Wilder and Cutler on the same 120 closes", "columns": ["Period", "Wilder RSI", "Cutler RSI", "Wilder − Cutler"], "equation": "\\begin{gathered} RSI=100\\frac{G}{G+L}\\\\G_t^{\\mathrm{Wilder}}=\\frac{(n-1)G_{t-1}+g_t}{n}\\\\G_t^{\\mathrm{Cutler}}=\\frac{1}{n}\\sum_{i=0}^{n-1}g_{t-i}\\end{gathered}", "expression": "RSI = 100 × average gain / (average gain + average loss).", "chart": [1, 2], "chart_title": "RSI method comparison by period", "chart_type": "line", "dataset": true}
---
Both variants put gains and losses on a 0–100 scale. Wilder’s RSI smooths positive and negative changes recursively using weight `1/n`. Cutler’s variant uses simple averages of gains and losses over the last `n` changes. The result in each case can be written as `100 × average gain / (average gain + average loss)`. The Cutler plot uses 50 for a window with no changes. [Wilder RSI formula in TradingView](https://www.tradingview.com/support/solutions/43000502338-relative-strength-index-rsi/)

{% include indicator_chart.html id="RsiSmoothingComparison" %}

## Trace the effect of one down bar

Suppose the changes are +2, −1, +2 and the period is 3. Both methods can start from an RSI of 80 with average gain 4/3 and loss 1/3. After a change of −3, Cutler’s window becomes −1, +2, −3 and returns 33.33. Wilder’s smoothed gain becomes 8/9 and the loss becomes 11/9, giving about 42.11.

On the graph, compare period 14 and 28 around a sudden price move. Check the date when the move falls out of Cutler’s window. Wilder’s result can still reflect it through the previous smoothed value. When exporting RSI for test data, store the smoothing and initialization conventions next to the period.

See [how StochRSI uses RSI as its input](/en/articles/stochrsi-lookback-7-14-28/).

## Hold the date and price feed constant

Replay the Kraken BTC/USD daily closes through 29 November 2026. A 14-period calculation needs 15 closing prices to form its first 14 changes. Wilder starts with simple averages over those changes, then retains a shrinking contribution from that state at later bars. Cutler drops the oldest change on every update. The test covers four periods and uses 50 as the explicit convention when average gain and loss are both zero.

{% include editorial_example.html %}

At period 14 the readings are 29.08 and 29.52, both below 30. At 28 the Wilder reading rises to 32.66 while Cutler gives 25.59. On that setting the two rules would disagree about the threshold on the identical candle. This is a reason to store the calculation method beside the threshold in a strategy configuration.

### Diagnose a threshold mismatch

If two applications disagree near 30 or 70, look at the last `n` changes, especially the oldest move on either side of the window boundary. Cutler can lose a large move in one step, while its influence in Wilder decays gradually. A useful check logs both average gains and losses. The RSI number alone hides which side of the ratio moved.

{% include editorial_example_code.html %}

The initial readings are identical when there is only enough data for the seed. Save the implementations’ first input date as well as their period. Historical lookback length affects Wilder even after both applications start printing values.
