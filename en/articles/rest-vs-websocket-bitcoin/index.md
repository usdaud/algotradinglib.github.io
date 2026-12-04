---
layout: editorial_article
lang: en
permalink: /en/articles/rest-vs-websocket-bitcoin/
title: "REST vs WebSocket for Bitcoin market data"
description: "Read a Kraken BTC/USD snapshot, subscribe to ticker updates and compare delivery semantics."
author: gromo-zeka
topic: execution
editorial_order: 1
reviewed: "2026-12-03"
software_screens: [{"key": "kraken_pro", "product": "Kraken Pro"}]
---

Try polling through a busy minute, then put the results beside the event stream. That is an easy way to compare two routes through a [trading API](../../pedia/a/api_trading.md) for [live market data](../../pedia/r/real-time_market_data.md).

A REST ticker is a useful snapshot when a process starts or a visitor opens a page. A WebSocket subscription delivers changes while the connection stays open. Use the same venue, pair and price fields when testing them.

## Where to try the workflow

### Kraken Pro

Kraken Pro provides a market workspace with charts, trade prints and an order book. The public market API gives a second view of the exchange data if you need to keep a reproducible record.

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** It's practical to see the book and tape together and to tie changes to the exact pair. Kraken documents how its pair names and market data responses are represented.

**Limitations.** Fee tier, region, precision rules and API history limits need checking for the exact pair. A top level for a small size says little about the average price of a larger order.

**Try it.** Open BTC/USD, record top bid and ask along with their sizes, then snapshot enough further levels for a hypothetical 0.1 BTC. Note the timestamp and calculate the size-weighted average separately. [Documentation](https://support.kraken.com/articles/kraken-pro-trading-interface-guide)

## Start with these public requests

Read the [Kraken BTC/USD REST ticker](https://api.kraken.com/0/public/Ticker?pair=XBTUSD). The first entry in `c` is the last closed trade price. For WebSocket v2, connect to `wss://ws.kraken.com/v2` and send the following subscription.

```json
{"method":"subscribe","params":{"channel":"ticker","symbol":["BTC/USD"],"event_trigger":"trades"}}
```

Record the acknowledgement and the stream’s `last` field. Kraken uses a different symbol spelling across these API versions. Align both outputs to the internal symbol `BTC/USD`. REST yields a point sample, while the stream can report interim changes. The ticker aggregates fields, so use the trade channel with its identifiers when counting individual trades. [REST ticker reference](https://docs.kraken.com/api-reference/market-data/get-ticker-information) · [WebSocket v2 ticker](https://docs.kraken.com/exchange/api-reference/spot-websocket-v2/ticker)

## Choose a meaningful measurement

In a short study, poll REST at an interval within published limits and observe the WebSocket concurrently. Save the time and field of every response. If two trades occur between polls, the next REST read may show only the later price. The difference in sample counts reflects delivery, snapshot semantics and batching. Measure request round trips and time until the first subscription update separately.

Use REST for a bounded read and implement freshness, reconnect and reconciliation for a continuously consumed stream. [WebSocket recovery guide](/en/articles/websocket-reconnect/).

## Compare snapshot coverage against a full event log

This controlled replay contains seven invented trades with locally observed arrival times. The model polls the last-trade state every 500 milliseconds over the same clock. At a poll it knows the latest trade available at that moment. If two events share a timestamp, this example applies the lower trade ID first. It assigns no network delay to the poll, so the experiment isolates what periodic snapshots can lose even in an ideal transport.

### Separate an old snapshot from a new event

The stream observes seven trades. The polls expose four distinct IDs and skip three trades. At both 1,500 and 2,000 ms, the snapshot shows ID 106. It is 70 ms old on the first read and 570 ms old on the second. Count distinct events and stale repeats separately if you are estimating update coverage. One poll returning a value does not imply one intervening trade.

When repeating on a public feed, use IDs from the trade channel rather than price changes to track repeats. Choose separate measurements for sampling coverage, server response time and staleness at the point of decision.

## Design a recording another reader can audit

Pick a fixed observation interval and keep public responses from both routes without replacing a prior row. On a poll record when it started and finished, its status, and the quote returned. From the stream record subscription acknowledgement, exchange event time if provided, local receive time and the available identifier. The two logs can be compared with a common local clock.

Imagine two trades priced at 60,001 within one poll interval, both the same size. A price-change counter sees no change after the first one. A trade channel with distinct IDs sees two different executions. If a ticker batches changes, its message count can differ from the transactional stream too. Decide whether you are counting distinct trades, quote changes, or payloads before calculating any percentage.

### Use snapshots to restart the display

For a visitor who opens a page for a quick price check, the simplicity of one request can be worth more than gap-free event delivery. Show the age when available and let a live subscription take over if the page remains open. If the connection returns after an outage, mark the last picture stale, read or subscribe for fresh state as documented, and avoid replaying old updates over the new snapshot. A strategy depending on exact order-book sequencing needs the feed's synchronization mechanism. A last-trade snapshot cannot reconstruct trades that happened between polls.
