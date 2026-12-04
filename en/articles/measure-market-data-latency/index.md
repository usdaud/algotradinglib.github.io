---
layout: editorial_article
lang: en
permalink: /en/articles/measure-market-data-latency/
title: "Measure market-data latency and coverage"
description: "Design a timestamped observation run that distinguishes delay, local queue time and missing events."
author: gromo-zeka
topic: market-data
editorial_order: 6
reviewed: "2026-12-03"
worked_example: {"title": "A small delay sample with a dropped event", "columns": ["Sequence", "Apparent age (ms)", "Local queue (ms)"]}
---

Your dashboard shows a delay spike. Check when the venue stamped the [market data](../../pedia/r/real-time_market_data.md) and when your receiver processed it. Keeping those two measurements separate helps localize the [latency](../../pedia/l/latency_measurement.md) before you blame the route.

Pick one venue, product, channel and observation window. Record exchange event time when documented, local UTC receive time and a local monotonic receive timestamp. Calibrate the local clock and retain its measured uncertainty. A difference across two clocks includes the true delay and their offset.

## Split the measurements

| Measurement | Formula or check |
| --- | --- |
| Apparent event delay | local UTC receive time minus exchange event time |
| Decoder or queue delay | handler monotonic timestamp minus socket-read monotonic timestamp |
| Coverage | expected versus observed IDs or verified sequence range when the protocol provides one |
| Availability | time with a valid connection and usable reconciled state divided by planned run time |

For example, an event time of 12:00:00.100 UTC and receipt at 12:00:00.145 suggests 45 ms. If the clock offset estimate is uncertain by 4 ms, record that uncertainty. Measure p50 and p95 along with sample count, rejected timestamps, gaps and reconnect durations. Otherwise skipped outages can make the delay distribution look better.

Repeat the run in the same location and time window when comparing two implementations. Keep REST round-trip latency separate from WebSocket event age. Both can help, but they answer different operational questions. [Trade time versus receive time](/en/articles/trade-event-vs-receive-time/) · [REST and WebSocket comparison](/en/articles/rest-vs-websocket-bitcoin/).

## Reproduce the difference between a slow event and a missing event

The sample expects sequences 1 through 8. The age for seven arrivals is 8, 12, 11, 250, 14, 18 and 20 ms. Sequence 4 is missing and has no measured age. Using the nearest-rank percentile, p50 is 14 ms and p95 is 250 ms. The p95 of the local queue is 37 ms. Coverage is 7/8 or 87.5%. For only seven measured events the 95th percentile is the largest, so show sample count when comparing runs.

If you discard the high-latency event, p95 on the remaining six becomes 20 ms, which looks much better but leaves out an actual period of poor service. Mark the point and investigate local queueing, timestamps or an upstream stall. Keep the long event in the series while reporting the missing one via coverage.

{% include editorial_example.html %}

### Locate the source of delay

Compute client queue time from two monotonic stamps on your host. Compute apparent age from exchange and receive UTC stamps and store your clock-offset estimate. A negative apparent age can signal incompatible clock fields or clock drift. It is a diagnostic, not evidence of negative network time. Review pre-parser arrival times, ack time and heartbeat continuity. When you switch from polling to streaming, measure end-to-end availability and sequence gaps separately.

Run the example with the slow observation removed and note how much the reported percentile changes. A longer run should report both the observation window and any lost intervals. [Trade time versus receive time](/en/articles/trade-event-vs-receive-time/).

## A clean average can hide a stuck consumer

Capture the time close to socket receipt and again after parsing. Suppose three messages arrive within 10 ms of release. The consumer handles two immediately but the third waits 400 ms behind disk writes. An external network check can still look good. The strategy saw the third event almost half a second later. Add processing time and queue depth to the event record so the slow segment is visible.

Percentiles need context. Report sample size, time window, missing or rejected events, and whether each measurement is about a trade or a heartbeat. A few hundred updates from one quiet pair say little about performance during a burst. Use a second run with the same source and a controlled higher workload. If the receive-to-process tail increases while request round trips stay steady, look at local buffering, parsing or logging.

### When the clock is the problem

A clock mismatch can produce messages that appear to arrive before they were published. Record synchronization evidence and compare durations inside the process using a monotonic clock. Keep UTC timestamps for cross-system comparisons and reason about their uncertainty. A remote timestamp may describe a match, market publication or another engine action. Read the vendor's definition before naming a column “network latency.”

Finally, decide what the strategy sees when one message is too old. The dashboard can continue to show the last known price with an age label. A strategy may pause until it has a recent quote and valid sequence. Keeping rejected samples in the audit makes it possible to distinguish a feed with genuine recent observations from a quiet interval in which little was safe to use.
