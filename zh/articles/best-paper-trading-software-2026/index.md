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
software_screens: [{"key": "ctrader", "product": "cTrader"}, {"key": "stocksharp", "product": "StockSharp Designer"}, {"key": "ninjatrader", "product": "NinjaTrader"}, {"key": "freqtrade", "product": "Freqtrade"}]
worked_example: {"title": "四种激活延迟下的成交数量", "columns": ["延迟，毫秒", "已成交", "剩余", "成交均价，USD", "成交金额，USD"], "equation": "\\begin{gathered}Q=\\sum_i q_i\\\\\\bar P={\\sum_i q_ip_i\\over Q}\\end{gathered}", "expression": "Mean fill price equals filled notional divided by quantity. An order with no fills has no mean price.", "chart": [1], "chart_title": "订单过期前成交的数量", "chart_type": "bar"}
---

模拟交易可以检验策略对时间和订单状态的处理。经纪商模拟、dry-run 与历史回放使用不同报价来源和成交规则。先定义打算验证的故障。

| 工具 | 可以先验证 | 证据位置 |
| --- | --- | --- |
| cTrader 经纪商模拟账户 | 让 cBot 在目标模拟标的上检查步长与止损规则 | 模拟账户的订单、头寸记录，经纪商的标的与权限。 |
| QuantConnect Paper Trading | 以模拟经纪商运行相同 LEAN 算法 | 运行日志中的订单事件和当前成交及费用模型。 |
| StockSharp Designer 模拟器 | 使用实时行情运行策略，由本地模拟器生成成交 | 订单日志、设定的延迟以及价格触及限价时的成交规则。 |
| Freqtrade dry-run | 用当前行情对照历史上的 K 线信号 | 本地成交数据库、模拟余额、待成交订单的处理。 |
| NinjaTrader Playback | 复现选定的交易时段 | 核对 Market Replay 或历史逐笔输入、标的与日期。 |

[cTrader 模拟账户](https://help.ctrader.com/ctrader-web/trading-accounts/) · [QuantConnect 模拟经纪商](https://www.quantconnect.com/docs/v2/lean-cli/live-trading/brokerages/quantconnect-paper-trading) · [Designer 模拟器设置](https://doc.stocksharp.com/en/topics/designer/connections_settings/simulator) · [Freqtrade dry-run 设置](https://www.freqtrade.io/en/stable/configuration/) · [NinjaTrader 回放数据](https://ninjatrader.com/support/helpguides/nt8/data_files.htm)

## 先给订单生命周期写验收条件

测试拒单、部分成交、撤单后的延迟事件，以及挂单仍存在时的重连。保留精确时间和成交标识。记录订单是否通过、成交数量和对账后的头寸。用模拟输出和相应的数据日志分别验收。一张显示一周盈利的截图无法还原连接异常时的处理。

{% include software_screenshots.html screenshots=page.editorial_screenshots %}

## 用可复现的延迟样例验收订单

{% include editorial_example.html %}

合成买单请求十单位，限价 100.15 USD，信号后 500 毫秒过期。仅使用激活后可得的机会。100.18 超过限价，830 毫秒的报价已经超时。零延迟可成交十单位，均价 100.091。延迟 100 毫秒会错过首批四单位，只成交六单位。200 毫秒时只剩三单位。600 毫秒时订单已过期。

### 一起保留未成交数量

每次记录剩余量、可见报价和时间。如果模拟工具以单一价格成交全部数量，把这个模型假设写入对照表。验证选定场所时，再用符合该场所规则的数据检查价格和可成交量。

{% include editorial_example_code.html %}

修改限价和有效时间再运行一次。为信号、订单接受和实际成交分别保留证据。[部分成交账本](/zh/articles/partial-fills/) · [验证市价与限价单](/zh/articles/market-vs-limit-orders-sandbox/)。
