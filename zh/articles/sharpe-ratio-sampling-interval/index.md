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
worked_example: {"title": "同一时段的日频与周频 Sharpe", "columns": ["间隔", "收益样本数", "每期基准，%", "超额均值，%", "样本标准差，%", "每期 Sharpe", "年化 Sharpe"], "equation": "\\begin{gathered}f_h=(1+0.04)^{h/365}-1\\\\x_t=r_t-f_h\\\\S_h=\\frac{\\overline{x}}{s(x)}\\\\S_{\\mathrm{year}}\\approx S_h\\sqrt{\\frac{365}{h}}\\end{gathered}", "expression": "Convert the annual benchmark to the period. Sharpe = mean excess return / sample standard deviation.", "chart": [6], "chart_title": "两种采样频率的年化 Sharpe", "chart_type": "bar", "dataset": true}
---
历史夏普比率为平均超额收益除以标准差。超额收益以同频率的基准或无风险收益计算，报告时应注明口径、观测周期与是否年化。[William Sharpe 的说明](https://web.stanford.edu/~wfsharpe/art/sr/sr.htm)

{% include indicator_chart.html id="RollingSharpeRatio" %}

## 正确解读日线读数

图中显示每个日度观测的比率，年化无风险利率按 365 天复利转换成日利率。若日超额收益均值为 0.10%，样本标准差为 1.00%，日比率为 0.10。独立收益近似下乘以 √365 得到约 1.91。换成 252 个交易日则约 1.59，属于另一种日历口径。

## 改变采样后重新计算

用完整周内的日收益复合得到周收益，并把无风险收益换成同一周期，再计算均值和标准差。平方根缩放依赖均值与方差如何随时间变化。序列相关、波动率变动与样本窗口重叠会影响结果。

在同一日期比较 30 日与 90 日窗口，再改变年化无风险输入。报告频率、日历、样本数和零标准差的处理方式。[按时间窗口验证策略](/zh/articles/walk-forward-testing/)。

## 严格使用同一段日期重算两个比率

使用固定的 Kraken BTC/USD 样本。8 月 2 日的收盘价作为起点，8 月 3 日至 11 月 29 日共有 119 个日收益，涵盖 17 个周一至周日的完整分组。每组将日收益复合得到周收益。假设有效年基准为 4%，按 365 天分别换算为一天和七天，并使用样本标准差。

{% include editorial_example.html %}

### 两个年化结果为何不同

两个序列代表同一总复合收益。分组后重新计算均值和波动，按日估计的年化 Sharpe 约 −0.310，按周约 −0.155。平方根缩放是一项年化假设，收益顺序、复合效应和周样本较小都可能影响结果。这里周频只有 17 个观测，应连同数量一起阅读。

{% include editorial_example_code.html %}

排查年化差异时，先核对起止价格和周分组边界。脚本检查两种频率连乘后的总复合收益相同。
