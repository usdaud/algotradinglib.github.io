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

## A stable RSI can give two readings

Imagine RSI is 51. The long window's range is 38 to 64, so its location is (51 − 38) ÷ 26 = 0.50. If the shorter window's range is 48 to 52, the same 51 reads (51 − 48) ÷ 4 = 0.75. Both describe the same candle on different scales of recent RSI movement.

To isolate a rolling change with just one boundary expiring, start with a seven-value RSI window of 64, 48, 50, 49, 52, 50 and 51. Its last value gives (51 − 48) ÷ (64 − 48) = 0.1875. Add another 51 so that 64 falls out. The minimum is still 48, the new maximum is 52, and StochRSI jumps to 0.75. A fourteen- or twenty-eight-bar lookback that still includes the high of 64 can stay lower at the same timestamp.

### Work through a boundary, then let the chart play

Start on the chart with the shortest lookback. Find a sharp RSI high, then count the number of bars until it can leave that window. On each of the two surrounding timestamps, record the high, low and most recent RSI. Repeat with a larger window at the same timestamps. Then compare a quiet patch where the RSI range narrows and small moves carry more weight. The shorter period can discover changes sooner and produce more repeated trips across a threshold.

If a chart also has %K and %D, turn them off or identify the raw line first. Smoothing those lines changes when a cross appears. Matching a displayed 80 against 0.80 is easy once the scale is clear. Comparing a smoothed threshold crossing with a raw reading can create a real timing difference.

Finally, decide what your alert would do on the first usable value after a blank. Treat the flat-window case explicitly in a test. A rule that compares the last nonblank value across a gap may fire where a rule that requires two adjacent defined values waits. Pick the behavior that corresponds to your intention and write it down before comparing platforms.

## Try the threshold on two kinds of price paths

For a range-bound section, count how often the raw line exits the upper fifth and comes back within three completed bars. Repeat on a sustained trend using the same period and the same definition of the crossing. During the trend, RSI can spend much of the time near its rolling maximum, so repeatedly reaching the upper end can accompany continuation. In a narrow recent RSI range, the same reading can follow a small change.

Write down the length of the run above the threshold and the actual move in RSI, not just the oscillator value. For example, moving from RSI 50.0 to 50.4 with a window of 50.0–50.5 produces 0.80, while moving from 52 to 60 in a wide window need not. A price rule that requires both a threshold and a directional move can therefore behave differently even with the same lookback. Test the two conditions separately before combining them.
