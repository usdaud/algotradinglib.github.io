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
worked_example: {"title": "撤单竞争中的库存与手续费", "columns": ["事件", "已确认成交量", "活跃剩余量", "加权成交价", "累计手续费", "缺失成交量"], "equation": "\\begin{gathered}Q=\\sum_i q_i,\\quad \\bar p=\\frac{\\sum_i q_ip_i}{Q}\\\\C=\\sum_i q_ip_i+\\sum_i f_i\\end{gathered}", "expression": "Weighted price = sum(q × price) / executed quantity. Cash used includes fees.", "chart": [1, 2], "chart_title": "确认库存与仍挂单的剩余量", "chart_type": "line"}
---
受理回报表示交易所接到请求，成交才改变持仓。订单记录应保存原始数量、成交明细与平台状态。剩余部分撤销时，已成交部分仍然有效。

## 跟踪十单位订单

第一次成交 4 单位 @100，第二次 3 单位 @101。累计成交 7，均价为 `(4 × 100 + 3 × 101) / 7 = 100.4286`。余下 3 单位随后撤销。持仓变化为 7，订单记录区分成交 7 与撤销 3，费用按每次成交及币种保存。

按稳定的成交标识去重。若消息同时传最后一笔数量和累计量，只增加一次新成交并校对累计值。Binance 的 `executionReport` 有对应的不同字段。[Binance 用户数据流](https://developers.binance.com/en/docs/products/spot/user-data-stream)

## 测试竞态与重连

回放成交 A、成交 B、重复的 B、撤单确认，持仓应保持 7。再测试撤单过程中发生成交的情况，与最后状态核对剩余量。重连后先查询遗漏明细和累计成交再处理该订单。

参见[如何防止重复提交订单](/zh/articles/prevent-duplicate-orders/)。

## 核对撤单报告后才送达的成交

样本订单数量为十。A 成交四单位、价格 100，B 成交三单位、价格 101。随后另一个 B 以相同成交 ID 重复送达。撤单报告显示共成交八单位，本地逐笔日志只有七单位，仍缺一单位的细节，但订单已无活跃余额。迟到的 C 以 102 成交一单位。手续费都以报价币种表示。

{% include editorial_example.html %}

### 消除差额之后再使用本地库存

A 和 B 之后加权价为 100.4286，手续费为 0.703。C 到达后确认八单位，加权价为 100.625，手续费为 0.805。两单位取消，实际现金总支出是 805.805。撤单报告提供合计数量，迟到的成交补上第八单位的价格和费用。脚本检查了重复成交及缺失成交两个分支。

{% include editorial_example_code.html %}

若场所发布累计成交量，独立保存这一数字并在两者不一致时查询逐笔成交。生产账本还应检查同一成交 ID 重复却带有冲突数量或费用的情况。
