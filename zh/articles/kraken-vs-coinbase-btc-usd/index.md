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
worked_example: {"title": "数量可以改变两个订单簿的排序", "columns": ["买入量（BTC）", "A 均价", "A 成本（基点）", "A 未成交（BTC）", "B 均价", "B 成本（基点）", "B 未成交（BTC）"], "equation": "\\begin{gathered}\\bar p(q)=\\frac{\\sum_i p_iq_i}{\\sum_iq_i}\\\\S_{\\mathrm{bp}}=10^4\\left(\\frac{\\bar p(q)}{p_{\\mathrm{mid}}}-1\\right)\\end{gathered}", "expression": "VWAP = sum(fill price × fill size) / filled size. Price cost in bp = 10,000 × (VWAP / midpoint − 1).", "chart": [2, 5], "chart_title": "相对 60,000 USD 的价格成本，手续费之前", "chart_type": "line"}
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

## 用多个数量画出深度成本曲线

两组教学用 BTC/USD 盘口使用同一基准 60,000 USD。A 的卖盘分别为 0.03 BTC @60,010、0.04 @60,040、0.02 @60,120。B 为 0.06 @60,020、0.08 @60,065、0.06 @60,100。每次在两边使用相同 BTC 数量，把手续费暂时单列。

买入 0.02 BTC 时，A 只用卖一。买入 0.05 BTC 时，A 的前 0.03 按 60,010，后 0.02 按 60,040，金额 3,001.10 USD，均价 60,022。B 仍能全部按 60,020 成交。若目标是 0.12 BTC，A 记录的各档只有 0.09。单独统计完成率和余量。把缺失成本记作零会让深度不足的一方在中位数统计中得到虚假优势。

{% include editorial_example.html %}

### 采集可比的真实样本

每次记录交易对、档位数、源时间、本地接收时间及盘口两侧。预先设置允许的采样时差，并报告被舍弃比例。估算交易所自身滑点可以用其决策时中间价，直接比较可执行价应统一基准，并把手续费换算到同一报价币种。记录到发单可能发生间隔，因此还需检查可见深度在这段时间里如何变化。

{% include editorial_example_code.html %}

先只修改脚本的数量。接入公开接口时，把两边响应转换成相同的 Decimal 价格和数量，再回放教学样本。[一起比较手续费与价格成本](/zh/articles/compare-exchange-trading-costs/)。
