---
layout: editorial_article
lang: en
permalink: /en/articles/walk-forward-testing/
title: "Walk-forward tests with rolling windows"
description: "Train, validate and test in chronological folds while controlling leakage between market periods."
author: gromo-zeka
topic: backtesting
editorial_order: 4
reviewed: "2026-12-03"
---

Mark the day you would have picked a setting. Draw a line there and keep all subsequent outcomes on the other side. That is the useful starting point for [walk-forward testing](../../pedia/w/walk_forward_analysis.md) and checking how much a promising result depends on [overfitting](../../pedia/o/overfitting.md).

A walk-forward test repeats the sequence of training on available history, choosing parameters on a later validation window and running the frozen choice on the next test window. Decide the window lengths and selection score before inspecting test results.

| Fold | Training | Validation | Test |
| --- | --- | --- | --- |
| 1 | Jan–Jun 2024 | Jul–Sep 2024 | Oct–Dec 2024 |
| 2 | Apr–Sep 2024 | Oct–Dec 2024 | Jan–Mar 2025 |

At the second decision date the previous test period is historical and can be used by the predetermined procedure. When you use the combined results to change the procedure itself, reserve another untouched period as a final check. Concatenate only test-window results with nonoverlapping dates.

## Inspect each split boundary

If a target uses the next five bars, end training early enough that those future observations stay inside the training block. Apply the same idea to validation. Fit any scaler or missing-data model on training data only. Price history before a test window may warm the frozen indicators if it was already available.

Define position handling at the boundary. A continuous simulation carries positions and transaction costs through each transition, while an independently reset fold should count that reset in its interpretation. Record the chosen parameters, trade count, costs and drawdown per fold to see which regime drives the result. [TimeSeriesSplit and its gap parameter](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html) · [Detect look-ahead bias](/en/articles/detect-look-ahead-bias/).

## Follow two labels across the boundary

In one fold, training ends at bar 9 and validation starts at bar 10. The label for bar 7 uses the move through bar 9, so it is available by the end of training. The label for bar 8 needs the close of bar 10. Leave it out of training and record why. This tiny example is often enough to find a leak in a much larger split.

The frozen model can still issue four predictions during the four-bar test. With a two-bar target and a rule that outcomes must finish within that block, only the first two can be scored. Keep the later predictions in the signal log and leave them out of that metric.

When a rolling or expanding window moves forward, older observations become available for training. Before picking a setting, wait until the outcomes used in its validation score have had time to occur.

## Three rebalances with an honest closing date

Imagine a strategy trained with January through March observations and deployed for April. At the end of April it is updated with February through April and set forward for May. Before the June update, build the next window from March through May. For each run keep the time the model froze, training rows, chosen inputs, and the first trade it was allowed to place.

If the label uses returns over five trading days, the last few observations from March generally need extra care. An observation in the last week can resolve only in April. The March fit needs labels that were actually available when it had to run. Place the boundaries on a calendar with weekends and holidays, then read the label end time, not just the start date.

### Keep the handoff in the performance record

One model may finish April holding a position. Decide in advance whether the May model inherits it, rebalances at its first decision, or liquidates in accordance with an explicit transition rule. Include any crossing costs and check that fills do not disappear between folds. For comparison, keep the same starting cash path when compounding the out-of-sample returns. Treat separately any experiment that starts every fold flat.

An expanding fit keeps more distant regimes and can stabilize estimates. A rolling fit responds sooner to changing conditions and may throw away rare older examples. Compare the rebalance dates, turnover and performance by full forward segment, then inspect the trades during the first few days of each new model. If most apparent skill comes from one transition, read the inputs and fills at that boundary before concluding that adaptation works.

## Save the choices that were made at each update

Alongside the model version, keep the exact parameter candidates and why the chosen setting won on that date. Later folds may select a different region because data availability or transaction costs changed. Keep the per-fold decision log so the backtest can show when and why adaptations actually occurred.

If you compare the adaptive model with a fixed strategy, give the fixed baseline the same forward dates, fees and transition accounting. A fixed rule is a way to measure the added value of adaptation. When the adaptive curve leads, look at whether the lead came from selection quality, differences in risk, or extra transactions around the model change.
