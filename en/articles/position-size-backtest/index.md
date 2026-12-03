---
layout: editorial_article
lang: en
permalink: /en/articles/position-size-backtest/
title: "How position size changes backtest results"
description: "Replay the same synthetic trades with two fixed sizes and compare equity and drawdown."
author: gromo-zeka
topic: risk
editorial_order: 6
reviewed: "2026-12-03"
---
Use the same entries and exits to isolate position size. The example starts with 1,000 in equity and per-unit trade results of +4, −6, −3 and +7. It fixes the size for all four trades, with no additional fee or compounding in the illustration.

| Size | Equity path | Net result | Maximum drawdown |
| --- | --- | --- | --- |
| 5 units | 1,000 → 1,020 → 990 → 975 → 1,010 | +10 | 4.41% |
| 10 units | 1,000 → 1,040 → 980 → 950 → 1,020 | +20 | 8.65% |

The currency drawdown from peak to trough doubles, from 45 to 90. The percentage uses different peak balances, 1,020 and 1,040. The chart begins with the 5-unit path. Replace the input with the 10-unit path and compare.

{% include formula_chart.html id="equity-drawdown" inputs='{"equityPath":"1000\n1020\n990\n975\n1010","equityPoint":5}' %}

## Test size limits separately

A long history with proportional sizing compounds and can change the equity path at every trade. For a liquidity-sensitive test, recalculate spread and depth at the new size and enforce quantity steps, cash and exposure constraints. Compare final equity with drawdown and changes in rejected, partial or delayed executions. [Calculate maximum drawdown](/en/articles/maximum-drawdown-equity/) · [Execution costs on a shared notional](/en/articles/compare-exchange-trading-costs/).
