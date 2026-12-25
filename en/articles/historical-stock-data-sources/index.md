---
layout: editorial_article
lang: en
permalink: /en/articles/historical-stock-data-sources/
title: "Best historical stock data sources for US backtests"
description: "Compare Alpha Vantage, StockCharts, QuantConnect and Databento. A 100-day IBM price check shows which fields to trust for returns, splits and fills."
author: gromo-zeka
topic: market-data
editorial_order: 8
reviewed: "2026-12-25"
editorial_thumbnail: /assets/images/editorial-thumbnails/candle-history.webp
software_screens: [{"key": "stockcharts", "product": "StockCharts SharpCharts"}, {"key": "quantconnect", "product": "QuantConnect", "index": 1}]
---

Two files from the same provider. The same 100 trading days for IBM. Compare the four daily prices as text and **every single row looks different**. Compare closing prices as numbers and all 100 match. Switch just one field to adjusted close and 69 dates differ again.

All three results came from a pair of public Alpha Vantage samples. They tell us more about choosing historical stock data than a count of the years available. Before buying a subscription, pick a question your [backtest](../../pedia/b/backtesting.md) has to answer.

- **Can I check a daily signal in a spreadsheet?** Start with StockCharts if you already use its charts. Choose Alpha Vantage for a script you can repeat on another ticker.
- **Which stocks could I have bought ten years ago?** Start with QuantConnect's US equities data and security master. A download of today's tickers will omit some of the businesses that disappeared.
- **Could my order have traded at the displayed bid or ask?** Look at Databento's quote and trade records or QuantConnect's separate quote files. A daily high and low leave that question open.

We compared US stocks, the available time intervals, how each source treats corporate actions and what you can do with the data. We ran the two public IBM examples below. For paid products we checked documentation and example screens. We did not test broker executions or feed latency.

## Alpha Vantage for a daily price series you can audit

