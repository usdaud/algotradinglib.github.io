---
layout: editorial_article
lang: zh
permalink: /zh/articles/measure-market-data-latency/
title: "如何测量行情延迟与覆盖率"
description: "区分事件传播时间、客户端队列延迟和行情缺失。"
author: gromo-zeka
topic: market-data
editorial_order: 6
reviewed: "2026-12-03"
---
选定交易所、交易对、频道和观测窗口。记录文档定义的交易所事件时间、本地 UTC 接收时间和本地单调时钟。校准本地时钟并保留误差范围。两台时钟的差值包含网络与处理延迟，也包含时钟偏移。

## 分开统计指标

| 指标 | 计算方法 |
| --- | --- |
| 表观事件延迟 | 本地 UTC 到达时间减交易所事件时间 |
| 队列与处理 | 处理回调单调时间减读取单调时间 |
| 覆盖率 | 按协议核对事件编号或已确认的连续序列 |
| 可用性 | 状态有效且已连接的时间除以观测总时长 |

若事件为 12:00:00.100 UTC，接收为 12:00:00.145，表观延迟为 45 毫秒。若同步偏移的不确定度为 4 毫秒，应一起记录。除 p50 和 p95 外，还要报告样本数、时间异常、缺口及重连耗时。舍弃断线期间的记录会影响对分布的理解。

比较实现时，应固定地点和观测时间，并把 REST 请求往返时间与 WebSocket 事件年龄分开统计。[交易时间与接收时间](/zh/articles/trade-event-vs-receive-time/) · [REST 与 WebSocket 对照](/zh/articles/rest-vs-websocket-bitcoin/)。
