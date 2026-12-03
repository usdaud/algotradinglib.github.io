---
layout: editorial_article
lang: en
permalink: /en/articles/partial-fills/
title: "Handle partial fills without double-counting"
description: "Track fill IDs, cumulative quantity, average price and cancellation state on the order ledger."
author: gromo-zeka
topic: execution
editorial_order: 3
reviewed: "2026-12-03"
---

> The cancel report arrives first. Your bot thinks the order is over. An execution arrives a moment later. Follow this [limit order](../../pedia/l/limit_order.md) through its [partial fills](../../pedia/p/partial_fill.md) and see where the local position can go out of sync.

An acknowledgement says the exchange accepted a request. Each fill changes inventory. Maintain an order record with requested size, settled fills and current venue status. A cancelled remainder can coexist with earlier fills.

## Follow an order for ten units

The first fill is 4 at 100 and the second is 3 at 101. Cumulative executed size is 7 and weighted price is `(4 × 100 + 3 × 101) / 7 = 100.4286`. The remaining 3 then cancel. The inventory change is 7, and the final record contains 7 executed and 3 cancelled. Store commissions by fill and currency.

Use the venue’s stable execution identity to deduplicate updates. If you receive both a last-fill quantity and a cumulative quantity, count the new fill once and reconcile the cumulative total. Example fields in Binance’s `executionReport` distinguish the last execution quantity and accumulated quantity. [Binance user data stream](https://developers.binance.com/en/docs/products/spot/user-data-stream)

## Test races and reconnects

Play back fill A, fill B, duplicate B, then a cancellation acknowledgement. The inventory total should stay at 7. Play the sequence again with a fill arriving during cancellation and verify that the remaining amount reconciles to the final status. After reconnect, fetch any missing fills and compare total executed quantity before allowing another action on the order.

See [how to prevent duplicate order submissions](/en/articles/prevent-duplicate-orders/).

## Read the three messages around the cancel

1. The first two fills bring the position to seven units. A duplicate arrives with the same execution ID and the confirmed size stays at seven.
2. The cancel report says eight units were executed and the order has no live remainder. The report exposes a one-unit gap in the local fills.
3. A late fill supplies the missing execution at 102. The position is now eight units, the average fill price is 100.625 and the total fee is 0.805 in the quote currency.

The final cash outlay is 805.805, and two of the ten requested units were cancelled. When the execution list and cumulative count diverge, record the gap and fetch the individual fills. If an execution ID returns with different quantities or fees, start a reconciliation before making a new decision on the position.
