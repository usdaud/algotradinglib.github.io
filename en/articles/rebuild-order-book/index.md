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
worked_example: {"title": "What readers can see at each book transition", "columns": ["Sequence", "Best bid", "Best ask", "Best bid size", "Action"]}
---

Think of a snapshot as a photograph of the [order book](../../pedia/o/order_book.md). Each update changes one or more levels. Missing a single deletion can leave a price in your [market depth](../../pedia/m/market_depth.md) that disappeared from the venue seconds ago.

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

## Compare state at the sequence boundary

Build a tiny fixture with bids at 99 and 98 and asks at 101 and 102. Save a snapshot at sequence 20. Let 21 replace the size at 101, 22 remove that level, and 23 add an ask at 100. After 21 the best ask is still 101. After 22 it is 102. After 23 it is 100. Verify the sequence of best asks as well as final state. A parser that loses an intermediate update can still happen to land on the correct last price.

Then deliver 23 before 22. For an exchange whose protocol requires contiguous updates, your locally published state must remain at the last known valid point or be marked unavailable until reconciliation. Use that venue's documented overlap rule when updates describe ranges rather than individual sequence numbers. If a checksum is provided, exercise it too. A match on the best bid and ask can miss a corrupted deeper level.

### Keep order-book rows separate from trades

A price level removed by a depth update says its displayed quantity changed. The book alone has not told you the reason. To study executions, keep the trade channel in a separate timeline with its own identity and clocks. Correlate them within a documented tolerance when needed. Compare expected sizes and ordering at several depths and after at least one reconnect. Retain raw messages so the same fixture can be rerun when the exchange changes an update format or your snapshot logic changes.
