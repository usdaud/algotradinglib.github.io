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

## 冲击后的三根平静蜡烛

周期 3，用 +2、+1、−3 作初始变化。上涨和下跌总量都为 3，两种 RSI 从 50 开始。随后加入三个零变化。+2 滑出 Cutler 窗口时读 25。+1 滑出后只剩 −3，读数为 0。−3 离开后窗口完全平坦，上图按 50 处理。其他实现可能留空或选另一数值。

Wilder 在每个零变化上把两个平均都乘三分之二。绝对量变小，比值在本例保持不变，因此到下次非零变化前 RSI 仍为 50。同一段平盘，一条线下跳再复位，另一条维持原值。

### 可重复性取决于看到之前的历史

数清两份导出在首个可见日期之前各载入多少价格。只要缺失值和零变化的处理一致，Cutler 在整个窗口进入共有行情后应一致。Wilder 较早的损益仍在递推中，所以共同窗口开始后依然可能受种子影响。增加共有历史，观察两者差异是否缩小。

在图表找一次急跌之后、最大跌幅恰好离开有限窗口的日期，分别用 14 和 28 重复。把下跌当天及后来出窗当天分别标记。后者可以在本根行情平静时引发阈值穿越。

比较提醒时保留几个小样本：初始预热、全涨、全跌、平坦及缺失蜡烛。预先规定如何处理缺失收盘与平坦区，再保存所用价格字段和时间边界。Cutler 便于用短导出复算。Wilder 的平滑能保留冲击的较长尾巴，复刻第三方序列可能需要更早的历史和初始化口径。

## 先说清阈值穿越的意义

规则设在 30 时保存上根和当前已完成读数。29 到 31 在数值相同时两者都算上穿。若 Wilder 为 31，Cutler 因上涨蜡烛刚出窗而为 24，两者记忆口径不同。把算法版本写进警报名，复核数月信号时能发现换过设置。

比较长段很小的同向移动和较大涨跌交替，两侧都进入分母。涨幅极小但跌幅更小，RSI 也可长期高位。价格绝对幅度可另看收盘和波幅，记录两者后，高振荡值就不会替代本来要求的价格移动大小。
