---
layout: editorial_article
lang: en
permalink: /en/articles/websocket-reconnect/
title: "Restore WebSocket subscriptions after a disconnect"
description: "Separate socket connection, subscription acknowledgement, state synchronization and readiness."
author: gromo-zeka
topic: execution
editorial_order: 2
reviewed: "2026-12-03"
worked_example: {}
---

The socket reconnects and prints “connected”, but the local [order book](../../pedia/o/order_book.md) still has a gap. The bot can use [live market data](../../pedia/r/real-time_market_data.md) for decisions again after its subscriptions and trusted book state have been restored.

A reconnect restores transport first. Before consuming events again, restore subscriptions and rebuild usable state. Keep distinct states for connecting, subscribed, synchronizing and ready.

## Replay a disconnect in the middle of an update

Imagine the last verified book update was 105, then the connection drops. If the next session begins with a fresh snapshot at 110, initialize from that snapshot and apply compatible later updates in the prescribed order. Discard saved entries after integrity becomes uncertain. A live private order channel can also miss fills, so reconcile open orders and recent executions before marking the private state ready.

1. Detect disconnect and silence using heartbeat and timeout rules for the venue.
2. Retry with capped backoff and jitter. Keep at most one active reconnect loop and respect the venue’s connection policy.
3. Reissue desired subscriptions and wait for acknowledgements. Reject callbacks from the superseded connection.
4. Follow the channel’s snapshot or resume procedure and only then release updated state.

Test silence, socket close and a stalled acknowledgement separately. An open socket can still lack data. Record the time from losing valid state to recovering it, and keep the strategy informed during the gap. [Kraken reconnection guide](https://docs.kraken.com/exchange/guides/websockets/reconnection) · [Rebuild an order book](/en/articles/rebuild-order-book/).

## Replay two distinct failure modes

This fixture uses a hypothetical venue with consecutive delta numbers and full snapshots. Generation 1 was ready at sequence 105. After it disconnects, generation 2 rejects a callback from the old connection and a delta that arrived before the subscription was acknowledged. It accepts the snapshot at 110 and applies 111. The deliberate jump to 113 then puts it back into a state that requires a snapshot.

### Separate the live socket from valid state

After skipping 112, the connection may still be open and receiving messages. Sequence 114 is rejected anyway, because the missing update could have changed any part of the book. A fresh snapshot at 115 restores it. Keep the generation, event type, applied flag and trusted sequence together in the trace. If recovery appears to stall, they show whether the local reader was waiting for the subscription or a state reset.

{% include editorial_example_code.html %}

The example implements one consecutive sequence policy. For a channel reporting ranges, revisions or checksums, use its documented compatibility and reset rules. Persist the same generation boundary around subscriber callbacks.

## Rehearse a short outage with something in flight

Assume your spot book is valid at sequence 40 and one quote is working. The socket drops before 41. A new connection can acknowledge a subscription while the book is still unusable. During that interval keep publishing an explicit stale state, or pause the component that depends on the book. Buffer or acquire fresh data according to the exchange's synchronization rules. Save the first verified sequence after recovery.

Then reconcile working orders through the proper account view. The quote may have filled while the market stream was down. Refresh positions and orders independent of the depth connection before allowing the strategy to quote again. Record how duplicate messages are rejected after the order feed catches up. A clean chart after reconnect does not show that the account state is current.

### Compare an outage with an apparently healthy socket

In a second drill, keep the connection open but stop normal updates. A heartbeat can show that the socket is alive while the symbol's data has become stale. Define what counts as expected inactivity for that pair and measure age and sequence where applicable. If you have to reconnect repeatedly, use bounded backoff consistent with venue limits, and record when recovery first made data valid.

Read the run as a timeline with disconnected, subscribed and usable timestamps. A long delay after subscription suggests snapshot or reconciliation work. Repeated disconnects before subscription suggest transport or service limits. On every path, record when a fresh decision became lawful under the application's data rule.

## Test the first publish after recovery

When the first valid book arrives, replay a consumer that was mid-calculation when the connection dropped. It may have a pending signal or a cached midpoint. Check the next outbound decision carries the restored snapshot's time and sequence. If the previous signal expired during the outage, store the reason it was dropped rather than silently reissuing it.

Re-run the drill on more than one symbol. A reconnect can succeed for the active market and leave a slower subscription waiting for an acknowledgement or initial data. Record recovery per subscription, especially if a strategy compares two instruments. Its first usable cross-market input depends on both being ready.
