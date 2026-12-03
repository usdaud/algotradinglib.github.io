---
layout: editorial_article
lang: en
permalink: /en/articles/stochrsi-lookback-7-14-28/
title: "StochRSI with 7, 14 and 28-bar lookbacks"
description: "Change the lookback on a BTC/USD chart while holding the RSI period fixed."
author: gromo-zeka
topic: indicators
editorial_order: 1
reviewed: "2026-12-03"
---

Pick one market swing and park the cursor on the last finished candle. Change only the lookback of [StochRSI](../../pedia/s/stochastic_rsi_%28stochrsi%29.md). The candles stay the same while the indicator uses a different recent range of [RSI readings](../../pedia/r/relative_strength_index_%28rsi%29.md).

StochRSI locates the latest RSI value inside the recent range of RSI values. If the range runs from 40 to 65 and the current RSI is 60, StochRSI equals `(60 − 40) / (65 − 40) = 0.8`. The chart shows the raw 0–1 value. A flat range has no denominator and that point is left blank. [StochRSI calculation](https://www.tradingview.com/support/solutions/43000502333-stochastic-rsi-stoch-rsi/)

{% include indicator_chart.html id="StochasticRSI" %}

## Change one period at a time

1. Keep the RSI period at 14 and select a closed candle after the longest window has warmed up.
2. Set the lookback to 7, 14 and 28 in turn. At that candle record the plotted value. The shorter window can drop old extrema sooner, so the bounds can change even on days when RSI moves only slightly.
3. At a fixed lookback of 14, change the RSI period. That changes the input series itself and may move both extrema as well as the latest reading.

A value near 1 means RSI is near its recent high. A persistent run at that end may come from momentum carrying the RSI range upward. To compare two platforms, match warm-up, smoothing of any %K and %D lines and the 0–1 or 0–100 scale first.

See [Wilder and Cutler RSI on the same candles](/en/articles/wilder-vs-cutler-rsi/).
