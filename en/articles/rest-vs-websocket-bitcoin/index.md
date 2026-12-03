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
