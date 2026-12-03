---
layout: editorial_article
lang: zh
permalink: /zh/articles/kraken-vs-coinbase-btc-usd/
title: "Kraken Pro 与 Coinbase Advanced 的 BTC/USD 比较"
description: "在同一报价币种下比较盘口价差、深度以及账户费率。"
author: gromo-zeka
topic: platforms
editorial_order: 2
reviewed: "2026-12-03"
---
两个现货市场都提供美元计价的 BTC/USD 盘口。可在接近的时点读取订单簿，并把账户费率单独纳入计算。

| 项目 | Kraken | Coinbase Advanced |
| --- | --- | --- |
| 请求中的交易对 | `XBTUSD` | `BTC-USD` |
| 订单簿字段 | `asks` 和 `bids` 各行的价格及数量 | `pricebook` 下各档对象的 `price` 与 `size` |
| 公开请求 | [Kraken Depth](https://api.kraken.com/0/public/Depth?pair=XBTUSD&count=5) | [Coinbase Product Book](https://api.coinbase.com/api/v3/brokerage/market/product_book?product_id=BTC-USD&limit=5) |

## 用同一笔假设订单计算

并发获取两个快照，记录本地 UTC 接收时间，提前设定允许的时差。价差基点数为卖一减买一，除以两者的中间价，再乘 10,000。以同一 BTC 数量模拟立即买入，从最低卖价逐档取量。成交均价为各档价格乘数量之和除以实际填满的数量。深度不足的样本应单列统计。

例如买一为 59,990，卖一为 60,010，价差约为 3.33 个基点。若在 60,010 只能买到 0.02 BTC，剩余 0.03 BTC 的价格为 60,025，则 0.05 BTC 的均价为 60,019。可用下单决策时的中间价作为执行成本基准。

在约定的 UTC 时段重复采样，报告中位数、尾部分位数、有效样本和被舍弃的样本。按账户费率加上吃单手续费。对挂单另统计实际成交概率和等待时间。[Kraken 深度文档](https://docs.kraken.com/api-reference/market-data/get-order-book) · [Coinbase 订单簿文档](https://docs.cdp.coinbase.com/api-reference/advanced-trade-api/rest-api/public/get-public-product-book)

参见[比较同一笔成交的交易成本](/zh/articles/compare-exchange-trading-costs/)。
