---
layout: editorial_article
lang: en
permalink: /en/articles/wilder-vs-cutler-rsi/
title: "Wilder RSI vs Cutler RSI on the same candles"
description: "Compare recursively smoothed RSI with a finite-window variant and walk through a hand calculation."
author: gromo-zeka
topic: indicators
editorial_order: 3
reviewed: "2026-12-03"
---

Put the cursor just after one steep red candle. Both lines are versions of [RSI](../../pedia/r/relative_strength_index_%28rsi%29.md). Watch the move age out of Cutler’s [simple-average window](../../pedia/s/simple_moving_average_%28sma%29.md) and see how Wilder’s line responds on those same dates.

Both variants put gains and losses on a 0–100 scale. Wilder’s RSI smooths positive and negative changes recursively using weight `1/n`. Cutler’s variant uses simple averages of gains and losses over the last `n` changes. The result in each case can be written as `100 × average gain / (average gain + average loss)`. The Cutler plot uses 50 for a window with no changes. [Wilder RSI formula in TradingView](https://www.tradingview.com/support/solutions/43000502338-relative-strength-index-rsi/)

{% include indicator_chart.html id="RsiSmoothingComparison" %}

## Trace the effect of one down bar

Suppose the changes are +2, −1, +2 and the period is 3. Both methods can start from an RSI of 80 with average gain 4/3 and loss 1/3. After a change of −3, Cutler’s window becomes −1, +2, −3 and returns 33.33. Wilder’s smoothed gain becomes 8/9 and the loss becomes 11/9, giving about 42.11.

On the graph, compare period 14 and 28 around a sudden price move. Check the date when the move falls out of Cutler’s window. Wilder’s result can still reflect it through the previous smoothed value. When exporting RSI for test data, store the smoothing and initialization conventions next to the period.

See [how StochRSI uses RSI as its input](/en/articles/stochrsi-lookback-7-14-28/).

## Three quiet candles after a shock

Use period 3 and start with three changes: +2, +1 and −3. There are three units of gains and three of losses, so both variants seed at 50. Then append three unchanged candles. When +2 drops out of Cutler's window, it reads 25. When +1 drops out as well, the only remaining move is −3 and Cutler reads 0. When the −3 expires the window is completely flat. The chart above uses 50 for that case. Other implementations can leave it undefined or make a different choice.

Wilder multiplies both averages by two-thirds on every unchanged candle. That keeps their ratio fixed in this example, even though both absolute values get smaller. Its displayed RSI stays at 50 until the next nonzero move. The same flat price stretch therefore produces a step down and reset in one line and no move in the other.

### Warm-up affects what you can reproduce

Compare two exports with the same first visible date. Ask how many prices were loaded before that date. Cutler should agree once the entire lookback comes from the common segment, assuming both exports handle missing and unchanged candles alike. Wilder's initial value can still matter after the first shared window, because earlier gains and losses are in both running averages. Give the smoothing more shared history and compare the change in the difference.

You can do that with the chart: pick a date well after a sudden sell-off, then compare the two lines on the day the largest decline leaves the finite window. Use period 14 and repeat at 28. Mark separately the large market move and the later window exit. That second mark can create a threshold crossing even when the candle itself is quiet.

If you are writing or comparing an alert, keep a small set of reference candles: initial warm-up, all gains, all losses, a flat window and a gap. A flat period needs a well-defined rule, and a gap may require a decision about how to handle a missing close. Save the price field and time convention with the output. Cutler is straightforward to recompute from a short export. Wilder gives a smoother memory of recent shocks, and matching a third-party series may require the earlier history and its starting convention.

## Decide what a threshold crossing means in your data

For a rule at 30, record the earlier completed reading and current reading. A move from 29 to 31 is a crossing on both series if the readings match. If Wilder is at 31 and Cutler is at 24 because a positive candle has just expired, each version is acting on a different memory. Preserve the version in the alert name. That makes a change of indicator settings visible when reviewing months of saved signals.

Check one long series of tiny same-direction moves and another with bigger alternating changes. Gains and losses both enter the denominator, so a high RSI can persist with rather small increments if losses are smaller. The absolute amount of price movement is easier to see with the closes and a range measure alongside the RSI panel. A test that records both prevents “strong oscillator reading” from silently replacing a different requirement about price size.
