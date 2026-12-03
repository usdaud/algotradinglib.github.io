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
---
Historical Sharpe estimates the mean of excess returns divided by their standard deviation. Excess returns are measured against the chosen benchmark or risk-free series at the same frequency. Specify which convention you use and whether the figure is per period or annualized. [William Sharpe’s description](https://web.stanford.edu/~wfsharpe/art/sr/sr.htm)

{% include indicator_chart.html id="RollingSharpeRatio" %}

## Read the daily chart correctly

On this chart the calculated ratio is per daily observation. The annual risk-free input is converted to a compounded daily rate using 365 days. A daily excess mean of 0.10% and sample deviation of 1.00% give a daily ratio of 0.10. In an independent-return approximation, multiplying by √365 gives about 1.91. Using 252 sessions gives about 1.59 and applies a different calendar convention.

## Recalculate when the sampling changes

For weekly data, compound daily returns inside each complete week and convert the risk-free return to the same period. Then recalculate its mean and standard deviation. Multiplying by a square root assumes a particular time scaling of mean and variance. Serial dependence, changing volatility and overlapping samples can change the result.

On the chart compare 30 and 90 days at the same date, then change the annual risk-free input. Report your frequency, risk-free convention, sample count and treatment of zero deviation. [Check chronological observation windows](/en/articles/walk-forward-testing/).
