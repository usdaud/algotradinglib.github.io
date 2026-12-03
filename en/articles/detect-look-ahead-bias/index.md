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
worked_example: {"title": "Full-history and as-of decisions", "columns": ["Bar index", "Trailing mean", "Trailing signal", "Centered mean, full run", "Centered signal, full run", "Centered mean as of close"], "equation": "\\begin{gathered}T_t=\\frac{P_{t-2}+P_{t-1}+P_t}{3}\\\\C_t=\\frac{P_{t-1}+P_t+P_{t+1}}{3}\\end{gathered}", "expression": "Trailing average uses only closes ≤ t. Centered average includes the close at t + 1.", "chart": [1, 3], "chart_title": "Trailing and centered averages in the full-history run", "chart_type": "line"}
---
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

{% include editorial_example.html %}

### Re-run each checkpoint with only the available prefix

The trailing value survives the cut at the decision close. The centered value is missing at that same moment because the future price is absent. Compare raw features and final signals in both runs. If features differ but the signal threshold hides it on one date, the input comparison still catches the error.

{% include editorial_example_code.html %}

An exact timestamp matters as much as the row index. When merging multi-source data, cut each source by its observed publication or arrival time before running the prefix check. Include deliberate future shocks alongside ordinary samples.
