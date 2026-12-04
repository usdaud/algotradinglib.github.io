---
layout: editorial_article
lang: en
permalink: /en/articles/sma-vs-ema/
title: "SMA vs EMA on the same price chart"
description: "Compare equal-length simple and exponential moving averages and see where their responses differ."
author: gromo-zeka
topic: indicators
editorial_order: 2
reviewed: "2026-12-03"
---

Find a price jump and compare the two lines immediately after it. The [simple moving average](../../pedia/s/simple_moving_average_%28sma%29.md) spreads the change evenly across its window. The [exponential moving average](../../pedia/e/exponential_moving_average_%28ema%29.md) reacts sooner at the same period.

SMA averages the last `n` closes with equal weights. EMA updates its previous value using `EMA = previous EMA + 2/(n+1) × (close − previous EMA)`. A new close contributes more immediately to the EMA. Its influence then decays at each step.

{% include indicator_chart.html id="SmaEmaComparison" %}

## Check a four-candle example

Take closes 10, 10, 10, 16 and use period 3. Both lines begin at 10 on the third candle if the EMA starts with those three closes’ mean. On the fourth candle SMA is 12. The EMA adds half of the 6-unit move from its previous value and reads 13.

Set the chart to period 20 and hover over a sharp move and a sideways interval. Compare the difference at the same date. Then move to 50 and repeat. A long quiet interval can leave the lines close together, while a large recent move changes the weighting effect.

When checking another implementation, record the input field, EMA initialization and first reported timestamp. A first-price EMA and an SMA-seeded EMA can disagree near the start even if both use the same multiplier. [Exponential moving average reference](https://www.tradingview.com/support/solutions/43000592270-exponential-moving-average/)

Compare with [the two EMA periods used in MACD](/en/articles/macd-periods/).

## One price jump, two different histories

Keep the three-bar settings and extend the example to six closes: 10, 10, 10, 16, 16, 16. After the jump the last three SMA readings are 12, 14 and 16. The EMA reads 13, 14.50 and 15.25. The EMA picks up more of the first move, then approaches the new level gradually; by candle six, the SMA has already forgotten every close at 10. “Faster” depends on which part of the response you care about.

Now replace the last two closes with 10 and 10. The SMA stays at 12 throughout candles four to six because the single 16 is still in its window. At candle seven, another close at 10 removes it and the average jumps to 10. The EMA slips from 13 to 11.50 and 10.75, then to 10.375. A strategy that treats a flat line as a quiet market would read these paths differently.

### Rehearse an alert during a reversal

On the chart above, pick a move that retraces within a few bars. Save the cursor time and the values of price and the two averages on the last candle before the retracement. Compare both crossings on finished candles, then move one candle to the right. You can record four dates: the upward and downward crossings for each average. This offers more evidence than looking only at the first entry.

When price whips around the averages, the faster response can make the alert earlier and create extra triggers. A smoother series can reduce those triggers and enter later after a genuine shift. That trade-off is easiest to check across a quiet week and a trending week under the same rule. Count triggers in each period and then check the size and duration of the moves that followed. Confirm bar-close behavior separately if you need to automate the signal.

A data correction can affect two implementations differently. Replacing one candle changes only the affected finite SMA windows. With EMA it changes the state from that candle forward, with a gradually shrinking effect. Replay from an earlier stable value after any correction. If two charts are still visibly apart long after their warm-up, check the data source and whether prices include adjustments for splits or distributions.

## Comparing a crossover through a restart

Suppose the alert process starts at lunch and loads only the last 20 closes for a 20-period EMA. A chart that has been running for months may carry a slightly different starting average on the same timestamp. A marginal threshold can make that small difference decisive. Check the warm-up by running the same day's decision once with twenty bars behind it and once with a much longer prefix. Save the first date on which both versions are comfortably on the same side of the line.

If you want to keep state across a restart, an EMA needs the last finalized value and the most recent candle key. An SMA needs its remaining finite window, or its sum and the values that will expire. Replay the last closed candle once before the next new bar. The saved price and indicator should remain at the same timestamp until that next bar arrives.
