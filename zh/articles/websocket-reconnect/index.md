---
layout: editorial_article
lang: zh
permalink: /zh/articles/websocket-reconnect/
title: "WebSocket 断线后如何恢复订阅"
description: "区分连接成功、订阅受理、状态同步及行情就绪。"
author: gromo-zeka
topic: execution
editorial_order: 2
reviewed: "2026-12-03"
worked_example: {"title": "断线与重新同步过程中的九个事件", "columns": ["步", "代次", "事件", "事件序号", "已应用（1 = 是）", "处理后状态", "可信序号"], "equation": "\\begin{gathered}g=g_{\\mathrm{active}},\\qquad \\mathrm{state}=\\mathrm{ready}\\\\s_{\\mathrm{incoming}}=s_{\\mathrm{last}}+1\\end{gathered}", "expression": "Accept contiguous deltas only for the active generation after a compatible snapshot."}
---
重连先恢复传输。继续消费事件前，还要恢复订阅并重建有效状态。对连接中、订阅已受理、同步中及就绪分别标记。

## 回放更新过程中断线

设最后一个已验证盘口更新是 105，随后断线。如果新会话收到序号 110 的新快照，应以该快照初始化，并按协议接续兼容的更新。完整性未知的旧数据应舍弃。私有订单流也可能漏掉成交，需要核对开放订单及近期成交再标记就绪。

1. 按平台的心跳与超时规则，检测断开或长期沉默。
2. 使用带上限和随机扰动的退避，保留一个重连循环并遵守连接限额。
3. 重新订阅目标频道，等待确认，忽略旧连接的延迟回调。
4. 执行频道规定的快照或续传流程，再发布状态。

分别测试连接关闭、沉默和订阅确认停滞。统计自状态失效到恢复的时间，并让消费端感知间隙。[Kraken 重连指南](https://docs.kraken.com/exchange/guides/websockets/reconnection) · [重建订单簿](/zh/articles/rebuild-order-book/)。

## 重放两种不同的故障

样本使用一个假想协议，增量序号连续，快照包含完整状态。第 1 代连接更新到 105 后断开。第 2 代既拒绝来自旧连接的回调，也拒绝订阅确认之前收到的增量。随后接收 110 的快照并应用 111。缺少 112 而收到 113 时，状态重新进入等待快照。

{% include editorial_example.html %}

### 区分连接存活与本地状态有效

跳过 112 后，连接可能仍然打开并继续收消息。此时仍应拒绝 114，因为漏掉的更新可能改变订单簿的任何一部分。115 的新快照恢复可用状态。记录代次、事件类型、应用标记和可信序号，可以查明恢复卡在订阅确认还是状态重建。

{% include editorial_example_code.html %}

示例实现连续序号的规则。如果频道提供的是序号范围、修订号或校验和，应采用该频道文档规定的兼容与恢复规则。
