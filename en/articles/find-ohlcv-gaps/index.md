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
worked_example: {"title": "Detect a missing hour and a duplicate together", "columns": ["UTC open", "Close", "Records", "Valid hourly return (%)"], "equation": "\\begin{gathered}T_{\\mathrm{missing}}=T_{\\mathrm{expected}}\\setminus T_{\\mathrm{observed}}\\\\R_t=100\\left(\\frac{C_t}{C_{t-1}}-1\\right)\\end{gathered}", "expression": "Missing hours = expected timestamps minus observed timestamps. Compute a one-hour return only across adjacent samples.", "chart": [1], "chart_title": "The gap in the hourly price series", "chart_type": "line"}
---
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

{% include editorial_example.html %}

### When a zero makes the problem worse

Forward-filling the missing close would give a synthetic zero return at 02:00 and shift the two-hour return into 03:00. Both values can bias realized volatility and signal timing. Store a gap marker and check the feed’s declared convention. Some providers publish a valid zero-volume bar with a carried close. Only use that convention when documented for the specific file.

{% include editorial_example_code.html %}

Remove the duplicate and compare the coverage result, then change its value to exercise the conflicting-version check. [Build an hourly bar from minutes](/en/articles/resample-minute-candles-to-hourly/).
