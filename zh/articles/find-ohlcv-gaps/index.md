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
---
先定义预期时间表。连续交易的 BTC/USD 每个 UTC 小时有一个预期窗口。股票分钟线则要依据交易所的时段和节假日。检查已收盘 K 线的**起始时间**与预期索引。

## 看一个缺失小时

若文件包含 00:00、01:00 和 03:00 UTC，中间少了 02:00。01:00 对应收盘到 03:00 对应收盘的收益覆盖两个小时。三期 SMA 仍读取三行，但这些行已不代表连续的三个小时。

对连续市场，把相邻缺口合并为区间并记录数据来源。重复时间要另查，可能是同一根 K 线的多个修订版本，可按提供商及已知更新时间核对。

## 零成交与未知缺失分别处理

先查提供商对无成交区间的规则。保留已知零成交量记录，并为未知缺口打标记。要求等间隔的模型可在缺口后重新预热，或舍弃损坏的测试区间。实时采集还应记录缺口何时填补，以便回放当时实际可见的数据。

[导出 Kraken K 线](/zh/articles/download-kraken-ohlcv-csv/) · [从分钟线合成小时线](/zh/articles/resample-minute-candles-to-hourly/)
