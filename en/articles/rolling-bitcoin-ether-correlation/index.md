---
layout: editorial_article
lang: en
permalink: /en/articles/rolling-bitcoin-ether-correlation/
title: "Rolling correlation of Bitcoin and Ether returns"
description: "Move the BTC and ETH window from 14 to 90 days. Replay a loss on 8 November and see why a one-day date mismatch turns a 0.94 correlation negative."
author: gromo-zeka
topic: risk
editorial_order: 5
reviewed: "2026-12-19"
---

On 8 November 2026, bitcoin lost 1.34% and ether lost 5.04% on Kraken. Someone holding USD 5,000 of each at the previous close lost about **USD 67 on bitcoin and USD 252 on ether** that day. Both moved down. Their contributions to the loss were very different.

That day sits inside a 30-day window where the correlation of BTC and ETH returns was **0.94**. It is a good test of what the chart can tell you. You can have a very strong relationship between the two return series and still get a surprise when you look at the money lost on each side.

## Read the last point before changing the period

The chart uses the site’s saved Kraken daily candles for [BTC/USD](/assets/data/market/kraken/btc-usd/1d.json) and [ETH/USD](/assets/data/market/kraken/eth-usd/1d.json). It matches two simple returns ending on the same UTC date. The top price series is bitcoin in dollars. The indicator below measures the [rolling correlation](../../pedia/r/rolling_correlation.md) of the two returns. There is no BTC/ETH trading pair in this calculation.

{% include indicator_chart.html id="RollingReturnCorrelation" %}

Set the period to **30** and read the value for **29 November 2026**. The display rounds to 0.94. The downloadable calculation gives 0.9402 to four decimal places. To reproduce it you need the 30 pairs of returns from 31 October through 29 November. Download one more close, for **30 October**, to calculate the first return. Starting the price file on 31 October leaves only 29 returns.

Now keep the end date and switch to **14**. The last reading is 0.95, with returns starting on 16 November. At **90** the reading is 0.93, starting on 1 September. The latest readings are close. That agreement disappears if you move back a few months.

### A one-day jump that barely registered in the longer window

Find 16 and 17 August on the 14-day chart. The reading jumps from **0.72 to 0.84**. Switch to 90 days. Both dates show **0.88** at the chart’s precision.

Two things happened to the short sample. On 17 August, bitcoin and ether gained about 2.63% and 2.06%. That pair entered the calculation. The pair for 3 August dropped out. On that earlier day bitcoin had barely moved, down 0.06%, while ether had lost 1.28%. Looking only at the newest candle would miss half the explanation. The 90-day window retained both observations on 17 August.

## How much risk did the second position add?

Return to 8 November. In the 30 returns ending on 29 November this was the day with the largest absolute gap between the two percentage moves. BTC/USD closed at 74,737.90 after 75,753.90. ETH/USD closed at 2,124.05 after 2,236.88. For each holding, divide the new close by the previous close, subtract one and multiply by the starting dollar amount.

- **Bitcoin** lost USD 67.06 on USD 5,000.
- **Ether** lost USD 252.20 on USD 5,000.
- **Together** they lost USD 319.26 on USD 10,000, about 3.19%.

Compare that with a hypothetical USD 10,000 position entirely in bitcoin for the same day. It would have lost USD 134.12. Splitting the starting capital equally between the two coins increased that day’s loss by **USD 185.14**. Using equal starting amounts keeps the comparison fair. It also says nothing about which allocation will fare better tomorrow.

The largest combined loss over those 30 days came on **14 November**. Starting again with USD 5,000 per coin at the previous close, the loss was USD 301.95 on bitcoin and USD 413.17 on ether. This is a separate one-day comparison, with no leverage, fees or trading between the closes. It is not a buy-and-hold return between 8 and 14 November.

The two series moved in the same direction on **27 out of 30 days**. Counting those days gives 90%. The Pearson coefficient also uses the size of the moves around their individual averages, so it answers a different question. In this sample the daily [standard deviation](../../pedia/s/standard_deviation.md) was 2.39% for bitcoin and 3.34% for ether. Keep the two position sizes and those volatility figures next to the coefficient when discussing [diversification](../../pedia/d/diversification.md).

## Reproduce the result and deliberately break the dates

Save the [120-day sample](/assets/downloads/editorial/kraken-daily-sample.csv) and [Python calculation](/assets/downloads/editorial/rolling-bitcoin-ether-correlation.py) in the same folder with their original filenames. Run `python rolling-bitcoin-ether-correlation.py` from that folder. It works with Python’s standard library. The sample starts on 2 August, so it reproduces the November comparison. Use the longer JSON histories above for the 90-day August readings.

The second output row is the 30-day experiment.

```json
[30, 0.9402, -0.1991, "2026-10-31", "2026-11-29"]
```

Read it as the number of returns, the matched coefficient, a deliberately misaligned coefficient, then the first and last **bitcoin return dates**. In the second calculation bitcoin still ends on 29 November. Each ether return comes from one day earlier, so the last comes from 28 November. Both runs contain 30 observations. The sign flips solely because the pairings changed.

If two data providers give you opposite answers, print the first and last few paired dates before trying a new formula. The daily boundary matters as much as the date label. [Kraken’s OHLC endpoint](https://docs.kraken.com/api-reference/market-data/get-ohlc-data) includes a candle for the interval still in progress. For a closed-day comparison, drop that unfinished row when fetching new data. The saved files here have a fixed end date.

### One missing price can cost 31 readings

As a separate check, we removed only the 25 October ether close from a copy of the input in memory. That prevents calculation of both the 25 October return and the 26 October return, which needs the missing price as its starting value. With the period at 30 the site’s calculation emits no points from **25 October through 24 November**. On **25 November** the window has 30 complete pairs again, beginning on 27 October.

The download expects a complete daily CSV. It does not repair holes for you. If a spreadsheet still shows a coefficient for every date in that experiment, look for a price carried forward, a shorter effective sample or a jump across two days. Our [OHLCV gap check](/en/articles/find-ohlcv-gaps/) shows how to locate the first missing candle.

Save the venue, the two close times, the end date and the observation count with any correlation you use. Then take the largest loss in your window and turn the two returns back into cash at your own position sizes. The first check tells you whether you paired the right observations. The second tells you how much the relationship mattered to the portfolio.
