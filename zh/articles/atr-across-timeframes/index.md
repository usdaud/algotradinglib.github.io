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
---

日线看起来波动很大，四小时图则安静一些。用同一[交易时段（英文）](../../../en/pedia/t/trading_session.md)边界对比两张图的 [ATR（英文）](../../../en/pedia/a/average_true_range_%28atr%29.md)，观察 K 线长度本身带来的差异。

真实波幅取三项最大值，分别为最高减最低、最高到前收的绝对差及最低到前收的绝对差。设前收 98、最高 110、最低 105，K 线本身的范围是 5，真实波幅为 12。ATR 对真实波幅平滑，单位与价格相同。[ATR 计算参考](https://www.tradingview.com/support/solutions/43000501823-average-true-range-atr/)

## 日线

{% include indicator_chart.html id="AverageTrueRange" anchor="atr-daily" %}

## 四小时 K 线

{% include indicator_chart.html id="AverageTrueRange" anchor="atr-four-hour" interval="4h" %}

在两张图中都设置 14，并选择接近同一 UTC 日期的窗口。对全天交易市场，14 根日线覆盖约两周，14 根四小时线覆盖 56 小时。若要对齐日历时间，应增加四小时窗口的根数，并记录平滑与切分规则。

比较不同价格水平时可用 `100 × ATR / 收盘价`。ATR 为 250、收盘价为 50,000 时，结果为 0.5%。ATR 描述历史波幅。建模退出时，应另行检查跳价及订单簿深度。[检查 K 线缺口](/zh/articles/find-ohlcv-gaps/)。

[四小时 CSV](/assets/downloads/editorial/kraken-btc-four-hour-sample.csv)
