---
layout: editorial_article
lang: zh
permalink: /zh/articles/parameter-sensitivity-backtest/
title: "检查回测参数的稳定性"
description: "用相邻参数、费用压力与冻结的验证流程辨别脆弱的峰值。"
author: gromo-zeka
topic: backtesting
editorial_order: 5
reviewed: "2026-12-03"
worked_example: {"title": "相同 BTC/USD 历史上的九组 SMA 参数", "columns": ["快线 / 慢线", "成交次数", "费率 0.10% 时收益，%", "费率 0.25% 时收益，%", "基准回撤，%", "最终 BTC"], "equation": "\\begin{gathered}I_{t+1}=\\mathbf{1}\\{SMA_{\\mathrm{fast},t}>SMA_{\\mathrm{slow},t}\\}\\\\R=100\\left(\\frac{E_{\\mathrm{end}}}{E_{\\mathrm{start}}}-1\\right)\\end{gathered}", "expression": "After each close, set next-open long state if fast SMA is above slow SMA. Return% = 100 × (end equity / start equity − 1).", "chart": [2, 3], "chart_title": "不同 SMA 周期与手续费下的净收益", "chart_type": "line", "dataset": true}
---
参数搜索中，某个设置可能特别高而周围结果较弱。用相同样本、成交规则和费用对比相邻设置，保存成交次数、换手与回撤。

## 查看一张小网格

下表是移动平均实验的合成净收益。

| 快线 / 慢线 | 30 | 40 | 50 |
| --- | --- | --- | --- |
| 10 | 1.0% | 0.7% | 1.1% |
| 15 | 0.9% | 8.9% | 0.8% |
| 20 | 1.1% | 1.0% | 0.9% |

定位 15/40 中贡献额外收益的各笔成交。可尝试移动开始日期、提高费用或暂时移除最大盈利交易作为诊断。比较峰值与相邻设置的中位数。收益、成本与回撤变化较小的区域往往更适合进一步验证。

## 保留选择过程

记录搜索边界、输入快照和选择指标。看过测试结果后再缩小网格，会使该时期成为开发样本。保留原评估，并在新的时间窗口验证冻结的参数。[滚动 walk-forward 测试](/zh/articles/walk-forward-testing/) · [手续费与滑点压力测试](/zh/articles/backtesting-fees-and-slippage/)。

## 在已收盘日线上运行九组参数

所有组合都用固定的 Kraken BTC/USD 样本，第 41 根 K 线才允许第一次成交，此时所有慢线都已得到足够历史。开盘时比较截至 **前一根收盘** 的两条 SMA。快线在慢线上方时用现金扣除手续费后买入，否则保持现金或全部卖出。最后仍持有的 BTC 用当日收盘价估值，表中另列该数量，便于确认哪些组合仍有头寸。

{% include editorial_example.html %}

基准费率下 15/40 的收益为 9.55%，将慢线改为 30 后则为 −0.64%。后者有四次成交，前者仅两次，持有 BTC 的日期也随之改变。评估 15/40 的稳健性前，应该先核对成交日期。

### 将收益和成交数、回撤放在一起看

手续费按每次成交收取。均线参数的小幅变化可能改变交叉日期，进而改变成交次数。将基础费率收益、高费率收益和按日收盘计算的回撤一起比较。如果某组收益很高而相邻参数的路径明显不同，可以逐笔核对成交日。

{% include editorial_example_code.html %}

这段历史较短，用于检查计算。比较参数时对每组使用同一个首个交易日和价格文件。进行样本外验证时，在下一个评估窗口打开前冻结参数。
