---
layout: editorial_article
lang: en
permalink: /en/articles/find-ohlcv-gaps/
title: "Find missing candles in OHLCV history"
description: "Detect gaps and duplicates in UTC candle data before calculating indicators or returns."
author: gromo-zeka
topic: market-data
editorial_order: 2
reviewed: "2026-12-03"
worked_example: {}
---

One hour is missing between two rows of the [time series](../../pedia/t/time_series.md). Before filling the hole, check if the market was open, whether the venue reported zero volume, and if the download covered that interval. Those are three useful [data-quality checks](../../pedia/d/data_quality_management.md) to log separately.

Define the expected clock before checking candle counts. BTC/USD on a continuous hourly series has one bucket per UTC hour. A stock’s minute series follows the venue calendar, so after-hours and holidays require separate treatment. Compare the expected index with the actual **start** of each closed candle.

## Inspect a one-hour hole

An hourly dataset contains 00:00, 01:00 and 03:00 UTC. The expected 02:00 row is missing. A return from 01:00 close to 03:00 close then spans two hours. An SMA with length 3 still consumes three rows, but it no longer covers the intended three consecutive hours.

In a continuous market, group the missing timestamps by consecutive ranges and log each range’s source. Inspect duplicates separately. Duplicate rows may be revised responses for the same candle and should be reconciled by provider and update time.

## Keep missing and zero volume distinct

Look up the provider’s rule for intervals with no trades. If you have a documented zero-trade candle, keep that classification. Unknown gaps should have a missing flag. If a model requires equally spaced observations, consider restarting its warm-up after a gap or treating the whole test segment as invalid. For live collection store when each gap was repaired, so a replay reflects what the strategy knew then.

[Export Kraken candles to CSV](/en/articles/download-kraken-ohlcv-csv/) · [Resample minute candles into closed hours](/en/articles/resample-minute-candles-to-hourly/)

## Audit the time axis before measuring returns

This fixture contains 00:00 with close 100, 01:00 with close 102 twice, 03:00 with close 108 and 04:00 with close 107. Looking at the row count alone, you might expect five unique hours. In fact there is one duplicate timestamp and one missing hour. The 00:00 to 01:00 close change is 2%. The ratio 108/102 − 1 is about 5.88%, but it spans two hours. The one-hour return when the 03:00 row becomes available is undefined until the missing close has been restored.

For duplicate records with equal prices, keep one and retain a count in the audit. Conflicting duplicates can be revisions. Retain provenance and choose a version using reception time if the replay needs to model when a correction became available. The fixture raises an error on conflicting closes. A continuous clock expects every bucket, while an exchange session expected index must respect holidays, auctions and timezone transitions.

### When a zero makes the problem worse

Forward-filling the missing close would give a synthetic zero return at 02:00 and shift the two-hour return into 03:00. Both values can bias realized volatility and signal timing. Store a gap marker and check the feed’s declared convention. Some providers publish a valid zero-volume bar with a carried close. Only use that convention when documented for the specific file.

{% include editorial_example_code.html %}

Remove the duplicate and compare the coverage result, then change its value to exercise the conflicting-version check. [Build an hourly bar from minutes](/en/articles/resample-minute-candles-to-hourly/).

## Tell a missing bar from a closed market

Build the expected schedule before comparing timestamps. For a 24/7 source, a one-hour clock would normally include the hour after every observation. An exchange-listed stock on a holiday has no such expectation. On a session spanning a daylight-saving transition, build intervals in the exchange's time zone, then convert the expected instants to UTC. Use the same convention as the feed for whether a row names the opening or closing time.

Suppose records are at 10:00, 11:00, 11:00 and 13:00. The duplicate is a problem even though the row count is four. Compare the duplicate fields before choosing a correction. Two messages for 11:00 may be an early version and a later final revision. If 12:00 is within the expected schedule and the provider documents empty bars as omitted, consult its trade records before treating the gap as an ingestion outage.

### Make the repair visible

For backtesting, keep fields recording the original source and the reason a row was added or unavailable. A carry-forward marker with zero traded volume can support a consistent timestamp axis, but it should not simulate a fill at the carried value. Some strategies should skip an entire feature window that spans an unknown gap, particularly when their signal depends on volume or a sudden high.

Compare results before and after repair around the affected window. Log earliest affected signal and whether the market was eligible to trade. If the strategy becomes materially better only after filling unspecified gaps, review those synthetic rows before accepting the improvement. Periodically re-run the same audit on newly appended history and preserve the calendar version used to judge missing intervals.
