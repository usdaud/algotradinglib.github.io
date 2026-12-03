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
A close-based signal becomes known after the bar closes. A next-open market model fills at the open of the following price bar. To model a close fill credibly, use a signal available before the applicable close-order deadline or label the close convention as a simulation assumption. [Backtrader market order timing](https://www.backtrader.com/docu/order-creation-execution/order-creation-execution/) · [LEAN bar time and availability](https://www.quantconnect.com/docs/v2/writing-algorithms/key-concepts/time-modeling/periods)

## Compare one fill at a time

Assume one buy signal when the close is 100. The next bar opens at 104. Use a fixed later exit at 110 for both experiments and zero fees.

| Fill convention | Entry | Exit | Profit per unit |
| --- | --- | --- | --- |
| Signal-bar close | 100 | 110 | 10 |
| Next open | 104 | 110 | 6 |

The price gap alone accounts for the four-unit difference. An opposite gap can make the next-open fill cheaper. Run both variants on the same signals and log signal time, submission time, fill time and reference price. Drop or separately mark a signal on the last bar when there is no following open.

If a library indexes candles by start time, add the bar interval to get the earliest availability of the close. Check seams between subperiods and whether session breaks or holidays shift the next eligible open. [Repeatable next-open fixture in three Python engines](/en/articles/one-strategy-three-python-engines/).
