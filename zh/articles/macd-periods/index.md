---
layout: editorial_article
lang: zh
permalink: /zh/articles/macd-periods/
title: "三个可调周期的 MACD"
description: "分别调整快线、慢线和信号 EMA，观察 MACD 与柱状图。"
author: gromo-zeka
topic: indicators
editorial_order: 4
reviewed: "2026-12-03"
worked_example: {"title": "同一收盘时点的四组 MACD 参数", "columns": ["快线 / 慢线 / 信号", "MACD，USD", "信号，USD", "柱值，USD"], "equation": "\\begin{gathered}M_t=EMA_{\\mathrm{fast},t}-EMA_{\\mathrm{slow},t}\\\\S_t=EMA_{\\mathrm{signal}}(M)_t\\\\H_t=M_t-S_t\\end{gathered}", "expression": "MACD = fast EMA − slow EMA. Histogram = MACD − signal EMA.", "chart": [1, 2, 3], "chart_title": "不同参数下的 MACD、信号和柱值", "chart_type": "line", "dataset": true}
---
MACD 等于快速 EMA 减慢速 EMA。信号线是 MACD 的 EMA，柱状值为 MACD 减信号线。若两条价格 EMA 分别为 105 和 102，信号线为 2.4，则 MACD 为 3，柱状值为 0.6。它们都用价格单位表示。[MACD 指标说明](https://www.tradingview.com/support/solutions/43000502344-moving-average-convergence-divergence-macd-indicator/)

{% include indicator_chart.html id="MovingAverageConvergenceDivergenceHistogram" %}

## 分开观察三项设置

从快线 12、慢线 26、信号线 9 开始。只把快线改成 6，观察一次快速价格变化。较短的快线给新收盘价更高权重。恢复后把慢线改成 40。最后把信号周期改为 5，信号线和柱状图随之变化，MACD 本身仍使用相同的两条价格 EMA。

柱状图过零对应 MACD 穿过信号线。MACD 自身过零则对应快、慢两条价格 EMA 相遇。对照平台的具体日期时，应统一 EMA 的初始值和预热规则。

[在同一图比较 SMA 与 EMA](/zh/articles/sma-vs-ema/)展示了手算权重和初值的例子。

## 使用相同输入，每次只改变一个周期

使用截至 2026 年 11 月 29 日的 Kraken BTC/USD 日线。两个价格 EMA 分别用最早的完整窗口初始化，直到两条线都有值，才计算第一项 MACD。信号线还需要积累第一段完整的 MACD 样本。取 12/26/9 时，第一项柱值出现在第 34 个收盘价。

{% include editorial_example.html %}

基准组合的 MACD 为 −4,147.72 USD，柱值却为 +223.17 USD。快线低于慢线，同时 MACD 本身在信号线上方。只缩短信号周期会把柱值抬到 +230.11 USD。如果将慢速价格 EMA 改到 40 期，同一收盘点的柱值会变为负数。

### 区分三条序列为什么变化

表格最后一行保持快慢周期 12 和 26，把信号周期从九改为五。其 MACD 必须与基线完全一致。由于信号平滑发生在已计算的 MACD 序列上，信号值和柱值可以变化。改变任意一个价格 EMA 时，三个数都可能改变。把这些关系设为单元检查，能及早发现错位。

{% include editorial_example_code.html %}

美元结果仅在显示时舍入。遇到平台差异时，对照三条序列的首个有效日期以及穿越零轴的日期。仅匹配最后一个数字可能漏掉整整一根 K 线的偏移。
