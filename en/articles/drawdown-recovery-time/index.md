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

## Start at a high-water mark, then look for the same level

Take equity 100, 120, 96, 108, 120, 122 at successive daily closes. The first decline starts after the 120 peak. The trough at 96 is 20% below it. Equity reaches 120 again on the fifth close, three daily intervals after the peak and two after the trough. The sixth close is the first new high. Either recovery rule can be useful, as long as you state whether equality is enough before counting time under water.

Placing a time scale under the curve changes how it reads. The highest point on Friday and the trough on Monday are three calendar days apart, and one return interval apart in a daily exchange sample. A crypto daily sample includes the weekend. Report units beside the duration and make a deliberate choice about weekends, holidays and missing rows.

### Add the drawdown that is still running

Append 105 and 111 after 122. The next drawdown is below its old high at the end of the file. It has a duration so far and an unknown recovery time. Report it as open. If you average only completed episodes, show the number still open and how long each has lasted. The average can look better when the longest wait has simply not finished.

For portfolio review, put depth and time side by side. A quick 20% drop and recovery can have the same deepest loss as an episode below the peak for months. Decide whether the review concerns current exposure, investor patience, or the ability to resume the strategy. Each use may call for a different duration view alongside the same equity path.

## Two accounts can recover on different clocks

A trader might pause at minus 10% while the strategy history assumes it kept trading. The research line can reach its old high while the paused account stays flat. Mark actual cash movements and time in market on both paths. If you review a strategy's behavior, use its return series. If you review the account owner's experience, explain when the strategy was paused and how you treat contributions and withdrawals.

On a long sample, label each episode with its peak, trough, recovery, depth and whether it is open. Sort once by depth and once by duration. Find the top episode that appears in one view and not near the top in the other. The dates make the difference concrete, and the reason may be a gradual recovery after a shallow loss.
