---
layout: editorial_article
lang: zh
permalink: /zh/articles/find-ohlcv-gaps/
title: "如何查找 OHLCV 历史中的缺失 K 线"
description: "在计算指标和收益前识别 UTC 时间序列里的缺口和重复记录。"
author: gromo-zeka
topic: market-data
editorial_order: 2
reviewed: "2026-12-03"
worked_example: {"title": "同时发现一个缺口和一个重复时点", "columns": ["UTC 起点", "收盘", "记录数", "有效小时收益（%）"], "equation": "\\begin{gathered}T_{\\mathrm{missing}}=T_{\\mathrm{expected}}\\setminus T_{\\mathrm{observed}}\\\\R_t=100\\left(\\frac{C_t}{C_{t-1}}-1\\right)\\end{gathered}", "expression": "Missing hours = expected timestamps minus observed timestamps. Compute a one-hour return only across adjacent samples.", "chart": [1], "chart_title": "小时行情中的缺口", "chart_type": "line"}
---
先定义预期时间表。连续交易的 BTC/USD 每个 UTC 小时有一个预期窗口。股票分钟线则要依据交易所的时段和节假日。检查已收盘 K 线的**起始时间**与预期索引。

## 看一个缺失小时

若文件包含 00:00、01:00 和 03:00 UTC，中间少了 02:00。01:00 对应收盘到 03:00 对应收盘的收益覆盖两个小时。三期 SMA 仍读取三行，但这些行已不代表连续的三个小时。

对连续市场，把相邻缺口合并为区间并记录数据来源。重复时间要另查，可能是同一根 K 线的多个修订版本，可按提供商及已知更新时间核对。

## 零成交与未知缺失分别处理

先查提供商对无成交区间的规则。保留已知零成交量记录，并为未知缺口打标记。要求等间隔的模型可在缺口后重新预热，或舍弃损坏的测试区间。实时采集还应记录缺口何时填补，以便回放当时实际可见的数据。

[导出 Kraken K 线](/zh/articles/download-kraken-ohlcv-csv/) · [从分钟线合成小时线](/zh/articles/resample-minute-candles-to-hourly/)

## 算收益之前先审核时间轴

样本中 00:00 收盘 100，01:00 收盘 102 的记录有两条，03:00 收盘 108，04:00 收盘 107。五行并不等同于五个不同小时，其中一小时重复，另一小时缺失。00:00 到 01:00 的收盘涨幅为 2%。108/102 − 1 约为 5.88%，但覆盖两小时。补回 02:00 以前，03:00 的单小时收益未定义。

完全相同的记录可保留一份并登记重复次数。价格冲突可能是后续修订，应保存来源和到达时间。脚本将冲突视为错误。连续市场每个 UTC 窗口均有预期记录，有交易时段的市场则依赖交易所日历。

{% include editorial_example.html %}

### 前向填补如何影响下游

若把 102 填到缺失位置，02:00 会出现合成零收益，之后两小时涨幅便落进一个小时，影响波动率和信号。保留缺口标志，并核实该数据源对无成交的实际处理规则。

{% include editorial_example_code.html %}

先删除重复行观察覆盖率，再修改重复行价格来验证冲突处理。[从分钟线聚合小时线](/zh/articles/resample-minute-candles-to-hourly/)。
