---
layout: editorial_article
lang: zh
permalink: /zh/articles/maximum-drawdown-equity/
title: "如何从权益曲线计算最大回撤"
description: "找出滚动高点和最深回撤，并编辑图表中的权益序列。"
author: gromo-zeka
topic: risk
editorial_order: 1
reviewed: "2026-12-03"
---
在每个观测点取截至当时的最高权益。带符号的回撤为 `100 × (当前权益 / 运行高点 − 1)`。最大回撤是最低读数的绝对值。使用定期按市价估值的权益，并说明出入金处理方法。[MetaTrader 测试报告的回撤指标](https://www.metatrader5.com/en/terminal/help/algotrading/testing_report)

## 核对五个观测点

| 点位 | 权益 | 运行高点 | 回撤 |
| --- | --- | --- | --- |
| 1 | 100 | 100 | 0% |
| 2 | 120 | 120 | 0% |
| 3 | 90 | 120 | −25% |
| 4 | 105 | 120 | −12.5% |
| 5 | 130 | 130 | 0% |

最大回撤为 25%。末尾创新高，当前回撤为零。在图中选择第三和第五个点，再更改第三行，观察最大跌幅如何变化。

{% include formula_chart.html id="equity-drawdown" %}

日度权益只测量日度观测点，更频繁的记录可能发现更低谷值。报告结果时保留采样频率及高点与谷底时间。还可计算[回撤恢复时间](/zh/articles/drawdown-recovery-time/)。
