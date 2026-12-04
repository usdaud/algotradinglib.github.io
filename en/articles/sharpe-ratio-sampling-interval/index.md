---
layout: editorial_article
lang: en
permalink: /en/articles/sharpe-ratio-sampling-interval/
title: "How sampling frequency changes the Sharpe ratio"
description: "Compare per-period Sharpe, risk-free conversion and the assumptions behind annualization."
author: gromo-zeka
topic: risk
editorial_order: 3
reviewed: "2026-12-03"
worked_example: {"title": "Daily and weekly Sharpe on the same observations", "columns": ["Interval", "Returns", "Benchmark per period, %", "Mean excess, %", "Sample deviation, %", "Period Sharpe", "Annualized Sharpe"]}
---

A report turns daily data into a [Sharpe ratio](../../pedia/s/sharpe_ratio.md). The next report uses weekly observations. Compare the dates and the scaling convention before treating them as two estimates of the same [risk-adjusted return](../../pedia/r/risk-adjusted_return.md).

Historical Sharpe estimates the mean of excess returns divided by their standard deviation. Excess returns are measured against the chosen benchmark or risk-free series at the same frequency. Specify which convention you use and whether the figure is per period or annualized. [William Sharpe’s description](https://web.stanford.edu/~wfsharpe/art/sr/sr.htm)

{% include indicator_chart.html id="RollingSharpeRatio" %}

## Read the daily chart correctly

On this chart the calculated ratio is per daily observation. The annual risk-free input is converted to a compounded daily rate using 365 days. A daily excess mean of 0.10% and sample deviation of 1.00% give a daily ratio of 0.10. In an independent-return approximation, multiplying by √365 gives about 1.91. Using 252 sessions gives about 1.59 and applies a different calendar convention.

## Recalculate when the sampling changes

For weekly data, compound daily returns inside each complete week and convert the risk-free return to the same period. Then recalculate its mean and standard deviation. Multiplying by a square root assumes a particular time scaling of mean and variance. Serial dependence, changing volatility and overlapping samples can change the result.

On the chart compare 30 and 90 days at the same date, then change the annual risk-free input. Report your frequency, risk-free convention, sample count and treatment of zero deviation. [Check chronological observation windows](/en/articles/walk-forward-testing/).

## Recalculate both ratios over exactly the same days

Use the fixed Kraken BTC/USD sample. The first observation on 2 August supplies the starting close. From 3 August through 29 November there are 119 daily returns and 17 consecutive Monday-to-Sunday groups. Compound each group to form one weekly return. Use a hypothetical 4% effective annual benchmark with a 365-day calendar and convert it for one and seven days. Both calculations use the sample standard deviation.

{% include editorial_example.html %}

### Why the two annualized numbers differ

The same total compounded return is represented by both series. Recomputing the average and deviation after grouping produces a daily annualized estimate of about −0.310 and a weekly one of about −0.155. The square-root calculation is an annualization assumption. Sequence effects, compounding and a small weekly sample can change the estimate. The weekly estimate uses just 17 observations and should be read with that count attached.

Before diagnosing an annualization discrepancy, compare the first and last price and the calendar boundaries. Compounding all periods should give the same total return at both frequencies.

## Start by reconstructing the same daily return

Suppose days begin with marked equity 100 and after two successive intraday observations reach 102 and 101. The two intraday returns are +2% and about −0.9804%. Compounded together, they give +1% for the day. Summing those two instead gives a modestly different result. Across many moving days the difference grows, so use the same starting and ending portfolio values for both comparisons before changing the sampling interval.

If you remove observations with missing prices, check whether you created a longer-than-normal return interval. Annualization presumes a schedule. A stock strategy with 252 observed trading days per year and an always-open crypto strategy sampling calendar days use different scales. Verify how you convert an annual risk-free assumption to each observation period and use excess returns consistently.

### Read the shape of the sample before the annualized number

Intraday samples can repeat stale marks and closely related price movements. Negative or positive serial dependence makes a simple square-root scaling less representative. Inspect a quiet series and a volatile series over the same calendar and note whether missing marks, repeated prices or outliers dominate. Count the observations and compare the unsmoothed return distribution before commenting on the scaled ratio.

For a strategy with overnight exposure, preserve the close-to-next-open return when you aggregate the intraday series. Cutting the hours at the session boundary and losing the gap can make the intraday risk look smaller than the daily record. Document both session rules and share the actual range of dates. If the standard deviation is zero, report the ratio as undefined by the calculation instead of assuming an excellent result.

## Test how much one bad date moves the ratio

Find the largest daily loss in your evaluation window. Read the Sharpe with and without it as a sensitivity measure, keeping the full period as the headline. If the ratio changes sharply, inspect the trade and input data behind that date. A correct large loss matters. A misadjusted price, incorrect cash transfer or missing prior mark may call for correcting the history and then recalculating both frequencies.

Set the comparison window in a reproducible report. Include the beginning and end timestamps, number of returns and exact annualization convention. This gives readers a way to compare two reported ratios without first reverse-engineering the chart scale.
