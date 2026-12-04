---
layout: editorial_article
lang: zh
permalink: /zh/articles/metatrader-5-vs-ctrader/
title: "MetaTrader 5 与 cTrader 自动化平台比较"
description: "按数据、仓位、费用与成交假设统一 EA 和 cBot 的测试条件。"
author: gromo-zeka
topic: platforms
editorial_order: 4
reviewed: "2026-12-03"
software_screens: [{"key": "metatrader5", "product": "MetaTrader 5", "index": 1}, {"key": "ctrader", "product": "cTrader"}]
---

对两个终端上的[外汇（英文）](../../../en/pedia/f/foreign_exchange.md)策略，把测试报告与经纪商账单中的一笔成交并排核对。先查成交时间、数量和费用，再比较[回测（英文）](../../../en/pedia/b/backtesting.md)结果。

MetaTrader 5 的 EA 使用 MQL5。cTrader 的 cBot 可使用服务器逐笔数据、K 线或本地分钟 CSV 回测。先确认经纪商和交易品种，再对齐两个模拟器的数据与执行规则。[MetaTrader 5 策略测试器](https://www.metatrader5.com/en/terminal/help/algotrading/testing) · [cTrader 回测设置](https://help.ctrader.com/ctrader-algo/backtesting-and-optimizing-cbots/)

| 项目 | 要对齐的信息 |
| --- | --- |
| 信号 | 已收盘 K 线触发点、指标周期与初始化 |
| 行情 | 经纪商服务器、代码、日期和逐笔或 K 线模式 |
| 数量与费用 | 每手单位、最小数量、点差、佣金和隔夜费用 |
| 成交 | 委托时点、买卖报价以及期末仓位处理方式 |

## 各平台的实际操作

### MetaTrader 5

MetaTrader 5 策略测试器用经纪商的标的及所选历史模式运行 EA。账户类型、服务器数据和测试模式都会影响结果。

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 在同一终端回测已有 EA，再用经纪商模拟账户检查成交，流程清晰。真实逐笔历史能显示按常规 K 线难以看到的细节。

**局限。** 交易代码、最小量、账户模式和数据来源会随经纪商变化。

**动手试试。** 在目标服务器选择 EUR/USD，核对手数步长并检查一次价差变动前后的成交，保存测试模式及成交时间。 [官方文档](https://www.metatrader5.com/en/terminal/help/algotrading/testing)

### cTrader

cTrader Algo 把 cBot、终端和经纪商的标的规则连在一起。测试时可同时观察行情与订单事件。

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 模拟账户能核对实际接受的订单类型和数量，cBot 日志有助于解释报表。

**局限。** 交易时段、手数转换和经纪商代码会变化。云端启动还要检查依赖及本地文件。

**动手试试。** 在模拟账户发送一笔预设数量的订单，导出成交，核对基本单位和取消或重启后的头寸。 [官方文档](https://help.ctrader.com/ctrader-algo/how-tos/cbots/backtest-a-trading-bot/)

## 优化前先检查同一笔成交

第一段完整交易时段结束后，按下一条可用卖价买入一次，经过规定数量的已收盘 K 线后发出退出信号。导出决策时间、成交时间、价格及基础单位数量。先对齐第一笔成交。逐 tick 执行的 EA 与在 K 线收盘时触发的 cBot 需要统一允许发单的条件。

EUR/USD 持仓 10,000 单位，价格每变化 0.0001，持仓价值变化 1 USD。比较前统一数量与报告货币。若佣金按每百万交易单位计价，应换算到同一交易量及双边成交。

按品种、账户类型与策略运行要求选择环境。[按市场比较自动化平台](/zh/articles/algo-trading-platforms-by-market/)。

## 先逐笔核对，再比较整张报表

用一条价格路径构造两份短报表。教学样本中 EA 报告用手数，cBot 使用基础币单位。每手 100,000 EUR 时，0.10 手等于 10,000 EUR。按 1.1002 卖价买入，再按 1.1018 买价退出，毛收益为 **10,000 × 0.0016 = 16 USD**。假设每百万基础单位每边费用 75 USD，双边各 0.75 USD，净收益为 14.50 USD。

每次只改一项。另一报价流的退出价为 1.1016 时，净收益降至 12.50 USD。若错把 0.10 手写成 0.01 手，仓位只有十分之一，净收益为 1.45 USD。第一类差异表现为同数量的成交价不同，第二类会成比例地改变盈亏与费用。

### 从信号一路定位到费用

导出第一笔不同交易的信号时点、提交时点、成交时点、方向、数量及币种。信号不同，检查 K 线取样与指标初始化。若仅成交不同，核对买卖价选择、逐笔顺序及点差模式。价格与数量一致时，核对费用字段按单边还是双边报告，并记录币种转换时点。75 USD 是样本输入，实际应读取经纪商佣金单位与账户货币。

迁移 EA 或 cBot 前，保留这笔已知成交来核对两个导出的报表。成交一致后，再对照逐时回撤与风险暴露。[同一策略在三种 Python 引擎中的实验](/zh/articles/one-strategy-three-python-engines/)。
