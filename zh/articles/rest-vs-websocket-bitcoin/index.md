---
layout: editorial_article
lang: zh
permalink: /zh/articles/rest-vs-websocket-bitcoin/
title: "用 BTC 行情比较 REST 与 WebSocket"
description: "读取 Kraken BTC/USD 快照并订阅相同价格字段的更新。"
author: gromo-zeka
topic: execution
editorial_order: 1
reviewed: "2026-12-03"
---
REST 行情适合页面打开或程序启动时获取快照。WebSocket 在连接存续时推送变化。对照时应统一交易所、交易对和价格字段。

## 发出两种公开请求

读取 [Kraken BTC/USD REST 行情](https://api.kraken.com/0/public/Ticker?pair=XBTUSD)，`c` 第一项为最近成交价。连接 `wss://ws.kraken.com/v2` 后发送以下订阅。

```json
{"method":"subscribe","params":{"channel":"ticker","symbol":["BTC/USD"],"event_trigger":"trades"}}
```

记录订阅受理及流中的 `last` 字段。两个接口的品种写法不同，可映射到共同的 `BTC/USD`。REST 给出单点快照，流可以包含之间的变化。统计逐笔成交时使用带标识的成交频道。[REST 行情参考](https://docs.kraken.com/api-reference/market-data/get-ticker-information) · [WebSocket v2 行情](https://docs.kraken.com/exchange/api-reference/spot-websocket-v2/ticker)

## 比较投递方式

在允许频率内轮询 REST，同时观察流，记录响应时间及字段。若两次轮询之间发生两笔交易，下一次 REST 查询可能只显示较晚的一笔。消息数受推送方式与批处理影响。分别测量 REST 往返时间和收到首次订阅更新的时间。

持续消费行情时，要检查新鲜度、重连和重新同步。[WebSocket 重连指南](/zh/articles/websocket-reconnect/)。
