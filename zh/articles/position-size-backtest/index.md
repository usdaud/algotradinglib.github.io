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
---
固定进出场以单独研究仓位。初始权益为 1,000，每单位的四笔交易结果是 +4、−6、−3、+7。例中四笔都使用固定数量，没有额外费用或复利调仓。

| 数量 | 权益路径 | 净结果 | 最大回撤 |
| --- | --- | --- | --- |
| 5 单位 | 1,000 → 1,020 → 990 → 975 → 1,010 | +10 | 4.41% |
| 10 单位 | 1,000 → 1,040 → 980 → 950 → 1,020 | +20 | 8.65% |

高点到谷底的金额损失由 45 增至 90，百分比分别以 1,020 与 1,040 为基准。图的初始输入是 5 单位路径。替换为 10 单位路径并比较。

{% include formula_chart.html id="equity-drawdown" inputs='{"equityPath":"1000\n1020\n990\n975\n1010","equityPoint":5}' %}

## 测试数量限制

按权益比例下单时，每笔交易都可能改变下一笔的仓位基数。对流动性敏感时，用新数量重算价差、深度和执行成本，应用数量步长、现金与暴露约束。除了最终权益，还要比较回撤及拒单、部分或延迟成交的变化。[计算最大回撤](/zh/articles/maximum-drawdown-equity/) · [同一名义金额的执行成本](/zh/articles/compare-exchange-trading-costs/)。
