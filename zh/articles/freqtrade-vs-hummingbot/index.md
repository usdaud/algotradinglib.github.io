---
layout: "editorial_article"
lang: "zh"
permalink: "/zh/articles/freqtrade-vs-hummingbot/"
title: "Freqtrade 与 Hummingbot 的加密策略比较"
description: "用两条 OHLC 相同的价格路径比较 K 线策略与做市控制器。"
author: "gromo-zeka"
topic: "software"
editorial_order: 7
reviewed: "2026-12-03"
software_screens: [{"key": "freqtrade", "product": "Freqtrade"}, {"key": "hummingbot", "product": "Hummingbot"}]
---

有的人需要在 K 线收盘时触发信号，有的人需要维持双边报价。这是两种[交易机器人（英文）](../../../en/pedia/a/automated_trading_bots.md)的任务。第二种属于[做市（英文）](../../../en/pedia/m/market_making_algorithms.md)，测试时要保留成交到达顺序。

比较之前先确认策略会响应什么事件。收盘高于均值的信号可以等到 K 线结束。双边报价需要知道第一笔成交何时发生、库存多少以及卖单何时真正生效。

| 工作 | 从 Freqtrade 开始 | 从 Hummingbot 开始 |
| --- | --- | --- |
| K 线入场与退出 | 固定周期和输入，检查未来数据泄漏，再结合 dry-run 对照。 | 用对应控制器或脚本，验证事件频率和收盘时点。 |
| 做市演练 | 先明确订单刷新和头寸约束，再核对 K 线模拟的成交假设。 | 选兼容控制器，记录刷新规则、连接器模式和头寸上限，测试单边成交和重连。 |
| 结果审查 | 对照成交导出与 K 线信号，检查止损或目标价格当时是否可用。 | 比较报告和原始成交日志，并核对 Dashboard 的回测分辨率与费率。 |

[Freqtrade 回测假设](https://www.freqtrade.io/en/stable/backtesting/#assumptions-made-by-backtesting) · [未来数据检查](https://www.freqtrade.io/en/latest/lookahead-analysis/) · [Hummingbot 控制器](https://hummingbot.org/strategies/v2-strategies/controllers/) · [Dashboard 回测设置](https://hummingbot.org/dashboard/backtest/)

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

## 观察 K 线内部的价格顺序

两条序列可以有相同的开盘、最高、最低与收盘。合并成 K 线后，达到两档限价的顺序会丢失。若拿到头寸才允许卖出，这个顺序足以改变结果。更细的数据能减少歧义，同时仍需指定触价或穿价时的成交规则。

## 一根 K 线能说明两张限价单的顺序吗

样例起初空仓，在 99.90 USD 买十单位，成交后才允许按 100.10 USD 卖出。每边费用 5 基点。A 先到低点，双边成交，净收益 1 USD。B 的高点先到，OHLC 相同，但当时卖单还未激活。到收盘仍有十单位，以 100 估值后的损益为 0.5005 USD。

C 沿用 A 的路径，但要求成交价严格穿过限价。仅触价时两单均不成交。D 向两侧各穿过一美分，恢复为两笔成交。成交记在限价上。挂单深度、队列优先级和网络延迟需要另外用事件数据验证。

### 提高仓位前按事件核对

对齐决策时间、活动订单 ID、成交价、数量和费用。若两边都在一根 K 线中成交，查明卖单是否有足够时间在买入后激活，以及历史输入是否足以证明这一顺序。

调整代码中的路径，再对照每次成交后的头寸。[按工作流程选择加密机器人框架](/zh/articles/best-crypto-bot-frameworks-2026/) · [模拟中的市价与限价订单](/zh/articles/market-vs-limit-orders-sandbox/)。
