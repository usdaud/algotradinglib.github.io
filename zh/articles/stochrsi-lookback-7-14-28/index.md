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
worked_example: {"title": "同一个 RSI 在三个窗口中的位置", "columns": ["回看期", "最新 RSI", "窗口最低", "窗口最高", "原始 StochRSI"], "equation": "\\operatorname{StochRSI}_n = \\frac{RSI_t - \\min(RSI_n)}{\\max(RSI_n) - \\min(RSI_n)}", "expression": "(RSI − window minimum) / (window maximum − window minimum)", "chart": [4], "chart_title": "最终 RSI 在各个窗口中的相对位置", "chart_type": "bar", "dataset": true}
---
StochRSI 衡量最新 RSI 在近期 RSI 区间中的相对位置。若最小值为 40、最大值为 65，当前 RSI 为 60，则 `(60 − 40) / (65 − 40) = 0.8`。图表显示 0 至 1 的原始结果。区间极差为零时该点留空。[StochRSI 计算说明](https://www.tradingview.com/support/solutions/43000502333-stochastic-rsi-stoch-rsi/)

{% include indicator_chart.html id="StochasticRSI" %}

## 一次只改一个周期

1. 保持 RSI 周期为 14，选取最长窗口已预热完成的一根已收盘 K 线。
2. 依次切换 7、14、28 根回看窗口，记录同一根 K 线的读数。短窗口会更早排除旧极值，即使 RSI 只小幅移动，区间也可能变化。
3. 将回看窗口恢复到 14，再改 RSI 本身的周期。这样会同时影响 RSI 序列的当前值及区间上下限。

接近 1 表示 RSI 靠近近期高点。持续的方向性波动可能让多个读数都处在高端。跨平台对照时应统一预热、%K 与 %D 的平滑规则以及 0–1 或 0–100 的尺度。

另见[在同一组 K 线比较 Wilder 与 Cutler RSI](/zh/articles/wilder-vs-cutler-rsi/)。

## 重算 2026 年 11 月 29 日的收盘值

下载 Kraken BTC/USD 的 120 根日线，将 CSV 和脚本放在同一目录。先用前 14 次涨跌初始化 Wilder 平均值，此后每根已收盘 K 线更新一次。表里三个窗口截取 **同一条 RSI 序列** 的末尾，截止日、当前 RSI、输入价格和平滑规则相同。

先记录窗口的最低和最高 RSI。改变周期时，即使当前 RSI 不变，边界变化也可以让结果明显变化。

{% include editorial_example.html %}

最新 RSI 为 29.0818，是 7 日与 14 日窗口的最高值，因此两行均为 1。28 日窗口还保留早先的 50.7636，使用这个更高的上界后，同一个 RSI 对应的 StochRSI 只有 0.3486。此处原始 StochRSI 为 1 时，RSI 本身仍低于 30。两种读数应该同时保留。

### 先检查边界，再比较曲线

最新 RSI 正好位于最低点时结果为 0，位于最高点时结果为 1。如果最旧的读数曾是极值，它滚出窗口时，StochRSI 可能跳动。可以检查相邻两个收盘时刻的窗口边界。平坦窗口留空，便于区分分母为零和确实位于最低点。

{% include editorial_example_code.html %}

把日期、周期、两个极值和原始结果一并保存为校验样本。和平台比对时，确认所显示的是原始值、平滑后的 %K 或 %D，以及是否乘了 100。
