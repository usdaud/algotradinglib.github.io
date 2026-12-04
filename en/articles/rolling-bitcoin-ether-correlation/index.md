---
layout: editorial_article
lang: en
permalink: /en/articles/rolling-bitcoin-ether-correlation/
title: "Rolling correlation of Bitcoin and Ether returns"
description: "Adjust the BTC/ETH Pearson window and compare matched daily return observations."
author: gromo-zeka
topic: risk
editorial_order: 5
reviewed: "2026-12-03"
---

Put both return series on the same UTC dates. A jump in [correlation](../../pedia/c/correlation.md) can come from a real change in the market or a join that paired the wrong days. The [volatility](../../pedia/v/volatility.md) of either series can also affect how stable a short window looks.

Correlation measures how paired returns vary together. This chart matches BTC/USD and ETH/USD daily candles and computes Pearson correlation on paired simple returns. Use returns on the same aligned dates, with the same rule for missing candles. Price levels can trend together even when their short-horizon returns are weakly related.

{% include indicator_chart.html id="RollingReturnCorrelation" %}

## Experiment with the window

If two synthetic return sequences are 1%, 2%, 3% and 3%, 2%, 1%, their correlation is −1. A constant return in one series gives zero standard deviation, so the result is undefined. On BTC and ETH, compare periods 14, 30 and 90 on the same date. Short windows react sooner and can be noisier. If the shorter window crosses a gap, verify which paired returns entered it.

For a portfolio experiment, plot the two realized return paths as well as the rolling correlation. A high full-period reading can hide times when the assets moved differently. Record the exchange, interval, period and treatment of missing pairs in your analysis. [Find gaps in OHLCV](/en/articles/find-ohlcv-gaps/) · [Sharpe and sampling frequency](/en/articles/sharpe-ratio-sampling-interval/).

## Check what a one-day date error does to correlation

Take the same Kraken daily file through 29 November 2026. Each return needs two closes, so a 30-return window requires 31 prices. For every window, keep the BTC dates fixed and calculate Pearson twice. In the first run, compare BTC and ETH returns ending on the same dates. In the second, deliberately move ETH back one day. Sample count stays constant while pair membership changes.

In the 30-day window, the paired estimate is 0.9402 and falls to −0.1991 with ETH shifted one day earlier. The gap appears even though both columns have the same number of observations and the BTC dates are identical. Joining by row number after dropping a candle from only one series could cause this kind of mismatch.

### Read the date keys beside the result

Use the deliberate one-day shift to recognize a date mismatch in your own work. Keep the first and last date of the BTC return set with the result. If the coefficient suddenly changes, inspect both assets' UTC candle boundaries and the previous closes used to compute returns. Saving the coefficient and sample length alone makes a timezone mismatch hard to spot.

Verify that dates are contiguous, sample lengths match and both series vary. For incomplete data, require both series to have the same start and end timestamps for each return interval before forming the pair.

## A high correlation can conceal different losses

Imagine both coins fall on the same six days, but one falls roughly twice as much. Their return series can be closely correlated while the cash loss of an equal-sized position is very different. Correlation uses standardized co-movement. Pair it with each asset's volatility and the amount of capital exposed before using it to reason about a portfolio.

Look for one daily shock that dominates a short window. Compute the rolling value before that shock, after it enters and just after it leaves. A big common move can lift the short-term coefficient for several days while the longer measure responds less. Mark the window date in your notes, then check the scatter of paired returns for the same segment. If one point drives the pattern, the coefficient will be fragile.

### Fix the joins before reading diversification into the chart

Align both markets to the same UTC interval. Trim missing pairs rather than filling a never-observed price without explanation. If a venue stopped updating ETH for a day, carrying forward can invent a zero return, and the following date can combine more than one interval. Save the count of valid matched returns in each window. When an asset has zero variance, use an explicit undefined result.

Compare a short and long window at a fixed timestamp during a quiet period and during a high-volatility period. The short one can identify a regime change faster, yet it has more sampling noise. The long one steadies the picture while mixing the current period with older conditions. Check the intended decision horizon before judging which reading deserves more weight.
