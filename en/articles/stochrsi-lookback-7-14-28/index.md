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
worked_example: {"title": "One RSI reading through three windows", "columns": ["Lookback", "Latest RSI", "Window low", "Window high", "Raw StochRSI"], "equation": "\\operatorname{StochRSI}_n = \\frac{RSI_t - \\min(RSI_n)}{\\max(RSI_n) - \\min(RSI_n)}", "expression": "(RSI − window minimum) / (window maximum − window minimum)", "chart": [4], "chart_title": "Relative position of the final RSI reading", "chart_type": "bar", "dataset": true}
---
StochRSI locates the latest RSI value inside the recent range of RSI values. If the range runs from 40 to 65 and the current RSI is 60, StochRSI equals `(60 − 40) / (65 − 40) = 0.8`. The chart shows the raw 0–1 value. A flat range has no denominator and that point is left blank. [StochRSI calculation](https://www.tradingview.com/support/solutions/43000502333-stochastic-rsi-stoch-rsi/)

{% include indicator_chart.html id="StochasticRSI" %}

## Change one period at a time

1. Keep the RSI period at 14 and select a closed candle after the longest window has warmed up.
2. Set the lookback to 7, 14 and 28 in turn. At that candle record the plotted value. The shorter window can drop old extrema sooner, so the bounds can change even on days when RSI moves only slightly.
3. At a fixed lookback of 14, change the RSI period. That changes the input series itself and may move both extrema as well as the latest reading.

A value near 1 means RSI is near its recent high. A persistent run at that end may come from momentum carrying the RSI range upward. To compare two platforms, match warm-up, smoothing of any %K and %D lines and the 0–1 or 0–100 scale first.

See [Wilder and Cutler RSI on the same candles](/en/articles/wilder-vs-cutler-rsi/).

## Recalculate the 29 November 2026 close

Download the 120 daily Kraken BTC/USD candles and keep the file next to the script. Initialise the Wilder averages with the first 14 gains and losses, then update them once per close. Save the resulting RSI series. Each row below takes a different tail of that **same series**, ending on the same date. This controls for price, smoothing and the current RSI reading.

First record the window endpoints. They explain the raw value much more directly than the oscillator alone. If either boundary moves when the length changes, the ratio can change even though the latest RSI is held constant.

{% include editorial_example.html %}

The last RSI is 29.0818. It is the highest reading in both the 7-day and 14-day windows, so both produce 1. The 28-day window still includes an older RSI of 50.7636. With that ceiling, the same closing RSI gives 0.3486. A raw reading of 1 here coincides with an RSI below 30. Report both when the absolute and relative readings answer different questions.

### Check the boundaries before comparing plots

The value is zero at the window low and one at the high. If the latest RSI is still inside yesterday’s range and yesterday’s oldest point held an extreme, it can jump when that point expires. Compare the two extrema at consecutive closes to diagnose such a jump. The script leaves a flat window undefined, which makes an empty point easy to distinguish from a genuine low.

{% include editorial_example_code.html %}

For a regression fixture, keep the date, period, both extrema and the raw value. A platform plotting smoothed %K or %D may show an entirely different number. Scaling raw StochRSI by 100 is another separate transformation.
