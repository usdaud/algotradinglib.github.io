---
layout: "editorial_article"
lang: "zh"
permalink: "/zh/articles/best-order-flow-software-2026/"
title: "2026 年推荐的订单流分析软件"
description: "比较 ATAS、Sierra Chart 与 Jigsaw Trading 的足迹图、深度和回放，并按逐笔成交检查 Delta。"
author: "gromo-zeka"
topic: "software"
editorial_order: 9
reviewed: "2026-12-03"
software_screens: [{"key": "atas", "product": "ATAS"}, {"key": "sierra_chart", "product": "Sierra Chart"}, {"key": "jigsaw_trading", "product": "Jigsaw Trading"}]
worked_example: {"title": "逐价格的方向覆盖率与 Delta 上下界", "columns": ["价格", "卖价侧量", "买价侧量", "未分类", "已知 Delta", "可能的下界", "可能的上界"], "equation": "\\begin{gathered}\\Delta=V_{\\mathrm{ask}}-V_{\\mathrm{bid}}\\\\\\Delta_{\\mathrm{possible}}\\in[\\Delta-U,\\Delta+U]\\end{gathered}", "expression": "Delta is classified ask-side volume minus bid-side volume. Unclassified volume U bounds the range."}
---

足迹图按成交价显示分类成交量。订单簿反映挂单，逐笔成交显示实际交易。先看哪个视图支持策略的决策，再确认同一标的、同一时段的数据源能提供所需内容。

| 软件 | 可以先看的视图 | 首要的数据检查 |
| --- | --- | --- |
| ATAS | 按价聚合的足迹图及 Delta | 对齐足迹计算模式、价格合并和数据来源。 |
| Sierra Chart | Numbers Bars 与独立的已记录深度回放 | 分别检查日内记录、买卖侧分类和历史深度。 |
| Jigsaw Trading | Depth & Sales 与短区间 Market Replay | 检查标的和回放连接，并将一次已知成交前后的盘口与成交流对齐。 |

[ATAS 足迹设置](https://help.atas.net/en/support/solutions/articles/72000606631-cluster-settings) · [Sierra Chart Numbers Bars](https://www.sierrachart.com/index.php?l=doc%2FNumbersBars.php) · [Sierra Chart 回放](https://www.sierrachart.com/index.php?file=doc%2FReplayChart.html) · [Jigsaw 回放指南](https://daytradr.jigsawtrading.com/market-replay.html)

## 读取足迹图之前先对齐配置

在一段明显的成交活动附近导出 30 秒数据。对齐合约月份、交易时段、时区、最小价位与成交量过滤。保留成交价、数量、ID 和可用的主动方信息。重连与导入历史后都应检查分类覆盖。数据源可以传来完整数量，同时缺少一部分方向标记。不同推断规则会让相同成交在图上呈现不同结果。

{% include software_screenshots.html screenshots=page.editorial_screenshots %}

## 用原始成交清单核对 Delta

{% include editorial_example.html %}

教学样本中有 15 单位归到卖价侧、11 单位归到买价侧、5 单位方向未知。已知 Delta 为 +4。五单位全归买价侧时可低至 −1，全归卖价侧时可高至 +9。100.25 价位的区间为 −6 到 −4，即使全体样本的区间跨过零，该价位仍为负。

### 明确验收条件

比较时记录未分类数量。要求正 Delta 的规则可以分别测试“已知部分为正”与“所有可能分类下都为正”。若平台推断主动方，检查所用数据是否真的包含原始方向标记。

{% include editorial_example_code.html %}

调整未知方向的数量，再计算区间。[从消息重建订单簿](/zh/articles/rebuild-order-book/) · [期货回放与合约切换](/zh/articles/ninjatrader-vs-sierra-chart-futures-replay/)。
