---
layout: editorial_article
lang: en
permalink: /en/articles/download-kraken-ohlcv-csv/
title: "Download Kraken OHLCV candles to CSV"
description: "Export closed BTC/USD or ETH/USD candles as UTF-8 CSV with UTC times and validate the result."
author: gromo-zeka
topic: market-data
editorial_order: 1
reviewed: "2026-12-03"
worked_example: {"title": "Audit the last six BTC/USD days from the sample", "columns": ["UTC day", "Close (USD)", "Range (USD)", "Close change (%)", "Volume (BTC)"], "equation": "\\begin{gathered}R_t=100\\left(\\frac{C_t}{C_{t-1}}-1\\right)\\\\\\mathrm{Range}_t=H_t-L_t\\end{gathered}", "expression": "Daily return (%) = 100 × (today's close / previous close − 1). Daily range = high − low.", "chart": [1], "chart_title": "BTC/USD closes from the checked-in sample", "chart_type": "line", "dataset": true}
---
An OHLCV row stores the open, high, low, close and base-asset volume for an interval. Use closed candles in a historical test. Kraken’s OHLC response appends the still-forming interval, so its last row can change between requests. [Kraken OHLC reference](https://docs.kraken.com/api-reference/market-data/get-ohlc-data)

## Export a new file

[Download kraken-ohlcv.py](/assets/downloads/kraken-ohlcv.py) and run this command in the download directory with Python 3.

```text
python kraken-ohlcv.py --pair XBTUSD --interval 1440 --output btc-usd-1d.csv
```

`XBTUSD` requests BTC/USD and `1440` is one day in minutes. Use `ETHUSD` for ETH/USD or `240` for four-hour candles. The script drops the last API row, checks price bounds, volume and time order, then creates a new UTF-8 file. Without `--output` it writes CSV to standard output.

The columns are `time_utc,open,high,low,close,volume_base,trades`. The timestamp is the **start** of the interval. A row stamped December 2, 2026 at 00:00 UTC covers that UTC day. The day’s close is available after the day ends.

## Verify the date range

The request on December 3, 2026 returned 720 closed daily rows from December 13, 2024 through December 2, 2026. The REST endpoint serves a bounded recent window. The `since` cursor helps obtain new rows, and Kraken provides an archive for older periods. Store each received closed candle by pair, interval and UTC time. [Kraken OHLCVT downloads](https://support.kraken.com/articles/360047124832-downloadable-historical-ohlcvt-open-high-low-close-volume-trades-data)

Check time spacing before calculating returns. A missing record and a known zero-volume bar carry different information. [Flag gaps in OHLCV](/en/articles/find-ohlcv-gaps/).

## Inspect the CSV before you feed a strategy

The reproducible input here contains 120 closed UTC days from 2026-08-02 to 2026-11-29. It is a fixed extract of the site’s [Kraken BTC/USD candles](/assets/data/market/kraken/btc-usd/1d.json), joined to ETH/USD by the interval start for later examples. Use a pinned sample like this in a regression check. The live export above can grow or move over time.

Read each date, verify that the next row advances exactly one UTC day on this continuous market, and check that both the open and close lie inside the high–low range. Record volume in BTC. A dollar turnover estimate needs execution prices for the trades or a clearly labelled approximation. The return here uses two closes, while the range uses high and low inside the same day. For the last sample, high 60,933.10 minus low 58,200.00 gives 2,733.10 USD. The closing price is 59,953.90 USD. Large intraday movement can coexist with a small close-to-close change.

{% include editorial_example.html %}

### Package a dataset that someone else can rerun

Save the exchange, pair, granularity, UTC convention, retrieval timestamp and sample start and end. Fetch overlap on incremental updates and merge closed rows by timestamp. Preserve a newly received revision of a candle if you need point-in-time replays. When you join files, align BTC and ETH by timestamp rather than using row number, because an omitted candle in one series would otherwise shift every later observation.

{% include editorial_example_code.html %}

Keep the CSV next to the script. For a failure check, copy the CSV and remove one nonfinal row. The gap check will stop before the next day’s percentage is silently interpreted as one day. [Diagnose gaps](/en/articles/find-ohlcv-gaps/) · [Aggregate minute data to hours](/en/articles/resample-minute-candles-to-hourly/).
