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
worked_example: {"title": "ATR measured at a shared closing price", "columns": ["Interval × period", "Period in hours", "ATR, USD", "ATR / close, %"], "equation": "\\begin{gathered}R=H_t-L_t,\\quad G_H=\\lvert H_t-C_{t-1}\\rvert\\\\G_L=\\lvert L_t-C_{t-1}\\rvert\\\\TR_t=\\max(R,G_H,G_L)\\\\ATR_t=\\frac{(n-1)ATR_{t-1}+TR_t}{n}\\\\ATR\\%_t=100\\frac{ATR_t}{C_t}\\end{gathered}", "expression": "TR = max(high − low, |high − previous close|, |low − previous close|). ATR% = 100 × ATR / close.", "chart": [3], "chart_title": "ATR as a percentage of closing price", "chart_type": "bar", "dataset": true}
---
True range takes the largest of the bar’s high minus low and each boundary’s absolute distance from the previous close. With previous close 98, high 110 and low 105, the intrabar range is 5 and the true range is 12. ATR smooths that series and keeps the price unit. [Average true range calculation](https://www.tradingview.com/support/solutions/43000501823-average-true-range-atr/)

## Daily candles

{% include indicator_chart.html id="AverageTrueRange" anchor="atr-daily" %}

## Four-hour candles

{% include indicator_chart.html id="AverageTrueRange" anchor="atr-four-hour" interval="4h" %}

Set both plots to 14. Compare windows ending around the same UTC date. Fourteen daily bars span roughly two weeks in a 24-hour market. Fourteen four-hour bars span 56 hours. Price moves and smoothing make a direct multiplier between the two readings unreliable. To study the same elapsed history, use a longer four-hour period and record both the smoothing and bar collection rule.

For comparison across price levels compute `100 × ATR / close` at a common time. An ATR of 250 and a close of 50,000 give 0.5%. Treat ATR as a description of observed ranges. Separately test gaps and depth when modelling a price-sensitive exit. [Check for gaps in bar data](/en/articles/find-ohlcv-gaps/).

## Compare at the same UTC boundary

Run the example with the daily CSV and the [four-hour CSV](/assets/downloads/editorial/kraken-btc-four-hour-sample.csv) together. Each export contains 120 consecutive closed bars. Both end at **30 November 2026, 00:00 UTC**, with BTC/USD at 59,953.90. The shorter bars readjust the granularity of the true range itself. The 84-period four-hour row and the 14-period daily row both have a nominal period of 336 hours, so the table separates bar interval from period length.

{% include editorial_example.html %}

The 14-day ATR is 2,871.25 USD, or 4.789% of the close. At the same 336-hour nominal length, the four-hour ATR is 1,186.98 USD, or 1.980%. The comparison is aligned in time. Dividing both by 59,953.90 controls for differences in the denominator, so what remains comes from the bar construction and smoothing.

### What duration controls

Wilder smoothing uses an earlier state beyond the nominal period. Even with the same 336-hour period, the underlying input ranges measure different price paths. Within one daily candle the high and low can accumulate across several four-hour candles. Compare both rows before using a multiple of ATR to translate a stop distance between timeframes.

{% include editorial_example_code.html %}

The script skips the first bar, which has no previous close inside its own CSV. If a vendor uses the first intrabar range as its initial observation, the starting ATR can differ. For an exact check, record both the source boundary and that initialization convention.
