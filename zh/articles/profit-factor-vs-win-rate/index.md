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
worked_example: {"title": "两组十笔交易的成本扫描", "columns": ["每笔费用", "利润因子 A", "利润因子 B", "胜率 A，%", "胜率 B，%", "净损益 A", "净损益 B"], "equation": "\\begin{gathered}x_i=g_i-c,\\qquad W=\\frac{\\sum_i\\mathbf{1}\\{x_i>0\\}}{N}\\\\PF=\\frac{\\sum_i\\max(x_i,0)}{\\sum_i\\max(-x_i,0)}\\end{gathered}", "expression": "Classify each trade after costs. Profit factor divides positive net outcomes by absolute negative net outcomes.", "chart": [1, 2], "chart_title": "往返成本增加时的利润因子", "chart_type": "line"}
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

## 固定交易，逐步增加成本

从上面的 A、B 两组开始，先从每笔结果扣除固定往返成本，再计算两个指标。检查从零到一个报价单位的四档成本。打平交易仍属于胜率分母，但不会增加总盈利或总亏损。

{% include editorial_example.html %}

### 找出盈利组合的盈亏平衡点

B 组十笔交易扣费前合计为六。每笔成本等于 0.60 时正好打平，四笔盈利仍为正，所以胜率为 40%，利润因子恰好为一。成本升至一时，A 组九笔小赢全部变成零，只剩一笔亏损 11。胜率和利润因子都为零。对边际盈利大小不同的系统，同一笔费用的影响会明显不同。

{% include editorial_example_code.html %}

比对报告前，应统一一笔交易的定义，并使用同一成交账本中的手续费与滑点。总亏损为零时，代码将利润因子留空。
