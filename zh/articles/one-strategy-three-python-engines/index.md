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
---
先用结果可手算的小样本对齐实现，再比较引擎或策略。实验使用 12 根合成日线与 1,000 初始资金。最多持有一单位资产，每次成交按名义金额收取 0.10% 手续费，滑点为零，杠杆为一倍。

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
