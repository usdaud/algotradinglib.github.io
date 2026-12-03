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
---
CoinGecko 提供聚合参考价。其方法会过滤异常行情，再按成交量加权。Kraken 最新成交字段来自一个特定平台与交易对。买卖报价对应当时的订单簿及可用数量。日线收盘价对应历史窗口结束。[CoinGecko 方法](https://www.coingecko.com/en/methodology) · [Kraken 行情字段](https://docs.kraken.com/api-reference/market-data/get-ticker-information)

## 使用一致的比较条件

统一资产与报价币种，并记录字段及时间。若假设参考价为 60,000，交易所最新成交为 60,030，差异为 `10,000 × (60,030/60,000 − 1) = 5` 个基点。来源市场、更新时间及当时价差都会影响结果。评估可成交价格时应查看对应盘口方向与可用数量。

本站首页通过 CoinGecko 展示 BTC 与 ETH，历史指标示例使用 Kraken BTC/USD 已收盘 K 线。研究策略成交时应与执行模型统一交易所、品种与时间定义。聚合价格适合市场概览。

[比较同为美元计价的 Kraken 与 Coinbase 订单簿](/zh/articles/kraken-vs-coinbase-btc-usd/)。
