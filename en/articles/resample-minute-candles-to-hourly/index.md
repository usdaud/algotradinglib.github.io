---
layout: editorial_article
lang: en
permalink: /en/articles/resample-minute-candles-to-hourly/
title: "Build hourly OHLCV from one-minute candles"
description: "Aggregate closed minutes with UTC boundaries and handle incomplete hours explicitly."
author: gromo-zeka
topic: market-data
editorial_order: 3
reviewed: "2026-12-03"
---

Build one hourly [candle](../../pedia/c/candlestick.md) by hand from the minute rows. Watch when its high is first known and when the last close becomes available. Then use the same rule when you [resample](../../pedia/r/resampling_techniques_in_trading.md) the whole file.

Group by half-open UTC intervals. The 12:00 hour contains minute starts from 12:00 through 12:59. The row at 13:00 starts the next hour. Within the hour, take the earliest open, largest high, smallest low, final close and sum of minute volumes.

## Verify the aggregation on three minutes

| Start UTC | Open | High | Low | Close | Volume |
| --- | --- | --- | --- | --- | --- |
| 12:00 | 100 | 103 | 99 | 102 | 2 |
| 12:01 | 102 | 104 | 101 | 103 | 3 |
| 12:02 | 103 | 105 | 99 | 100 | 1 |

These rows aggregate to O=100, H=105, L=99, C=100 and V=6 over three minutes. They describe an incomplete hour. For a complete hour on a continuous market, check for 60 distinct, aligned closed minutes before publishing that row. Decide how to represent documented empty minutes and unexpected gaps.

## Make availability explicit

Timestamp the hourly candle at 12:00 if the downstream format uses interval starts. Set its availability to 13:00 plus any feed delay. A signal at 12:30 can use only already completed input data. Apply the same procedure to four-hour aggregation with a documented UTC anchor, such as 00:00, 04:00 and 08:00.

For irregular sessions, use the venue calendar and handle short final buckets explicitly. Validate the OHLC bounds and compare a sample against the provider’s native higher interval when its definition matches. [Find missing candles in OHLCV](/en/articles/find-ohlcv-gaps/).

## Check the entire grid before marking an hour complete

Generate two UTC hours of sample minutes. The first minute opens at 100 and each following minute opens 0.10 higher. The minute high is 0.50 above the open, the low 0.50 below, and the close 0.20 above. Every minute carries two units of volume. The first hour uses minute starts 00:00 to 00:59. Its final minute opens at 105.90, so the high is 106.40 and the last close is 106.10. The range low comes from the first minute, 99.50, and volume totals 120.

Remove 01:11 in the second hour. The other 59 rows can still produce extrema and an apparent close, but the aggregator reports that final OHLCV as missing. It verifies the exact set of required minute starts. Counting 60 rows without deduplicating would allow a second copy of 01:10 to hide the absence of 01:11.

### Publish only when the input is available

Use UTC or an explicit session calendar before creating the bins. A bar anchored at 00:00 can be indexed by its start, but its completed values need the interval end and feed delay to be available. For replay, store this separate availability timestamp. On a market with breaks use the scheduled starts in the bucket instead of demanding 60 minutes everywhere. If a provider fills known empty intervals, model that rule explicitly and distinguish it from gaps you could not explain.

[Download the Python check](../../../assets/downloads/editorial/resample-minute-candles-to-hourly.py)

Try moving the omitted minute into the first hour. The withheld row should move with it, without changing the definition of the aggregate. [Check alignment in the CSV export](/en/articles/download-kraken-ohlcv-csv/).

## An hour with 59 rows can produce believable OHLC

Imagine a quiet hour with one missing minute at 10:35. The first open, last close and total volume look plausible. If the missing row contained a sharp wick, the hourly high is too low. Counting valid rows and checking the expected timestamps detects the issue before the result reaches an indicator. Count distinct minute keys. A duplicate at 10:36 can leave the same overall row count.

Test a boundary with trades stamped just before and exactly at 11:00. With a left-closed hourly interval, 10:59:59 belongs to the 10:00 group and 11:00:00 begins the next. Keep the label for the new group separate from the time at which that group's close is known. A study that uses an hourly bar on a minute chart should lift only the last finalized value forward.

### Define the late-data policy in your test

Feed minute 10:35 in after 11:00 and observe how the application records the correction. One design publishes a provisional hour then marks a revised version. Another exposes the hour to the strategy only after its completion rule is satisfied, at the cost of a delay. In both cases preserve the original availability time if you use the data in a backtest. A perfect replay of final history can contain values that were unavailable during live decisions.

Compare a sampled hour against a provider's own hourly output by session, price data and volume units. Differences can come from a phase shift, trades received too late, or separate rules for odd-lot and after-hours activity. Match definitions first and reconcile the specific minute that produces a discrepancy.
