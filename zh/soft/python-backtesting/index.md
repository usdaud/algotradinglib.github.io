---
layout: software_guide
lang: zh
permalink: /zh/soft/python-backtesting/
title: Python 策略回测工具比较
description: 从策略运行方式、历史行情接入和订单成交建模三个方面比较 Backtrader、NautilusTrader 和 QuantConnect LEAN。
software_screens: [{"key": "backtrader", "product": "Backtrader"}, {"key": "nautilustrader", "product": "NautilusTrader"}, {"key": "lean_cli", "product": "LEAN CLI"}]
---

# Python 策略回测工具比较

这三款工具都能用历史行情检验策略。选择时可以考虑已有数据、需要模拟的订单成交细节，以及策略的运行环境。

| 工具 | 策略运行方式 | 适用场景 | 官方文档 |
| --- | --- | --- | --- |
| [Backtrader（英语）](../../../en/pedia/b/backtrader.md) | 在 Cerebro 中运行 Python 策略，接入历史数据、模拟经纪商和分析器。 | 在本地使用 CSV 或 pandas 数据，快速验证策略。 | [Backtrader 入门](https://www.backtrader.com/docu/quickstart/quickstart/) |
| [NautilusTrader（英语）](../../../en/pedia/n/nautilustrader.md) | 事件驱动引擎通过与实盘交易共用的核心组件处理历史行情事件。 | 策略根据报价、成交或订单簿变化做出反应，需要更细致的成交模拟。 | [NautilusTrader 回测](https://nautilustrader.io/docs/latest/concepts/backtesting/) |
| [QuantConnect / LEAN（英语）](../../../en/pedia/q/quantconnect.md) | 在 QuantConnect 云端运行 Python 或 C# 策略，也可通过 LEAN CLI 在本地回测。 | 需要数据源集成以及可配置的成交、费用和滑点模型。 | [LEAN 引擎](https://www.quantconnect.com/docs/v2/lean-engine/getting-started) |

比较结果时，使用同样的交易品种、历史区间和 K 线周期，并检查时间戳的定义。统一手续费、滑点和成交规则。按本根 K 线收盘价成交和按下一根 K 线开盘价成交可能得到不同的结果。

## 各软件的实际用法

### Backtrader

Backtrader 在 Cerebro 中运行 Python 策略。接入行情、模拟经纪商和分析器后，策略通过蜡烛与订单回调处理事件。

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 支持多个行情源，订单生命周期清晰，方便定位信号、受理和成交在哪一步分开。可以直接使用本地数据。

**局限。** 需要核对行情同步与经纪商参数。旧示例可能依赖不同的连接器或 Python 环境，OHLC 无法提供一根蜡烛内的事件顺序。

**动手试试。** 载入一份包含明显跳空的小 CSV，记录 `next` 与 `notify_order` 的时间和价格，再用订单通知核对跳空当天的成交。 [官方文档](https://www.backtrader.com/docu/quickstart/quickstart/)

### NautilusTrader

NautilusTrader 以带时间的市场事件驱动策略，也可重放数据目录里的行情。适合区分报价、成交与订单簿更新的策略。

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 逐事件重放支持检查订单有效期与成交顺序，且可分别控制时钟和执行设置。

**局限。** 结果依赖历史事件是否齐全且顺序正确，整理数据目录比读日线 CSV 更费时。

**动手试试。** 重放一个标的的行情缺口，记录断点前最后一条有效消息、恢复时点和策略重新发单的第一刻。 [官方文档](https://nautilustrader.io/docs/latest/concepts/backtesting/)

### LEAN CLI

LEAN CLI 通过 Docker 在自己的设备运行 LEAN 项目，便于把输出与项目版本一起保存。

{% assign product_screenshot = page.editorial_screenshots[2] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 固定容器镜像后，更容易跨设备重跑同一历史并比较结果文件。

**局限。** 需要可用的 Docker、数据和存储。搬到不同环境时还要对齐数据权限、成交和费用模型。

**动手试试。** 固定镜像回测一个标的，然后在新的工作区用相同数据重跑。先核对第一笔成交及费用。 [官方文档](https://www.quantconnect.com/docs/v2/lean-cli/api-reference/lean-backtest)

[浏览全部交易软件](/zh/soft/)

## 用一个文件找最关键的默认值

准备带开盘跳空的十二根日蜡烛。第三个收盘之后开始决定，首次穿过三期均线发市价单，下次允许的开盘成交。每次一单位，买卖两边收费已知。人工写一轮的入场、退出和现金变化，再用同样时间和成本跑各引擎。

Backtrader 的经纪商通知能找到排队单何时成交。NautilusTrader 的时间与标的模型要和回放事件一致。LEAN 需统一证券映射、复权和市场时段。先让成交规则与这一已知案例吻合，再比较数百根的总收益。找到第一条不同记录尤其有用。

### 衡量下一步的工作量

单个本地 CSV 时记为得到首笔可复核成交所需的设置与代码。再加一个缺失蜡烛、异步的第二序列或事件级行情，按策略目标选。部署实盘时要追踪历史约定如何进入目标适配器。只研究则可能重视固定本地快照和单机参数实验。

在新环境重跑前十二根，保留依赖版本、时钟、数据哈希与流水。另一人取得同样成交后，就能指出切换逐笔或盘口时该改哪些假设。可运行示例见[在三个 Python 引擎运行同一策略](/zh/articles/one-strategy-three-python-engines/)。
