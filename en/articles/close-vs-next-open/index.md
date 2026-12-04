---
layout: editorial_article
lang: en
permalink: /en/articles/close-vs-next-open/
title: "Backtest fills at the close or next open"
description: "Use the same signal and see how four units of price gap change a hypothetical trade."
author: gromo-zeka
topic: backtesting
editorial_order: 2
reviewed: "2026-12-03"
---

The signal is known at the close, then the market opens at a different price. Checking the first possible [market order](../../pedia/m/market_order.md) fill is a quick way to catch [look-ahead bias](../../pedia/l/look-ahead_bias.md) built into the simulation clock.

A close-based signal becomes known after the bar closes. A next-open market model fills at the open of the following price bar. To model a close fill credibly, use a signal available before the applicable close-order deadline or label the close convention as a simulation assumption. [Backtrader market order timing](https://www.backtrader.com/docu/order-creation-execution/order-creation-execution/) · [LEAN bar time and availability](https://www.quantconnect.com/docs/v2/writing-algorithms/key-concepts/time-modeling/periods)

## Compare one fill at a time

Assume one buy signal when the close is 100. The next bar opens at 104. Use a fixed later exit at 110 for both experiments and zero fees.

| Fill convention | Entry | Exit | Profit per unit |
| --- | --- | --- | --- |
| Signal-bar close | 100 | 110 | 10 |
| Next open | 104 | 110 | 6 |

The price gap alone accounts for the four-unit difference. An opposite gap can make the next-open fill cheaper. Run both variants on the same signals and log signal time, submission time, fill time and reference price. Drop or separately mark a signal on the last bar when there is no following open.

If a library indexes candles by start time, add the bar interval to get the earliest availability of the close. Check seams between subperiods and whether session breaks or holidays shift the next eligible open. [Repeatable next-open fixture in three Python engines](/en/articles/one-strategy-three-python-engines/).

## Test both sides of a timing change

Take eight sample candles and two long trades of one unit each. On the first trade, the entry gaps from 100 to 104 and the exit from 110 to 109. On the second, the entry gaps from 102 to 99 and the exit from 108 to 110. Transaction fees are zero so the entire difference is attributable to fill timing.

### Read the gap with its side

The first trade loses five units of profit to the timing change. The second gains five and gives the same total across both conventions. The average difference is zero and individual fills are still materially different. For a strategy that sizes by account balance, order and timing can also alter the quantity in a later trade. Compare individual fills, sequences and the equity path in addition to the final total.

A buy signal on the last close returns no fill under the next-open convention. Let your backtest report that explicit state. Carrying forward the last known price would create a fill absent from the input.

## Follow an overnight gap through the ledger

Suppose a long signal appears when the daily close becomes final at 100. The next session opens at 104 and the eventual exit is at 109. Buying at 100 gives nine points before costs. Buying at 104 gives five. A short entry would experience the same price move in the opposite direction. Keep the individual gaps and sides available so a few unusual opens do not get lost inside a net average.

A closing-auction order is another workflow. An order submitted before the auction deadline can be eligible for the closing print while using only the information available at submission. A rule that needs that day's official close first has a different timeline. Write down the session end, data availability, order deadline and first executable price. This becomes important on half-days and when a data export labels a daily bar with midnight.

### Change the ending of the sample

Remove the last session from the example so that the final signal has no next open. The backtest should have an outstanding decision with no fill at that spot. Add a following holiday and confirm the next eligible session is the exchange's next open. If the output still shows an immediate trade, inspect the series shift and session calendar before drawing conclusions about the strategy.

One useful report shows both fill models for the same decisions and lists the dates producing the largest execution differences. Inspect those bars for earnings, a currency mismatch or a corporate action. If a split caused the difference, reconcile how the price and units were transformed before treating it as a real gap. An executable time rule makes the backtest less flattering in some samples and gives you a result you can follow after the next signal.
