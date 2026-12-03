---
layout: editorial_article
lang: en
permalink: /en/articles/algo-trading-platforms-by-market/
title: "Algorithmic trading platforms by market"
description: "Shortlist a platform for crypto, equities or broker FX and validate data and execution before migrating."
author: gromo-zeka
topic: platforms
editorial_order: 5
reviewed: "2026-12-03"
worked_example: {"title": "Which evaluation criteria change the shortlist?", "columns": ["Candidate", "Reproducibility", "Execution", "Operations", "Research score", "Execution score"], "equation": "\\begin{gathered}S=w_R R+w_E E+w_O O\\\\w_R+w_E+w_O=1\\end{gathered}", "expression": "Weighted score = reproducibility × its weight + execution fidelity × its weight + ease of operation × its weight.", "chart": [4, 5], "chart_title": "Scores under two research priorities", "chart_type": "line"}
---
Start the shortlist with the market and event type you need. A daily equity strategy, a crypto order-book strategy and a broker FX robot have different requirements. The examples below give a starting point for a small, comparable test.

| Market and task | Starting point | First thing to verify |
| --- | --- | --- |
| Crypto with quote and trade events | NautilusTrader or a venue-specific client | Market-data adapter, instrument type and replay of your required event data |
| Equities or ETFs with daily signals | LEAN or a Python engine plus a dataset | Exchange sessions, corporate actions and price adjustment policy |
| Broker FX and CFD automation | MetaTrader 5 or cTrader | Broker symbol, minimum lot, tick history and account type |
| Research on a local fixed dataset | Backtrader, Backtesting.py or vectorbt | Known next-open test case, fees and reproducible environment |

[Event-driven backtesting in NautilusTrader](https://nautilustrader.io/docs/latest/concepts/backtesting/) · [LEAN equity data normalization](https://www.quantconnect.com/docs/v2/writing-algorithms/securities/asset-classes/us-equity/requesting-data) · [MetaTrader 5 tester](https://www.metatrader5.com/en/terminal/help/algotrading/testing)

## Run a market-specific acceptance check

For equities, pick a split or dividend date and trace how price and position size enter performance. For crypto, replay a disconnect and ensure the book becomes usable only after a valid snapshot. For broker FX, check one spread-sensitive fill on the intended symbol with the broker’s minimum amount. Save the timestamps, input data source and order log so a second person can reproduce your result.

Then test the migration on a single strategy with a short known dataset. Once its fills match, decide which differences in scaling, hosted execution and maintenance are material. [Run one strategy in three Python engines](/en/articles/one-strategy-three-python-engines/) · [Browse the software catalog](/en/soft/).

## Build a shortlist with a hard requirement and a score

Write down the first strategy you plan to validate. For an equity rotation model it could be a monthly rebalance ordered after the last completed close. For a crypto market-making prototype the first test might be to rebuild the order book after a gap and reconcile fills. The platform needs the target instrument and source at the required granularity. Test this as a yes-or-no gate. A high score for dashboards or ease of deployment provides little value when that input is missing.

The model uses three fictional candidates. A prioritizes repeatable offline data. B has stronger event execution tests but takes more work to operate. C has high ratings for its available assets and fails access to the required dataset. Rate each eligible option from 0 to 5 on reproducibility, fill simulation fidelity and ease of operating the environment. A research project weights these 60/20/20. An execution project uses 25/60/15. Candidate A scores 4.20 and B 3.80 on research. On execution the same ratings yield 3.05 for A and 4.30 for B.

{% include editorial_example.html %}

### Replace ratings with evidence

Turn the rating into a question the team can test independently. For reproducibility, can you pin history and obtain the same fill log after a fresh checkout? For execution, can you exhibit a rejected lot, partial fill, a fee and a delayed acknowledgment? For operating effort, record steps and duration to deploy, resume and review one overnight run. A high-fidelity simulator still needs a separate demo comparison. Introduce a second hard requirement for production when an official live adapter is mandatory. The result should remain tied to this particular workload.

{% include editorial_example_code.html %}

Rerun the table with weights chosen before looking at the scores. If a small weight change flips the selection, repeat the acceptance checks and keep both candidates on the shortlist. [Compare MetaTrader 5 and cTrader](/en/articles/metatrader-5-vs-ctrader/) · [One strategy across Python engines](/en/articles/one-strategy-three-python-engines/).
