---
layout: editorial_article
lang: zh
permalink: /zh/articles/partial-fills/
title: "如何处理订单的部分成交"
description: "跟踪成交标识、累计数量、均价与撤销的剩余量。"
author: gromo-zeka
topic: execution
editorial_order: 3
reviewed: "2026-12-03"
---
受理回报表示交易所接到请求，成交才改变持仓。订单记录应保存原始数量、成交明细与平台状态。剩余部分撤销时，已成交部分仍然有效。

## 跟踪十单位订单

第一次成交 4 单位 @100，第二次 3 单位 @101。累计成交 7，均价为 `(4 × 100 + 3 × 101) / 7 = 100.4286`。余下 3 单位随后撤销。持仓变化为 7，订单记录区分成交 7 与撤销 3，费用按每次成交及币种保存。

按稳定的成交标识去重。若消息同时传最后一笔数量和累计量，只增加一次新成交并校对累计值。Binance 的 `executionReport` 有对应的不同字段。[Binance 用户数据流](https://developers.binance.com/en/docs/products/spot/user-data-stream)

## 测试竞态与重连

回放成交 A、成交 B、重复的 B、撤单确认，持仓应保持 7。再测试撤单过程中发生成交的情况，与最后状态核对剩余量。重连后先查询遗漏明细和累计成交再处理该订单。

参见[如何防止重复提交订单](/zh/articles/prevent-duplicate-orders/)。
