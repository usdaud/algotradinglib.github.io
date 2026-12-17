---
layout: editorial_article
lang: en
permalink: /en/articles/partial-fills/
title: "Handle partial fills without double-counting"
description: "Replay five order events in Python. Find a missing fill after cancellation, ignore a duplicate and reconcile inventory, average price and fees."
author: gromo-zeka
topic: execution
editorial_order: 3
reviewed: "2026-12-17"
worked_example: {"title": "The ten-unit buy, event by event", "columns": ["Event", "Recorded units", "Working", "Average price", "Fees", "Missing units"]}
---

The screen says **Canceled**. The position service shows seven units. The final order report says eight traded. A colleague looking at the same screen asks whether to buy the three missing units.

There are two different gaps here. One unit traded but is missing from the local ledger. Two units never traded. Buying three more would take the total to eleven if all three filled. Let’s find the missing execution before deciding what, if anything, is still needed.

## Follow one ten-unit order

We start with no position and place a hypothetical [limit order](../../pedia/l/limit_order.md) to buy ten units at a maximum of 102. All fees in this example are charged in the quote currency at a fictional rate of 0.1%. No other orders touch the account.

**Fill A** buys four at 100. The amount traded is 400 and the fee is 0.40. Six units remain open. **Fill B** buys another three at 101 for 303 plus 0.303 in fees. We now have seven units from two [partial fills](../../pedia/p/partial_fill.md). Their average price before fees is 703 divided by 7, or about **100.4286**.

We request cancellation of the last three. The connection drops. On reconnect the client receives B again, then a final report with a cumulative filled quantity of eight. Only later does it receive **fill C** for one unit at 102. The execution occurred before cancellation took effect.

### Pause the replay at the cancellation report

{% include editorial_example.html %}

Read the row labeled `Cancel` before looking at C. The first quantity counts trades already recorded locally. The zero next to it means no units are still working. The last column shows how much execution detail the local ledger is missing.

The order is already terminal. The position is still being reconciled. Preserve both facts. At this point an [order management system](../../pedia/o/order_management_systems.md) should expose the reported eight to its risk checks, retain the two known fills and look for the missing transaction. An empty list of open orders cannot tell you the price or fee of that third trade.

If the final report had said **seven**, the local ledger would already agree on quantity and three units would be canceled. Keep that version as a second test. It helps catch programs that assume every cancellation has a missing fill.

## What to read from the exchange

A request to cancel can succeed before the order reaches its final state. In the [OKX cancel response](https://www.okx.com/docs-v5/en/#order-book-trading-trade-post-cancel-order), `sCode = 0` acknowledges the request. In this example `Cancel` means the *subsequent terminal report*. The [order details](https://www.okx.com/docs-v5/en/#order-book-trading-trade-get-order-details) distinguish `fillSz`, the latest fill, from `accFillSz`, the total so far.

For a [Binance execution report](https://github.com/binance/binance-spot-api-docs/blob/master/user-data-stream.md), compare the latest quantity `l` with the running total `z`. A trade notification also identifies the trade in `t` and reports commission and its asset in `n` and `N`. A cumulative value of eight after two fills totaling seven tells you to find one more unit. It does not give you a new trade for eight.

A practical record keeps the venue, account, instrument, order ID and execution ID together. Two trades for the same size at the same price can be real. Deduplicating on price and size alone loses one. If the same execution identity arrives with a different quantity, price or fee, preserve both messages and check for a correction. Blindly accepting the first version can hide a reversed or adjusted trade.

## Close the cash ledger

Fill C brings gross purchases to **805**. Divide by the eight units executed to get **100.625** per unit. The three commissions add up to **0.805**. Starting from a quote balance of 1,000 leaves **194.195** after settlement, ignoring any other holds or charges. The position is eight and the canceled remainder is two.

Now change just the fee currency. If the venue takes the same 0.1% out of the purchased asset, eight units still traded, but the account receives **7.992** and spends **805** of the quote asset. An inventory check that expects exactly eight will keep reporting a phantom discrepancy. The [entry cost calculation](/en/articles/compare-exchange-trading-costs/) follows both versions.

## Run the five events locally

The Python example uses only the standard library. Save the file, run `python partial-fills.py` and read the output in the column order shown above. The repeated B must leave every numeric column unchanged. The last column should move from one to zero when C arrives.

{% include editorial_example_code.html %}

### Where this demonstration stops

Here the labels `B` and `B again` deliberately share the first word. The dictionary uses it as a toy trade ID. Its `setdefault` keeps the first version even if a replay contains changed amounts. Try changing the second B’s fee to `0.50`. The numbers still pass. A real importer needs another check. Compare the stored values and flag conflicts before accepting a duplicate.

Also test the opposite discrepancy. If eight units are already in the ledger and a delayed report says seven, a positive-only gap counter displays zero. Keep the signed difference and the event sequence in a real reconciliation. Check the source history before reversing anything.

Finally, restart after B and replay the messages from storage. This in-memory example starts fresh each time. A persistent implementation must still count C exactly once. If the missing event was the initial submission response, use the [separate timeout and retry test](/en/articles/prevent-duplicate-orders/). For the fields available on other venues, see the [four exchange API comparison](/en/articles/best-crypto-exchange-apis/).
