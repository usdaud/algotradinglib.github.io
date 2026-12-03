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
---
Both variants put gains and losses on a 0–100 scale. Wilder’s RSI smooths positive and negative changes recursively using weight `1/n`. Cutler’s variant uses simple averages of gains and losses over the last `n` changes. The result in each case can be written as `100 × average gain / (average gain + average loss)`. The Cutler plot uses 50 for a window with no changes. [Wilder RSI formula in TradingView](https://www.tradingview.com/support/solutions/43000502338-relative-strength-index-rsi/)

{% include indicator_chart.html id="RsiSmoothingComparison" %}

## Trace the effect of one down bar

Suppose the changes are +2, −1, +2 and the period is 3. Both methods can start from an RSI of 80 with average gain 4/3 and loss 1/3. After a change of −3, Cutler’s window becomes −1, +2, −3 and returns 33.33. Wilder’s smoothed gain becomes 8/9 and the loss becomes 11/9, giving about 42.11.

On the graph, compare period 14 and 28 around a sudden price move. Check the date when the move falls out of Cutler’s window. Wilder’s result can still reflect it through the previous smoothed value. When exporting RSI for test data, store the smoothing and initialization conventions next to the period.

See [how StochRSI uses RSI as its input](/en/articles/stochrsi-lookback-7-14-28/).
