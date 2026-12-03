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
