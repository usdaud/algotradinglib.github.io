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
software_screens: [{"key": "kraken_pro", "product": "Kraken Pro"}]
---

Open the downloaded CSV and inspect its first and last completed [candles](../../pedia/c/candlestick.md). This is a small five-minute check before you start [working with historical data](../../pedia/h/historical_data_analysis.md) and commit to a backtest period.

An OHLCV row stores the open, high, low, close and base-asset volume for an interval. Use closed candles in a historical test. Kraken’s OHLC response appends the still-forming interval, so its last row can change between requests. [Kraken OHLC reference](https://docs.kraken.com/api-reference/market-data/get-ohlc-data)

## Working with the data sources

### Kraken Pro

Kraken Pro provides a market workspace with charts, trade prints and an order book. The public market API gives a second view of the exchange data if you need to keep a reproducible record.

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** It's practical to see the book and tape together and to tie changes to the exact pair. Kraken documents how its pair names and market data responses are represented.

**Limitations.** Fee tier, region, precision rules and API history limits need checking for the exact pair. A top level for a small size says little about the average price of a larger order.

**Try it.** Open BTC/USD, record top bid and ask along with their sizes, then snapshot enough further levels for a hypothetical 0.1 BTC. Note the timestamp and calculate the size-weighted average separately. [Documentation](https://support.kraken.com/articles/kraken-pro-trading-interface-guide)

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

### Package a dataset that someone else can rerun

Save the exchange, pair, granularity, UTC convention, retrieval timestamp and sample start and end. Fetch overlap on incremental updates and merge closed rows by timestamp. Preserve a newly received revision of a candle if you need point-in-time replays. When you join files, align BTC and ETH by timestamp rather than using row number, because an omitted candle in one series would otherwise shift every later observation.

[Download the Python check](../../../assets/downloads/editorial/download-kraken-ohlcv-csv.py) · [Sample daily candles (CSV)](../../../assets/downloads/editorial/kraken-daily-sample.csv)

Keep the CSV next to the script. For a failure check, copy the CSV and remove one nonfinal row. The gap check will stop before the next day’s percentage is silently interpreted as one day. [Diagnose gaps](/en/articles/find-ohlcv-gaps/) · [Aggregate minute data to hours](/en/articles/resample-minute-candles-to-hourly/).

## A daily job can succeed and still leave a hole

Assume the export runs at 12:04 and writes one-hour candles through 11:00. The candle stamped 12:00 is still open. If you store that row as final and append tomorrow, an apparently complete file can contain yesterday's preliminary close. Re-run around 13:01 and verify that the later export includes 12:00 with a final value. When you update a rolling file, use pair, interval and candle start as the key and compare the overlapping finalized rows.

If you need more history than the current REST window gives you, inventory the data by month first. Store the source, license if applicable, market identifier and time convention in a short manifest alongside the export. An archive and recent API tail may use different formats or abbreviations. Check the overlapping period for differences in price or volume before concatenating the files. Separate a missing month from a file that only contains different symbols.

### Use one independent spot check

Pick an hour with active trading. Look up the applicable pair on Kraken Pro and align its time bracket to UTC. Compare the candle's open and close from the CSV with the beginning and end of that hour. Check numerical precision and whether the screen shows a forming candle. One matching row is evidence that your mapping is plausible. A larger audit also needs the last committed timestamp, the row count and a gap check around the daylight-saving transition or exchange outage.
