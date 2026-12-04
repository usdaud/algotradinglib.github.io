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
software_screens: [{"key": "kraken_pro", "product": "Kraken Pro"}]
---

在活跃的一分钟里多次轮询，然后把结果与事件流并排比较。这样可以直接对照同一[交易 API（英文）](../../../en/pedia/a/api_trading.md)取得[实时行情（英文）](../../../en/pedia/r/real-time_market_data.md)的两种方式。

REST 行情适合页面打开或程序启动时获取快照。WebSocket 在连接存续时推送变化。对照时应统一交易所、交易对和价格字段。

## 在哪里演练这一流程

### Kraken Pro

Kraken Pro 提供图表、逐笔成交和订单簿；公共行情 API 可以给同一市场留下可重复核查的记录。

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 盘口和成交可一同观察，文档说明交易对代码与行情响应结构。

**局限。** 还需核对对应市场的费率、地区、精度及 API 历史范围。少量挂牌的最优价并不能概括大单均价。

**动手试试。** 打开 BTC/USD，记录最优买卖与数量并保存足以覆盖假设 0.1 BTC 的深度，标上时间再单独计算按数量加权的均价。 [官方文档](https://support.kraken.com/articles/kraken-pro-trading-interface-guide)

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

### 区分旧快照和新事件

流收到七笔成交，轮询得到四个不同 ID，有三笔不可见。1,500 和 2,000 毫秒时都返回成交 106，年龄从 70 毫秒增至 570 毫秒。测覆盖率时应分别统计独立事件和重复快照。轮询有返回值，并不代表期间只发生了一笔成交。

在公开数据流上复现时，可以使用成交流的 ID 区分重复，同价成交也可能是独立事件。分别度量采样覆盖率、请求响应时间和决策时刻的数据年龄。

## 设计别人能复核的记录

固定观察区间，两种公共响应逐条存。轮询保存开始、结束、状态和报价。流保存订阅确认、若有的交易所时点、本地接收时点及标识。两个日志用同一个本地时钟比较。

假设两次轮询之间有两笔 60,001、数量也相同的交易。价格变化计数看不到第二笔，独立交易 ID 却能识别两笔。Ticker 合并消息时，消息数量也与逐笔不同。先确定要数成交、报价变化还是消息，再算覆盖率。

### 用快照帮助页面恢复

用户只想快速看一眼价格，单次请求简单方便。能显示报价年龄就显示，页面停留较久再切流。断线后将上次视图标为过期，按协议恢复新状态，避免把旧事件覆盖到新快照。依赖准确盘口的策略需要同步协议，最后成交快照无法补齐轮询间的逐笔。
