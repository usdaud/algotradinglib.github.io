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
worked_example: {"title": "Nine SMA settings on the same BTC/USD history", "columns": ["Fast / slow", "Fills", "Return at 0.10% fee, %", "Return at 0.25% fee, %", "Base drawdown, %", "Final BTC"]}
---

One setting tops the report while its two neighbors lose money. That is a good reason to check for [overfitting](../../pedia/o/overfitting.md) with nearby values and then rerun the rule on a [later window](../../pedia/w/walk_forward_analysis.md).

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

## Run a nine-cell grid on closed daily candles

Use the fixed Kraken BTC/USD sample. All rows start evaluating fills at the 41st candle, after every slow average has sufficient history. At each bar's open, compare two SMAs computed through the **preceding close**. When fast is above slow, go long using available cash including the fee. Otherwise remain in cash or sell the entire position. At the final close mark any remaining BTC at its closing price. The table lists that inventory so the return can be interpreted without assuming a liquidation fee.

{% include editorial_example.html %}

The 15/40 row returns 9.55% in the baseline, but changing the slow period to 30 gives −0.64%. One extra detail helps explain the contrast. The shifted setting logs four fills instead of two and therefore holds BTC over a different set of dates. Compare the fill dates before interpreting 15/40 as a stable choice.

### Read the return beside two other quantities

Commission rates apply per fill and vary by scenario. The number of fills can differ across settings because small changes in the averages alter crossing dates. Compare each base return with its higher-cost version and its daily close-to-close drawdown. A high row whose neighboring choices produce very different trajectories calls for a trade-level comparison.

[Download the Python check](../../../assets/downloads/editorial/parameter-sensitivity-backtest.py) · [Sample daily candles (CSV)](../../../assets/downloads/editorial/kraken-daily-sample.csv)

This short period is a shared sample for calculation checks. Reuse the same first eligible bar for all combinations and compare fills on the same price file before changing the search region. For an out-of-sample test, freeze the setting before its next evaluation window.

## Inspect what the winning cell traded

A promising parameter cell may have caught a single gap. Look at the dates and positions behind its score. Suppose one setting makes 8% from two trades, and its neighbors make 5% over twelve trades with similar drawdown. Find which trades the neighbors share and which one appears only at the peak. Exclude the largest winning trade once as a diagnostic and re-read the local neighborhood. Record the diagnostic alongside the original result.

Add another dimension cautiously. A fast window of 20 may look good with one slow period and fail when the slow period changes slightly. Fix costs and the sample before expanding the grid. Save turnover, trade count and the longest drawdown next to the objective. If the good zone vanishes after a small cost increase, investigate trading frequency before searching for another winning cell.

### Replay the decision to select a parameter

Write down the objective and the dates that were available at selection. Use that rule to pick a parameter on a second earlier segment, keeping the following segment aside until the choice is frozen. Compare both the exact setting and the broader region that contains it. Repeat the workflow with identical settings but a different market regime. A broadly adequate region can be useful even when no individual cell wins on every fold.

When you share the result, include the chosen period, the reason neighboring settings were rejected or retained, and the range of results over contiguous forward periods. The next reader can check whether “robust” meant similar raw P&L or merely the same strategy behavior in a meaningful part of the grid.
