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
worked_example: {"title": "Arrival log replayed at 500 ms polling intervals", "columns": ["Poll, ms", "Last trade ID", "Last price, USD", "New stream trades", "Trades missed by polling", "Snapshot age, ms"], "equation": "\\begin{gathered}j(t)=\\max\\{i:r_i\\leq t\\}\\\\\\mathrm{age}(t)=t-r_{j(t)}\\end{gathered}", "expression": "At poll t take the last trade received by t. Its snapshot age equals poll time − trade arrival time.", "chart": [3, 4], "chart_title": "New arrivals and those invisible to polling", "chart_type": "line"}
---
A REST ticker is a useful snapshot when a process starts or a visitor opens a page. A WebSocket subscription delivers changes while the connection stays open. Use the same venue, pair and price fields when testing them.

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

This controlled replay contains seven invented trades with locally observed arrival times. The model polls the last-trade state every 500 milliseconds over the same clock. At a poll it knows the latest trade available at that moment. If two events share a timestamp, the fixture breaks the tie by increasing ID. It assigns no network delay to the poll, so the experiment isolates what periodic snapshots can lose even in an ideal transport.

{% include editorial_example.html %}

### Separate an old snapshot from a new event

The stream observes seven trades. The polls expose four distinct IDs and skip three trades. At both 1,500 and 2,000 ms, the snapshot shows ID 106. It is 70 ms old on the first read and 570 ms old on the second. Count distinct events and stale repeats separately if you are estimating update coverage. One poll returning a value does not imply one intervening trade.

{% include editorial_example_code.html %}

When repeating on a public feed, use IDs from the trade channel rather than price changes to track repeats. Choose separate measurements for sampling coverage, server response time and staleness at the point of decision.
