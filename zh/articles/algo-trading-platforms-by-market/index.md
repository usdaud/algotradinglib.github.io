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
worked_example: {"title": "哪些权重会改变候选名单", "columns": ["候选", "可复现性", "执行能力", "运维便利", "研究分", "执行分"], "equation": "\\begin{gathered}S=w_R R+w_E E+w_O O\\\\w_R+w_E+w_O=1\\end{gathered}", "expression": "Weighted score = reproducibility × its weight + execution fidelity × its weight + ease of operation × its weight.", "chart": [4, 5], "chart_title": "两组优先级下的评分", "chart_type": "line"}
---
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

## 用硬性要求和评分一起筛选

先写下首个待验证策略。股票轮动可以是月末收盘后的再平衡，加密事件策略则可能从断线后重建订单簿与核对成交开始。目标品种和所需粒度的数据是一项硬条件。先明确是否满足。数据缺失时，报表再丰富也无法完成该验收。

样本中有三个虚构候选。A 侧重文件研究的可复现性，B 对事件执行的模拟更完整但运维较重，C 在已覆盖市场得分很高，却没有目标数据。三个评分维度为可复现性、成交模拟、运维便利，分值 0 至 5。研究权重为 60/20/20，A 得 4.20，B 得 3.80。执行权重为 25/60/15，此时 B 得 4.30，A 得 3.05。

{% include editorial_example.html %}

### 用验收证据代替主观打分

在新环境与锁定数据下复现成交日志，测试可复现性。执行测试应包含数量拒绝、部分成交、费用和延迟确认。记录部署、恢复与日志检查的步骤和用时。若要进入实盘，再对真实适配器设置硬性门槛。评分应服务于具体工作流。

{% include editorial_example_code.html %}

先定权重再看结果。若很小的权重变化就改变选择，应为两个候选重复验收。[比较 MetaTrader 5 与 cTrader](/zh/articles/metatrader-5-vs-ctrader/) · [用三个 Python 引擎验证同一策略](/zh/articles/one-strategy-three-python-engines/)。
