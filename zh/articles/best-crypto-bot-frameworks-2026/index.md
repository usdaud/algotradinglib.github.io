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
worked_example: {"title": "同一场景中的点差、费用和单边头寸", "columns": ["报价点差，基点", "毛损益，USD", "费用，USD", "两笔都成交，USD", "只买入后估值，USD"], "equation": "\\begin{gathered}P_{\\mathrm{net}}=q(P_{\\mathrm{sell}}-P_{\\mathrm{buy}})\\\\\\quad-qf(P_{\\mathrm{sell}}+P_{\\mathrm{buy}})\\end{gathered}", "expression": "Net round trip = sold value − bought value − fees on both fills.", "chart": [3, 4], "chart_title": "双边成交与单边买入的净结果", "chart_type": "line"}
---

先判断什么事件会改变下一次决策。趋势信号经常可以用已收盘 K 线触发。做市报价需要在 K 线内更新头寸和挂单。依赖市场微观结构的策略还要求历史输入包含订单簿事件。

| 框架 | 第一次测试 | 需要核对 |
| --- | --- | --- |
| Freqtrade | 回测 K 线策略，再在 dry-run 对照信号 | 收盘时点、未来数据泄漏、交易规则和成交假设。 |
| Hummingbot | 在兼容的模拟环境运行做市控制器 | 连接器功能、报价刷新、头寸上限及单边成交后的处理。 |
| NautilusTrader | 回放历史报价、成交或订单簿更新 | 历史与实盘适配器是否支持同一标的、深度和订单类型。 |

[Freqtrade 回测](https://www.freqtrade.io/en/stable/backtesting/) · [Hummingbot 控制器](https://hummingbot.org/strategies/v2-strategies/controllers/) · [Hummingbot 模拟交易](https://hummingbot.org/client/global-configs/paper-trade/) · [NautilusTrader 历史事件输入](https://nautilustrader.io/docs/latest/concepts/backtesting/data-and-venues/)

## 给第一次运行加上故障

对 K 线策略延迟一次数据更新，检查是否出现重复开仓。对做市策略只让一边成交，观察过时报价以及头寸接近上限时的处理。对事件引擎插入一次订单簿更新缺失，确认何时恢复交易。先保存输入和决策日志，再讨论收益。

截图展示官方文档中的界面，下方计算使用独立的合成数据。

{% include software_screenshots.html screenshots=page.editorial_screenshots %}

## 压力测试双边报价的账面结果

{% include editorial_example.html %}

示例在 100 USD 两侧等距报价，每边 50 单位。每笔成交手续费为成交额的 8 基点。双边均成交时，盈亏平衡报价点差是 16 基点。25 基点时毛收益 12.50 USD，扣费后 4.50 USD。如果只买入并在 99.80 作市值估算，则为 −7.745 USD，包括买入费用。该列仍保留头寸，未假设有平仓成交。

### 为头寸设定上限

净结果取决于成交路径。预先规定不完整配对的处理方式，例如调整下一档报价、在限额内保留头寸，或发出单独对冲。日志保留具体动作，改价还可能改变队列优先级。先用样例核对账本，再解读回测中的成交模型。

{% include editorial_example_code.html %}

可以修改脚本中的费率和成交后估值点，观察结果如何变化。[避免重复记录部分成交](/zh/articles/partial-fills/) · [单笔成交成本](/zh/articles/compare-exchange-trading-costs/)。
