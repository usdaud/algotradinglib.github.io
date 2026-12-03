---
layout: editorial_article
lang: zh
permalink: /zh/articles/compare-exchange-trading-costs/
title: "如何比较不同交易所同一笔成交的成本"
description: "使用统一基准、账户手续费和模拟成交对比单笔订单的基点成本。"
author: gromo-zeka
topic: platforms
editorial_order: 6
reviewed: "2026-12-03"
---
统一方向、数量、报价币种与决策时间。买入的执行价格成本为成交数量乘以成交单价减基准单价。卖出时反转价差。手续费若以另一种资产收取，要换算成报价币种。

## 尝试两家假设平台

名义金额为 1,000 时，手续费率 10 个基点等于 1.00。若执行价格成本为 5 个基点，再加 0.50。另一平台收费 6 个基点，执行价格成本为 12 个基点，同一金额的总成本为 1.80。一个基点等于 0.01%。计算器固定参考名义金额，适合估计小幅价格变化。实际入账应使用每笔成交的数量和费用。

{% include formula_chart.html id="execution-cost" %}

## 分开计算进场与退出

各方向用各自决策时的盘口中间价。执行价与中间价的差已包含当时价差的一部分，计算时应计一次。跨档成交取数量加权均价，并保留未成交量。评估挂单时也记录成交率与等待时间。

按品种查询当前费率。[Kraken 与 Coinbase 的 BTC/USD 示例](/zh/articles/kraken-vs-coinbase-btc-usd/)可用于订单簿计算，[交易所比较](/zh/articles/best-crypto-exchanges/)包含费率表链接。
