---
layout: editorial_article
lang: en
permalink: /en/articles/detect-look-ahead-bias/
title: "Detect look-ahead bias in a backtest"
description: "Run a truncated-history check and verify when market data, labels and external features become available."
author: gromo-zeka
topic: backtesting
editorial_order: 6
reviewed: "2026-12-03"
worked_example: {}
---

Cover up every bar after a decision and rerun that one line of the [backtest](../../pedia/b/backtesting.md). If the decision moves, you have narrowed the search for [look-ahead bias](../../pedia/l/look-ahead_bias.md) to the information arriving after that date.

Look-ahead bias occurs when a historical decision consumes information that would arrive later. Frequent sources include the same bar’s future high, centered windows, a future-shifted column and fundamentals joined by period end instead of publication time.

## Run the same decision with less data

Pick a decision time and produce the signal from the full input. Cut every input to what was available at that time, rerun and compare the signal at the same clock. Repeat at ordinary bars, around session boundaries and on release dates.

```text
for decision_time in checkpoints:
    available = data[data.available_at <= decision_time]
    assert signal_at(full_run, decision_time) == signal_at(run(available), decision_time)
```

For example, a 30-minute bar labelled 12:00 may not close until 12:30. A 12:10 decision cannot depend on that bar’s final range. A release can carry a period date in March and a published timestamp in May. Use the latter to join it to a historical decision.

## Separate labels and decisions

Future returns can be target labels for training. Keep them out of live features and cut samples whose target horizon crosses a training boundary. Fit transformations on each training window and apply the frozen versions forward. When a check fails, trace the earliest diverging input, then record its event and availability times.

[LEAN on time and bar periods](https://www.quantconnect.com/docs/v2/writing-algorithms/key-concepts/time-modeling/periods) · [Chronological walk-forward splits](/en/articles/walk-forward-testing/)

## Make the leak obvious with one future shock

Test closes of 100, 101, 102, 150, 110, 109 and 111. The rule signals 1 if the close is above its average and 0 otherwise. At index 2 the trailing average over 100, 101 and 102 is 101, so the rule signals 1. In a full historical array the centered average also uses 150 from the next bar and reaches 117.67. That rule incorrectly appears to have signaled 0 before the shock occurred.

### Re-run each checkpoint with only the available prefix

The trailing value survives the cut at the decision close. The centered value is missing at that same moment because the future price is absent. Compare raw features and final signals in both runs. If features differ but the signal threshold hides it on one date, the input comparison still catches the error.

{% include editorial_example_code.html %}

An exact timestamp matters as much as the row index. When merging multi-source data, cut each source by its observed publication or arrival time before running the prefix check. Include deliberate future shocks alongside ordinary samples.

## Recreate what was actually on the desk

An earnings number has a period end and a publication date. The March quarter could end March 31 and the statement could arrive May 9. A decision at the start of April cannot see that statement. Joining on period end alone gives the strategy more information than the researcher had. Put the statement's availability timestamp and instrument identifier in the test. If it arrives after the close, the next eligible decision point may be tomorrow.

Corporate actions and universe lists have the same issue. Suppose a business appears in a membership file from June but financial history goes back to January. A selection rule on a January date should see the dated eligible set then. Retain a removed symbol in the historical sample and verify its last held return. A test can pass with two correct prices and still be biased by which symbols those prices came from.

### Try to make yesterday's result change

Freeze one decision and run it again against a version of the dataset with later values removed. Now append an implausibly large price shock several days after that date. The frozen input summary, chosen symbols and submitted orders should stay the same. Make the comparison field by field. If only a normalized column changed, look for full-sample scaling. If only the symbol list changed, look at where the universe was loaded.

At a fold boundary, check labels with an outcome interval. A label spanning the boundary can supply tomorrow's outcomes to a model fitted today. Keep the label end and data release time with each sample. An as-of replay takes more work than one global join, and makes it possible to explain exactly what the strategy could know at any given observation.