If you want to test the last few months of a rule, the compact daily response is a useful first sample. The [API documentation](https://www.alphavantage.co/documentation/) describes a rolling 100 observations for `TIME_SERIES_DAILY`. The free key covers that compact request. Full daily history requires a premium key, as does the separate daily adjusted endpoint. A working demo URL does not establish access to a different symbol.

The [daily IBM sample](https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=IBM&apikey=demo) contains the open, high, low, close and volume. The [daily adjusted sample](https://www.alphavantage.co/query?function=TIME_SERIES_DAILY_ADJUSTED&symbol=IBM&apikey=demo) keeps the original prices and adds a separate [adjusted closing price](../../pedia/a/adjusted_closing_price.md), dividend amount and split coefficient. In one file field 5 is volume. In the other it is adjusted close. A parser that reads the fifth value by position would silently put a price in the volume column.

### A check on 100 IBM sessions

We retrieved both samples on December 24, 2026 at 20:43 UTC. The overlapping dates ran from August 4 through December 23. Even after the December 24 early close, that day's row was absent from our copies. Check the latest date in the response before using it as today's signal.

| What we compared | Result for these 100 dates |
| --- | --- |
| Open, high, low and close as four strings | No date matched on all four. For example, `235.1500` and `235.15` spell the same close differently. |
| The same fields as decimal numbers | 99 dates matched exactly. The October 13 low differed by 0.00000000000002 dollars. |
| Raw closing price and share volume, each read by field name | Both matched on all 100 dates. |
| Raw close against adjusted close in the second file | 69 differences. The file recorded dividends on August 10 and November 10 and no splits in this window. |

At four decimal places all the raw price comparisons matched. That was a diagnostic for this sample. Keep the original precision in your archive and set a tolerance appropriate to the instrument. A difference of a few decimal places and a dividend adjustment have very different explanations.

Save the two linked JSON responses as `daily.json` and `daily-adjusted.json` beside this Python script. It prints the two row counts and the number of dates they have in common, then shows any different raw prices. The final count compares close with adjusted close. The samples roll forward, so your counts can change.

```python
from decimal import Decimal
import json
from pathlib import Path

def read_days(path):
    data = json.loads(Path(path).read_text(encoding="utf-8"))
    return data["Time Series (Daily)"]

raw = read_days("daily.json")
adj = read_days("daily-adjusted.json")
dates = sorted(raw.keys() & adj.keys())
fields = ("1. open", "2. high", "3. low", "4. close")

print(len(raw), len(adj), len(dates))
if not dates:
    raise ValueError("No matching dates")

for day in dates:
    for field in fields:
        a = Decimal(raw[day][field])
        b = Decimal(adj[day][field])
        if a != b:
            print(day, field, a, b)

changed = sum(
    Decimal(adj[day]["4. close"]) !=
    Decimal(adj[day]["5. adjusted close"])
    for day in dates
)
print("Adjusted closes that differ", changed)
```

**Why the count changed overnight.** We repeated the download on December 25 at 08:43 UTC. The 100 dates now ran from August 5 to December 24. Raw closes still matched on every date. The last line of the script now showed **68** differences instead of 69. Before debugging a different count, compare the first and last dates in the files. A holiday can be the day you receive a new observation for the previous session.

A practical limitation is how far the data may travel. The [Alpha Vantage terms](https://www.alphavantage.co/terms_of_service/) describe personal, non-commercial use under the standard grant. Check the agreement for your use before building a service for customers. A public link to a demo is useful for reproducing the field check.

## StockCharts for reconciling a chart with a spreadsheet

When a chart and a download disagree, pick a single bar. Find the symbol, bar interval and session date before looking at an indicator. In this example the label reads **XLY (Daily)**. The last close is **205.67**. The blue **224.32** belongs to the 50-day moving average. Reading that second label as a price would send the investigation in the wrong direction.

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

Chart courtesy of [StockCharts.com](https://stockcharts.com/).

Start with a daily chart for `MSFT`, then enter `_MSFT`. [StockCharts explains the underscore](https://help.stockcharts.com/data-and-ticker-symbols/data-availability/price-data-adjustments). The normal chart adjusts for dividends, distributions and splits. The underscore removes the dividend and distribution adjustments. **Both series still account for splits.** This choice is available on [daily and longer charts](https://help.stockcharts.com/learning-more/policies-and-limitations/data-policies). An intraday chart still uses adjusted data.

This distinction is easy to test around [NVIDIA's ten-for-one split](https://s201.q4cdn.com/141608511/files/doc_downloads/2024/06/nvidia-2024-stock-split_faq_investors.pdf). NVIDIA set June 10, 2024 as the first trading day on the new basis. Imagine a pre-split price of $1,200 and a post-split price of $120. One share became ten, keeping the example holding at $1,200. Comparing the two raw prices as if the share count were unchanged would report a 90% loss. A split-adjusted chart can remove that false drop. To reconstruct the original dollar price on an old order ticket, you still need an as-traded series.

For a small watchlist, the [PRO export](https://help.stockcharts.com/data-and-ticker-symbols/data-availability/historical-data/how-do-i-download-data-to-excel) offers daily, weekly and monthly CSV data through Historical Price Data in SharpCharts. Available history [varies by symbol and plan](https://help.stockcharts.com/data-and-ticker-symbols/data-availability/historical-data). Read the [terms for data use](https://help.stockcharts.com/learning-more/policies-and-limitations/terms-of-service) separately from the [rules for reproducing a chart](https://help.stockcharts.com/learning-more/policies-and-limitations/reprint-permission-policies). Permission to show a chart does not by itself give you the right to publish its underlying price file.

## QuantConnect for a portfolio that changes membership

Suppose a strategy holds the smallest 100 stocks in an index each January. A list downloaded today may exclude a company that failed in March of the first year. Even a perfect price series for every remaining stock will leave out that loss. This is [survivorship bias](../../pedia/s/survivorship_bias.md).

The [AlgoSeek US Equities dataset](https://www.quantconnect.com/docs/v2/writing-algorithms/datasets/algoseek/us-equities) on QuantConnect starts in January 1998 and offers tick, second, minute, hourly and daily resolutions. It covers [listed and delisted securities](https://www.quantconnect.com/data/algoseek-us-equities). The [US Equity Security Master](https://www.quantconnect.com/docs/v2/writing-algorithms/datasets/quantconnect/us-equity-security-master) supplies splits, dividends, symbol changes, mergers and delistings. Buying the security master alone leaves you without prices. For local research, check the separate data licenses and the [trade and quote downloads](https://www.quantconnect.com/docs/v2/lean-cli/datasets/quantconnect/us-equity).

There is one more file to find. The history of a company tells you when it traded. To decide whether it qualified for your particular index in January, you still need the index membership as known on that date.

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

In this report the same equity curve summarizes positions in BND, AAPL and SPY. To audit a stock split, leave the curve and look up a single holding around the event. Save the [normalization mode](https://www.quantconnect.com/docs/v2/writing-algorithms/universes/settings), share count, cash movement and price. If a series already incorporates dividends, adding the same payments to returns again will inflate the result. Our [research platform comparison](/en/articles/quantconnect-vs-quantrocket-research/) walks through the loss that goes missing when a company drops out.

## Databento for the minute when an order arrived

Imagine a minute candle with a low of $49.98. Your buy limit was $50.00, but the order arrived 40 seconds into the minute. The low might have traded in the first second. It could also have traded on a venue your order never reached.

The [US Equities Consolidated SIP feed](https://databento.com/docs/datasets/equs-sip) brings together trades and quotes from multiple venues. The `CMBP-1` schema lets you inspect changes at the consolidated best bid and offer. The provider flags an ordering limitation for `TCBBO` on this feed. Its snapshot may differ from the quote immediately before a trade. For an investigation that depends on a few milliseconds, keep the feed, venue and timestamp definition with the result.

The [OHLCV schema](https://databento.com/docs/schemas/ohlcv) offers one-second, one-minute, hourly and daily aggregates. Timestamps mark the start of each interval. Empty intervals with no trades produce no bar, and daily bars use UTC dates. To study a US core session, build the session from finer records and apply the exchange calendar. The [missing-candle guide](/en/articles/find-ohlcv-gaps/) shows how a short trading day changes the expected count.

Plan separately for [corporate actions](https://databento.com/docs/datasets/corporate-actions) and [adjustment factors](https://databento.com/docs/examples/adjustment-factors/applying-adjustment-factors?lang=python). Check the history available for each feed before joining them. Databento's [licensing guide](https://databento.com/blog/introduction-market-data-licensing) also distinguishes internal research from supplying data to others. Check redistribution rights with the provider for the dataset and delivery method you intend to use.

## A short test before paying for more history

Ask for one ordinary session, one [stock split](../../pedia/s/stock_split.md) and one early close. Pick a fourth date when a company changed ticker or left your universe. Try to explain each day from the files you would actually receive.

For a daily return study, you should be able to reconcile the change in the value of the holding with cash distributions. For an order replay, identify the latest quote your strategy could have seen before submitting the order. The [bid-ask spread](../../pedia/b/bid-ask_spread.md) and the [difference between event time and receipt time](/en/articles/trade-event-vs-receive-time/) matter more there than another decade of daily closes.

Keep a note of the data version, last complete session, source timezone, adjustment settings and permitted use. That note is what lets someone repeat the work after the next dividend changes the history on screen.
