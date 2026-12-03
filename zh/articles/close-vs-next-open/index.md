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
worked_example: {"title": "两次往返交易的进出场跳空", "columns": ["交易", "收盘成交损益", "次根开盘损益", "进场跳空", "出场跳空", "损益差"], "equation": "\\begin{gathered}P_C=C_{\\mathrm{exit}}-C_{\\mathrm{entry}}\\\\P_O=O_{\\mathrm{after\\ exit}}-O_{\\mathrm{after\\ entry}}\\\\P_O-P_C=\\Delta O_{\\mathrm{exit}}-\\Delta O_{\\mathrm{entry}}\\end{gathered}", "expression": "Difference = exit gap − entry gap for a one-unit long.", "chart": [1, 2], "chart_title": "两种成交模型的单位损益", "chart_type": "line"}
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

## 同时检验进场和出场时机

样本由八根合成 K 线与两笔预设的单单位做多交易组成。第一笔进场从 100 跳到 104，出场从 110 跳到 109。第二笔进场从 102 跳到 99，出场从 108 跳到 110。手续费设为零，以便单独观察成交时点的影响。

{% include editorial_example.html %}

### 根据成交方向解读跳空

改变成交时点之后，第一笔损益少五，第二笔多五，两种约定的最终合计一致，但逐笔结果明显不同。按权益计算仓位的策略还可能因前一次成交而改变后续下单数量。汇总值应和逐笔成交、先后顺序、权益路径一起观察。

{% include editorial_example_code.html %}

最后一根收盘 K 线发出信号时，次开盘模型返回无成交。应把这个状态记录下来。若沿用最后可知价格，便会凭空产生一笔历史数据中没有的成交。
