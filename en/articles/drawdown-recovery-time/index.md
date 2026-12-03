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
worked_example: {"title": "Two completed spells and one open drawdown", "columns": ["Peak mark", "Trough mark", "Recovery mark", "Intervals since peak", "Trough to recovery", "Depth, %"], "equation": "\\begin{gathered}T_{\\mathrm{peak}}=t_{\\mathrm{recover}}-t_{\\mathrm{peak}}\\\\ T_{\\mathrm{trough}}=t_{\\mathrm{recover}}-t_{\\mathrm{trough}}\\end{gathered}", "expression": "Recovery duration = recovery index minus peak or trough index. An open spell has no recovery index."}
---
Recovering from a drawdown means regaining the earlier equity high. State whether the duration runs from the peak or from the trough. Specify whether you count observations, elapsed time or trading sessions.

## Trace one completed episode

The chart starts with 100, 120, 90, 105 and 130. The peak before the decline is observation 2, the trough is 3 and recovery occurs at 5. Peak-to-recovery takes 3 periods, and trough-to-recovery takes 2. At observation 4 the ongoing episode has lasted 2 periods and its final length is unknown.

{% include formula_chart.html id="equity-drawdown" %}

Move the slider to point 4 and then to 5. The calculator treats reaching the previous peak as recovery. When equity repeats an equal high before the decline it uses the most recent high. “Longest completed recovery” counts from that high and only considers episodes that finished within the selected sample.

If a real history ends underwater, report this as an open episode with the elapsed time so far. For comparisons across assets or strategies, keep time units consistent and report both severity and duration. A shallow loss that persists for months differs from a deeper loss that recovers in days. [Calculate the maximum drawdown](/en/articles/maximum-drawdown-equity/).

## Measure a plateau, an exact recovery and an open spell

The synthetic path has 14 evenly spaced equity marks. It reaches 120 twice before the first decline, then touches 120 again at mark 6. Use the more recent equal high at mark 3 as the start, and count the return to the same value as recovery. The script also tracks the lowest mark within each spell. Trough-to-recovery is shorter by the time that elapsed on the way down.

{% include editorial_example.html %}

### Keep durations still in progress distinct

The final spell starts from 135 at mark 11. It reaches 121 at mark 13 and finishes the sample at 128, with three intervals elapsed and no recovery date. The table shows those three intervals and leaves trough-to-recovery blank. Treating mark 14 as a recovery would add a fictitious completed episode to the statistics.

{% include editorial_example_code.html %}

When your clock uses dates or intraday times, preserve the actual timestamps and subtract them using the chosen unit. If you also report the mean duration of completed episodes, report the open episodes and their observed lengths alongside it.
