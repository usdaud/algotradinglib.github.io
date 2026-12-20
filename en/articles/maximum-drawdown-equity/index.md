---
layout: editorial_article
lang: en
permalink: /en/articles/maximum-drawdown-equity/
title: "Maximum drawdown from an equity curve"
description: "Compute a running peak, mark the deepest decline and change the example equity curve."
author: gromo-zeka
topic: risk
editorial_order: 1
reviewed: "2026-12-03"
---

Find the peak and trough on the equity curve before you quote a [maximum drawdown](../../pedia/m/maximum_drawdown_%28mdd%29.md). This makes the headline number usable for [risk management](../../pedia/r/risk_management.md), because you can go back to the positions and prices that produced it.

For each equity value, find the highest observed equity up to that date. The signed drawdown is `100 × (equity / running peak − 1)`. The maximum drawdown is the magnitude of the most negative point. Use marked-to-market equity at regular timestamps and define how deposits and withdrawals are treated. [Drawdown measures in the MetaTrader testing report](https://www.metatrader5.com/en/terminal/help/algotrading/testing_report)

## Check a five-point path

| Observation | Equity | Running peak | Drawdown |
| --- | --- | --- | --- |
| 1 | 100 | 100 | 0% |
| 2 | 120 | 120 | 0% |
| 3 | 90 | 120 | −25% |
| 4 | 105 | 120 | −12.5% |
| 5 | 130 | 130 | 0% |

The maximum drawdown is 25%. The last point is at a new high and its current drawdown is zero. Move the observation slider to 3 and 5, then edit the third equity value and compare the peak and maximum decline.

{% include formula_chart.html id="equity-drawdown" %}

A daily equity curve measures declines at daily marks. Intraday monitoring can observe a deeper trough. As a check, record the observation frequency along with the measured peak and trough dates. Use [drawdown recovery time](/en/articles/drawdown-recovery-time/) to describe how long the account stayed below its peak.

If you also compare risk-adjusted performance, keep the same valuation schedule. In the [daily and weekly Sharpe example](/en/articles/sharpe-ratio-sampling-interval/) the two reports agree on the total loss and give different estimates of risk per period.

## Find the exact peak and trough on market history

Imagine allocating 1,000 USD to BTC at the Kraken sample's first close on 2 August 2026. The example holds those units at every daily close through 29 November and ignores fees. The running peak grows when equity makes a high. Its value and date are carried forward through all lower closes. Each row reports both to make the denominator independently checkable.

### A bounce and a recovery are different events

The largest close-to-close drawdown was **32.089%**, from the observed peak on 21 September to the trough on 20 November. The last close remained **30.764% below** the earlier peak. The underwater chart shows that the account bounced from the trough and stayed below the high. The dates are selected from the same 120 closes used to draw the figure.

The account starts from the first marked value in this sample. An earlier high omitted from the file could change the denominator, peak date and every subsequent drawdown. Keep enough history to support the period and peak convention you intend to report.

## A month-end report will miss an intramonth low

Suppose daily equity reaches 110, falls to 88 midway through the month, then closes the month at 107. The decline from 110 to 88 is 20%. A sample containing only 110 and 107 would show about 2.73% for that pair of endpoints. The dashboard must state the sampling level. A daily result is useful for daily observations and can miss a deeper intraday low as well.

Use mark-to-market equity if you want to include unrealized positions. A realized-only curve stays flat while an unclosed position loses value. Compare the two around the same date and save the pricing source. If you hold an asset in a different currency, use a valuation rate available at that observation. A funding transfer changes raw account equity and should be identified before you attribute the move to trading performance.

### Check the running peak rather than the last close

With 100, 120, 108 and 114, the percentage off the high is still 5% at the last point. The last observation is up from the previous day, so a daily loss metric tells a different story. When your report lists a maximum drawdown, keep its peak date, trough date and the data frequency, and link a recovery date only if one is present.

The running-high method responds to a new peak as it occurs. For comparing similar strategies, use the same opportunity to establish peaks: identical dates, valuation frequency, treatment of external cash flows and fees. Otherwise a finer record can seem worse simply because it reveals a path that the coarse series omits.

## A contribution can move the apparent peak

Consider an account that goes from 100 to 90 by trading and receives a deposit of 20. Raw equity becomes 110, above its previous high. Its trading return is still down 10% at that point. If you are studying strategy return, construct an equity index with flows accounted for at their actual times. If you are reviewing the cash balance, keep the deposit visible so readers know why the peak moved.

Pick one trade that spans the reported trough. Check whether the valuation marked it during the decline or saw only the final closed trade. The mark-to-market result is generally closer to the experience of carrying that exposure. An independent ledger for cash, holdings and marks can establish which component produced the low.
