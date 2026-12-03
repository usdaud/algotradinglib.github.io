---
layout: editorial_article
lang: en
permalink: /en/articles/prevent-duplicate-orders/
title: "Prevent duplicate orders after request timeouts"
description: "Persist an order intent and reconcile ambiguous submissions before sending another request."
author: gromo-zeka
topic: execution
editorial_order: 5
reviewed: "2026-12-03"
---

A request times out with no acknowledgement. Open the venue’s recent orders and executions before deciding how to retry. A [partial fill](../../pedia/p/partial_fill.md) can be the first evidence your [order manager](../../pedia/o/order_management_systems_%28oms%29.md) gets that the original request made it through.

A timed-out submission can have an unknown outcome. The exchange may have accepted an order even though the client saw no response. Persist the intent and its client order identifier before the call. Tie the intent to the account, venue, instrument and direction.

## Replay the lost acknowledgement

Suppose the client sends a buy with client ID `paper-1042`. The exchange accepts and fills it just as the response is lost. The client should record an ambiguous state and consult the order status and fills. A second submission using a fresh ID can buy another unit. Even repeated use of a client ID depends on the venue’s documented uniqueness scope, which may cover only currently open orders.

Use one process or transactional claim for each pending intent. Record the terminal outcome once, with the exchange’s order ID when known. On restart load unapplied outcomes and reconcile them before retrying. Treat temporarily missing query results as uncertain and follow the venue’s rules for any safe retry. [Binance timeouts and execution status](https://developers.binance.com/en/docs/products/spot/rest-api) · [Kraken client order identifiers](https://docs.kraken.com/exchange/guides/general/clordid)

Test an ambiguous response after both an accepted resting order and an immediate fill. In both cases the ledger should represent one intended order and the actual executed inventory. [Process partial fills](/en/articles/partial-fills/).

## Reproduce a timeout after the venue already filled the order

Use SQLite for the internal intent and a Python dictionary as a fake venue. First reserve a stable key and client ID. Claim the record with a conditional update from `new` to `submitting`, then commit before attempting the simulated submission. The venue fills one unit and the response is lost. On timeout, the ledger records `unknown`. A second worker using the same conditional update affects zero rows, so no second submission occurs.

### Reconcile the unknown outcome by identity

The fixture finds the original fill via the stored client ID, and the ledger ends in `filled` with one position unit. Without the guard, a retry with a freshly generated client ID could produce another one-unit order. The table distinguishes local state from observed venue executions. This makes it possible to test an unresolved operation even when the strategy process cannot see the result immediately.

[Download the Python check](../../../assets/downloads/editorial/prevent-duplicate-orders.py)

The in-memory database stands in for a durable database on restart. Production recovery should inspect both `submitting` and `unknown` after a crash. A status query that returns no match can itself be delayed. Only schedule another submission when the documented venue policy and reconciliation provide enough evidence to do so.
