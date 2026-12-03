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
worked_example: {"title": "Same-day and deliberately shifted BTC/ETH pairs", "columns": ["Window", "Same-day Pearson", "ETH one day earlier", "First BTC return date", "Last BTC return date"], "equation": "\\begin{gathered}u_i=x_i-\\bar x,\\quad v_i=y_i-\\bar y\\\\\\rho_{X,Y}=\\frac{\\sum_i u_iv_i}{\\sqrt{\\sum_i u_i^2\\sum_i v_i^2}}\\end{gathered}", "expression": "Pearson correlation = centered cross-products divided by the product of the two centered norms.", "chart": [1, 2], "chart_title": "Correlation by window, with and without date alignment", "chart_type": "line", "dataset": true}
---
Correlation measures how paired returns vary together. This chart matches BTC/USD and ETH/USD daily candles and computes Pearson correlation on paired simple returns. Use returns on the same aligned dates, with the same rule for missing candles. Price levels can trend together even when their short-horizon returns are weakly related.

{% include indicator_chart.html id="RollingReturnCorrelation" %}

## Experiment with the window

If two synthetic return sequences are 1%, 2%, 3% and 3%, 2%, 1%, their correlation is −1. A constant return in one series gives zero standard deviation, so the result is undefined. On BTC and ETH, compare periods 14, 30 and 90 on the same date. Short windows react sooner and can be noisier. If the shorter window crosses a gap, verify which paired returns entered it.

For a portfolio experiment, plot the two realized return paths as well as the rolling correlation. A high full-period reading can hide times when the assets moved differently. Record the exchange, interval, period and treatment of missing pairs in your analysis. [Find gaps in OHLCV](/en/articles/find-ohlcv-gaps/) · [Sharpe and sampling frequency](/en/articles/sharpe-ratio-sampling-interval/).

## Check what a one-day date error does to correlation

Take the same Kraken daily file through 29 November 2026. Each return needs two closes, so a 30-return window requires 31 prices. For every window, keep the BTC dates fixed and calculate Pearson twice. In the first run, compare BTC and ETH returns ending on the same dates. In the second, deliberately move ETH back one day. Sample count stays constant while pair membership changes.

{% include editorial_example.html %}

In the 30-day window, the paired estimate is 0.9402 and falls to −0.1991 with ETH shifted one day earlier. The gap appears even though both columns have the same number of observations and the BTC dates are identical. Joining by row number after dropping a candle from only one series could cause this kind of mismatch.

### Read the date keys beside the result

The shifted column measures a different relationship. Use it here as a diagnostic for accidental date offsets in joins. The table exposes the first and last date of the BTC return set. Before relying on a correlation change, inspect both assets' UTC bucket boundaries and how previous closes are matched. A timezone mismatch can be invisible if the output stores only a coefficient and sample length.

{% include editorial_example_code.html %}

The script checks contiguous dates, equal sample lengths and the zero-variance case. For incomplete data, require both series to have the same start and end timestamps for each return interval before forming the pair.
