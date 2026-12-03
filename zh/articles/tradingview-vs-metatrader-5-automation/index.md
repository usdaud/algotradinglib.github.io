---
layout: "editorial_article"
lang: "zh"
permalink: "/zh/articles/tradingview-vs-metatrader-5-automation/"
title: "TradingView 与 MetaTrader 5 的策略自动化比较"
description: "比较 Pine 警报到执行的流程与 MQL5 EA，并检查信号迟到和重复。"
author: "gromo-zeka"
topic: "software"
editorial_order: 6
reviewed: "2026-12-03"
software_screens: [{"key": "tradingview", "product": "TradingView", "index": 1}, {"key": "metatrader5", "product": "MetaTrader 5"}]
---

只发出一次模拟信号，然后追踪到经纪商确认结果。使用[交易 API（英文）](../../../en/pedia/a/api_trading.md)时检查提醒与接收服务日志。使用 EA 时沿终端的[执行事件（英文）](../../../en/pedia/e/execution.md)找到同一笔订单。

在 TradingView 中，条件常以 Pine 脚本写在图表上。用 webhook 时，接收、映射标的及提交订单由连接的程序处理。MetaTrader 5 的 EA 则在终端接收事件并通过账户连接提交请求。两条路径都需要决策日志，日志位置取决于执行流程。

| 问题 | TradingView webhook | MetaTrader 5 EA |
| --- | --- | --- |
| 决策在哪里生成？ | 警报使用创建时的 Pine 脚本及图表设置副本。改变重要输入后重新创建警报。 | EA 在终端事件中运行。检查图表标的以及此时可用的已收盘 K 线。 |
| 如何证明发生了成交？ | 在连接程序中核对场所确认与成交。Pine 警报表示条件已触发。 | 核对终端交易事件及成交历史，并保留请求结果。 |
| 重启后如何恢复？ | 载入已保存的意图，与实际执行场所对账。 | 恢复策略状态，用活动订单和历史成交验证日志。 |

[TradingView 警报语义](https://www.tradingview.com/pine-script-docs/concepts/alerts/) · [Webhook 配置与超时](https://www.tradingview.com/support/solutions/43000529348-how-to-configure-webhook-alerts/) · [MQL5 报价事件](https://www.mql5.com/en/docs/event_handlers/ontick) · [MQL5 交易事务](https://www.mql5.com/en/docs/event_handlers/ontradetransaction)

## 用两个已知收盘点验收

选择一个周期，核对已知收盘附近的两个信号。保存场所标的、UTC 收盘时间、算法版本、方向和策略 ID。将有效警报作为新的交易意图记录。实际成交单独保留经纪商 ID、数量、成交价和费用，用结构化事件来核对。

Webhook 接收端可以先可靠地记录，再把实际提交交给独立处理步骤。EA 则需要等待预期的终端事件，并结合历史成交核对。如果两套系统对 K 线时区或边界的设置不同，即使指标周期一致，决策也可能错位。

{% include software_screenshots.html screenshots=page.editorial_screenshots %}

## 一个信号，三条消息

举例设定收盘后两秒的有效期。第一条提醒在 950 毫秒后到达，进入订单队列。重试带着相同的策略、K 线和方向，留在投递日志即可。另一条提醒在其 K 线结束 3.1 秒后才来，已超过有效期。

在 TradingView 路径上，将提醒 ID、接收程序的决策与经纪商订单对应起来。在 MetaTrader 中，从 EA 的日志追踪到交易事件。接受信号只是核对的开始，接着确认经纪商实际收到了哪一笔订单。

持久保存信号 ID、场所、标的、周期与策略版本。重启后若再次收到相同提醒，就能查到此前订单的状态。[事件与接收时间](/zh/articles/trade-event-vs-receive-time/) · [处理重复提交](/zh/articles/prevent-duplicate-orders/)
