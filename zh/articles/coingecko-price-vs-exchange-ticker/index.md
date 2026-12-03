---
layout: editorial_article
lang: zh
permalink: /zh/articles/coingecko-price-vs-exchange-ticker/
title: "为什么 CoinGecko 价格与交易所行情不同"
description: "区分聚合参考价、最近成交、买卖报价与历史收盘价。"
author: gromo-zeka
topic: market-data
editorial_order: 4
reviewed: "2026-12-03"
worked_example: {"title": "换算报价币种会反转首个差异的正负", "columns": ["UTC", "聚合 USD", "平台 USD", "换算后 USD", "原差额（基点）", "换算差额（基点）"], "equation": "\\begin{gathered}P_{\\mathrm{USD}}=P_{\\mathrm{USDT}}\\cdot Q_{\\mathrm{USDT/USD}}\\\\ \\Delta_{\\mathrm{bp}}=10^4\\left(P_{\\mathrm{USD}}/P_{\\mathrm{reference}}-1\\right)\\end{gathered}", "expression": "Convert the rate to USD first. The relative difference in bp is 10,000 × (converted/reference − 1).", "chart": [1, 2, 3], "chart_title": "统一为美元后的报价", "chart_type": "line"}
---
CoinGecko 提供聚合参考价。其方法会过滤异常行情，再按成交量加权。Kraken 最新成交字段来自一个特定平台与交易对。买卖报价对应当时的订单簿及可用数量。日线收盘价对应历史窗口结束。[CoinGecko 方法](https://www.coingecko.com/en/methodology) · [Kraken 行情字段](https://docs.kraken.com/api-reference/market-data/get-ticker-information)

## 使用一致的比较条件

统一资产与报价币种，并记录字段及时间。若假设参考价为 60,000，交易所最新成交为 60,030，差异为 `10,000 × (60,030/60,000 − 1) = 5` 个基点。来源市场、更新时间及当时价差都会影响结果。评估可成交价格时应查看对应盘口方向与可用数量。

本站首页通过 CoinGecko 展示 BTC 与 ETH，历史指标示例使用 Kraken BTC/USD 已收盘 K 线。研究策略成交时应与执行模型统一交易所、品种与时间定义。聚合价格适合市场概览。

[比较同为美元计价的 Kraken 与 Coinbase 订单簿](/zh/articles/kraken-vs-coinbase-btc-usd/)。

## 先统一报价币种

假设 10:00 UTC 聚合美元价为 60,000，美元市场最新成交为 60,030，USDT 市场显示 60,100。把 60,100 USDT 直接当美元，会得出高 16.67 个基点。若同一时刻 USDT/USD 为 0.998，则 **60,100 × 0.998 = 59,979.80 USD**，差异变为低 3.37 个基点。这是展示单位问题的教学样本。

换算后仍可能有差异。聚合价来自多个市场，场内最后成交可能落后于盘口，更新时间也可能不同。第一行 60,030 对聚合价高 5 基点；能否以该价买入所需数量，要检查可成交深度。

{% include editorial_example.html %}

### 保存可复现的对照字段

记录币种标识、交易对、价格字段、来源时间与接收时间。汇率也有自己的时间戳，按事先定好的容忍度处理时差。提前选定最新成交、中间价或按某一侧深度计算的成交价。聚合方法及异常行情筛选可见 [CoinGecko 方法文档](https://www.coingecko.com/en/methodology)。

{% include editorial_example_code.html %}

把第一行换算系数改成 1，观察两列差额如何对齐，再用错开的时间检验影响。[测量行情延迟](/zh/articles/measure-market-data-latency/)。
