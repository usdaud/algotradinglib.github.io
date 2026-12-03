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
worked_example: {"title": "Inventory and fees through a cancellation race", "columns": ["Event", "Confirmed fill quantity", "Live remainder", "Weighted fill price", "Cumulative fees", "Missing fill quantity"], "equation": "\\begin{gathered}Q=\\sum_i q_i,\\quad \\bar p=\\frac{\\sum_i q_ip_i}{Q}\\\\C=\\sum_i q_ip_i+\\sum_i f_i\\end{gathered}", "expression": "Weighted price = sum(q × price) / executed quantity. Cash used includes fees.", "chart": [1, 2], "chart_title": "Confirmed inventory and live remainder", "chart_type": "line"}
---
An acknowledgement says the exchange accepted a request. Each fill changes inventory. Maintain an order record with requested size, settled fills and current venue status. A cancelled remainder can coexist with earlier fills.

## Follow an order for ten units

The first fill is 4 at 100 and the second is 3 at 101. Cumulative executed size is 7 and weighted price is `(4 × 100 + 3 × 101) / 7 = 100.4286`. The remaining 3 then cancel. The inventory change is 7, and the final record contains 7 executed and 3 cancelled. Store commissions by fill and currency.

Use the venue’s stable execution identity to deduplicate updates. If you receive both a last-fill quantity and a cumulative quantity, count the new fill once and reconcile the cumulative total. Example fields in Binance’s `executionReport` distinguish the last execution quantity and accumulated quantity. [Binance user data stream](https://developers.binance.com/en/docs/products/spot/user-data-stream)

## Test races and reconnects

Play back fill A, fill B, duplicate B, then a cancellation acknowledgement. The inventory total should stay at 7. Play the sequence again with a fill arriving during cancellation and verify that the remaining amount reconciles to the final status. After reconnect, fetch any missing fills and compare total executed quantity before allowing another action on the order.

See [how to prevent duplicate order submissions](/en/articles/prevent-duplicate-orders/).

## Reconcile a late execution after the cancel report

The synthetic order requests ten units. Fills A and B execute four at 100 and three at 101. A repeated B arrives with the same execution ID. The cancel report says total executed quantity is eight. At that point the local fills account for seven, so there is one unit of missing execution detail and no live remainder. Fill C arrives later with one at 102. All fees are in the quote currency.

{% include editorial_example.html %}

### Close the gap before trusting inventory

After A and B the volume-weighted price is 100.4286 and fees total 0.703. After C, confirmed inventory is eight, weighted price is 100.625 and fees total 0.805. Two units were cancelled, and the total cash used is 805.805. The cancel report carried the summary, while the late fill supplied the price and fee of the eighth unit. The fixture checks both the duplicate and missing-fill case.

{% include editorial_example_code.html %}

If a venue publishes only cumulative quantity, retain the separately reconciled totals and fetch individual fills whenever the two views diverge. In a production ledger also detect execution IDs that repeat with conflicting quantities or fees.
