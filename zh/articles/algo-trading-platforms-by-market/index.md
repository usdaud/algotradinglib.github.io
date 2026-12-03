---
layout: editorial_article
lang: zh
permalink: /zh/articles/algo-trading-platforms-by-market/
title: "按交易市场筛选量化交易平台"
description: "按加密资产、股票或经纪商外汇选择平台，并设计小规模验收测试。"
author: gromo-zeka
topic: platforms
editorial_order: 5
reviewed: "2026-12-03"
---

先从可以实际连接的市场缩小名单。即使[算法交易平台（英文）](../../../en/pedia/a/algorithmic_trading_platforms.md)能跑历史策略，也用一个标的和一笔订单单独验证它的[交易 API（英文）](../../../en/pedia/a/api_trading.md)。

先明确市场和事件类型。日频股票策略、加密订单簿策略和经纪商外汇程序需要不同的数据与执行模型。可用下表安排第一轮测试。

| 市场与任务 | 建议考察 | 首要验证 |
| --- | --- | --- |
| 加密报价及逐笔成交 | NautilusTrader 或交易所客户端 | 行情适配器、品种类型与事件回放 |
| 股票或 ETF 日线信号 | LEAN 或 Python 引擎加数据集 | 对应交易时段、公司行动与复权规则 |
| 经纪商外汇及 CFD | MetaTrader 5 或 cTrader | 代码、起始手数、逐笔历史与账户类型 |
| 本地固定历史样本 | Backtrader、Backtesting.py 或 vectorbt | 下一根开盘成交、费用与可复现环境 |

[NautilusTrader 回测](https://nautilustrader.io/docs/latest/concepts/backtesting/) · [LEAN 股票复权数据](https://www.quantconnect.com/docs/v2/writing-algorithms/securities/asset-classes/us-equity/requesting-data) · [MetaTrader 5 测试器](https://www.metatrader5.com/en/terminal/help/algotrading/testing)

## 用典型场景验收

对股票挑选一次拆股或分红，追踪价格与持仓数量。对加密行情回放一次断线，确认重新获得有效快照后订单簿才被使用。对外汇，用经纪商最低交易量验证一笔对点差敏感的成交。保存数据来源、时间与订单日志，便于他人复现。

迁移时先跑一条策略和一段成交已知的短样本。成交一致后，再比较扩展、部署和维护成本。[三种 Python 引擎的同策略实验](/zh/articles/one-strategy-three-python-engines/) · [交易软件目录](/zh/soft/)。

## 两个平台可以分别赢得不同测试

做每月股票轮动，先用相同历史数据重复生成成交列表。做市程序则可以在有活动报价时中断行情，再检查平台如何恢复订单簿和头寸。先淘汰无法取得所需标的或数据粒度的平台。

假设 A 的离线结果更容易复现，B 在执行边缘情况上更强。给可复现性 60% 的权重，示例中 A 得 4.20、B 得 3.80。改成执行测试并给成交处理 60% 的权重，B 得 4.30、A 得 3.05。任务变了，排位也随之改变。

若结果接近，就用同样三个问题再次检查。

- 另一人能否下载相同数据，得到同样的成交？
- 日志能否看到数量步长拒单、部分成交与迟到的确认？
- 重启策略并核对前一时段，分别需要多少工作？

把答案和用于验证的策略一起保留。[MetaTrader 5 与 cTrader 对比](/zh/articles/metatrader-5-vs-ctrader/) · [三个 Python 引擎运行同一策略](/zh/articles/one-strategy-three-python-engines/)
