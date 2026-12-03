---
layout: editorial_article
lang: zh
permalink: /zh/articles/wilder-vs-cutler-rsi/
title: "在同一组 K 线比较 Wilder RSI 与 Cutler RSI"
description: "结合手算示例，比较递归平滑与有限窗口中的 RSI。"
author: gromo-zeka
topic: indicators
editorial_order: 3
reviewed: "2026-12-03"
---

把光标放在一根明显下跌的 K 线后。两条线都是 [RSI](../../pedia/r/relative_strength_index_%28rsi%29.md)。继续观察这根 K 线退出 Cutler 的[简单移动平均](../../pedia/s/simple_moving_average_%28sma%29.md)窗口时，Wilder 曲线在同一天如何变化。

两种 RSI 都把上涨和下跌幅度转换到 0 至 100。Wilder 形式分别用 `1/n` 的权重递归平滑涨跌，Cutler 形式对最近 `n` 个变化取简单平均。两者都可写作 `100 × 平均涨幅 / (平均涨幅 + 平均跌幅)`。当窗口内变化全为零时，图上的 Cutler 线显示 50。[TradingView 的 Wilder RSI 公式](https://www.tradingview.com/support/solutions/43000502338-relative-strength-index-rsi/)

{% include indicator_chart.html id="RsiSmoothingComparison" %}

## 跟踪一次下跌

设变化为 +2、−1、+2，周期 3。初始平均涨幅 4/3、平均跌幅 1/3，RSI 为 80。新变化为 −3 时，Cutler 窗口变成 −1、+2、−3，RSI 为 33.33。Wilder 平滑涨幅为 8/9、跌幅为 11/9，RSI 约为 42.11。

在图中试用 14 与 28 周期，找到剧烈变化移出 Cutler 窗口的日期。Wilder 线仍可通过上一期平滑值保留影响。为回测导出 RSI 时，把平滑和初始化规则与周期一起记录。

另见[以 RSI 为输入的 StochRSI](/zh/articles/stochrsi-lookback-7-14-28/)。
