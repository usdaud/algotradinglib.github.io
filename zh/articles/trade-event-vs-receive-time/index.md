---
layout: editorial_article
lang: zh
permalink: /zh/articles/trade-event-vs-receive-time/
title: "交易事件时间与本地接收时间"
description: "同时保存交易所时间与到达顺序，用于历史聚合和真实回放。"
author: gromo-zeka
topic: execution
editorial_order: 6
reviewed: "2026-12-03"
worked_example: {"title": "每根一秒 K 线的两个版本", "columns": ["观测时刻，毫秒", "区间起点，UTC", "开盘", "最高", "最低", "收盘", "成交量"], "equation": "\\begin{gathered}b=\\left\\lfloor\\frac{t_{\\mathrm{event}}}{1000}\\right\\rfloor\\\\\\mathcal{T}_b(T)=\\{i:\\ b_i=b,\\ t_{\\mathrm{recv},i}\\le T\\}\\end{gathered}", "expression": "Bucket by event time. At decision time T, include only trades received by T."}
---
交易所时间描述文档定义的事件，例如成交发生时刻。接收时间表示客户端何时首次可见。应同时保存，另保存单调时钟偏移或接收序号，以便处理系统时钟调整。

## 看两条合并后的样本

| 成交编号 | 交易所 UTC | 客户端接收 UTC |
| --- | --- | --- |
| 101 | 12:00:00.120 | 12:00:00.205 |
| 102 | 12:00:00.140 | 12:00:00.172 |

这个合成样本表示合并不同来源的情况。101 先成交但后到达。历史 K 线按事件时间归类，考虑延迟的回测到 12:00:00.205 才能把 101 交给策略。

为各频道记录时间字段的含义、精度及来源。时间相同应按协议顺序，或记录明确的平局规则。标识符应在正确的市场与协议范围内使用。[Kraken 成交频道字段](https://docs.kraken.com/exchange/api-reference/spot-websocket-v2/trade)

迟到数据如果修订 K 线，还要保存修订何时可用，保留更正前后的信息状态。[测量行情延迟和覆盖率](/zh/articles/measure-market-data-latency/)。

## 修订 K 线，同时保存决策时可见的版本

合成流从 UTC 12:00:00 开始。事件时间 990 毫秒的成交在 1,080 毫秒才到，但事件时间 1,005 毫秒的下一笔已在 1,030 毫秒送达。按事件时间分桶，按本地接收时间限定可见信息。1,050 毫秒时前一桶的收盘价为 100、成交量为 1。1,150 毫秒时同一桶的收盘价变成 102、成交量变成 3。迟到的成交延迟 90 毫秒，归入前一秒。

{% include editorial_example.html %}

### 将修订作为一条独立记录保存

保留迟到成交之前已经可用的版本，并给修订版本附新的可用时间。历史图可显示最后一次修订，考虑延迟的回放则只允许使用决策时已知的版本。下一秒的 K 线根据它自己的事件更新。

{% include editorial_example_code.html %}

示例用数字成交 ID 打破相同时间戳的平局。若要重建实际数据，请采用交易频道规定的顺序规则。
