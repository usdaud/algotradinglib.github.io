---
layout: editorial_article
lang: en
permalink: /en/articles/atr-across-timeframes/
title: "ATR across daily and four-hour candles"
description: "Compare the same ATR period across BTC/USD daily and four-hour bars and normalize by price."
author: gromo-zeka
topic: indicators
editorial_order: 5
reviewed: "2026-12-03"
---

A swing trader opens the daily chart. The same market on four-hour candles looks calmer because each bar spans less time. Compare [ATR](../../pedia/a/average_true_range_%28atr%29.md) across the two views at the same [session boundary](../../pedia/t/trading_session.md) to see how much the clock matters.

True range takes the largest of the bar’s high minus low and each boundary’s absolute distance from the previous close. With previous close 98, high 110 and low 105, the intrabar range is 5 and the true range is 12. ATR smooths that series and keeps the price unit. [Average true range calculation](https://www.tradingview.com/support/solutions/43000501823-average-true-range-atr/)

## Daily candles

{% include indicator_chart.html id="AverageTrueRange" anchor="atr-daily" %}

## Four-hour candles

{% include indicator_chart.html id="AverageTrueRange" anchor="atr-four-hour" interval="4h" %}

Set both plots to 14. Compare windows ending around the same UTC date. Fourteen daily bars span roughly two weeks in a 24-hour market. Fourteen four-hour bars span 56 hours. Price moves and smoothing make a direct multiplier between the two readings unreliable. To study the same elapsed history, use a longer four-hour period and record both the smoothing and bar collection rule.

For comparison across price levels compute `100 × ATR / close` at a common time. An ATR of 250 and a close of 50,000 give 0.5%. Treat ATR as a description of observed ranges. Separately test gaps and depth when modelling a price-sensitive exit. [Check for gaps in bar data](/en/articles/find-ohlcv-gaps/).

[four-hour CSV](/assets/downloads/editorial/kraken-btc-four-hour-sample.csv)
