---
layout: editorial_article
lang: zh
permalink: /zh/articles/backtesting-fees-and-slippage/
title: "如何在回测中加入手续费与滑点"
description: "核对进出场模拟价格、双边手续费和净收益。"
author: gromo-zeka
topic: backtesting
editorial_order: 3
reviewed: "2026-12-03"
worked_example: {"title": "同一笔十单位交易的五个成本场景", "columns": ["场景", "单边费率，%", "单位不利滑点", "按成交价计算的毛利润", "手续费", "净利润"], "equation": "\\begin{gathered}F=q(P_{\\mathrm{buy}}+P_{\\mathrm{sell}})f\\\\P_{\\mathrm{net}}=q(P_{\\mathrm{sell}}-P_{\\mathrm{buy}})-F\\end{gathered}", "expression": "Fee = quantity × total executed unit prices × rate. Net = gross executed profit − fee."}
---

策略每笔交易的费用前收益是一美元。先写下一次买卖，逐笔加上[交易成本（英文）](../../../en/pedia/t/transaction_costs.md)与[滑点（英文）](../../../en/pedia/s/slippage.md)。短短几行就可能解释整个回测为何由盈转亏。

为每次成交保存参考价、模拟成交价与费用。参考价可用决策时的盘口中间价，成交价可包含价差、延迟与深度影响。比例手续费按该次模拟成交的名义金额计算。

## 手算一进一出

交易 10 单位，进场参考价 100、退出参考价 101，两侧费率均为 0.10%。每单位承受 0.10 的不利价格变动，模拟成交价为 100.10 和 100.90。

| 项目 | 金额 |
| --- | --- |
| 参考价格下的利润 | 10.00 |
| 模拟成交后、扣费前的利润 | 8.00 |
| 按 1,001 计入场费用 | 1.001 |
| 按 1,009 计退出费用 | 1.009 |
| 净利润 | 5.99 |

与参考价相比，共损失 4.01。若买入已用卖一、卖出已用买一，价差已经反映在成交价格里。统一费用的报价币种，并标记哪些值来自模型，哪些来自实际记录。

## 扫描费用假设

在相同信号和行情窗口使用低、中、高三种成本。记录费用是否改变现金与后续仓位。高换手策略可能对相同费率变动更敏感。与净收益一起报告交易额、成交笔数及费用分项。

[单笔成交成本计算器](/zh/articles/compare-exchange-trading-costs/) · [回测中的成交时点](/zh/articles/close-vs-next-open/)

## 求出交易成本的盈亏平衡点

对合成交易使用五组单边手续费和不利滑点。每组的买价为 100 加滑点，卖价为 101 减滑点。交易数量始终为 10，按调整后的两边成交金额计费。固定信号和数量就能单独观察成本造成的差异。

{% include editorial_example.html %}

### 比较场景 D 和 E

两种情况的单位买卖价格相加同为 201。每边滑点为 0.25 时，单位毛利润为 0.50。盈亏平衡单边费率为 0.50 / 201，约 0.249%。费率 0.20% 时十单位赚取 0.98，费率 0.30% 时亏损 1.03。这两行之间只有手续费变化。

计算价格与费用时保留十进制精度。对实际成交，应记录每次成交的成本模型和实际成交额。平均交易规模变化时，只看成交次数会低估或高估成本。
