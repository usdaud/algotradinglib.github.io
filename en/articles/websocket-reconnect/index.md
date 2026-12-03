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
worked_example: {"title": "Nine events through disconnect and resynchronization", "columns": ["Step", "Generation", "Event", "Sequence on event", "Applied (1 = yes)", "State after event", "Trusted sequence"], "equation": "\\begin{gathered}g=g_{\\mathrm{active}},\\qquad \\mathrm{state}=\\mathrm{ready}\\\\s_{\\mathrm{incoming}}=s_{\\mathrm{last}}+1\\end{gathered}", "expression": "Accept contiguous deltas only for the active generation after a compatible snapshot."}
---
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

{% include editorial_example.html %}

### Separate the live socket from valid state

After skipping 112, the connection may still be open and receiving messages. Sequence 114 is rejected anyway, because the missing update could have changed any part of the book. A fresh snapshot at 115 restores it. Keep the generation, event type, applied flag and trusted sequence together in the trace. If recovery appears to stall, they show whether the local reader was waiting for the subscription or a state reset.

{% include editorial_example_code.html %}

The example implements one consecutive sequence policy. For a channel reporting ranges, revisions or checksums, use its documented compatibility and reset rules. Persist the same generation boundary around subscriber callbacks.
