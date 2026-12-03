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
worked_example: {"title": "同一收盘时点的两种均线", "columns": ["周期", "SMA，USD", "EMA，USD", "EMA − SMA，USD", "最新 EMA 权重，%"], "equation": "\\begin{gathered}\\alpha=\\frac{2}{n+1},\\qquad SMA_t=\\frac{1}{n}\\sum_{i=0}^{n-1}p_{t-i}\\\\EMA_t=EMA_{t-1}+\\alpha(p_t-EMA_{t-1})\\end{gathered}", "expression": "SMA = mean of last n closes. EMA = previous EMA + α × (close − previous EMA).", "chart": [1, 2], "chart_title": "不同周期的 SMA 与 EMA", "chart_type": "line", "dataset": true}
---
SMA 对最近 `n` 个收盘价等权平均。EMA 的更新为 `上一期 EMA + 2/(n+1) × (收盘价 − 上一期 EMA)`。新收盘价先得到较高权重，之后影响逐步衰减。

{% include indicator_chart.html id="SmaEmaComparison" %}

## 手算四根 K 线

取收盘价 10、10、10、16，周期为 3。若用最初三个收盘价的平均值初始化 EMA，两条线在第三根均为 10。第四根的 SMA 为 12。EMA 加上 16 与 10 之间差值的一半，得到 13。

先在图中设周期 20，分别查看一次快速波动和平稳区间，比较相同日期的读数。再换到 50 重复。平稳区间两线可相近，快速波动会凸显权重差异。

跨平台核对应记录价格字段、EMA 初始化规则和第一条结果的时间。以首个价格初始化与以最初窗口均值初始化，即使系数相同也可能在早期产生差异。[指数移动平均参考](https://www.tradingview.com/support/solutions/43000592270-exponential-moving-average/)

参见[MACD 中的两条 EMA](/zh/articles/macd-periods/)。

## 用美元衡量权重影响

取截至 2026 年 11 月 29 日的 Kraken BTC/USD 日线。每个周期的 EMA 用对应长度的第一段简单平均作初值，再逐根更新。SMA 直接平均最后 `n` 个收盘价。表中给出两者的美元差值和最新价格在 EMA 中的权重。周期为 20 时，其 EMA 权重约为 9.52%，在 SMA 中则为 5%。

{% include editorial_example.html %}

周期为 10 时，EMA 比 SMA 高 819.06 USD。周期为 40 时，EMA 反而低 2,448.71 USD。两个窗口覆盖了不同的价格轨迹。最新价格的权重决定更新速度，而两条均线之间的高低关系还取决于此前的价格历史。

### 单独检验一次跳价

收盘价依次为 100、100、100、110，周期取 3，初值为 100。下一个 EMA 是 105，下一个 SMA 约为 103.33。最后一根 K 线让 EMA 增加 5，SMA 增加约 3.33。代码还检验了价格不变的情况。实盘数据的差值方向随近期价格路径而变，因为更新发生在已有平滑状态上。

{% include editorial_example_code.html %}

如果两个软件包在相同名义周期下结果不同，记下初始化值和首根 K 线的时间。累积更多相同历史后，不同初值的 EMA 可能逐渐接近。计算保留完整精度，表格显示到美分。
