---
layout: editorial_article
lang: zh
permalink: /zh/articles/resample-minute-candles-to-hourly/
title: "如何从分钟线合成小时 OHLCV"
description: "按 UTC 边界聚合已收盘分钟线，并明确处理未完成的小时。"
author: gromo-zeka
topic: market-data
editorial_order: 3
reviewed: "2026-12-03"
worked_example: {"title": "完整小时与少一分钟的小时", "columns": ["UTC 起点", "分钟数量", "开盘", "最高", "最低", "收盘", "成交量"], "equation": "\\begin{gathered}O_h=O_0,\\quad H_h=\\max_i H_i,\\quad L_h=\\min_i L_i\\\\ C_h=C_{59},\\qquad V_h=\\sum_{i=0}^{59}V_i\\end{gathered}", "expression": "Hourly open/close use the first/last minute. High and low are extrema, volume is the sum."}
---
用左闭右开 UTC 区间分组。12:00 的小时包含起始时间 12:00 至 12:59 的分钟，13:00 开始下一组。取首分钟的开盘、最大的最高价、最小的最低价、最后一分钟收盘和各分钟成交量之和。

## 用三分钟数据核对

| 起始 UTC | 开盘 | 最高 | 最低 | 收盘 | 成交量 |
| --- | --- | --- | --- | --- | --- |
| 12:00 | 100 | 103 | 99 | 102 | 2 |
| 12:01 | 102 | 104 | 101 | 103 | 3 |
| 12:02 | 103 | 105 | 99 | 100 | 1 |

三分钟合成 O=100、H=105、L=99、C=100、V=6。对连续市场，一小时应有 60 个独立、对齐的已完成分钟。已知没有交易的分钟与数据缺失要按明确规则处理。

## 记录可使用时间

若数据格式用窗口开始标记该小时，则时间戳为 12:00，实际可用时间是 13:00 再加行情延迟。12:30 的信号只能用先前已经完成的输入。四小时聚合也应规定 UTC 锚点，例如 00:00、04:00 与 08:00。

有交易时段的市场要使用对应日历，并单独处理提前结束形成的短窗口。若构造规则一致，可用提供商原生小时线抽样校验。[查找 OHLCV 缺口](/zh/articles/find-ohlcv-gaps/)。

## 发布小时线前核对每个分钟窗口

生成两小时分钟样本。首分钟开盘 100，此后开盘逐分钟加 0.10。每分钟最高比开盘高 0.50、最低低 0.50、收盘高 0.20，成交量为 2。第一小时包括 00:00 至 00:59。最后一分钟开盘 105.90，最高 106.40，收盘 106.10。小时最低 99.50 来自首分钟，总量 120。

去掉第二小时中的 01:11，其余 59 行仍算得出部分极值，不能表明整小时完整。示例会留下分钟数并把最终 OHLCV 置空。应验证分钟起点集合，单纯数行可能让重复的 01:10 掩盖缺失的 01:11。

{% include editorial_example.html %}

### 记录聚合行情何时可用

预先确定 UTC 或交易时段。00:00 可用作索引，完成值需在该小时结束并收到全部数据后使用。回放应另存可用时间。有午休或提前收市时，应由交易所日历确定所需分钟集合。区分提供商定义的零成交分钟及未知缺口。

{% include editorial_example_code.html %}

把被删分钟移到第一小时，观察置空行随之变化。[在真实 CSV 中核对时间间隔](/zh/articles/download-kraken-ohlcv-csv/)。
