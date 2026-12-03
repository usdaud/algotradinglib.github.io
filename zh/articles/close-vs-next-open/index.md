---
layout: editorial_article
lang: zh
permalink: /zh/articles/close-vs-next-open/
title: "回测成交应使用本根收盘还是下一根开盘"
description: "在相同信号下，用四单位的开盘跳价说明成交时点如何影响结果。"
author: gromo-zeka
topic: backtesting
editorial_order: 2
reviewed: "2026-12-03"
---
依赖收盘价的信号在 K 线收盘后才可获得。下一开盘市价模型用后一根 K 线的开盘成交。若要模拟真实收盘委托，信号需在相应提交截止前可见。采用理想化收盘价时，应把它标为模拟假设。[Backtrader 成交时点](https://www.backtrader.com/docu/order-creation-execution/order-creation-execution/) · [LEAN 的 K 线可用时间](https://www.quantconnect.com/docs/v2/writing-algorithms/key-concepts/time-modeling/periods)

## 比较一笔假设交易

收盘 100 时生成买入信号，下一根开盘 104。两种实验都以 110 退出，费用设为零。

| 假设 | 买入价 | 卖出价 | 单位利润 |
| --- | --- | --- | --- |
| 信号 K 线收盘 | 100 | 110 | 10 |
| 下一根开盘 | 104 | 110 | 6 |

四单位差别来自开盘跳价。反向跳空也可能使下一开盘更便宜。用相同信号运行两种模型，记录信号、提交、成交时间及参考价。对缺少下一根开盘的最终信号单独标记。

若 K 线时间戳表示起点，需加上区间长度确定最早可使用收盘价的时间。还应检查分段、假日和闭市。[三种 Python 引擎的下一开盘实验](/zh/articles/one-strategy-three-python-engines/)。
