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

## Rebuild a day before you compare it

First confirm where midnight is on your feed. If a BTC day is defined from 00:00 to 24:00 UTC, its six four-hour bars must belong to that same interval. The daily high and low are the highest and lowest prices of those six bars. Copy the final four-hour close of the previous UTC day into the daily true-range calculation. Using the close of the first four-hour bar changes the test.

Suppose a market last closed at 100, opened higher, made a high of 106 and never traded below 104 during the next session. Its high minus low is 2, and its true range is 6 because the move from 100 to 106 spans more. Another day with high 106, low 98 and previous close 100 has a true range of 8. Both figures enter the ATR smoothing only when the respective candle becomes final.

The sum of four-hour true ranges can be much larger than the daily true range. Imagine price repeatedly crosses the same 98–106 band all day. Several four-hour bars can each cover half or more of that band even though the daily extreme remains eight units wide. Taking the mean of their ATR values produces another intraday statistic. To get a daily ATR, build daily OHLC first.

### Which volatility should a rule use?

For a strategy that reviews positions only once a day, pin the daily chart and note the previous complete day's ATR before looking at the current session. For an intraday rule, use the four-hour chart and mark the exact four-hour close when an update became usable. Period 14 on each chart now means fourteen days on the first and 56 hours on the second, so a volatility expansion may show up at different times.

Try three points on the charts above: a calm stretch, the first candle of a fast move, and a candle two weeks later. Record ATR alongside price and compute ATR as a percentage of price when you compare the first point with the last. A $100 range on a $2,000 asset is 5%, while the same range on a $20,000 asset is 0.5%. Also record how long it takes for the reading to settle. A longer window steadies position inputs and takes longer to adjust after a jump. A shorter one adapts sooner and can resize trades through short bursts of noise.

When comparing your result with a broker chart, check whether that symbol has a weekend gap or an overnight break, and whether the plotting app uses a simple or Wilder-smoothed ATR. Compare a single true range first. Once that agrees, check the initialization before interpreting a difference in the smoother.

## Read one price distance at two scales

Take a market quoted at 2,000, with daily ATR 80 and four-hour ATR 20. A rule that labels a 40-unit move large would be describing half a daily ATR and two four-hour ATRs. The move can be ordinary on one decision horizon and unusual on another. Put the horizon in the label if you report its size alongside price.

When comparing intraday alerts at the start of a new session, check whether you deliberately include the overnight gap. An equity chart that starts with the prior settlement can read a much larger range than a report that resets within the regular session. Compare the previous close field and the latest closed bar side by side. If a broker's volume session bars differ from the UTC chart, make the range calculation inside each session definition and explain both observations.
