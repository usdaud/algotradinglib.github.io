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
worked_example: {"title": "低手续费在什么订单规模下失去优势", "columns": ["名义金额", "B 价格基点", "A 总基点", "B 总基点", "A 金额成本", "B 金额成本"], "equation": "\\begin{gathered}C_{\\mathrm{bp}}=r_{\\mathrm{bp}}+s_{\\mathrm{bp}}\\\\C_{\\mathrm{cash}}\\simeq N\\frac{C_{\\mathrm{bp}}}{10^4}\\\\s_B^\\star=r_A+s_A-r_B=12+4-7=9\\ \\mathrm{bp}\\end{gathered}", "expression": "Total bp = fee bp + price cost bp. At the assumed rates, B ties A if B's price cost is 9 bp.", "chart": [2, 3], "chart_title": "各名义金额下的总成本（基点）", "chart_type": "line"}
---
统一方向、数量、报价币种与决策时间。买入的执行价格成本为成交数量乘以成交单价减基准单价。卖出时反转价差。手续费若以另一种资产收取，要换算成报价币种。

## 尝试两家假设平台

名义金额为 1,000 时，手续费率 10 个基点等于 1.00。若执行价格成本为 5 个基点，再加 0.50。另一平台收费 6 个基点，执行价格成本为 12 个基点，同一金额的总成本为 1.80。一个基点等于 0.01%。计算器固定参考名义金额，适合估计小幅价格变化。实际入账应使用每笔成交的数量和费用。

{% include formula_chart.html id="execution-cost" %}

## 分开计算进场与退出

各方向用各自决策时的盘口中间价。执行价与中间价的差已包含当时价差的一部分，计算时应计一次。跨档成交取数量加权均价，并保留未成交量。评估挂单时也记录成交率与等待时间。

按品种查询当前费率。[Kraken 与 Coinbase 的 BTC/USD 示例](/zh/articles/kraken-vs-coinbase-btc-usd/)可用于订单簿计算，[交易所比较](/zh/articles/best-crypto-exchanges/)包含费率表链接。

## 先计算可容忍的成交偏差

假设 A 收取 12 个基点，当前各规模的价格成本约为 4 个基点。B 只收 7 个基点，但各档深度不同。用统一决策中间价估算多个规模的价格成本。这里的费率为教学输入。名义金额 1,000 且 B 有 1 基点价格成本时，B 的费用为 0.80，A 为 1.60。名义金额 10,000 且 B 有 15 基点价格成本时，B 成本 22，A 为 16。B 节省 5 基点手续费，在价格成本达到 9 基点时打平。

把基点相加是方便的估计。精确记账应保存基准、各笔真实成交金额和费用，因为费率可能按实际成交额计收。若成交价优于基准，价格成本可以为负。

{% include editorial_example.html %}

### 统一成本基准

买入均价对照路由前的中间价，卖出反转价差。如果用买一或卖一做参考，半价差会落在该价格成本之外。按预定义口径计入一次。部分成交单列完成比例，转发剩余订单产生的延迟与费用另计。买卖两边分别估算后再合计。

{% include editorial_example_code.html %}

用多个订单簿快照的跨档结果替换教学 B 列，再按规模比较分位数。[对照四种数量的盘口成交](/zh/articles/kraken-vs-coinbase-btc-usd/)。
