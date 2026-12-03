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
worked_example: {"title": "每 500 毫秒轮询一次的到达日志", "columns": ["轮询，毫秒", "最近成交 ID", "最近价格，USD", "新增流成交", "轮询漏掉的成交", "快照年龄，毫秒"], "equation": "\\begin{gathered}j(t)=\\max\\{i:r_i\\leq t\\}\\\\\\mathrm{age}(t)=t-r_{j(t)}\\end{gathered}", "expression": "At poll t take the last trade received by t. Its snapshot age equals poll time − trade arrival time.", "chart": [3, 4], "chart_title": "新到达成交与轮询漏掉的成交", "chart_type": "line"}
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

## 将快照覆盖度与完整事件流比较

构造七笔带本地到达时间的成交，用同一个时钟每 500 毫秒读取一次最近成交状态。轮询只能看到当时已经到达的最后一条。时间相同时，示例用更大的成交 ID 决定顺序。轮询本身没有附加网络延迟，这样能单独观察定时取样所漏掉的事件。

{% include editorial_example.html %}

### 区分旧快照和新事件

流收到七笔成交，轮询得到四个不同 ID，有三笔不可见。1,500 和 2,000 毫秒时都返回成交 106，年龄从 70 毫秒增至 570 毫秒。测覆盖率时应分别统计独立事件和重复快照。轮询有返回值，并不代表期间只发生了一笔成交。

{% include editorial_example_code.html %}

在公开数据流上复现时，可以使用成交流的 ID 区分重复，同价成交也可能是独立事件。分别度量采样覆盖率、请求响应时间和决策时刻的数据年龄。
