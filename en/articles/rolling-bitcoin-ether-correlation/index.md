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
Correlation measures how paired returns vary together. This chart matches BTC/USD and ETH/USD daily candles and computes Pearson correlation on paired simple returns. Use returns on the same aligned dates, with the same rule for missing candles. Price levels can trend together even when their short-horizon returns are weakly related.

{% include indicator_chart.html id="RollingReturnCorrelation" %}

## Experiment with the window

If two synthetic return sequences are 1%, 2%, 3% and 3%, 2%, 1%, their correlation is −1. A constant return in one series gives zero standard deviation, so the result is undefined. On BTC and ETH, compare periods 14, 30 and 90 on the same date. Short windows react sooner and can be noisier. If the shorter window crosses a gap, verify which paired returns entered it.

For a portfolio experiment, plot the two realized return paths as well as the rolling correlation. A high full-period reading can hide times when the assets moved differently. Record the exchange, interval, period and treatment of missing pairs in your analysis. [Find gaps in OHLCV](/en/articles/find-ohlcv-gaps/) · [Sharpe and sampling frequency](/en/articles/sharpe-ratio-sampling-interval/).
