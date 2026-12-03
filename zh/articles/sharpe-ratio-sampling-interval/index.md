---
layout: editorial_article
lang: zh
permalink: /zh/articles/sharpe-ratio-sampling-interval/
title: "采样频率如何改变夏普比率"
description: "区分每期夏普、无风险利率转换与年化假设。"
author: gromo-zeka
topic: risk
editorial_order: 3
reviewed: "2026-12-03"
---
历史夏普比率为平均超额收益除以标准差。超额收益以同频率的基准或无风险收益计算，报告时应注明口径、观测周期与是否年化。[William Sharpe 的说明](https://web.stanford.edu/~wfsharpe/art/sr/sr.htm)

{% include indicator_chart.html id="RollingSharpeRatio" %}

## 正确解读日线读数

图中显示每个日度观测的比率，年化无风险利率按 365 天复利转换成日利率。若日超额收益均值为 0.10%，样本标准差为 1.00%，日比率为 0.10。独立收益近似下乘以 √365 得到约 1.91。换成 252 个交易日则约 1.59，属于另一种日历口径。

## 改变采样后重新计算

用完整周内的日收益复合得到周收益，并把无风险收益换成同一周期，再计算均值和标准差。平方根缩放依赖均值与方差如何随时间变化。序列相关、波动率变动与样本窗口重叠会影响结果。

在同一日期比较 30 日与 90 日窗口，再改变年化无风险输入。报告频率、日历、样本数和零标准差的处理方式。[按时间窗口验证策略](/zh/articles/walk-forward-testing/)。
