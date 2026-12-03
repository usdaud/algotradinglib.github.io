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
