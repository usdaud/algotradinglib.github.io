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
worked_example: {"title": "样本中买入持有 BTC 的日度回撤", "columns": ["收盘日期，UTC", "权益，USD", "峰值权益，USD", "回撤，%", "峰值日期，UTC"], "equation": "\\begin{gathered}M_t=\\max_{s\\le t}E_s\\\\D_t=100\\left(\\frac{E_t}{M_t}-1\\right)\\\\MDD=-\\min_t D_t\\end{gathered}", "expression": "Drawdown% = 100 × (equity / running peak − 1). MDD is the magnitude of the worst point.", "chart": [3], "chart_title": "全部 120 根日线的回撤", "chart_type": "line", "dataset": true}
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

## 在历史行情中定位峰值与谷底

假设在 2026 年 8 月 2 日的 Kraken 样本首个收盘价，用 1,000 USD 买入 BTC。持仓数量保持不变，用日线收盘价估值至 11 月 29 日，忽略手续费。权益创新高时更新最高值及日期，后来低于峰值的各行继续保留这两个字段，便于核对回撤分母。

{% include editorial_example.html %}

### 反弹后仍可能处于回撤

按日收盘计算的最大回撤为 **32.089%**，峰值日期为 9 月 21 日，谷底在 11 月 20 日。最后一个收盘价仍比早先峰值低 **30.764%**。曲线既展示了谷底之后的反弹，也显示了始终未回到最高点。日期与图表都来自相同的 120 个收盘价。

{% include editorial_example_code.html %}

账户从样本的首个估值开始。若文件之前曾出现更早的峰值，后续的分母、峰值日期和回撤都可能改变。两份报告比较时，应先固定样本区间和峰值约定。
