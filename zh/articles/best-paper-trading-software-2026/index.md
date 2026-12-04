---
layout: "editorial_article"
lang: "zh"
permalink: "/zh/articles/best-paper-trading-software-2026/"
title: "2026 年推荐的自动策略模拟交易软件"
description: "对比经纪商模拟账户、实时 dry-run 与历史回放，并用延迟激活样例验证部分成交。"
author: "gromo-zeka"
topic: "software"
editorial_order: 10
reviewed: "2026-12-03"
software_screens: [{"key": "ctrader", "product": "cTrader"}, {"key": "quantconnect_live", "product": "QuantConnect Paper Trading"}, {"key": "stocksharp", "product": "StockSharp Designer", "index": 2}, {"key": "freqtrade", "product": "Freqtrade"}, {"key": "ninjatrader", "product": "NinjaTrader"}]
---

开始[模拟交易（英文）](../../../en/pedia/p/paper_trading.md)时，先用一笔容易暴露问题的订单。发生[部分成交（英文）](../../../en/pedia/p/partial_fill.md)后撤掉剩余数量，观察另一笔成交同时到达时平台怎么记录。

模拟交易可以检验策略对时间和订单状态的处理。经纪商模拟、dry-run 与历史回放使用不同报价来源和成交规则。先定义打算验证的故障。

| 工具 | 可以先验证 | 证据位置 |
| --- | --- | --- |
| cTrader 经纪商模拟账户 | 让 cBot 在目标模拟标的上检查步长与止损规则 | 模拟账户的订单、头寸记录，经纪商的标的与权限。 |
| QuantConnect Paper Trading | 以模拟经纪商运行相同 LEAN 算法 | 运行日志中的订单事件和当前成交及费用模型。 |
| StockSharp Designer 模拟器 | 使用实时行情运行策略，由本地模拟器生成成交 | 订单日志、设定的延迟以及价格触及限价时的成交规则。 |
| Freqtrade dry-run | 用当前行情对照历史上的 K 线信号 | 本地成交数据库、模拟余额、待成交订单的处理。 |
| NinjaTrader Playback | 复现选定的交易时段 | 核对 Market Replay 或历史逐笔输入、标的与日期。 |

[cTrader 模拟账户](https://help.ctrader.com/ctrader-web/trading-accounts/) · [QuantConnect 模拟经纪商](https://www.quantconnect.com/docs/v2/lean-cli/live-trading/brokerages/quantconnect-paper-trading) · [Designer 模拟器设置](https://doc.stocksharp.com/en/topics/designer/connections_settings/simulator) · [Freqtrade dry-run 设置](https://www.freqtrade.io/en/stable/configuration/) · [NinjaTrader 回放数据](https://ninjatrader.com/support/helpguides/nt8/data_files.htm)

## 各软件的实际用法

### cTrader

cTrader Algo 把 cBot、终端和经纪商的标的规则连在一起。测试时可同时观察行情与订单事件。

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 模拟账户能核对实际接受的订单类型和数量，cBot 日志有助于解释报表。

**局限。** 交易时段、手数转换和经纪商代码会变化。云端启动还要检查依赖及本地文件。

**动手试试。** 在模拟账户发送一笔预设数量的订单，导出成交，核对基本单位和取消或重启后的头寸。 [官方文档](https://help.ctrader.com/ctrader-algo/how-tos/cbots/backtest-a-trading-bot/)

### QuantConnect Paper Trading

QuantConnect Paper Trading 让 LEAN 在实时行情与模拟经纪商环境中运行，能检查历史上通过的程序在时钟实际推进时是否按预期反应。

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 调度事件与订单回调可一起复核，历史和模拟环境可以复用同一策略。

**局限。** 结果由模拟经纪商的费用与成交模型决定，挂单或部分成交还应单独对照实际经纪商。

**动手试试。** 在正常开盘后调度一笔小额模拟单，保存行情时间、提交与成交通知和最终持仓，再与历史回放顺序比较。 [官方文档](https://www.quantconnect.com/docs/v2/lean-cli/live-trading/brokerages/quantconnect-paper-trading)

### StockSharp Designer

StockSharp Designer 有可视化策略编辑器与模拟流程。可跟踪信号怎样进入订单及结果面板。

{% assign product_screenshot = page.editorial_screenshots[2] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 适合检查由多个步骤组成的策略，模拟器可单独设置影响成交的参数。

**局限。** 即使使用可视化流程，也需要指定标的、行情和模拟规则；经纪商的真实排队应独立核对。

**动手试试。** 对同一信号只改变延迟，然后比较订单、成交和头寸页。 [官方文档](https://doc.stocksharp.com/en/topics/designer/connections_settings/simulator)

### Freqtrade

Freqtrade 是自托管加密交易机器人，策略一般从蜡烛、交易对和退出条件开始。历史回测与 dry-run 分别检验同一流程的不同部分。

{% assign product_screenshot = page.editorial_screenshots[3] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 回测导出、持久化成交记录和 dry-run 日志提供多个检查点，接入交易账户前就能核对。

**局限。** 运行环境和数据由用户维护。蜡烛无法描述排队位置，每家交易所也有自己的订单规则及精度。

**动手试试。** 先用一个交易对与固定周期运行。找到接近蜡烛高点或低点退出的成交，核对导出价与退出规则，再在 dry-run 日志中寻找同类决策。 [官方文档](https://www.freqtrade.io/en/stable/backtesting/)

### NinjaTrader

NinjaTrader 是桌面期货工作区，包含图表、模拟委托和 Playback。可在录制的交易时段演练手工交易或自动规则。

{% assign product_screenshot = page.editorial_screenshots[4] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 图表、委托面板与成交可以并排核对。相同合约、时段和参数下，保存的模板便于复跑。

**局限。** Market Replay 与历史数据回放可能提供不同事件。需要确认回放可用性、合约换月及模拟成交规则。

**动手试试。** 选正确合约月份的一次开盘记录，给测试入场下模拟保护组合，回放后逐笔核对面板与成交记录。 [官方文档](https://ninjatrader.com/support/helpguides/nt8/playback.htm)

## 先给订单生命周期写验收条件

测试拒单、部分成交、撤单后的延迟事件，以及挂单仍存在时的重连。保留精确时间和成交标识。记录订单是否通过、成交数量和对账后的头寸。用模拟输出和相应的数据日志分别验收。一张显示一周盈利的截图无法还原连接异常时的处理。

## 用可复现的延迟样例验收订单

合成买单请求十单位，限价 100.15 USD，信号后 500 毫秒过期。仅使用激活后可得的机会。100.18 超过限价，830 毫秒的报价已经超时。零延迟可成交十单位，均价 100.091。延迟 100 毫秒会错过首批四单位，只成交六单位。200 毫秒时只剩三单位。600 毫秒时订单已过期。

### 一起保留未成交数量

每次记录剩余量、可见报价和时间。如果模拟工具以单一价格成交全部数量，把这个模型假设写入对照表。验证选定场所时，再用符合该场所规则的数据检查价格和可成交量。

修改限价和有效时间再运行一次。为信号、订单接受和实际成交分别保留证据。[部分成交账本](/zh/articles/partial-fills/) · [验证市价与限价单](/zh/articles/market-vs-limit-orders-sandbox/)。
