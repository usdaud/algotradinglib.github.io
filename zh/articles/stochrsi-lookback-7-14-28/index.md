---
layout: editorial_article
lang: zh
permalink: /zh/articles/stochrsi-lookback-7-14-28/
title: "StochRSI 的 7、14 与 28 根回看窗口"
description: "固定 RSI 周期，在 BTC/USD 图表上比较三个随机 RSI 回看窗口。"
author: gromo-zeka
topic: indicators
editorial_order: 1
reviewed: "2026-12-03"
---

选一段行情并停在最后一根已收盘 K 线上。只改 [StochRSI（英文）](../../../en/pedia/s/stochastic_rsi_%28stochrsi%29.md) 的回看窗口。同样的 K 线会对应不同的新近 [RSI](../../pedia/r/relative_strength_index_%28rsi%29.md) 范围。

StochRSI 衡量最新 RSI 在近期 RSI 区间中的相对位置。若最小值为 40、最大值为 65，当前 RSI 为 60，则 `(60 − 40) / (65 − 40) = 0.8`。图表显示 0 至 1 的原始结果。区间极差为零时该点留空。[StochRSI 计算说明](https://www.tradingview.com/support/solutions/43000502333-stochastic-rsi-stoch-rsi/)

{% include indicator_chart.html id="StochasticRSI" %}

## 一次只改一个周期

1. 保持 RSI 周期为 14，选取最长窗口已预热完成的一根已收盘 K 线。
2. 依次切换 7、14、28 根回看窗口，记录同一根 K 线的读数。短窗口会更早排除旧极值，即使 RSI 只小幅移动，区间也可能变化。
3. 将回看窗口恢复到 14，再改 RSI 本身的周期。这样会同时影响 RSI 序列的当前值及区间上下限。

接近 1 表示 RSI 靠近近期高点。持续的方向性波动可能让多个读数都处在高端。跨平台对照时应统一预热、%K 与 %D 的平滑规则以及 0–1 或 0–100 的尺度。

另见[在同一组 K 线比较 Wilder 与 Cutler RSI](/zh/articles/wilder-vs-cutler-rsi/)。
