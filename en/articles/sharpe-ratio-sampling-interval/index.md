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
worked_example: {"title": "Daily and weekly Sharpe on the same observations", "columns": ["Interval", "Returns", "Benchmark per period, %", "Mean excess, %", "Sample deviation, %", "Period Sharpe", "Annualized Sharpe"], "equation": "\\begin{gathered}f_h=(1+0.04)^{h/365}-1\\\\x_t=r_t-f_h\\\\S_h=\\frac{\\overline{x}}{s(x)}\\\\S_{\\mathrm{year}}\\approx S_h\\sqrt{\\frac{365}{h}}\\end{gathered}", "expression": "Convert the annual benchmark to the period. Sharpe = mean excess return / sample standard deviation.", "chart": [6], "chart_title": "Annualized Sharpe at two sampling frequencies", "chart_type": "bar", "dataset": true}
---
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

{% include editorial_example_code.html %}

Before diagnosing an annualization discrepancy, compare the first and last price and the calendar boundaries. The script checks that compounding all periods gives the same total return for both frequencies.
