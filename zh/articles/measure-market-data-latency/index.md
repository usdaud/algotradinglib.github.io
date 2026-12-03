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
worked_example: {"title": "含一条缺失事件的短延迟样本", "columns": ["序号", "表观年龄（ms）", "本地队列（ms）"], "equation": "\\begin{gathered}D=t_{\\mathrm{recv}}^{\\mathrm{UTC}}-t_{\\mathrm{event}}^{\\mathrm{UTC}}\\\\Q=t_{\\mathrm{handle}}^{\\mathrm{mono}}-t_{\\mathrm{read}}^{\\mathrm{mono}}\\\\P_p=x_{(\\lceil pn\\rceil)}\\\\\\mathrm{Coverage}=7/8=87.5\\%\\end{gathered}", "expression": "Compute event age and local queue time on their respective clocks. Use the nearest-rank percentile of observed values and show coverage separately.", "chart": [1, 2], "chart_title": "同一批消息的表观年龄与队列时间", "chart_type": "line"}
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

## 区分迟到和缺失

预期序号 1 至 8。七条到达消息的年龄是 8、12、11、250、14、18、20 毫秒。4 号未到达，年龄未知。最近秩口径下 p50 为 14 毫秒，p95 为 250 毫秒。本地队列的 p95 为 37 毫秒。覆盖率为 7/8，即 87.5%。对七个观测点，第 95 分位就是最大值，因此应同时报告样本量。

移除慢消息后，剩余六条的 p95 变成 20 毫秒，却漏掉了故障点。保留突增，检查本地排队、时间戳及上游停顿。缺失事件另计覆盖率。

{% include editorial_example.html %}

### 追踪时间花在何处

用一台机器上的单调时间戳测队列，用 UTC 源时间与接收时间算表观年龄，并记录时钟偏移估计。负值可能暴露字段差异或同步问题。核对进入解析器前的读取时点、订阅确认和心跳。比较轮询与推送时，把可用时点和消息完整性分开。

{% include editorial_example_code.html %}

移除最慢观测后再跑一次，观察高分位的变化。长测应记录计划时段与断连区间。[事件时间和接收时间](/zh/articles/trade-event-vs-receive-time/)。
