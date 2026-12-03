---
layout: editorial_article
lang: zh
permalink: /zh/articles/market-vs-limit-orders-sandbox/
title: "如何在沙盒测试市价单与限价单"
description: "用已知订单簿检验成交价、部分成交与剩余数量。"
author: gromo-zeka
topic: execution
editorial_order: 4
reviewed: "2026-12-03"
worked_example: {"title": "在同一卖盘上独立测试五笔订单", "columns": ["订单", "已成交", "仍挂单", "已取消", "实付", "均价"], "equation": "\\begin{gathered}Q_{\\mathrm{filled}}=\\sum_i q_i\\\\Q_{\\mathrm{remain}}=Q-Q_{\\mathrm{filled}}\\\\P_{\\mathrm{avg}}=\\frac{\\sum_i q_ip_i}{Q_{\\mathrm{filled}}}\\end{gathered}", "expression": "Remaining quantity = requested − executed. Average paid price = executed notional / executed quantity.", "chart": [1, 2, 3], "chart_title": "逐单比较可成交数量和剩余数量", "chart_type": "line"}
---
市价单按平台规则立即寻求可用流动性。限价买单可在限价以内成交，剩余量取决于有效期、深度及平台规则。先用隔离的固定样本验证结果，再在模拟环境检查订单状态。

## 比较相同买入数量

假设卖盘有 2 单位 @101 和 3 单位 @102。不受额外限制的立即买入 3 单位时，模拟成交为 2 @101 和 1 @102，均价 101.3333。限价 101 则可成交 2，余下 1。普通挂单可保留剩余数量，立即成交剩余撤销型会撤掉该部分。

先核对下单数量单位。某些 API 市价买入用报价币种金额，限价单通常用基础币种数量。需查对应品种与订单类型。使用最新交易规则确认价格和数量步长。[Binance 现货订单参考](https://developers.binance.com/en/docs/products/spot/rest-api/trading-endpoints) · [OKX 下单 API](https://www.okx.com/docs-v5/en/#order-book-trading-trade-post-place-order)

## 在模拟环境核对状态

先验证无效价格或数量。再记录有效订单的受理、成交或过期及最终核对。测试剩余量撤单，以及终态前发生的成交。使用虚拟余额并记录环境，模拟盘口与固定样本会不同。

[比较 Binance Spot Testnet 与 OKX Demo](/zh/articles/binance-testnet-vs-okx-demo/)。

## 每笔订单都从相同深度开始

卖盘有两单位报价 101、三单位报价 102。每行都从相同深度开始。市价买三单位共支付 304。限价 101 只能以 202 买两单位，最后一单位交由有效期规则处理。数量使用基础资产单位，价格和支付金额使用报价资产单位。

{% include editorial_example.html %}

### 分别检查状态和现金

限价 100 没有立即成交，所以均价留空。市价买六单位耗尽五单位的可用量，示例按即时执行规则取消余量。检查每行已成交、挂单和取消数量之和是否等于申请数量。即使均价计算正确，这个等式仍能发现状态映射错误。

{% include editorial_example_code.html %}

示例订单簿是静态的，没有模拟买方排队和新流入委托。可以在模拟环境自己的订单簿上复测状态处理。比较之前确认场所的有效期规则和成交保护价。
