---
layout: editorial_article
lang: zh
permalink: /zh/articles/rolling-bitcoin-ether-correlation/
title: "比特币与以太坊收益的滚动相关性"
description: "调整 BTC/USD 与 ETH/USD 的日收益 Pearson 相关窗口。"
author: gromo-zeka
topic: risk
editorial_order: 5
reviewed: "2026-12-03"
worked_example: {"title": "日期匹配与故意错开一天的 BTC/ETH 配对", "columns": ["窗口", "同日 Pearson", "ETH 提前一天", "首个 BTC 收益日期", "最后 BTC 收益日期"], "equation": "\\begin{gathered}u_i=x_i-\\bar x,\\quad v_i=y_i-\\bar y\\\\\\rho_{X,Y}=\\frac{\\sum_i u_iv_i}{\\sqrt{\\sum_i u_i^2\\sum_i v_i^2}}\\end{gathered}", "expression": "Pearson correlation = centered cross-products divided by the product of the two centered norms.", "chart": [1, 2], "chart_title": "日期对齐方式变化时，各窗口的相关系数", "chart_type": "line", "dataset": true}
---
相关性衡量成对收益如何共同变化。图表对齐 BTC/USD 与 ETH/USD 日线，按相同日期的简单收益计算 Pearson 相关。统一缺失处理方式。价格水平可以同向长期走动，而短期收益的相关性仍然不高。

{% include indicator_chart.html id="RollingReturnCorrelation" %}

## 改变相关窗口

若合成收益分别为 1%、2%、3% 和 3%、2%、1%，相关系数为 −1。一个序列为常数时标准差为零，相关系数未定义。在同一日期比较 14、30 与 90 日窗口。短窗口反应更快，波动也可能更大。遇到行情缺口应查看计算实际使用的配对日期。

在投资组合实验中，同时查看双方收益与滚动相关。全样本的高值可能掩盖相关较弱的时期。报告交易所、周期、窗口与缺失配对处理规则。[查找 OHLCV 缺口](/zh/articles/find-ohlcv-gaps/) · [采样频率与夏普比率](/zh/articles/sharpe-ratio-sampling-interval/)。

## 检验错开一天对相关性的影响

使用截至 2026 年 11 月 29 日的同一 Kraken 日线文件。每个收益由两个收盘价计算，30 个收益需要 31 个价格。固定每组 BTC 的日期，计算两次 Pearson。第一次匹配同日截止的 BTC 和 ETH 收益，第二次故意使用早一天的 ETH 收益。样本量不变，但日期配对发生变化。

{% include editorial_example.html %}

30 日窗口中，同日配对的系数为 0.9402，把 ETH 提前一天后变为 −0.1991。两列的样本数和 BTC 日期相同。若一侧序列缺少一根 K 线，按行号拼接就可能产生此类错配。

### 同时检查系数和日期键

错开的一列度量的是另一种关系，在此可用来识别联接时的日期偏差。表格列出 BTC 收益窗口的第一个和最后一个日期。解释相关性变化前，检查两边的 UTC K 线边界和前收盘价处理方法。只保存系数和样本数时，日期错位很难发现。

{% include editorial_example_code.html %}

脚本验证日期连续、样本等长，并处理零方差。数据不全时，同一收益的开始和结束时间在两个资产中都应一致，再将其配成一对。
