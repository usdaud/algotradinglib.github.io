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
software_screens: [{"key": "binance_testnet", "product": "Binance Spot Testnet"}, {"key": "okx_demo", "product": "OKX Demo Trading"}]
---

给同一个模拟订单簿的两个副本输入相同买量。[市价单（英文）](../../../en/pedia/m/market_order.md)可以直接使用可得价格，[限价单（英文）](../../../en/pedia/l/limit_order.md)则需要关注下一档报价超过限价时还剩多少。

市价单按平台规则立即寻求可用流动性。限价买单可在限价以内成交，剩余量取决于有效期、深度及平台规则。先用隔离的固定样本验证结果，再在模拟环境检查订单状态。

## 在哪里演练这一流程

### Binance Spot Testnet

Binance Spot Testnet 是独立凭证、虚拟余额的 API 练习环境，适合测试现货请求、过滤器和响应。

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 可以自动验证请求、受理状态、撤单与成交对账，无需出资账户。

**局限。** 重置可能清除状态，接口范围也与生产不同。这里的市场行为不适合估计实盘成交质量。

**动手试试。** 在测试账户先读取交易对元数据，构造一条有效请求与一条刻意违反数量步长的请求，记下订单跟踪器如何区分参数拒绝和已挂单。 [官方文档](https://developers.binance.com/docs/binance-spot-api-docs/faqs/testnet)

### OKX Demo Trading

OKX Demo Trading 是交易所的模拟环境。使用 API 时，对适用请求需使用演示凭证与文档中的模拟标志。

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 网页、App 和测试 API 的独立入口有助于验证订单是否出现在预期环境、应用是否正确识别状态。

**局限。** 地区及账户模式影响可用市场和接口。队列行为与成交价格只属于模拟。

**动手试试。** 先查模式和产品类别，再按 ID 回读测试订单，撤掉剩余数量，并在同一个演示环境确认最终状态。 [官方文档](https://www.okx.com/help/how-do-i-use-demo-trading)

## 比较相同买入数量

假设卖盘有 2 单位 @101 和 3 单位 @102。不受额外限制的立即买入 3 单位时，模拟成交为 2 @101 和 1 @102，均价 101.3333。限价 101 则可成交 2，余下 1。普通挂单可保留剩余数量，立即成交剩余撤销型会撤掉该部分。

先核对下单数量单位。某些 API 市价买入用报价币种金额，限价单通常用基础币种数量。需查对应品种与订单类型。使用最新交易规则确认价格和数量步长。[Binance 现货订单参考](https://developers.binance.com/en/docs/products/spot/rest-api/trading-endpoints) · [OKX 下单 API](https://www.okx.com/docs-v5/en/#order-book-trading-trade-post-place-order)

## 在模拟环境核对状态

先验证无效价格或数量。再记录有效订单的受理、成交或过期及最终核对。测试剩余量撤单，以及终态前发生的成交。使用虚拟余额并记录环境，模拟盘口与固定样本会不同。

[比较 Binance Spot Testnet 与 OKX Demo](/zh/articles/binance-testnet-vs-okx-demo/)。

## 每笔订单都从相同深度开始

卖盘有两单位报价 101、三单位报价 102。每行都从相同深度开始。市价买三单位共支付 304。限价 101 只能以 202 买两单位，最后一单位交由有效期规则处理。数量使用基础资产单位，价格和支付金额使用报价资产单位。

### 分别检查状态和现金

限价 100 没有立即成交，所以均价留空。市价买六单位耗尽五单位的可用量，示例按即时执行规则取消余量。检查每行已成交、挂单和取消数量之和是否等于申请数量。即使均价计算正确，这个等式仍能发现状态映射错误。

[下载 Python 校验脚本](../../../assets/downloads/editorial/market-vs-limit-orders-sandbox.py)

示例订单簿是静态的，没有模拟买方排队和新流入委托。可以在模拟环境自己的订单簿上复测状态处理。比较之前确认场所的有效期规则和成交保护价。

## 先测试一个简单的失败

将假设限价买单挂在最优卖价以下。受理状态不会自行改变仓位。给这张单一次部分成交，费用用计价货币。核对现金只扣已成交金额和费用、仓位只加成交量，且剩余仍可查。撤销剩余后，独立核对最终成交量，不只看撤单回执。

市价单另做一例。票据接收 250 计价币预算，第一档单价 101，必须买整单位。费用前只够两单位，剩 48。若 API 把 250 当作基础币数量，则完全不同。在截图订单及本地日志旁写清单位。

### 把未成交当作正常结果单独测

重复相同限价，但盘口从未达到。测试空成交清单、模型中挂单时冻结资金和撤销后解冻。若模拟器一触价就成交，记下排队假设，再与到价但未成交的情形对照。两条路径都能检查余额、提醒及报告如何理解最终状态。
