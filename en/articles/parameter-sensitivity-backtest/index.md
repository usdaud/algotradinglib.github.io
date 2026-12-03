---
layout: editorial_article
lang: en
permalink: /en/articles/parameter-sensitivity-backtest/
title: "Test whether strategy parameters are stable"
description: "Use a neighborhood of settings, trading costs and a frozen validation procedure to spot fragile peaks."
author: gromo-zeka
topic: backtesting
editorial_order: 5
reviewed: "2026-12-03"
---
A parameter search can produce a high result at one point even when nearby settings are weak. Examine a neighborhood using the same data, fill rules and fee assumptions. Save trade count, turnover and drawdown alongside the objective.

## Read a small example grid

These are synthetic net returns for a moving-average experiment.

| Fast period / Slow period | 30 | 40 | 50 |
| --- | --- | --- | --- |
| 10 | 1.0% | 0.7% | 1.1% |
| 15 | 0.9% | 8.9% | 0.8% |
| 20 | 1.1% | 1.0% | 0.9% |

At 15/40, inspect the fills contributing the extra return. Try shifting the start date, adding cost, and removing the largest winner as a diagnostic. Compare the peak with the median of its neighbors. A broad region with similar return, costs and drawdown may be easier to maintain.

## Keep the tuning record

Store grid boundaries, input snapshot and the metric used for selection. Narrowing the grid after seeing test results makes that period part of development. Report the original evaluation and run the frozen choice on a fresh chronological window. [Walk-forward testing](/en/articles/walk-forward-testing/) · [Stress fees and slippage](/en/articles/backtesting-fees-and-slippage/).
