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
worked_example: {"title": "Nine SMA settings on the same BTC/USD history", "columns": ["Fast / slow", "Fills", "Return at 0.10% fee, %", "Return at 0.25% fee, %", "Base drawdown, %", "Final BTC"], "equation": "\\begin{gathered}I_{t+1}=\\mathbf{1}\\{SMA_{\\mathrm{fast},t}>SMA_{\\mathrm{slow},t}\\}\\\\R=100\\left(\\frac{E_{\\mathrm{end}}}{E_{\\mathrm{start}}}-1\\right)\\end{gathered}", "expression": "After each close, set next-open long state if fast SMA is above slow SMA. Return% = 100 × (end equity / start equity − 1).", "chart": [2, 3], "chart_title": "Net returns across SMA settings and fees", "chart_type": "line", "dataset": true}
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

## Run a nine-cell grid on closed daily candles

Use the fixed Kraken BTC/USD sample. All rows start evaluating fills at the 41st candle, after every slow average has sufficient history. At each bar's open, compare two SMAs computed through the **preceding close**. When fast is above slow, go long using available cash including the fee. Otherwise remain in cash or sell the entire position. At the final close mark any remaining BTC at its closing price. The table lists that inventory so the return can be interpreted without assuming a liquidation fee.

{% include editorial_example.html %}

The 15/40 row returns 9.55% in the baseline, but changing the slow period to 30 gives −0.64%. One extra detail helps explain the contrast. The shifted setting logs four fills instead of two and therefore holds BTC over a different set of dates. Compare the fill dates before interpreting 15/40 as a stable choice.

### Read the return beside two other quantities

Commission rates apply per fill and vary by scenario. The number of fills can differ across settings because small changes in the averages alter crossing dates. Compare each base return with its higher-cost version and its daily close-to-close drawdown. A high row whose neighboring choices produce very different trajectories calls for a trade-level comparison.

{% include editorial_example_code.html %}

This short period is a shared sample for calculation checks. Reuse the same first eligible bar for all combinations and compare fills on the same price file before changing the search region. For an out-of-sample test, freeze the setting before its next evaluation window.
