---
layout: editorial_article
lang: zh
permalink: /zh/articles/prevent-duplicate-orders/
title: "请求超时后如何防止重复订单"
description: "先持久化下单意图，在重试前对不确定的提交结果进行核对。"
author: gromo-zeka
topic: execution
editorial_order: 5
reviewed: "2026-12-03"
worked_example: {"title": "确认丢失期间唯一的订单意图", "columns": ["检查点", "本地状态", "场所订单数", "场所成交量"], "equation": "N_{\\mathrm{submit}}(\\mathrm{intent})=1", "expression": "One claimed intent produces one submission in the lost-acknowledgement replay."}
---
提交超时可能表示结果未知。交易所可能已受理订单，而客户端没有收到回复。请求前持久化意图和客户订单编号，并记录账户、平台、品种及方向。

## 回放确认丢失

客户端发出编号为 `paper-1042` 的买单，交易所受理并成交，但确认在途中丢失。客户端应记为待核对，再查询订单与成交。用新编号重发可能买入第二次。即使用同一编号，也要确认交易所规定的唯一性范围，部分平台只检查当前开放订单。

每个未完成意图交给一个处理者，可通过事务认领。结果只记一次，并保存交易所订单编号。重启先核对未完事项。若查询暂时无结果，应保持不确定状态并按平台规则决定何时可以重试。[Binance 超时说明](https://developers.binance.com/en/docs/products/spot/rest-api) · [Kraken 客户订单编号](https://docs.kraken.com/exchange/guides/general/clordid)

分别模拟挂单已受理和立即成交后回复丢失。台账应对应一个意图与正确的成交仓位。[处理部分成交](/zh/articles/partial-fills/)。

## 重现订单成交后响应超时

用 SQLite 存储内部订单意图，用 Python 字典模拟交易场所。先保存稳定的业务键和客户订单 ID，再用条件更新将状态从 `new` 改为 `submitting`，提交事务后才模拟发送。场所成交一单位，但响应丢失。本地超时后记录 `unknown`。第二个任务执行相同条件更新时影响行数为零，因此不会再次发送。

{% include editorial_example.html %}

### 按订单标识核对未知结果

示例用已存的客户订单 ID 找到原始成交，本地最终为 `filled`，仓位为一。如果重试用全新的 ID 且没有保护，可能再买入一单位。表里同时保留本地状态和场所成交数，因此能看到本地结果尚未知但场所已经成交的情况。

{% include editorial_example_code.html %}

内存数据库仅用于演示。真实重启需要持久化数据库，并恢复检查 `submitting` 和 `unknown`。场所状态查询也可能暂时查不到订单，应等到文档规定的重试条件和核对证据均满足后才重新提交。
