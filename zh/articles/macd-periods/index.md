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
---

先停在两条线交叉的位置，只缩短其中一条 [EMA](../../pedia/e/exponential_moving_average_%28ema%29.md)，再看同一组 K 线。这样可以直接看出 [MACD（英文）](../../../en/pedia/m/macd_moving_average_convergence_divergence.md) 的哪个部分发生了变化。

MACD 等于快速 EMA 减慢速 EMA。信号线是 MACD 的 EMA，柱状值为 MACD 减信号线。若两条价格 EMA 分别为 105 和 102，信号线为 2.4，则 MACD 为 3，柱状值为 0.6。它们都用价格单位表示。[MACD 指标说明](https://www.tradingview.com/support/solutions/43000502344-moving-average-convergence-divergence-macd-indicator/)

{% include indicator_chart.html id="MovingAverageConvergenceDivergenceHistogram" %}

## 分开观察三项设置

从快线 12、慢线 26、信号线 9 开始。只把快线改成 6，观察一次快速价格变化。较短的快线给新收盘价更高权重。恢复后把慢线改成 40。最后把信号周期改为 5，信号线和柱状图随之变化，MACD 本身仍使用相同的两条价格 EMA。

柱状图过零对应 MACD 穿过信号线。MACD 自身过零则对应快、慢两条价格 EMA 相遇。对照平台的具体日期时，应统一 EMA 的初始值和预热规则。

[在同一图比较 SMA 与 EMA](/zh/articles/sma-vs-ema/)展示了手算权重和初值的例子。
