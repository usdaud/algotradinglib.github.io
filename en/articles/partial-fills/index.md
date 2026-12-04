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

## A single order needs both an order record and a fill ledger

Suppose an order for ten units generates executions of four at 100 and three at 101. Its known cumulative quantity is seven. The average of those executions is 100.4286. Its remaining requested quantity is three until more is executed or the remainder is cancelled. If the network repeats the second execution message, the ledger stays at seven. The commission is also applied once. A status message with cumulative quantity seven is useful for reconciliation, but must not create seven new units.

Now ask what each consumer hears. The position service needs the net seven regardless of the order's label. The screen needs to show three working until the terminal cancellation, after which zero is working and seven remain filled. Cash moves for actual fills and fees. A report can group those executions into one idea while keeping the original fill IDs available.

### Reconnect between two individual fills

Record a fixture with both drop and replay: first fill, disconnect, cancellation request sent earlier, second fill at the venue, terminal status, snapshot after reconnect, then a duplicate. Read both open orders and recent executions. The second fill can have occurred before cancellation even when its message arrives later. Reconcile by ID and terminal filled amount using documented venue semantics.

Review this trace with a single open long and then with a closing sell. Applying fills in the wrong direction, replacing local cumulative quantity with an older snapshot, or losing the final execution can be visible in one direction first. Keep a short expected transition list to accompany changes to the execution code.

## Let completed fills drive risk limits

Start with seven units filled on the original order and an allocator asking to place another entry. The venue says zero is working after a cancellation, while the position service reports seven. The next decision has to account for the seven. Testing only aggregate order status can let a canceled-labeled order hide remaining exposure.

Try a fee deducted in the base asset. The order may show seven units executed while the cash or balance change is slightly smaller after the fee. Save executed quantity, fee asset and position movement as separate fields, and apply the venue's convention at reconciliation. This also makes it easier to compare the terminal's display with the portfolio record.
