---
layout: "editorial_article"
lang: "zh"
permalink: "/zh/articles/lean-vs-stocksharp-csharp/"
title: "通过 C# 做算法交易：LEAN 与 StockSharp"
description: "对比 C# 接入、历史回放和订单事件，并用相同的手续费与手数样本验收。"
author: "gromo-zeka"
topic: "software"
editorial_order: 5
reviewed: "2026-12-03"
software_screens: [{"key": "lean_cli", "product": "LEAN CLI"}, {"key": "stocksharp_api", "product": "StockSharp API"}]
---

用同一套 C# 策略和一笔分批成交的订单试用两种[算法交易平台（英文）](../../../en/pedia/a/algorithmic_trading_platforms.md)。即使事件格式不同，也可以从[订单管理记录（英文）](../../../en/pedia/o/order_management_systems_%28oms%29.md)核对数量、费用和头寸。

C# 团队可以从 LEAN 算法模型出发，也可用连接器将策略集成到 .NET 交易程序中。两种方式都应先核对事件、手续费币种和可成交手数如何进入账本。与其只查集成列表，不如在所需场所追踪一笔完整交易。

| 项目 | LEAN | StockSharp |
| --- | --- | --- |
| 入口 | 用算法模型运行，在 `OnOrderEvent` 将成交与对应订单匹配。 | 选择连接器，使用相应的市场数据和交易接口。 |
| 历史演练 | 固定数据、经纪商模型和价格归一化模式。 | 配置历史存储，以 `HistoryEmulationConnector` 回放，核对来源和仿真配置。 |
| 部署验收 | 检查目标经纪商支持的订单字段和现金处理。 | 检查连接器转换标的、数量、费用及重连后可查的记录。 |

[LEAN 订单事件](https://www.quantconnect.com/docs/v2/writing-algorithms/trading-and-orders/order-events) · [LEAN 归一化设置](https://www.quantconnect.com/docs/v2/writing-algorithms/universes/settings) · [StockSharp 连接器](https://doc.stocksharp.com/en/topics/api/connectors) · [历史仿真](https://doc.stocksharp.com/en/topics/api/testing/historical_data)

## 各软件的实际用法

### LEAN CLI

LEAN CLI 通过 Docker 在自己的设备运行 LEAN 项目，便于把输出与项目版本一起保存。

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 固定容器镜像后，更容易跨设备重跑同一历史并比较结果文件。

**局限。** 需要可用的 Docker、数据和存储。搬到不同环境时还要对齐数据权限、成交和费用模型。

**动手试试。** 固定镜像回测一个标的，然后在新的工作区用相同数据重跑。先核对第一笔成交及费用。 [官方文档](https://www.quantconnect.com/docs/v2/lean-cli/api-reference/lean-backtest)

### StockSharp API

StockSharp API 为 .NET 应用提供连接器、策略和历史模拟。C# 应用可以接收成交事件，维护自己的订单及仓位记录。

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 可控制成交处理、标识与恢复方式，并使用同一应用收集的记录回测。

**局限。** 标的映射、数据存储、成交假设和重启逻辑都需要集成方验证。

**动手试试。** 拆解一笔分两次成交的订单，核对每次成交后的仓位，再用历史记录重复检查。 [官方文档](https://doc.stocksharp.com/en/topics/api/testing/historical_data)

## 先保留原始单位，再换算费用

记录成交和订单 ID、场所和接收时间、带符号数量、价格、费用和费用币种。保留原始产品符号和映射。BTC 计费会直接减少下一笔卖单可用的 BTC。报价币种折算对报告有用，账本还需保留 BTC 的扣减。费用和下单单位都应使用精确的十进制值。

在目标连接器的测试环境执行一笔交易，或回放保存的消息。把两套引擎的输出转成同样的字段，在汇总结果之前逐笔核对头寸余额。

## 用 Python 与 C# 核对同一个账本

样例以 50,000 USD 买入 0.10 BTC，以 51,000 作为卖出和估值价格。每侧费率是 0.10%，卖出费用始终用 USD。A 的买入费用为 5 USD，全部 0.10 BTC 可售。B 的买入费用是 0.0001 BTC，只能卖出 0.0999 BTC。C 使用相同计费方式，并把手数步长改为 0.001 BTC。此时只卖出 0.099 BTC，剩余 0.0009 BTC，估值为 45.90 USD。

卖出更少的样例显示略高的权益，因为剩余持仓还未支付卖出费用。若要检验已实现损益或全量退出，应另行测试平仓和剩余头寸。

[下载 Python 校验脚本](../../../assets/downloads/editorial/lean-vs-stocksharp-csharp.py)

[C# 版样例](/assets/downloads/editorial/lean-vs-stocksharp-csharp.cs) 使用 `decimal` 并断言相同结果。可在 .NET 10 上运行 `dotnet run --file lean-vs-stocksharp-csharp.cs`。两份脚本均在平台外检查账本。[部分成交核对](/zh/articles/partial-fills/) · [按策略选择交易软件](/zh/articles/best-algorithmic-trading-software-2026/)。
