---
layout: editorial_article
lang: en
permalink: /en/articles/drawdown-recovery-time/
title: "Measure the time to recover from a drawdown"
description: "Distinguish peak-to-recovery, trough-to-recovery and an episode still open at the end."
author: gromo-zeka
topic: risk
editorial_order: 2
reviewed: "2026-12-03"
---

Two accounts are back at their old highs. One dipped deeper and came back in a week, while the other stayed underwater for months. The depth of a [drawdown](../../pedia/d/drawdown.md) and the [maximum drawdown](../../pedia/m/maximum_drawdown_%28mdd%29.md) statistic describe losses. Use the two dates on the equity curve to see how long recovery took.

Recovering from a drawdown means regaining the earlier equity high. State whether the duration runs from the peak or from the trough. Specify whether you count observations, elapsed time or trading sessions.

## Trace one completed episode

The chart starts with 100, 120, 90, 105 and 130. The peak before the decline is observation 2, the trough is 3 and recovery occurs at 5. Peak-to-recovery takes 3 periods, and trough-to-recovery takes 2. At observation 4 the ongoing episode has lasted 2 periods and its final length is unknown.

{% include formula_chart.html id="equity-drawdown" %}

Move the slider to point 4 and then to 5. The calculator treats reaching the previous peak as recovery. When equity repeats an equal high before the decline it uses the most recent high. “Longest completed recovery” counts from that high and only considers episodes that finished within the selected sample.

If a real history ends underwater, report this as an open episode with the elapsed time so far. For comparisons across assets or strategies, keep time units consistent and report both severity and duration. A shallow loss that persists for months differs from a deeper loss that recovers in days. [Calculate the maximum drawdown](/en/articles/maximum-drawdown-equity/).

## What if the curve ends below its old high?

At point 11 the account reaches 135. It falls to 121 and ends the sample at 128. Record three observed intervals since the peak and leave the recovery date open. The eventual trough-to-recovery duration remains unknown.

A return to exactly the former high counts as recovery. When the equity stood at 120 on two consecutive marks before a decline, start at the later 120. For a report in days or minutes, keep the timestamps rather than treating each spacing on the chart as an equal interval. List any ongoing episodes alongside the completed recoveries so the report shows how long the capital has already been underwater.
