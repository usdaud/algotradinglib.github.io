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

## Start with the strategy's intent

One signal to buy one unit should have one stable local record. Store that intent before the first send with the instrument, side, size and time window, along with the client order identifier where the venue accepts one. An HTTP timeout leaves the outcome unknown. The strategy can query the order status or recent executions using the supported identity. A second send with a new identifier turns the same economic decision into a possible second position.

Compare two timeouts that look identical in the application. In the first, the request never reached the broker. In the second, the broker accepted and filled it but the response was interrupted. The visible input to a retry routine is initially the same. Use the permitted order lookup and recent fills to reconcile. If the venue documents weaker identity guarantees or delayed visibility, keep the order unresolved until the policy's confirmation conditions are met.

### Restart while the result is unknown

Stop the process after storing a sent intent and before reading the acknowledgement. On restart, load unresolved intents before new decisions for that instrument. Refresh the order and positions from the venue, then verify that a completed fill produces one position change and one commission entry. Include a case where status is still missing but an execution catches up first.

An explicit cancel-and-replace is another intent with a reference to the original. Changing price or size should follow that flow and preserve the link between the requests. A well-kept record can distinguish a deliberate replacement from a network retry when you need to explain a pair of apparently similar orders.
