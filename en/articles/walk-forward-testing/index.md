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
worked_example: {"title": "Usable two-step labels in three rolling folds", "columns": ["Fold", "Training bars", "Train labels", "Validation bars", "Validation labels", "Test bars", "Test labels"], "equation": "\\begin{gathered}y_i=\\frac{P_{i+h}}{P_i}-1\\\\ a\\leq i,\\quad i+h<b\\qquad\\text{for }[a,b)\\end{gathered}", "expression": "For a half-open block [a, b), retain i if a ≤ i and i + horizon < b."}
---
A walk-forward test repeats the sequence of training on available history, choosing parameters on a later validation window and running the frozen choice on the next test window. Decide the window lengths and selection score before inspecting test results.

| Fold | Training | Validation | Test |
| --- | --- | --- | --- |
| 1 | Jan–Jun 2024 | Jul–Sep 2024 | Oct–Dec 2024 |
| 2 | Apr–Sep 2024 | Oct–Dec 2024 | Jan–Mar 2025 |

At the second decision date the previous test period is historical and can be used by the predetermined procedure. When you use the combined results to change the procedure itself, reserve another untouched period as a final check. Concatenate only test-window results with nonoverlapping dates.

## Inspect each split boundary

If a target uses the next five bars, end training early enough that those future observations stay inside the training block. Apply the same idea to validation. Fit any scaler or missing-data model on training data only. Price history before a test window may warm the frozen indicators if it was already available.

Define position handling at the boundary. A continuous simulation carries positions and transaction costs through each transition, while an independently reset fold should count that reset in its interpretation. Record the chosen parameters, trade count, costs and drawdown per fold to see which regime drives the result. [TimeSeriesSplit and its gap parameter](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html) · [Detect look-ahead bias](/en/articles/detect-look-ahead-bias/).

## Count the usable labels before training

Use 26 synthetic bars indexed from 0. Each fold reserves 10 bars for training, four for validation and four for the test. Move the origin four bars between folds. A label is the return from a bar to two bars later. The label for training bar 7 ends on bar 9 and is valid in fold 1. The label for bar 8 ends on bar 10, when validation has already started. The script keeps only labels whose start and end lie inside the respective block.

{% include editorial_example.html %}

### Keep prediction dates separate from label dates

Each test block still has four dates on which a frozen model could emit a prediction. The two-step target can be scored on two of them per fold when the scoring rule requires the outcome to finish inside that same block. The last two predictions remain visible in a signal log and can be excluded from that metric. The test confirms that prediction dates in the three test blocks are distinct.

{% include editorial_example_code.html %}

An expanding or rolling training window may reuse observations when they become historical. When selecting parameters for a given fold, make the fold's validation metrics available only after every target used to compute them has matured.
