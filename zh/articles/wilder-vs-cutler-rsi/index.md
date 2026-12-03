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
worked_example: {"title": "同一段 120 根收盘价上的 Wilder 与 Cutler", "columns": ["周期", "Wilder RSI", "Cutler RSI", "Wilder − Cutler"], "equation": "\\begin{gathered} RSI=100\\frac{G}{G+L}\\\\G_t^{\\mathrm{Wilder}}=\\frac{(n-1)G_{t-1}+g_t}{n}\\\\G_t^{\\mathrm{Cutler}}=\\frac{1}{n}\\sum_{i=0}^{n-1}g_{t-i}\\end{gathered}", "expression": "RSI = 100 × average gain / (average gain + average loss).", "chart": [1, 2], "chart_title": "不同周期下两种 RSI 的比较", "chart_type": "line", "dataset": true}
---
两种 RSI 都把上涨和下跌幅度转换到 0 至 100。Wilder 形式分别用 `1/n` 的权重递归平滑涨跌，Cutler 形式对最近 `n` 个变化取简单平均。两者都可写作 `100 × 平均涨幅 / (平均涨幅 + 平均跌幅)`。当窗口内变化全为零时，图上的 Cutler 线显示 50。[TradingView 的 Wilder RSI 公式](https://www.tradingview.com/support/solutions/43000502338-relative-strength-index-rsi/)

{% include indicator_chart.html id="RsiSmoothingComparison" %}

## 跟踪一次下跌

设变化为 +2、−1、+2，周期 3。初始平均涨幅 4/3、平均跌幅 1/3，RSI 为 80。新变化为 −3 时，Cutler 窗口变成 −1、+2、−3，RSI 为 33.33。Wilder 平滑涨幅为 8/9、跌幅为 11/9，RSI 约为 42.11。

在图中试用 14 与 28 周期，找到剧烈变化移出 Cutler 窗口的日期。Wilder 线仍可通过上一期平滑值保留影响。为回测导出 RSI 时，把平滑和初始化规则与周期一起记录。

另见[以 RSI 为输入的 StochRSI](/zh/articles/stochrsi-lookback-7-14-28/)。

## 固定日期和行情源

使用截至 2026 年 11 月 29 日的 Kraken BTC/USD 日线。14 期 RSI 先需要 15 个收盘价形成 14 次变动。Wilder 用这些变动的简单平均初始化，后续逐步衰减已有状态的影响。Cutler 每次完全移出最旧变动。脚本比较四个周期，并约定平均涨幅和平均跌幅都为零时返回 50。

{% include editorial_example.html %}

14 期的两个值为 29.08 和 29.52，都低于 30。28 期时 Wilder 升到 32.66，Cutler 则为 25.59。同一根 K 线由此会得到不同的阈值判断，所以策略配置中应同时记录 RSI 算法和阈值。

### 排查阈值判断不一致

如果一个软件越过 30 或 70，另一个没有，检查最近 `n` 次变动和窗口边界两侧的价格变化。一次大幅变动可以从 Cutler 的窗口中立即消失，在 Wilder 中却会逐步衰减。调试时同时记录平均涨幅和平均跌幅，才能看清比率的哪一端在变。

{% include editorial_example_code.html %}

样本仅够初始化时，两个算法的第一项相同。对比不同实现时，同时保存周期和第一根参与计算的 K 线。历史长度也会影响 Wilder 的后续读数。
