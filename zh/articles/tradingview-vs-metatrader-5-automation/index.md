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
worked_example: {"title": "六条合成消息中接受三条意图", "columns": ["事件", "收盘，毫秒", "接收，毫秒", "年龄，毫秒", "判定", "累计接受"], "equation": "\\begin{gathered}A=t_{\\mathrm{receive}}-t_{\\mathrm{close}}\\\\0\\le A\\le A_{\\max},\\qquad k\\notin K_{\\mathrm{seen}}\\end{gathered}", "expression": "Accept a fresh intent once if receive time minus bar close is within the configured limit."}
---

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

## 回放迟到或重复的信号

{% include editorial_example.html %}

样例保护期限是收盘后 2,000 毫秒。E1 在 950 毫秒送达，符合条件。E2 重用了相同策略、收盘和方向，是重复消息。E3 迟到 3,100 毫秒，E5 早于所引用的收盘。E6 正好到达允许边界。本表记录接受意图的结果，成交还需另行核对。

### 重启后保留意图标识

一个进程处理多个上下文时，将场所、标的、周期和策略修订版纳入键。示例在内存中演示状态切换。实际集成中持久化这个键及意图，并在重启或提交超时后对账。

{% include editorial_example_code.html %}

调整年龄上限重放同一序列，将分类输出和信号定义一起保存。[成交事件与接收时间](/zh/articles/trade-event-vs-receive-time/) · [防止重复提交订单](/zh/articles/prevent-duplicate-orders/)。
