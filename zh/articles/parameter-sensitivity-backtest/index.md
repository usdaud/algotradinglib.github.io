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
