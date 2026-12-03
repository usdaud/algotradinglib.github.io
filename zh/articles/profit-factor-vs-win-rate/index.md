---
layout: editorial_article
lang: zh
permalink: /zh/articles/profit-factor-vs-win-rate/
title: "盈利因子与胜率有什么区别"
description: "用两组模拟交易比较净收益、胜率与盈利因子。"
author: gromo-zeka
topic: risk
editorial_order: 4
reviewed: "2026-12-03"
---
胜率为净结果为正的交易比例。盈利因子是总盈利除以总亏损的绝对值。计算前统一每笔交易的定义，并按费用后的结果分类。

## 比较两组各十笔的交易

| 样本 | 盈利 | 亏损 | 胜率 | 盈利因子 | 净额 |
| --- | --- | --- | --- | --- | --- |
| A | 9 × 1 | 1 × −10 | 90% | 0.90 | −1 |
| B | 4 × 3 | 6 × −1 | 40% | 2.00 | 6 |

计算器初始为样本 B。可改成九行 1 与一行 −10，并保留十笔全部计入。盈亏为零的交易也计入总笔数。无亏损时，计算器将盈利因子留作未定义。

{% include formula_chart.html id="trade-outcome-summary" %}

同时报告交易笔数、最大盈利和最大亏损。少数极端结果可能显著影响比率。对比时要统一费用、时间范围和交易分组。[MetaTrader 报告的盈利因子](https://www.metatrader5.com/en/terminal/help/algotrading/testing_report) · [回测费用和滑点](/zh/articles/backtesting-fees-and-slippage/)。
