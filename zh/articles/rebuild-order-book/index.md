---
layout: editorial_article
lang: zh
permalink: /zh/articles/rebuild-order-book/
title: "如何用快照和更新重建订单簿"
description: "按协议应用绝对档位更新，验证同步后才把订单簿交给策略。"
author: gromo-zeka
topic: market-data
editorial_order: 5
reviewed: "2026-12-03"
worked_example: {"title": "每次订单簿状态改变后可见的数据", "columns": ["序号", "买一", "卖一", "买一数量", "动作"], "equation": "\\begin{gathered}s_{\\mathrm{next}}=s_{\\mathrm{last}}+1\\\\q(p)=0\\quad\\Longrightarrow\\quad p\\notin\\mathcal B\\end{gathered}", "expression": "For this sequence fixture, accept the next consecutive update. Absolute zero quantity deletes the level.", "chart": [1, 2], "chart_title": "更新和重新同步前后的最优价", "chart_type": "line"}
---
L2 快照给出按价格聚合的数量，增量消息改写后续档位。更新顺序、数量含义与恢复流程须遵循交易所协议。Kraken WebSocket v2 中，数量为零表示删除该档。客户端裁剪到订阅深度，并可校验前十档的校验和。[Kraken 订单簿校验指南](https://docs.kraken.com/exchange/guides/websockets/book-checksum-v2)

## 手动回放一个小例子

买盘为 `100 × 3` 和 `99 × 2`，卖盘为 `101 × 1` 和 `102 × 4`。应用买档 `100 × 0` 和卖档 `101 × 2` 后，买一变成 99、数量 2，卖一仍为 101、数量改为 2。若误将新旧数量相加，卖一数量会错误地变成 3。

买盘按价格降序、卖盘升序。同一条消息的所有档位都应用后再发布订单簿。应保留价格及数量的十进制精度，尤其在校验依赖原始数字时。

## 检测失步

用协议的序号或校验和检测丢失更新。发现缺口后标记订单簿不可用，并按对应同步流程获取新快照。回放时删掉一帧，验证发现失步后不会把错误的中间订单簿交给策略。[Binance 本地订单簿流程](https://developers.binance.com/en/docs/products/spot/websocket-streams#how-to-manage-a-local-order-book-correctly) · [重连与订阅恢复](/zh/articles/websocket-reconnect/)。

## 回放一次更新丢失

从序号 100 的 L2 快照开始。买盘 100 有 2，99 有 1，卖一为 101。101 号更新把 100 档数量改成零，删除后买一为 99。102 号把 100 档恢复为 4。重放 102 号时数量仍为 4。接下来跳到 104。这个样本协议要求消息序号连续，因此在快照 105 到来前停止输出有效的买一与卖一。

在真实 API 中按场所规则衔接快照与更新。Binance 文档定义了深度更新的序号范围。Kraken WebSocket v2 可以在处理完一条消息的全体档位后校验校验和。上面只测试一个简化协议里的单号缺口。

{% include editorial_example.html %}

### 怎么确认重放具有确定性

用两个消费者重放相同快照和更新，每次受理后比较排序后的档位。测试尺寸替换、删除、重复和丢包。从中间移除一帧后，重新同步期间应看不到有效盘口。历史模拟也应保留此缺失状态。[Kraken 校验和流程](https://docs.kraken.com/exchange/guides/websockets/book-checksum-v2)

{% include editorial_example_code.html %}

补上 103 时再检查 104 的处理是否恢复。实盘重连后先衔接有效快照与流，再发布状态。[WebSocket 重连](/zh/articles/websocket-reconnect/)。
