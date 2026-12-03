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
---
重连先恢复传输。继续消费事件前，还要恢复订阅并重建有效状态。对连接中、订阅已受理、同步中及就绪分别标记。

## 回放更新过程中断线

设最后一个已验证盘口更新是 105，随后断线。如果新会话收到序号 110 的新快照，应以该快照初始化，并按协议接续兼容的更新。完整性未知的旧数据应舍弃。私有订单流也可能漏掉成交，需要核对开放订单及近期成交再标记就绪。

1. 按平台的心跳与超时规则，检测断开或长期沉默。
2. 使用带上限和随机扰动的退避，保留一个重连循环并遵守连接限额。
3. 重新订阅目标频道，等待确认，忽略旧连接的延迟回调。
4. 执行频道规定的快照或续传流程，再发布状态。

分别测试连接关闭、沉默和订阅确认停滞。统计自状态失效到恢复的时间，并让消费端感知间隙。[Kraken 重连指南](https://docs.kraken.com/exchange/guides/websockets/reconnection) · [重建订单簿](/zh/articles/rebuild-order-book/)。
