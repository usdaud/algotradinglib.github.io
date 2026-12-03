---
layout: editorial_article
lang: zh
permalink: /zh/articles/rolling-bitcoin-ether-correlation/
title: "比特币与以太坊收益的滚动相关性"
description: "调整 BTC/USD 与 ETH/USD 的日收益 Pearson 相关窗口。"
author: gromo-zeka
topic: risk
editorial_order: 5
reviewed: "2026-12-03"
---
相关性衡量成对收益如何共同变化。图表对齐 BTC/USD 与 ETH/USD 日线，按相同日期的简单收益计算 Pearson 相关。统一缺失处理方式。价格水平可以同向长期走动，而短期收益的相关性仍然不高。

{% include indicator_chart.html id="RollingReturnCorrelation" %}

## 改变相关窗口

若合成收益分别为 1%、2%、3% 和 3%、2%、1%，相关系数为 −1。一个序列为常数时标准差为零，相关系数未定义。在同一日期比较 14、30 与 90 日窗口。短窗口反应更快，波动也可能更大。遇到行情缺口应查看计算实际使用的配对日期。

在投资组合实验中，同时查看双方收益与滚动相关。全样本的高值可能掩盖相关较弱的时期。报告交易所、周期、窗口与缺失配对处理规则。[查找 OHLCV 缺口](/zh/articles/find-ohlcv-gaps/) · [采样频率与夏普比率](/zh/articles/sharpe-ratio-sampling-interval/)。
