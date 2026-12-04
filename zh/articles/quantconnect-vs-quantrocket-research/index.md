---
layout: "editorial_article"
lang: "zh"
permalink: "/zh/articles/quantconnect-vs-quantrocket-research/"
title: "用 QuantConnect、QuantRocket 和 StockSharp 研究股票策略"
description: "对比 LEAN、Moonshot 与 StockSharp 历史回放，并用固定组合重现幸存者偏差。"
author: "gromo-zeka"
topic: "software"
editorial_order: 12
reviewed: "2026-12-03"
software_screens: [{"key": "quantconnect", "product": "QuantConnect", "index": 1}, {"key": "quantrocket", "product": "QuantRocket / Moonshot"}, {"key": "stocksharp_api", "product": "StockSharp API", "index": 1}]
---

退市股票今天已无法搜索，但在它大跌那天，组合可能还持有它。这就是[幸存者偏差（英文）](../../../en/pedia/s/survivorship_bias.md)影响结果的方式。记下历史成分表实际可用的时间，也能发现[前视偏差（英文）](../../../en/pedia/l/look-ahead_bias.md)。

研究股票策略时，要先确定决策时可以看到哪些股票和字段。QuantConnect 提供 LEAN 的事件模型及研究环境。QuantRocket 的 Moonshot 用 pandas 矩阵计算截面策略。StockSharp API 通过 `HistoryEmulationConnector` 回放已保存的行情。三种工作流都需要逐日保存的标的池成分和统一的公司行动处理规则。

| 步骤 | QuantConnect / LEAN | QuantRocket / Moonshot | StockSharp API |
| --- | --- | --- | --- |
| 选标的 | 构造日频股票池或导入逐日成分，记录回调看到数据的时间。 | 选择价格矩阵的数据源和标的，并将有效标的掩码与因子一起保存。 | 单独加载逐日成分表。将数据商的稳定标识映射到 `SecurityId`，按数据实际可用的时间更新股票池。 |
| 调整价格 | 选择归一化模式，在特定窗口核对拆分与现金分红。 | 记录数据库复权规则以及连接成分和因子时用的稳定标识。 | 记录导入价格的复权规则，核对拆股与现金分红在组合收益中的处理。 |
| 执行同样信号 | 记录事件和最早可成交时点，用当时组合状态核对仓位数。 | 对齐因子计算和目标权重的日期，只累积能入场之后的收益。 | 用 `HistoryEmulationConnector` 回放同一时段，核对信号时间、最早可成交时点和头寸变化。 |

[QuantConnect 标的池设置](https://www.quantconnect.com/docs/v2/writing-algorithms/universes/settings) · [QuantConnect 基本面选股](https://www.quantconnect.com/docs/v2/writing-algorithms/universes/equity/fundamental-universes) · [QuantRocket Moonshot 工作流程](https://www.quantrocket.com/docs/#moonshot) · [StockSharp 历史回测](https://doc.stocksharp.com/en/topics/api/testing/historical_data)

## 各软件的实际用法

### QuantConnect

QuantConnect 提供在浏览器里编写 LEAN 策略和查看回测的工作流。可以从资金变化追溯到订单。

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 订单、日志和资金曲线集中在同一结果页，团队更容易复核一笔可疑成交。

**局限。** 复现实验必须保留数据权限、股票池、复权及经纪商模型。云端和本地运行要使用相同输入。

**动手试试。** 挑一只样本内拆股的股票，核对事件前后的仓位与现金，再检查订单成交和费用。 [官方文档](https://www.quantconnect.com/docs/v2/cloud-platform/backtesting/results)

### QuantRocket / Moonshot

Moonshot 在 QuantRocket 中以 pandas 矩阵处理价格和信号。计算权重前先核对日期与证券轴。

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 适合在较大股票池比较同一因子，并找出资格筛选最早改变持仓的日期。

**局限。** 研究者需要对齐连接、复权和决策时间。用今天的证券列表容易错误地过滤历史。

**动手试试。** 构造三只股票，第三天剔除其中一只，保留它前一天的损失，并导出调整日期的权重。 [官方文档](https://www.quantrocket.com/docs/#moonshot)

### StockSharp API

C# 应用可通过 StockSharp API 读取本地股票蜡烛。本次回放读取了 A、B、C 的八根合成蜡烛，并单独为每个交易日提供入选名单。

{% assign product_screenshot = page.editorial_screenshots[2] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 可检查每根已存蜡烛，并复现股票移出名单当天的计算输入。

**局限。** 研究代码仍需定义每只股票的入选日期，以及拆股、分红和移出名单的处理规则。

**动手试试。** 在 D2 保留 B 以计入其 −28% 收益，从 D3 起移除 B。最右列始终只使用 A 和 C。 [存储文档](https://doc.stocksharp.com/en/topics/api/market_data_storage/api)

## 扩大实验前先核对一个退市日

取少量股票，保存每期开始时是否有资格进入组合。若组合持有将在下期退出的股票，本期应计入最后一段收益。保留记录数、稳定标识、可选时间戳和缺少最后价格时的策略，再扩大实验。只用现在仍存在的代码重新跑历史，会改变输入池。

## 在同样的日期对两个标的池调仓

例子为三个合成交易日，每日起点在当时可用的标的间等权调仓。历史池起初为 A、B、C。B 在 D2 跌 28%，D3 开始时已退出。回溯筛选从第一天就只用 A、C。D2 历史组合亏 8.3333%，幸存者组合赚 1.5%。复合总收益分别为 −7.5756% 和 +2.5074%。示例取简单日收益并忽略费用。

### 查找第一天不一致的记录

在首个结果不同的日期输出成分、因子与预期订单。检查数据调整是否发生在决策之后。若缺少最后成交价或退市支付，要明确缺失值政策并做单独验证。

修改 B 的最后一日收益再运行。新的参数扫描中应把历史资格与当前状态存为独立字段。[未来数据泄漏验收](/zh/articles/detect-look-ahead-bias/) · [按时间拆分训练与测试](/zh/articles/walk-forward-testing/)。
