---
layout: editorial_article
lang: zh
permalink: /zh/articles/atr-across-timeframes/
title: "在日线与四小时 K 线上比较 ATR"
description: "在两张 BTC/USD 图上比较同周期 ATR，并用收盘价归一化。"
author: gromo-zeka
topic: indicators
editorial_order: 5
reviewed: "2026-12-03"
worked_example: {"title": "在同一个收盘价上比较 ATR", "columns": ["间隔 × 周期", "周期小时数", "ATR，USD", "ATR / 收盘价，%"], "equation": "\\begin{gathered}R=H_t-L_t,\\quad G_H=\\lvert H_t-C_{t-1}\\rvert\\\\G_L=\\lvert L_t-C_{t-1}\\rvert\\\\TR_t=\\max(R,G_H,G_L)\\\\ATR_t=\\frac{(n-1)ATR_{t-1}+TR_t}{n}\\\\ATR\\%_t=100\\frac{ATR_t}{C_t}\\end{gathered}", "expression": "TR = max(high − low, |high − previous close|, |low − previous close|). ATR% = 100 × ATR / close.", "chart": [3], "chart_title": "以收盘价百分比表示的 ATR", "chart_type": "bar", "dataset": true}
---
真实波幅取三项最大值，分别为最高减最低、最高到前收的绝对差及最低到前收的绝对差。设前收 98、最高 110、最低 105，K 线本身的范围是 5，真实波幅为 12。ATR 对真实波幅平滑，单位与价格相同。[ATR 计算参考](https://www.tradingview.com/support/solutions/43000501823-average-true-range-atr/)

## 日线

{% include indicator_chart.html id="AverageTrueRange" anchor="atr-daily" %}

## 四小时 K 线

{% include indicator_chart.html id="AverageTrueRange" anchor="atr-four-hour" interval="4h" %}

在两张图中都设置 14，并选择接近同一 UTC 日期的窗口。对全天交易市场，14 根日线覆盖约两周，14 根四小时线覆盖 56 小时。若要对齐日历时间，应增加四小时窗口的根数，并记录平滑与切分规则。

比较不同价格水平时可用 `100 × ATR / 收盘价`。ATR 为 250、收盘价为 50,000 时，结果为 0.5%。ATR 描述历史波幅。建模退出时，应另行检查跳价及订单簿深度。[检查 K 线缺口](/zh/articles/find-ohlcv-gaps/)。

## 对齐到同一个 UTC 边界

运行时将日线 CSV 和 [四小时 CSV](/assets/downloads/editorial/kraken-btc-four-hour-sample.csv) 放到脚本旁边。两个文件各包含 120 根连续的已收盘 K 线，都截至 **2026 年 11 月 30 日 00:00 UTC**，BTC/USD 收盘价为 59,953.90。四小时取 14 和 84 两个周期。84 根四小时线与 14 根日线的名义跨度同为 336 小时，可以分开观察 K 线间隔与周期长度。

{% include editorial_example.html %}

14 期日线 ATR 为 2,871.25 USD，占收盘价的 4.789%。同样名义覆盖 336 小时的四小时 ATR 为 1,186.98 USD，占 1.980%。两者都除以 59,953.90，固定了分母，剩余差异来自 K 线构建和平滑的输入。

### 同样的时长为何仍有不同结果

Wilder 平滑保留名义周期之前的影响。日线最高和最低价还可能出现在不同的四小时 K 线上。因此即使持续时长相同，真实波幅的输入也不同。跨周期移用 ATR 止损距离前，可先比较表中的归一化结果。

{% include editorial_example_code.html %}

第一根 K 线在各自 CSV 内都没有前收盘价，代码将其跳过。若平台用第一根 K 线的高低差作首个输入，初始 ATR 可能不同。精确比对时需固定时间边界及初始化约定。
