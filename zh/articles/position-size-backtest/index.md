---
layout: editorial_article
lang: zh
permalink: /zh/articles/position-size-backtest/
title: "仓位大小如何改变回测结果"
description: "在相同的合成交易中固定两种数量，比较权益与最大回撤。"
author: gromo-zeka
topic: risk
editorial_order: 6
reviewed: "2026-12-03"
worked_example: {"title": "固定数量与权益风险定仓", "columns": ["交易", "单位损益", "风险定仓数量", "五单位权益", "十单位权益", "风险定仓权益"], "equation": "\\begin{gathered}q_t=\\left\\lfloor\\frac{0.03E_{t-1}}{d}\\right\\rfloor\\\\E_t=E_{t-1}+q_t p_t\\end{gathered}", "expression": "Risk-sized quantity = floor(3% × prior equity / stop distance). Equity adds quantity × per-unit P&L."}
---

计算结果是 2.7 手，经纪商却只接受整数。这一条约束会改变[仓位大小（英文）](../../../en/pedia/p/position_sizing.md)和风险金额。做[风险管理（英文）](../../../en/pedia/r/risk_management.md)时，按平台实际能接受的数量复核一遍。

固定进出场以单独研究仓位。初始权益为 1,000，每单位的四笔交易结果是 +4、−6、−3、+7。例中四笔都使用固定数量，没有额外费用或复利调仓。

| 数量 | 权益路径 | 净结果 | 最大回撤 |
| --- | --- | --- | --- |
| 5 单位 | 1,000 → 1,020 → 990 → 975 → 1,010 | +10 | 4.41% |
| 10 单位 | 1,000 → 1,040 → 980 → 950 → 1,020 | +20 | 8.65% |

高点到谷底的金额损失由 45 增至 90，百分比分别以 1,020 与 1,040 为基准。图的初始输入是 5 单位路径。替换为 10 单位路径并比较。

{% include formula_chart.html id="equity-drawdown" inputs='{"equityPath":"1000\n1020\n990\n975\n1010","equityPoint":5}' %}

## 测试数量限制

按权益比例下单时，每笔交易都可能改变下一笔的仓位基数。对流动性敏感时，用新数量重算价差、深度和执行成本，应用数量步长、现金与暴露约束。除了最终权益，还要比较回撤及拒单、部分或延迟成交的变化。[计算最大回撤](/zh/articles/maximum-drawdown-equity/) · [同一名义金额的执行成本](/zh/articles/compare-exchange-trading-costs/)。

## 引入风险预算和整数仓位

复用同样四笔合成交易。第三条规则每次使用交易开始前已知权益的 3% 作为风险预算。假设每单位止损距离为六个报价单位，以预算除以六并向下取整。示例没有额外成本，申请仓位时也没有使用下一笔交易的结果。前两笔各五单位，亏损后权益为 990，预算 29.70 只允许四单位。

{% include editorial_example.html %}

### 同时观察恢复和最大跌幅

动态方案期末为 1,006，最大回撤 4.12%。固定五单位期末为 1,010、回撤 4.41%，固定十单位期末为 1,020、回撤 8.65%。动态方案减少了第三笔损失，也减少了第四笔盈利。查看整条路径可以看到这两方面的变化。

止损距离在示例中是定仓参数。用于真实建模时，还应计算合约乘数和数量步长，并考虑跳空越过止损价后的成交。
