---
layout: editorial_article
lang: en
permalink: /en/articles/sharpe-ratio-sampling-interval/
title: "How sampling frequency changes the Sharpe ratio"
description: "Reproduce daily and weekly Sharpe from 120 BTC closes. Compare the chart with the CSV and run a Python check that leaves out one return at a time."
author: gromo-zeka
topic: risk
editorial_order: 3
reviewed: "2026-12-20"
worked_example: {"title": "Daily and weekly Sharpe on the same observations", "columns": ["Interval", "Returns", "Benchmark per period, %", "Mean excess, %", "Sample deviation, %", "Period Sharpe", "Annualized Sharpe"]}
---

A bitcoin position lost **5.58%** between the closes on 2 August and 29 November 2026. A report built from daily returns gives it an annualized [Sharpe ratio](../../pedia/s/sharpe_ratio.md) of **−0.310**. A weekly report gives **−0.155**. On the chart below you can also get **−0.02** for the very same dates.

All three numbers can be reproduced from the same prices. Two describe different samples of returns. The third is a rounded daily ratio before annualization. Working out which number belongs in your report starts with a count of the price observations.

## Reproduce the reading on 29 November

The chart uses the site's saved [daily BTC/USD candles](/assets/data/market/kraken/btc-usd/1d.json) from [Kraken](https://docs.kraken.com/api-reference/market-data/get-ohlc-data). The price series includes earlier dates so you can move the window back. Each point on the lower line uses the day's close and the preceding closes needed to form the selected number of daily returns.

{% include indicator_chart.html id="RollingSharpeRatio" %}

Set the period to **119** and the annual risk-free rate to **4%**. Read the last point, 29 November. The closing price is USD 59,953.90. You should see a Sharpe of **−0.02**. It takes 120 closing prices to produce those 119 returns because the first price supplies the denominator for the first day.

Leave the end date alone and reduce the period to 90. The reading moves to about −0.14. At 30 it is about −0.34. Each of these windows still contains **daily** observations. A seven-day window would give seven daily returns. For a weekly report you need one return for each complete week.

There is a useful rounding test here. At 30 days, move the rate from 4% to zero. The display stays at −0.34. With more precision the two ratios are −0.34335 and −0.33886. At 119 days the same change moves the displayed value from −0.02 to −0.01. Use the unrounded numbers for further calculations.

## Build the first week by hand

The [120 closing prices in the CSV](/assets/downloads/editorial/kraken-daily-sample.csv) begin on Sunday 2 August at USD 63,500. The following Sunday the close was USD 64,860. Divide the second by the first and subtract one. The return for the week ending 9 August was **2.1417%**. Adding the seven daily percentage changes gives 2.1332%. Each daily change applied to a different amount of capital.

For a second check, group the daily returns into non-overlapping Monday-to-Sunday blocks and multiply the seven daily growth factors in each. The result should equal the return calculated directly from the two Sunday closes. There are exactly 17 such blocks in this file. Keep the 2 August price even though its date precedes the first Monday.

The full-period check is independent of the grouping. The final price divided by the first gives 59,953.90 / 63,500, or about 0.94416. Compounding all 119 days or all 17 weeks must lead to the same **−5.5844%** [holding period return](../../pedia/h/holding_period_return.md) before costs. If the two reports disagree here, check dates and missing prices before looking at Sharpe.

## Where the two annualized figures come from

[William Sharpe's explanation of the ratio](https://web.stanford.edu/~wfsharpe/art/sr/sr.htm) starts with the difference in returns between the investment and a comparison asset. We use a hypothetical [risk-free rate](../../pedia/r/risk-free_rate_of_return.md) of 4% effective per year with a 365-day calendar. That works out to about 0.010746% per day and 0.075246% per seven days. The weekly benchmark compounds for all seven days.

Subtract the matching benchmark from each return. Divide the average of those [excess returns](../../pedia/e/excess_return.md) by their sample [standard deviation](../../pedia/s/standard_deviation.md). The table shows both that ratio and a conventionally scaled estimate for a year.

{% include editorial_example.html %}

For the daily row, divide −0.035491% by 2.186980%. That gives about **−0.016228**, the number that appears as −0.02 on the chart. Multiply the full-precision ratio by the square root of 365 to get −0.3100. Starting with the two-decimal display would give −0.3821, enough of a difference to send someone looking for an error in the original trades.

For the weekly row, the period ratio is about −0.021485. Multiply by the square root of 365 / 7 to get −0.1551. This convention assumes that excess returns add across periods and that the variance of their sum rises in proportion to time. Serial dependence can break the second assumption, and the weekly returns here include compounding. The weekly estimate also has only 17 observations.

For a market with overnight closures, define where a trading day begins and ends. Leaving out the close-to-open move can remove most of the risk from a strategy that carries positions overnight. Using 252 trading sessions in one report and 365 calendar days in another creates a discrepancy even if the input returns are identical.

## How much does one Saturday matter?

On 14 November, BTC fell from USD 68,235.90 to USD 64,115.10, down **6.04%**. The next day it rose by 1.87% to USD 65,314.60. Suppose the Saturday close is missing. A calculation that simply divides each price by the preceding available price will record one **two-day loss of 4.28%** in place of both daily moves.

That is different from omitting a single return as a sensitivity check. Keep all the closing prices, form the daily returns first, and then set aside just the 14 November return. The scaled daily Sharpe rises from −0.3100 to **+0.1392**. Restore that date and set aside the strongest day, 21 August, instead. The estimate falls to **−0.8922**. Both experiments leave 118 observations and show how heavily the sample depends on individual days.

Save the CSV linked above and the [complete daily and weekly calculation](/assets/downloads/editorial/sharpe-ratio-sampling-interval.py) together. Run `python sharpe-ratio-sampling-interval.py` to reproduce the table. For the one-day test, run this separate snippet from the same folder using Python’s standard library.

```python
import csv
from datetime import date, timedelta
from math import sqrt
from statistics import mean, stdev

with open("kraken-daily-sample.csv", encoding="utf-8", newline="") as f:
    data = [(date.fromisoformat(r["date"]), float(r["btc_close"]))
            for r in csv.DictReader(f)]

assert len(data) == 120
assert all(b[0] - a[0] == timedelta(days=1) for a, b in zip(data, data[1:]))
rf = 1.04 ** (1 / 365) - 1
excess = [(b[0], b[1] / a[1] - 1 - rf) for a, b in zip(data, data[1:])]

for skip in (None, date(2026, 11, 14), date(2026, 8, 21)):
    x = [r for day, r in excess if day != skip]
    sd = stdev(x)
    ratio = mean(x) / sd * sqrt(365) if sd else None
    print(skip, len(x), round(ratio, 4) if ratio is not None else None)
```

Keep the full sample as the reported result. A real large loss belongs in the record. A missing or misdated quote calls for a price check. The [BTC and ETH correlation example](/en/articles/rolling-bitcoin-ether-correlation/) shows how much damage a one-day shift can do even when both files have the same number of rows.

## What to send with a Sharpe ratio

A line such as **“−0.310 annualized, 119 daily BTC/USD returns, 3 August to 29 November 2026 UTC, 4% effective annual benchmark, 365-day scale”** gives a second analyst enough information to begin the reconciliation. Attach the first closing price, indicate whether fees were deducted and record that the calculation uses sample deviation. If the deviation is zero, the ratio is undefined.

When reviewing a strategy across [successive test periods](/en/articles/walk-forward-testing/), settle the frequency before comparing results. The smaller magnitude on the weekly row here does not recover any of the USD 3,546.10 lost per bitcoin over the period.
