---
layout: editorial_article
lang: zh
permalink: /zh/articles/sma-vs-ema/
title: "在同一价格图比较 SMA 与 EMA"
description: "在相同 K 线和相同周期下比较两种移动平均线的响应。"
author: gromo-zeka
topic: indicators
editorial_order: 2
reviewed: "2026-12-03"
---

找一个价格跳变，观察随后两条线的反应。[简单移动平均](../../pedia/s/simple_moving_average_%28sma%29.md)在窗口里均匀分配影响，[指数移动平均](../../pedia/e/exponential_moving_average_%28ema%29.md)在相同周期下反应更快。

SMA 对最近 `n` 个收盘价等权平均。EMA 的更新为 `上一期 EMA + 2/(n+1) × (收盘价 − 上一期 EMA)`。新收盘价先得到较高权重，之后影响逐步衰减。

{% include indicator_chart.html id="SmaEmaComparison" %}

## 手算四根 K 线

取收盘价 10、10、10、16，周期为 3。若用最初三个收盘价的平均值初始化 EMA，两条线在第三根均为 10。第四根的 SMA 为 12。EMA 加上 16 与 10 之间差值的一半，得到 13。

先在图中设周期 20，分别查看一次快速波动和平稳区间，比较相同日期的读数。再换到 50 重复。平稳区间两线可相近，快速波动会凸显权重差异。

跨平台核对应记录价格字段、EMA 初始化规则和第一条结果的时间。以首个价格初始化与以最初窗口均值初始化，即使系数相同也可能在早期产生差异。[指数移动平均参考](https://www.tradingview.com/support/solutions/43000592270-exponential-moving-average/)

参见[MACD 中的两条 EMA](/zh/articles/macd-periods/)。
