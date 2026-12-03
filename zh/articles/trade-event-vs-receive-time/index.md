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
