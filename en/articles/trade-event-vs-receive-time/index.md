---
layout: editorial_article
lang: en
permalink: /en/articles/trade-event-vs-receive-time/
title: "Trade event time versus receive time"
description: "Keep exchange timestamps and local arrival order for analysis and faithful event replay."
author: gromo-zeka
topic: execution
editorial_order: 6
reviewed: "2026-12-03"
---

A trade belongs to the 12:00 [candle](../../pedia/c/candlestick.md) but reaches the bot well after that bucket closes. Keep both timestamps so you can examine [latency](../../pedia/l/latency_measurement.md) and reconstruct what the strategy actually saw at decision time.

An exchange timestamp describes a documented event, such as when a trade happened. Local receive time describes when the client could first consume it. Store both. Include a monotonic receive offset or sequence for a faithful replay when the system clock changes.

## Inspect two merged observations

| Trade ID | Venue event UTC | Client receive UTC |
| --- | --- | --- |
| 101 | 12:00:00.120 | 12:00:00.205 |
| 102 | 12:00:00.140 | 12:00:00.172 |

This synthetic example can arise when observations from separate sources are merged. Trade 101 precedes 102 in market time and arrives later at the consumer. A historical candle groups by the venue event time. A latency-aware simulation exposes trade 101 to the strategy at 12:00:00.205.

For each channel, record the timestamp’s meaning, precision and source. Equal timestamps need a documented tie-breaker or an explicit tie policy. Trade identifiers can help when available and valid for the comparison. [Kraken trade channel fields](https://docs.kraken.com/exchange/api-reference/spot-websocket-v2/trade)

When late information revises a recorded candle, store the revision’s own availability time. This preserves what was known before and after the update. [Measure feed delay and coverage](/en/articles/measure-market-data-latency/).

## The candle changed after the bot made its decision

At 12:00:00.990 a trade belongs to the earlier bucket. It reaches the bot at 12:00:01.080. The trade with event time 12:00:01.005 arrives sooner, at 12:00:01.030, and goes into the next bucket.

- At 12:00:01.050 the bot sees close 100 and volume 1 in the earlier candle.
- At 12:00:01.150, the same candle shows close 102 and volume 3.

Both versions are valid for their observation times. Keep the first version and append the correction with its own arrival time. That lets you replay the earlier decision with the information the bot actually had. If two trades share an event timestamp, use the order documented by that feed.

## Keep an as-seen candle and a final candle

Picture a trade executed just before 11:00 and received two seconds into the next hour. Research performed after the close can place it in the 10:00 candle by event time. A process deciding at 11:00 did not see it yet. Record both views so you can reproduce the decision and still publish a corrected historical candle.

Give each message an exchange timestamp, receipt timestamp and stable venue ID where available. An idempotent update changes the right candle once. Write the original and revised high, low and close with a version or change time. If that late trade produced the final high, check an alert whose threshold falls between the as-seen and revised high. The replay consuming the as-seen data should reach the same decision as the live process.

### Turn lateness into a deliberate choice

A strategy can wait a short grace period after the boundary to capture normal lateness. That also moves the first possible order price. Test zero delay and a deliberately longer wait on the same event trace, both using the proper execution clock. Different instruments may deserve different settings because an illiquid market and a busy one produce different gaps and arrivals.

When you combine exchanges, record source identity and timestamp precision as well. Two clusters stamped the same millisecond may need deterministic ordering in a replay. Avoid inferring global chronology from local receipt across independent collectors. A useful review preserves what happened at the venue, when your process saw it, and when it acted.

## Figure out when you would have submitted the order

Take a strategy that fires when a one-minute high first reaches 101. The exchange reports a qualifying print at 10:59:59.900. The collector gets it at 11:00:00.150. A replay can assign it to the 10:59 candle and still wait until 11:00:00.150 to make it available to the strategy. If you price the order at the older event time, you have imported an execution opportunity the process did not yet know about.

Add an explicit decision instant and the first eligible order instant to the recording. During review, keep the raw event fields and resulting candle version with them. Compare what happens with two late messages on opposite sides of the threshold. The record helps distinguish a valid update to a past candle from a decision that must be made on the current clock.
