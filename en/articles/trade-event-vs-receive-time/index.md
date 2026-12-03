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
worked_example: {"title": "Two versions of each one-second candle", "columns": ["As of, ms", "Bucket start, UTC", "Open", "High", "Low", "Close", "Volume"], "equation": "\\begin{gathered}b=\\left\\lfloor\\frac{t_{\\mathrm{event}}}{1000}\\right\\rfloor\\\\\\mathcal{T}_b(T)=\\{i:\\ b_i=b,\\ t_{\\mathrm{recv},i}\\le T\\}\\end{gathered}", "expression": "Bucket by event time. At decision time T, include only trades received by T."}
---
An exchange timestamp describes a documented event, such as when a trade happened. Local receive time describes when the client could first consume it. Store both. Include a monotonic receive offset or sequence for a faithful replay when the system clock changes.

## Inspect two merged observations

| Trade ID | Venue event UTC | Client receive UTC |
| --- | --- | --- |
| 101 | 12:00:00.120 | 12:00:00.205 |
| 102 | 12:00:00.140 | 12:00:00.172 |

This synthetic example can arise when observations from separate sources are merged. Trade 101 precedes 102 in market time and arrives later at the consumer. A historical candle groups by the venue event time. A latency-aware simulation exposes trade 101 to the strategy at 12:00:00.205.

For each channel, record the timestamp’s meaning, precision and source. Equal timestamps need a documented tie-breaker or an explicit tie policy. Trade identifiers can help when available and valid for the comparison. [Kraken trade channel fields](https://docs.kraken.com/exchange/api-reference/spot-websocket-v2/trade)

When late information revises a recorded candle, store the revision’s own availability time. This preserves what was known before and after the update. [Measure feed delay and coverage](/en/articles/measure-market-data-latency/).

## Revise a candle without granting the strategy hindsight

The synthetic stream starts at 12:00:00 UTC. A trade at event offset 990 ms arrives at 1,080 ms, while the next event at 1,005 ms arrives earlier, at 1,030 ms. Assign a candle by event time and use the receipt time as a visibility filter. At 1,050 ms the earlier bucket shows close 100 and volume 1. At 1,150 ms the same bucket has close 102 and volume 3. The late observation had a 90 ms delay and belongs to the prior bucket.

{% include editorial_example.html %}

### Store the revision as a separate fact

Keep the first result as a version available before the late trade, then append the updated result with its own availability time. A historical chart can show the latest candle version. A latency-aware replay needs to use the version known at the chosen decision time. The following bucket has its own evolution and is not affected by the prior bucket’s revision.

{% include editorial_example_code.html %}

For feeds with equal timestamps, the code orders trade IDs numerically as a fixture rule. Review the documented sequence rules for the chosen feed before using that order in a production reconstruction.
