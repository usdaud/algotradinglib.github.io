---
layout: "editorial_article"
lang: "zh"
permalink: "/zh/articles/ninjatrader-vs-sierra-chart-futures-replay/"
title: "NinjaTrader 与 Sierra Chart 的期货回放比较"
description: "对照期货回放、历史深度和连续合约，并逐笔核对一次合成 E-mini 换月。"
author: "gromo-zeka"
topic: "software"
editorial_order: 8
reviewed: "2026-12-03"
software_screens: [{"key": "ninjatrader", "product": "NinjaTrader"}, {"key": "sierra_chart", "product": "Sierra Chart"}]
---

回放时先检查价格变化来自一笔实际成交，还是历史曲线切换了合约。保存[换月（英文）](../../../en/pedia/f/futures_rollover.md)时间与两次成交价，便于另外核对[滑点（英文）](../../../en/pedia/s/slippage.md)。

选择期货回放软件时先记录交易所、到期月和历史数据类型。历史逐笔数据可以恢复成交顺序。依赖深度的策略还需要对应合约和交易时段的订单簿记录。应先确认数据覆盖，再讨论回放的精细程度。

| 项目 | NinjaTrader | Sierra Chart |
| --- | --- | --- |
| 回放数据 | 确认是记录的 Market Replay 还是历史逐笔回放，检查换月前后的覆盖。 | 选择图表回放模式，核对同日成交与已记录的市场深度。 |
| 长历史 | 保存到期月合并政策与是否向后调整。 | 保存连续合约选项、换月规则和后复权设置。 |
| 成交核对 | 对照订单和成交导出中的实际合约月。 | 在真实合约图表回放，并核对交易活动日志中的标的。 |

[NinjaTrader 回放数据](https://ninjatrader.com/support/helpguides/nt8/data_files.htm) · [NinjaTrader 合并策略](https://support.ninjatrader.com/eu/s/article/Merge-Policy?language=en_US) · [Sierra Chart 回放](https://www.sierrachart.com/index.php?file=doc%2FReplayChart.html) · [Sierra 连续期货](https://www.sierrachart.com/index.php?l=doc%2FContinuousFuturesContractCharts.html)

## 各软件的实际用法

### NinjaTrader

NinjaTrader 是桌面期货工作区，包含图表、模拟委托和 Playback。可在录制的交易时段演练手工交易或自动规则。

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 图表、委托面板与成交可以并排核对。相同合约、时段和参数下，保存的模板便于复跑。

**局限。** Market Replay 与历史数据回放可能提供不同事件。需要确认回放可用性、合约换月及模拟成交规则。

**动手试试。** 选正确合约月份的一次开盘记录，给测试入场下模拟保护组合，回放后逐笔核对面板与成交记录。 [官方文档](https://ninjatrader.com/support/helpguides/nt8/playback.htm)

### Sierra Chart

Sierra Chart 是桌面图表与执行平台，提供 Chart DOM、Numbers Bars 和回放，便于明确控制时段、记录类型与图表研究。

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 详细的图表参数和本地文件便于复查同一合约并分析各价位成交量。

**局限。** 配置学习成本较高。深度需要相应行情源，复刻另一套环境还要统一服务、图表和时段。

**动手试试。** 回放同一价格突然有大量成交的一小段，用逐笔胶带核对 Numbers Bars 的价位成交量，再打开可用的深度历史，确认原文件中确实记录了哪些事件。 [官方文档](https://www.sierrachart.com/index.php?page=doc/ReplayChart.html)

## 为信号保留连续序列，为账本保留实际成交

连续序列可以计算指标。账本应使用实际合约和未调整的成交价。换月时新合约价格可能更高，平旧仓和开新仓之间的差价没有直接产生交易利润。使用跨月价差单时，也要保留两腿成交和各自费用。

算例使用 E-mini S&P 500 的标准乘数，每点 50 USD。价格和费率为合成假设。[CME 合约资料](https://www.cmegroup.com/markets/equities/sp/e-mini-sandp500.html)

## 从逐笔成交核算期货换月

旧合约从 4,298 持有到 4,300，新合约从 4,306 持有到 4,308。A 将未调整拼接图当成赚十点的一笔交易。B 消除六点换月跳差，但仍只计两笔费用。C 按两次往返及四笔各 2.25 USD 的费用结算，得到 191 USD。直接拼接计算高估 304.50 USD。

### 把合约日历与回放记录放在一起

验收切换交易日时，检查软件实际选了哪个到期月。数据源的换月规则可能和图表设置不同。保存两份合约、时段与逐笔费用。连续系列在换月日发出信号时，可以先在实际成交序列上查看发生了什么。

修改合约价差、费率或乘数复算。换月时若数量或方向变化，应逐合约核对。[收盘与次开盘成交](/zh/articles/close-vs-next-open/) · [费用和滑点建模](/zh/articles/backtesting-fees-and-slippage/)。
