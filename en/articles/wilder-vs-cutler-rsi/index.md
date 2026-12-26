---
layout: editorial_article
lang: en
permalink: /en/articles/wilder-vs-cutler-rsi/
title: "Wilder RSI vs Cutler RSI on the same candles"
description: "Why did Cutler RSI jump from 29.41 to 39.03 as BTC fell? Compare Wilder and Cutler on 720 daily candles and reproduce their crossings above 30 in Python."
author: gromo-zeka
topic: indicators
editorial_order: 3
reviewed: "2026-12-26"
---

On 18 February 2025, bitcoin closed **$172.80 lower** on Kraken. Cutler RSI jumped from **29.41 to 39.03**. A scanner looking for a move back above 30 would have flagged it. Wilder RSI slipped from 42.58 to 42.14.

Both lines use the same BTC/USD closes and a period of 14. The number that explains the jump is the loss on **4 February**, two weeks earlier. Follow that loss through the [RSI](../../pedia/r/relative_strength_index_%28rsi%29.md) calculation and you can tell which alerts are sensitive to an old price move dropping out.

{% include indicator_chart.html id="RsiSmoothingComparison" %}

## A falling close and a rising RSI

Start at the right edge of the chart. Set the period to **14** and compare 27 and 28 November 2026. The close fell from $59,863.70 to $59,323.20, yet Cutler RSI climbed from 25.71 to 32.45. Wilder stayed below 30 on both days. Now look back to 17 and 18 February 2025 for a larger jump we can reconstruct by hand.

[Cutler RSI](https://www.luxalgo.com/blog/the-key-to-understanding-rsi-relative-strength-index/) uses [simple moving averages](../../pedia/s/simple_moving_average_%28sma%29.md) of gains and losses. For 14 changes you need 15 closes. Both sums get divided by 14, so you can cancel the divisors and work with the totals. Treat losses as positive amounts.

- **17 February.** The 14 changes ending on 4–17 February had gains of $4,035.30 and losses of $9,687.60. The share of gains was `100 × 4035.3 / (4035.3 + 9687.6) = 29.41` after rounding.
- **The change leaving the window.** From 3 to 4 February, the close fell from $101,425.10 to $97,868.50. Moving the window forward takes $3,556.60 out of the losses.
- **18 February.** The close fell from $95,772.80 to $95,600.00. The new loss is only $172.80. Total losses shrink to `9687.6 − 3556.6 + 172.8 = 6303.8`. Gains do not change. Their share is now `100 × 4035.3 / (4035.3 + 6303.8) = 39.03`.

For an alert review, write down the **incoming and outgoing changes** together. Here the outgoing loss was more than 20 times as large as the new one. That explains the upward crossing without a single dollar of fresh gains.

## What Wilder keeps

[Wilder’s calculation](https://chartschool.stockcharts.com/table-of-contents/technical-indicators-and-overlays/technical-indicators/relative-strength-index-rsi) starts with two simple averages and then carries them forward. Each day, multiply yesterday’s average by 13, add today’s observation and divide by 14. Apply that once to gains and once to losses. TradingView calls the smoothing function [RMA](https://www.tradingview.com/support/solutions/43000502338-relative-strength-index-rsi/).

On 17 February those averages were about $542.21 of gains and $731.09 of losses. On the 18th they became $503.48 and $691.22. The old loss still influenced both days through the running calculation. A new gain of zero and a new loss of $172.80 pushed the ratio down slightly.

You can isolate the difference with a shorter exercise. Start at 100 and close at 102, 103 and 100. At period 3, total gains and losses both equal 3. Both indicators start at 50. Now add three more closes of 100.

- Cutler goes to **25**, then **0**, then **50**. The +2, +1 and −3 leave one at a time. On the last bar our implementation returns 50 for an entirely flat window. Check that convention when comparing software.
- Wilder stays at **50**. With each flat close both averages shrink by the same factor of two thirds, leaving their ratio unchanged.

## Why the CSV and the chart can give different answers

Move the period control from **14 to 28**. At the final close, 29 November 2026, Wilder moves from **29.08 to 32.37**. Cutler moves from **29.52 to 25.59**. One line has changed sides of the threshold even though the last price is identical. Changing a setting is a comparison between two runs. An alert needs two successive bars with the setting held fixed.

Save the [Python calculation](/assets/downloads/editorial/wilder-vs-cutler-rsi.py) and the [120-day CSV](/assets/downloads/editorial/kraken-daily-sample.csv) in the same folder. Run `python wilder-vs-cutler-rsi.py`. Each row gives the period, Wilder, Cutler and Wilder minus Cutler. The CSV begins on 2 August 2026. The [720 daily bars used by the chart](/assets/data/market/kraken/btc-usd/1d.json) begin on 10 December 2024. Both end on the same UTC day.

| Period | Wilder, 120 closes | Wilder, 720 closes | Cutler, either file |
| ---: | ---: | ---: | ---: |
| 14 | 29.08 | 29.08 | 29.52 |
| 28 | 32.66 | 32.37 | 25.59 |
| 50 | 40.09 | 38.15 | 30.12 |

At 14 the Wilder results agree to two decimals. The difference is still there before rounding. At 50 the gap is almost two points. Cutler only needs the final 51 closes for that row. Wilder also needs the earlier history or the saved averages from just before your export begins.

## How often did the alerts agree?

Count an upward crossing if the previous reading was **at or below 30** and the next was **above 30**. Test the unrounded numbers. The 720 closes give 706 readings at period 14 and 705 pairs of adjacent readings.

In this sample Cutler crossed alone on **20 days**, Wilder alone on **4**, and both on **2**. The two shared dates were **18 November 2025** and **13 February 2026**. Neither crossed on the other 679 days. If you only count the dates on which at least one alert fired, the overlap is two out of 26. The count measures agreement between alerts. It says nothing about returns after them.

To repeat the count, save the chart data as `1d.json` beside the two files and append this block to the Python script. It uses the script’s existing `compare` function and recomputes each reading with only the closes available up to that day.

```python
from collections import Counter

source = Path(__file__).with_name("1d.json")
bars = json.loads(source.read_text(encoding="utf-8"))["bars"]
closes = [bar["close"] for bar in bars]
period = 14
pairs = [
    compare(closes[:end], period)
    for end in range(period + 1, len(closes) + 1)
]
counts = Counter()
for (w0, c0), (w1, c1) in zip(pairs, pairs[1:]):
    counts[w0 <= 30 < w1, c0 <= 30 < c1] += 1
print(counts)
```

Read each key as `(Wilder, Cutler)`. For example, `(False, True)` counts the 20 Cutler-only dates. Use the saved file for this comparison. [Kraken’s live OHLC endpoint](https://docs.kraken.com/api-reference/market-data/get-ohlc-data) returns a moving history and includes a final bar that is still forming.

If you are [comparing stock screeners](/en/articles/best-stock-screeners-2026/), keep the smoothing method, first input date and timeframe with the alert. The same choice also affects [StochRSI](/en/articles/stochrsi-lookback-7-14-28/), which starts with an RSI series.
