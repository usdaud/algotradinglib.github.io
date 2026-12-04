---
layout: "editorial_article"
lang: "zh"
permalink: "/zh/articles/best-crypto-bot-frameworks-2026/"
title: "2026 年推荐的加密货币机器人框架"
description: "从 K 线信号、双边报价与事件回放三个方向比较 Freqtrade、Hummingbot 和 NautilusTrader。"
author: "gromo-zeka"
topic: "software"
editorial_order: 3
reviewed: "2026-12-03"
software_screens: [{"key": "freqtrade", "product": "Freqtrade"}, {"key": "hummingbot", "product": "Hummingbot"}, {"key": "nautilustrader", "product": "NautilusTrader"}]
---

收盘后买入的策略和在订单簿两侧挂单的策略，需要不同的数据。比较框架前，先明确[交易机器人（英文）](../../../en/pedia/a/automated_trading_bots.md)要读取什么。测试[做市（英文）](../../../en/pedia/m/market_making_algorithms.md)时，可以从只有一侧报价成交后的行为开始。

先判断什么事件会改变下一次决策。趋势信号经常可以用已收盘 K 线触发。做市报价需要在 K 线内更新头寸和挂单。依赖市场微观结构的策略还要求历史输入包含订单簿事件。

| 框架 | 第一次测试 | 需要核对 |
| --- | --- | --- |
| Freqtrade | 回测 K 线策略，再在 dry-run 对照信号 | 收盘时点、未来数据泄漏、交易规则和成交假设。 |
| Hummingbot | 在兼容的模拟环境运行做市控制器 | 连接器功能、报价刷新、头寸上限及单边成交后的处理。 |
| NautilusTrader | 回放历史报价、成交或订单簿更新 | 历史与实盘适配器是否支持同一标的、深度和订单类型。 |

[Freqtrade 回测](https://www.freqtrade.io/en/stable/backtesting/) · [Hummingbot 控制器](https://hummingbot.org/strategies/v2-strategies/controllers/) · [Hummingbot 模拟交易](https://hummingbot.org/client/global-configs/paper-trade/) · [NautilusTrader 历史事件输入](https://nautilustrader.io/docs/latest/concepts/backtesting/data-and-venues/)

## 各软件的实际用法

### Freqtrade

Freqtrade 是自托管加密交易机器人，策略一般从蜡烛、交易对和退出条件开始。历史回测与 dry-run 分别检验同一流程的不同部分。

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 回测导出、持久化成交记录和 dry-run 日志提供多个检查点，接入交易账户前就能核对。

**局限。** 运行环境和数据由用户维护。蜡烛无法描述排队位置，每家交易所也有自己的订单规则及精度。

**动手试试。** 先用一个交易对与固定周期运行。找到接近蜡烛高点或低点退出的成交，核对导出价与退出规则，再在 dry-run 日志中寻找同类决策。 [官方文档](https://www.freqtrade.io/en/stable/backtesting/)

### Hummingbot

Hummingbot 提供交易所连接器和策略组件。做市最能体现它的工作方式：机器人同时维护挂单、更新报价并跟踪库存。

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 控制器与连接器分离，便于把库存逻辑与交易所细节分开。报价日志可以解释哪一侧改了价格以及原因。

**局限。** 不同连接器能力不同。模拟运行能暴露状态错误，但难以衡量排队优先级、逆向选择和链上交易延迟。

**动手试试。** 模拟买单成交而卖单仍挂着，跟踪刷新后的库存，并检查控制器对卖单是改价、撤回还是保留。 [官方文档](https://hummingbot.org/strategies/v2-strategies/controllers/)

### NautilusTrader

NautilusTrader 以带时间的市场事件驱动策略，也可重放数据目录里的行情。适合区分报价、成交与订单簿更新的策略。

{% assign product_screenshot = page.editorial_screenshots[2] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 逐事件重放支持检查订单有效期与成交顺序，且可分别控制时钟和执行设置。

**局限。** 结果依赖历史事件是否齐全且顺序正确，整理数据目录比读日线 CSV 更费时。

**动手试试。** 重放一个标的的行情缺口，记录断点前最后一条有效消息、恢复时点和策略重新发单的第一刻。 [官方文档](https://nautilustrader.io/docs/latest/concepts/backtesting/)

## 给第一次运行加上故障

对 K 线策略延迟一次数据更新，检查是否出现重复开仓。对做市策略只让一边成交，观察过时报价以及头寸接近上限时的处理。对事件引擎插入一次订单簿更新缺失，确认何时恢复交易。先保存输入和决策日志，再讨论收益。

截图展示官方文档中的界面，下方计算使用独立的合成数据。

## 压力测试双边报价的账面结果

示例在 100 USD 两侧等距报价，每边 50 单位。每笔成交手续费为成交额的 8 基点。双边均成交时，盈亏平衡报价点差是 16 基点。25 基点时毛收益 12.50 USD，扣费后 4.50 USD。如果只买入并在 99.80 作市值估算，则为 −7.745 USD，包括买入费用。该列仍保留头寸，未假设有平仓成交。

### 为头寸设定上限

净结果取决于成交路径。预先规定不完整配对的处理方式，例如调整下一档报价、在限额内保留头寸，或发出单独对冲。日志保留具体动作，改价还可能改变队列优先级。先用样例核对账本，再解读回测中的成交模型。

在模拟环境中，分别核对成交费用与成交后的报价。[避免重复记录部分成交](/zh/articles/partial-fills/) · [单笔成交成本](/zh/articles/compare-exchange-trading-costs/)。
