---
layout: software_guide
lang: zh
permalink: /zh/soft/metatrader-comparison/
title: MetaTrader 4 与 MetaTrader 5 比较
description: 比较 MT4 和 MT5 的自动交易功能，包括 MQL4 和 MQL5 智能交易程序、策略测试和经纪商支持。
software_screens: [{"key": "metatrader4", "product": "MetaTrader 4"}, {"key": "metatrader5", "product": "MetaTrader 5", "index": 1}]
---

# MetaTrader 4 与 MetaTrader 5 比较

选择平台前，先确认经纪商提供哪个版本，以及已有的智能交易程序使用哪种语言。这两点决定了可以运行和测试哪些策略。

| 比较项目 | [MetaTrader 4（英语）](../../../en/pedia/m/metatrader4.md) | [MetaTrader 5（英语）](../../../en/pedia/m/metatrader5.md) |
| --- | --- | --- |
| 智能交易程序和自定义指标 | MQL4 | MQL5 |
| 策略测试 | 单线程测试器 | 多线程、多品种测试器，支持真实逐笔行情测试和分布式优化 |
| 平台版本 | 提供桌面、网页和移动版本。请确认经纪商是否支持 MT4。 | 提供桌面、网页和移动版本。请确认经纪商是否支持 MT5 以及所需交易品种。 |

迁移交易程序时，先查看开发者是否提供 MQL5 版本。自行移植代码时，应比较订单处理逻辑，并在相同历史行情和成交假设下测试两个版本。 [MetaQuotes 平台比较](https://www.metatrader5.com/en/trading-platform/comparison-mt5-mt4) · [MT5 策略测试功能](https://www.metatrader5.com/en/terminal/help/algotrading/testing_features)

## 各软件的实际用法

### MetaTrader 4

MetaTrader 4 可用于现有 MQL4 EA、自定义指标及经纪商账户。评估迁移时保留源代码和标的规格。

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 仍在维护的旧策略能提供参考成交账本，便于逐步验收迁移。

**局限。** 迁往 MT5 需要 MQL5 版本或移植，并重新核对测试器、事件和账户行为。

**动手试试。** 选一笔修改止损并部分平仓的交易，用订单编号、数量、价格和余额作为验收依据。 [官方文档](https://www.metatrader5.com/en/trading-platform/comparison-mt5-mt4)

### MetaTrader 5

MetaTrader 5 策略测试器用经纪商的标的及所选历史模式运行 EA。账户类型、服务器数据和测试模式都会影响结果。

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 在同一终端回测已有 EA，再用经纪商模拟账户检查成交，流程清晰。真实逐笔历史能显示按常规 K 线难以看到的细节。

**局限。** 交易代码、最小量、账户模式和数据来源会随经纪商变化。

**动手试试。** 在目标服务器选择 EUR/USD，核对手数步长并检查一次价差变动前后的成交，保存测试模式及成交时间。 [官方文档](https://www.metatrader5.com/en/terminal/help/algotrading/testing)

[浏览全部交易软件](/zh/soft/)

## 先迁移一项看得见的行为

假设 MQL4 EA 在五分钟蜡烛收盘穿越水平后买一次。记录标的、图表时段、行情来源、数量步长与指定期间旧版第一张单，所报价格与实际成交价分别存。MT5 账户的代码后缀、数量含义或逐笔历史可能不同。

在同一经纪商都支持的情况下，用短区间跑迁移代码。从收盘决策对到受理和仓位。MT5 的委托、成交和仓位应分别查看。净额账户会聚合相同代码的仓位。若旧程序按独立票据管理，演练两次进场再部分退出。

### 把不顺利的情况也加入对比

给每一版一个不合步长的价格和低于下限的数量，比较响应。再加跳空，检查第一个可执行价。保留市场参数与测试器数据模型。即使两终端正常，逐笔或价差来源不同也能改变盈亏。

某经纪商单一交易对若运行稳定，继续 MT4 可能省工。多标的、新市场或测试需求改动时，MT5 可能更合适。按需要重现的行为估工，包括拒绝、部分退出和有仓重启，而非只数代码行。

## 对照终端与测试器记录

用同一版 EA，在终端日志与测试器导出找到同一委托，保留经纪商代码、时区、价格步长和测试模式。看起来像语言不同的差异，有时来自标的参数或逐笔样本。如能用两家经纪商，可在同平台先各跑一次，看改语言前已经有多大差异。
