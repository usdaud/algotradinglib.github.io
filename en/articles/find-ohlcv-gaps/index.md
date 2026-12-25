---
layout: editorial_article
lang: en
permalink: /en/articles/find-ohlcv-gaps/
title: "Find missing candles in OHLCV history"
description: "Check missing OHLCV bars against the NYSE holiday calendar. A 210-minute session and a Python example show how duplicates hide gaps and distort returns."
author: gromo-zeka
topic: market-data
editorial_order: 2
reviewed: "2026-12-25"
worked_example: {}
---

A file of one-minute stock candles for December 24, 2026 has **210 rows**. On a regular day the NYSE core session has room for 390. Did your download lose 180 minutes?

The [NYSE calendar](https://www.nyse.com/trade/hours-calendars) answers the first question. That Thursday was scheduled to close at 1 p.m. New York time. The 210 rows could cover the entire core session. They could also hide a missing minute and a duplicate. Row count alone cannot distinguish the two files.

## Build the clock for the market you are checking

For this example we want one slot per minute of the US stock market's core session. We exclude extended hours, use the start of the minute as its label and treat the session end as exclusive. Handle a closing auction print at the boundary according to the provider's rules.

| Date in New York | Expected one-minute slots |
| --- | --- |
| Wednesday, December 23 | **390** from 09:30 through 15:59 |
| Thursday, December 24 | **210** from 09:30 through 12:59 |
| Friday, December 25 | **0** for the Christmas holiday |
| Monday, December 28 | **390** from 09:30 through 15:59 |

The [Nasdaq holiday notice](https://www.nasdaqtrader.com/TraderNews.aspx?id=ETA2026-79) also describes the December 24 early close and December 25 holiday. For an options series or a venue's late session, look up its own schedule. The stock calendar above cannot tell you when those instruments stopped trading.

In December the first core minute starts at **14:30 UTC**. On the short day the final slot starts at **17:59 UTC**. A feed that labels bars by end time can put **18:00 UTC** on the very same candle. Check one complete session before shifting the timestamps in a whole archive. Build the schedule in the exchange's time zone before converting to UTC so it follows daylight saving changes.

### How 210 rows can still hide a hole

We created 210 minute labels for the short session. We removed **15:37 UTC** and repeated **15:36 UTC**. The resulting file still had 210 rows but only 209 distinct timestamps. A count by timestamp showed two copies of 15:36. Subtracting the observed timestamps from the expected set isolated 15:37.

Keep the following questions separate for each symbol, venue and interval.

1. **Was the market open?** Exclude holidays and the hours outside the session you chose. Check for a trading halt affecting this particular stock.
2. **Did an eligible trade occur?** [Databento's OHLCV specification](https://databento.com/docs/schemas/ohlcv) omits a bar when no trade occurs. A missing record can be consistent with a complete trade feed. If the provider supplies an explicit zero-volume bar, preserve that distinction.
3. **Did the record reach you?** Check the raw [tick data](../../pedia/t/tick_data.md), download boundaries and late revisions. When you lack the evidence to explain a gap, leave its status unknown.

For a comparison of session rules and available price files, see [historical stock data sources](/en/articles/historical-stock-data-sources/).

## A missing hour in an otherwise continuous market

Take a 24-hour market and a feed expected to publish complete hourly buckets. The small example below contains a 00:00 candle with a close of 100, two copies of the 01:00 candle closing at 102, a 03:00 close of 108 and a 04:00 close of 107. The [time series](../../pedia/t/time_series.md) has five rows but no observation at 02:00.

From the first close to the next, the price rose **2%**. The next observed move from 102 to 108 is roughly **5.88% over two hours**. Writing that move as a single hourly return can change volatility and any signal built from it. The example leaves the one-hour return blank at 03:00. At 04:00 the preceding hour is available again, so the return is approximately **−0.9259%**.

{% include editorial_example_code.html %}

### Change the file and predict the result

Run the downloaded Python example once as supplied. The third value in each row counts how many source observations the program found for that hour. In the 02:00 row the zero means **zero observations**. The program has no volume field from which to conclude that nobody traded.

**Remove an exact repeat.** Delete one copy of `(1, 102)` from `observations`. In the assertion for 01:00, change the expected row to `["01:00", 102, 1, 2.0]`. If you skip that change, the original assertion still expects two observations. One copy or two, the price and return should agree.

**Introduce a conflict.** Start again with the original file. Change only the second `(1, 102)` to `(1, 103)`. We got `ValueError: Conflicting versions at 01:00`. This check compares closes. With full candles, compare the open, high, low, close and volume as well as any revision sequence. Choosing the last line in a sorted file can conceal an earlier version that the strategy actually used.

## Decide which calculations can resume

Carrying 102 forward to fill the missing hour creates a synthetic zero return at 02:00. It also makes the whole two-hour rise appear to happen in the following hour. You may want the marker for a continuous chart. Keep it out of an execution simulation unless you have evidence of a tradable price.

For a rolling average that needs three consecutive hourly closes, the observations at 03:00 and 04:00 give you only two. If a valid 05:00 close arrives, that is the first complete window after the gap. A program that simply takes the last three rows at 04:00 would reach back past the hole to 01:00.

Record the original observation, when a correction arrived and which decisions it could have affected. Re-run the [data quality checks](../../pedia/d/data_quality_management.md) after the next download. The [Kraken CSV walkthrough](/en/articles/download-kraken-ohlcv-csv/) covers the boundary of a download, and the [hourly aggregation example](/en/articles/resample-minute-candles-to-hourly/) shows how to check the smaller candles inside each hour.
