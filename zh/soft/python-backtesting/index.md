---
layout: software_guide
lang: zh
permalink: /zh/soft/python-backtesting/
title: Python 策略回测工具比较
description: 从策略运行方式、历史行情接入和订单成交建模三个方面比较 Backtrader、NautilusTrader 和 QuantConnect LEAN。
---
# Python 策略回测工具比较

这三款工具都能用历史行情检验策略。选择时可以考虑已有数据、需要模拟的订单成交细节，以及策略的运行环境。

| 工具 | 策略运行方式 | 适用场景 | 官方文档 |
| --- | --- | --- | --- |
| [Backtrader（英语）](/en/pedia/b/backtrader.html) | 在 Cerebro 中运行 Python 策略，接入历史数据、模拟经纪商和分析器。 | 在本地使用 CSV 或 pandas 数据，快速验证策略。 | [Backtrader 入门](https://www.backtrader.com/docu/quickstart/quickstart/) |
| [NautilusTrader（英语）](/en/pedia/n/nautilustrader.html) | 事件驱动引擎通过与实盘交易共用的核心组件处理历史行情事件。 | 策略根据报价、成交或订单簿变化做出反应，需要更细致的成交模拟。 | [NautilusTrader 回测](https://nautilustrader.io/docs/latest/concepts/backtesting/) |
| [QuantConnect / LEAN（英语）](/en/pedia/q/quantconnect.html) | 在 QuantConnect 云端运行 Python 或 C# 策略，也可通过 LEAN CLI 在本地回测。 | 需要数据源集成以及可配置的成交、费用和滑点模型。 | [LEAN 引擎](https://www.quantconnect.com/docs/v2/lean-engine/getting-started) |

比较结果时，使用同样的交易品种、历史区间和 K 线周期，并检查时间戳的定义。统一手续费、滑点和成交规则。按本根 K 线收盘价成交和按下一根 K 线开盘价成交可能得到不同的结果。

[浏览全部交易软件](/zh/soft/)
