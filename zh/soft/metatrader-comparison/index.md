---
layout: software_guide
lang: zh
permalink: /zh/soft/metatrader-comparison/
title: MetaTrader 4 与 MetaTrader 5 比较
description: 比较 MT4 和 MT5 的自动交易功能，包括 MQL4 和 MQL5 智能交易程序、策略测试和经纪商支持。
---
# MetaTrader 4 与 MetaTrader 5 比较

选择平台前，先确认经纪商提供哪个版本，以及已有的智能交易程序使用哪种语言。这两点决定了可以运行和测试哪些策略。

| 比较项目 | [MetaTrader 4（英语）](/en/pedia/m/metatrader4.html) | [MetaTrader 5（英语）](/en/pedia/m/metatrader5.html) |
| --- | --- | --- |
| 智能交易程序和自定义指标 | MQL4 | MQL5 |
| 策略测试 | 单线程测试器 | 多线程、多品种测试器，支持真实逐笔行情测试和分布式优化 |
| 平台版本 | 提供桌面、网页和移动版本。请确认经纪商是否支持 MT4。 | 提供桌面、网页和移动版本。请确认经纪商是否支持 MT5 以及所需交易品种。 |

迁移交易程序时，先查看开发者是否提供 MQL5 版本。自行移植代码时，应比较订单处理逻辑，并在相同历史行情和成交假设下测试两个版本。 [MetaQuotes 平台比较](https://www.metatrader5.com/en/trading-platform/comparison-mt5-mt4) · [MT5 策略测试功能](https://www.metatrader5.com/en/terminal/help/algotrading/testing_features)

[浏览全部交易软件](/zh/soft/)
