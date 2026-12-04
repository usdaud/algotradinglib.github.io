---
layout: editorial_article
lang: zh
permalink: /zh/articles/one-strategy-three-python-engines/
title: "用三种 Python 回测引擎运行同一策略"
description: "在 Backtrader、Backtesting.py 和 vectorbt 中统一成交时点、手续费和仓位。"
author: gromo-zeka
topic: backtesting
editorial_order: 1
reviewed: "2026-12-03"
software_screens: [{"key": "backtrader", "product": "Backtrader"}, {"key": "backtestingpy", "product": "Backtesting.py"}, {"key": "vectorbt", "product": "vectorbt"}]
---

比较期末余额前，先挑一笔[回测（英文）](../../../en/pedia/b/backtesting.md)订单，在三个引擎中对齐信号时间与[执行时间（英文）](../../../en/pedia/e/execution.md)。一根 K 线的偏差可能大于费用或数量取整的影响。

先用结果可手算的小样本对齐实现，再比较引擎或策略。实验使用 12 根合成日线与 1,000 初始资金。最多持有一单位资产，每次成交按名义金额收取 0.10% 手续费，滑点为零，杠杆为一倍。

## 各引擎如何处理同一任务

### Backtrader

Backtrader 在 Cerebro 中运行 Python 策略。接入行情、模拟经纪商和分析器后，策略通过蜡烛与订单回调处理事件。

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 支持多个行情源，订单生命周期清晰，方便定位信号、受理和成交在哪一步分开。可以直接使用本地数据。

**局限。** 需要核对行情同步与经纪商参数。旧示例可能依赖不同的连接器或 Python 环境，OHLC 无法提供一根蜡烛内的事件顺序。

**动手试试。** 载入一份包含明显跳空的小 CSV，记录 `next` 与 `notify_order` 的时间和价格，再用订单通知核对跳空当天的成交。 [官方文档](https://www.backtrader.com/docu/quickstart/quickstart/)

### Backtesting.py

Backtesting.py 用 pandas 的 OHLC 表和一个简短的 `Strategy` 类运行策略，生成可交互的本地报告。只有一条价格序列、想逐笔查看信号时，可以从这里开始。

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 策略、蜡烛图上的成交标记和净值曲线容易互相核对，首次试验无需搭建报表系统。

**局限。** 默认市价单在下一根蜡烛的开盘价成交。只有蜡烛数据时，同一根蜡烛内多张订单的顺序和多资产执行都需要额外建模。

**动手试试。** 在自带的 GOOG 样本上运行 10/30 均线交叉。找到第一笔入场，回看前一根蜡烛的交叉，核实成交用的是下一根开盘价。 [官方文档](https://kernc.github.io/backtesting.py/doc/backtesting/backtesting.html)

### vectorbt

vectorbt 用对齐的数组构造信号和投资组合，适合查看相邻参数或一组数据结构相近的标的。

{% assign product_screenshot = page.editorial_screenshots[2] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 通过广播一次评估参数网格，再下钻某一组的订单或净值。这样更容易识别孤立的高分配置。

**局限。** 大型参数网格仍会消耗内存，也容易诱发过拟合。信号生效时点、共享现金及同根蜡烛内的订单优先次序都需要明确配置。

**动手试试。** 用 8、10、12 三个快周期和 24、30、36 三个慢周期组成网格。从中间选一组，打开订单图并回到原始价格序列核对第一笔成交时间。 [官方文档](https://vectorbt.dev/getting-started/usage/)

## 统一信号与成交时点

获得前三个收盘价后，若最新收盘价高于最近三个收盘价的简单平均值，则目标仓位为一单位，否则为空仓。等于均值也保持空仓。收盘时决策，仓位变化在**下一根** K 线开盘成交。样本结尾处为空仓。

| 引擎 | 时点设置 | 最终权益 |
| --- | --- | --- |
| Backtrader | `next()` 中提交市价单 | 990.587 |
| Backtesting.py | `trade_on_close=False` | 990.587 |
| vectorbt | 信号后移一行，按开盘价成交 | 990.587 |

三种引擎得到相同的四次成交。第一笔买入价 105、卖出价 100，第二笔买入价 106、卖出价 102。费用前损失为 9，共计收取 0.413。脚本同时核对成交方向、成交价和最终权益。

## 复现结果

保存 [backtest-three-engines.py](/assets/downloads/backtest-three-engines.py)，在 Python 3.12 虚拟环境运行以下命令。

```text
python -m pip install backtrader==1.9.78.123 backtesting==0.6.6 vectorbt==1.2.2 pandas==3.1.2
python backtest-three-engines.py
```

结果不一致时，先定位第一笔不同的成交，检查信号时间、预热长度、数量单位和退出费用。若样本末尾有未平仓头寸，应事先统一强制平仓或按市价估值的规则。

[Backtrader 成交文档](https://www.backtrader.com/docu/order-creation-execution/order-creation-execution/) · [Backtesting.py 文档](https://kernc.github.io/backtesting.py/doc/backtesting/backtesting.html) · [vectorbt 文档](https://vectorbt.dev/api/portfolio/base/)

还可对照[本根收盘与下一根开盘成交](/zh/articles/close-vs-next-open/)。

## 在回测引擎之外核对每笔成交

三个引擎报告相同的期末权益。独立账本可以展示每笔成交的资金变化。从 1,000 现金起步，买入数量记 +1，卖出记 −1，每次按实际成交额收取 0.10%。还有持仓时按当前成交价估值。持仓归零时，权益等于现金。

### 将差异定位到具体一行

将卖出手续费设为零。成交价格和数量仍然相同，第一次卖出后账上多出 0.100，第二次再多出 0.102，期末一共高出 0.202。逐笔记录现金和头寸能区分漏计费用与成交价差异，即使总报告只显示整数。

[下载 Python 校验脚本](../../../assets/downloads/editorial/one-strategy-three-python-engines.py)

先运行上方完整的三引擎示例，再运行下方账本。如果成交时机不一致，先找出首个方向、价格或数量不同的成交，再比较余额。
