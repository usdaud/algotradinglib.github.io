---
layout: "editorial_article"
lang: "zh"
permalink: "/zh/articles/best-python-backtesting-libraries-2026/"
title: "2026 年推荐的 Python 回测库"
description: "按成交语义、历史数据粒度和参数网格大小比较 Backtesting.py、Backtrader、vectorbt 和 NautilusTrader。"
author: "gromo-zeka"
topic: "software"
editorial_order: 2
reviewed: "2026-12-03"
software_screens: [{"key": "backtrader", "product": "Backtrader"}, {"key": "nautilustrader", "product": "NautilusTrader"}]
worked_example: {"title": "每组参数三个 float64 数组的内存", "columns": ["参数组数", "K 线数", "数组数", "512 MiB 内的组数", "数组，MiB"], "equation": "B=n_{\\mathrm{bars}}\\,n_{\\mathrm{configs}}\\,n_{\\mathrm{arrays}}\\cdot 8", "expression": "Estimated array bytes = bars × configurations × number of float64 arrays × eight bytes.", "chart": [4], "chart_title": "参数组数对数组大小的影响", "chart_type": "bar"}
---

简短的 Notebook、256 组参数扫描与二级行情回放需要不同工具。先用固定小样本核对成交，再放大满足数据和执行要求的实现。

| 库 | 适合先试的工作 | 要先检查什么 |
| --- | --- | --- |
| Backtesting.py | 易于阅读的单标的 K 线实验 | `trade_on_close`、指标预热、费用和期末未平仓。 |
| Backtrader | 多数据源、回调和较细的订单流程 | 常规历史市价单在下一根开盘成交，记录第一根有效 K 线和经纪商设置。 |
| vectorbt | 以数组操作扫描大量参数和信号 | 对齐信号及成交价，检查共享现金和数组广播的形状。 |
| NautilusTrader | 需要逐笔成交、报价和深度更新 | 核对订单簿类型、历史事件、时间顺序和成交规则。 |

[Backtesting.py 参考](https://kernc.github.io/backtesting.py/doc/backtesting/backtesting.html) · [Backtrader 订单执行](https://www.backtrader.com/docu/order-creation-execution/order-creation-execution/) · [vectorbt 组合](https://vectorbt.dev/api/portfolio/base/) · [NautilusTrader 的历史数据](https://nautilustrader.io/docs/latest/concepts/backtesting/data-and-venues/)

## 优化速度前先核对成交

用每次一个单位、四笔成交和两侧手续费做基准。[三种引擎的相同策略](/zh/articles/one-strategy-three-python-engines/) 从 1,000 得到期末权益 990.587。[完整示例](/assets/downloads/backtest-three-engines.py) 真实运行这三个库。核对有序成交清单，汇总损益可能掩盖入场错位、不同持有期或重复费用。

独立参数组合可以分批运行。多个标的若共享资金，拆开测试则可能改变资金分配。比较时统一输入数据、预热长度和成交费用。

{% include software_screenshots.html screenshots=page.editorial_screenshots %}

## 估算参数网格的大小

{% include editorial_example.html %}

样例取 200,000 根 K 线，每组参数保存三个密集 float64 数组。64 组约需 293 MiB，256 组约需 1,172 MiB。数组预算为 512 MiB 时，每批最多 111 组。这个数字只描述指定的数组，Python 进程、数据副本、信号和成交流水还会用额外空间。

### 在目标机器上运行一个小样本

将首次编译或预热的时间与重复运行分开记录。同时保存输入形状、库版本和峰值驻留内存。选择至少两组不同网格，比较成交一致性和资源变化。对执行要求较细的任务还应单独核对真实事件来源与成交规则。

{% include editorial_example_code.html %}

增加指标或改用另一种精度时，重新计算分批数量。[用相同历史检验参数稳定性](/zh/articles/parameter-sensitivity-backtest/)。
