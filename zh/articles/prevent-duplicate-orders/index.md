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
---
提交超时可能表示结果未知。交易所可能已受理订单，而客户端没有收到回复。请求前持久化意图和客户订单编号，并记录账户、平台、品种及方向。

## 回放确认丢失

客户端发出编号为 `paper-1042` 的买单，交易所受理并成交，但确认在途中丢失。客户端应记为待核对，再查询订单与成交。用新编号重发可能买入第二次。即使用同一编号，也要确认交易所规定的唯一性范围，部分平台只检查当前开放订单。

每个未完成意图交给一个处理者，可通过事务认领。结果只记一次，并保存交易所订单编号。重启先核对未完事项。若查询暂时无结果，应保持不确定状态并按平台规则决定何时可以重试。[Binance 超时说明](https://developers.binance.com/en/docs/products/spot/rest-api) · [Kraken 客户订单编号](https://docs.kraken.com/exchange/guides/general/clordid)

分别模拟挂单已受理和立即成交后回复丢失。台账应对应一个意图与正确的成交仓位。[处理部分成交](/zh/articles/partial-fills/)。
