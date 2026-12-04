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
software_screens: [{"key": "backtestingpy", "product": "Backtesting.py"}, {"key": "backtrader", "product": "Backtrader"}, {"key": "vectorbt", "product": "vectorbt"}, {"key": "nautilustrader", "product": "NautilusTrader"}]
---

比较库的速度前，先跑一个很小的[回测（英文）](../../../en/pedia/b/backtesting.md)。标明信号出现在哪根 K 线，以及策略最早可用的价格。这样可以在批量测试前发现[前视偏差（英文）](../../../en/pedia/l/look-ahead_bias.md)。

简短的 Notebook、256 组参数扫描与二级行情回放需要不同工具。先用固定小样本核对成交，再放大满足数据和执行要求的实现。

| 库 | 适合先试的工作 | 要先检查什么 |
| --- | --- | --- |
| Backtesting.py | 易于阅读的单标的 K 线实验 | `trade_on_close`、指标预热、费用和期末未平仓。 |
| Backtrader | 多数据源、回调和较细的订单流程 | 常规历史市价单在下一根开盘成交，记录第一根有效 K 线和经纪商设置。 |
| vectorbt | 以数组操作扫描大量参数和信号 | 对齐信号及成交价，检查共享现金和数组广播的形状。 |
| NautilusTrader | 需要逐笔成交、报价和深度更新 | 核对订单簿类型、历史事件、时间顺序和成交规则。 |

[Backtesting.py 参考](https://kernc.github.io/backtesting.py/doc/backtesting/backtesting.html) · [Backtrader 订单执行](https://www.backtrader.com/docu/order-creation-execution/order-creation-execution/) · [vectorbt 组合](https://vectorbt.dev/api/portfolio/base/) · [NautilusTrader 的历史数据](https://nautilustrader.io/docs/latest/concepts/backtesting/data-and-venues/)

## 各软件的实际用法

### Backtesting.py

Backtesting.py 用 pandas 的 OHLC 表和一个简短的 `Strategy` 类运行策略，生成可交互的本地报告。只有一条价格序列、想逐笔查看信号时，可以从这里开始。

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 策略、蜡烛图上的成交标记和净值曲线容易互相核对，首次试验无需搭建报表系统。

**局限。** 默认市价单在下一根蜡烛的开盘价成交。只有蜡烛数据时，同一根蜡烛内多张订单的顺序和多资产执行都需要额外建模。

**动手试试。** 在自带的 GOOG 样本上运行 10/30 均线交叉。找到第一笔入场，回看前一根蜡烛的交叉，核实成交用的是下一根开盘价。 [官方文档](https://kernc.github.io/backtesting.py/doc/backtesting/backtesting.html)

### Backtrader

Backtrader 在 Cerebro 中运行 Python 策略。接入行情、模拟经纪商和分析器后，策略通过蜡烛与订单回调处理事件。

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 支持多个行情源，订单生命周期清晰，方便定位信号、受理和成交在哪一步分开。可以直接使用本地数据。

**局限。** 需要核对行情同步与经纪商参数。旧示例可能依赖不同的连接器或 Python 环境，OHLC 无法提供一根蜡烛内的事件顺序。

**动手试试。** 载入一份包含明显跳空的小 CSV，记录 `next` 与 `notify_order` 的时间和价格，再用订单通知核对跳空当天的成交。 [官方文档](https://www.backtrader.com/docu/quickstart/quickstart/)

### vectorbt

vectorbt 用对齐的数组构造信号和投资组合，适合查看相邻参数或一组数据结构相近的标的。

{% assign product_screenshot = page.editorial_screenshots[2] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 通过广播一次评估参数网格，再下钻某一组的订单或净值。这样更容易识别孤立的高分配置。

**局限。** 大型参数网格仍会消耗内存，也容易诱发过拟合。信号生效时点、共享现金及同根蜡烛内的订单优先次序都需要明确配置。

**动手试试。** 用 8、10、12 三个快周期和 24、30、36 三个慢周期组成网格。从中间选一组，打开订单图并回到原始价格序列核对第一笔成交时间。 [官方文档](https://vectorbt.dev/getting-started/usage/)

### NautilusTrader

NautilusTrader 以带时间的市场事件驱动策略，也可重放数据目录里的行情。适合区分报价、成交与订单簿更新的策略。

{% assign product_screenshot = page.editorial_screenshots[3] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 逐事件重放支持检查订单有效期与成交顺序，且可分别控制时钟和执行设置。

**局限。** 结果依赖历史事件是否齐全且顺序正确，整理数据目录比读日线 CSV 更费时。

**动手试试。** 重放一个标的的行情缺口，记录断点前最后一条有效消息、恢复时点和策略重新发单的第一刻。 [官方文档](https://nautilustrader.io/docs/latest/concepts/backtesting/)

## 优化速度前先核对成交

用每次一个单位、四笔成交和两侧手续费做基准。[三种引擎的相同策略](/zh/articles/one-strategy-three-python-engines/) 从 1,000 得到期末权益 990.587。[完整示例](/assets/downloads/backtest-three-engines.py) 真实运行这三个库。核对有序成交清单，汇总损益可能掩盖入场错位、不同持有期或重复费用。

独立参数组合可以分批运行。多个标的若共享资金，拆开测试则可能改变资金分配。比较时统一输入数据、预热长度和成交费用。

## 估算参数网格的大小

样例取 200,000 根 K 线，每组参数保存三个密集 float64 数组。64 组约需 293 MiB，256 组约需 1,172 MiB。数组预算为 512 MiB 时，每批最多 111 组。这个数字只描述指定的数组，Python 进程、数据副本、信号和成交流水还会用额外空间。

### 在目标机器上运行一个小样本

将首次编译或预热的时间与重复运行分开记录。同时保存输入形状、库版本和峰值驻留内存。选择至少两组不同网格，比较成交一致性和资源变化。对执行要求较细的任务还应单独核对真实事件来源与成交规则。

[下载 Python 校验脚本](../../../assets/downloads/editorial/best-python-backtesting-libraries-2026.py)

增加指标或改用另一种精度时，重新计算分批数量。[用相同历史检验参数稳定性](/zh/articles/parameter-sensitivity-backtest/)。
