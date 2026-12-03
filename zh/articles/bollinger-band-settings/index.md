---
layout: editorial_article
lang: zh
permalink: /zh/articles/bollinger-band-settings/
title: "可调周期与宽度的布林带"
description: "在 BTC/USD 图上分别改变移动平均窗口和标准差倍数。"
author: gromo-zeka
topic: indicators
editorial_order: 6
reviewed: "2026-12-03"
---

找一段平静行情以及随后的大幅波动。固定周期，只改[布林带](../../pedia/b/bollinger_bands.md)宽度，观察它如何在变动前后反映[波动率（英文）](../../../en/pedia/v/volatility.md)。

中轨为简单移动平均，上下轨分别在中轨之上与之下 `k` 个标准差。若中轨为 100、窗口标准差为 4，倍数 2 得到 108 和 92。保持同样的输入，倍数 1.5 得到 106 和 94。[John Bollinger 的使用规则](https://www.bollingerbands.com/bollinger-band-rules)

{% include indicator_chart.html id="bollinger" %}

## 区分宽度与回看周期的作用

从周期 20、倍数 2 开始，找一个平静区间和一个波动区间。仅把倍数改为 1，在相同 K 线上观察。中轨保持不变，上下轨距中心缩短一半。恢复倍数 2，再增加周期，此时均值与参与标准差计算的价格样本都会变化。

对照其他实现时，要看方差分母使用 `n` 还是 `n−1`。窗口较短时区别更明显。选择两条序列都已预热的日期。若把穿越轨道作为交易信号，要约定何时确认以及后续订单允许成交的价格。

参见[本根收盘与下一根开盘的成交区别](/zh/articles/close-vs-next-open/)。
