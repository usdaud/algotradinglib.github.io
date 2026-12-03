---
layout: editorial_article
lang: en
permalink: /en/articles/rebuild-order-book/
title: "Rebuild an order book from a snapshot and updates"
description: "Apply absolute level changes in order and validate the book before exposing it to a strategy."
author: gromo-zeka
topic: market-data
editorial_order: 5
reviewed: "2026-12-03"
worked_example: {"title": "What readers can see at each book transition", "columns": ["Sequence", "Best bid", "Best ask", "Best bid size", "Action"], "equation": "\\begin{gathered}s_{\\mathrm{next}}=s_{\\mathrm{last}}+1\\\\q(p)=0\\quad\\Longrightarrow\\quad p\\notin\\mathcal B\\end{gathered}", "expression": "For this sequence fixture, accept the next consecutive update. Absolute zero quantity deletes the level.", "chart": [1, 2], "chart_title": "Best prices across updates and resynchronization", "chart_type": "line"}
---
An L2 snapshot gives quantities aggregated by price. Incremental messages update later levels. The meaning of a quantity, update order and resynchronization procedure come from the venue protocol. In Kraken WebSocket v2, a quantity of zero removes a level. The subscriber trims each side to the requested depth and can verify the checksum over the top ten levels. [Kraken book checksum guide](https://docs.kraken.com/exchange/guides/websockets/book-checksum-v2)

## Reproduce a small update by hand

Start with bids `100 × 3` and `99 × 2` and asks `101 × 1` and `102 × 4`. Apply bid `100 × 0` and ask `101 × 2` with absolute quantities. The best bid becomes 99 with size 2, and the best ask remains 101 with size 2. Adding the new quantity to the old would give an incorrect ask size of 3.

Keep bids sorted descending and asks ascending. Process all levels in one message before publishing an updated book. Preserve decimal precision for prices and quantities, especially if the checksum depends on their textual digits.

## Reject an unsynchronized book

Use the specified sequence or checksum to detect a missed update. Mark the book unavailable after a gap and obtain a new snapshot using the venue’s synchronization procedure. In a recorded test, drop one frame and verify that no stale intermediate book is emitted after integrity fails. [Binance local book procedure](https://developers.binance.com/en/docs/products/spot/websocket-streams#how-to-manage-a-local-order-book-correctly) · [Reconnect and resynchronize a feed](/en/articles/websocket-reconnect/).

## Replay a missing update

Start from an L2 snapshot at sequence 100. Bid size is 2 at price 100 and 1 at price 99; asks start at price 101. Update 101 replaces the price-100 bid with zero and removes the level, so 99 becomes the best bid. Update 102 adds price 100 back with size 4. On a duplicate copy of 102 the size must still be 4. Then the feed jumps to 104. This fictional protocol expects consecutive message IDs, so stop exporting a best bid and ask until you obtain snapshot 105.

A sequence rule and a checksum serve different purposes. When coming from a real service, implement the exact snapshot/update join and integrity procedure in its documentation. Binance depth updates use ranges of IDs in their documented procedure. Kraken WebSocket v2 documents an order-book checksum, maintained after applying all levels of a message. The example here isolates a single-sequence gap, independent of a venue.

{% include editorial_example.html %}

### Add a determinism check to your parser

Replay the same snapshot and updates through two consumers and compare the sorted levels after each accepted event. Test a size replacement, deletion of an absent level, duplicate update, and a missing message. Remove a frame from the middle and verify that between the invalid event and a new snapshot, the quote consumer cannot see a seemingly valid top of book. A missing depth row should remain missing in backtest inputs as well. [Kraken checksum procedure](https://docs.kraken.com/exchange/guides/websockets/book-checksum-v2)

{% include editorial_example_code.html %}

Try restoring update 103 and assert that the 104 event can now be processed. In production apply new updates only after a coherent snapshot and compatible stream sequence have been established. [Reconnect a market feed](/en/articles/websocket-reconnect/).
