---
layout: "editorial_article"
lang: "zh"
permalink: "/zh/articles/best-options-analysis-software-2026/"
title: "2026 年期权价差分析软件推荐"
description: "比较 OptionStrat、thinkorswim、tastytrade 和 Cboe LiveVol，并计算看涨价差的到期盈亏、盈亏平衡与费用。"
author: "gromo-zeka"
topic: "software"
editorial_order: 15
reviewed: "2026-12-03"
worked_example: {"title": "一组 100/110 看涨价差的到期收益", "columns": ["到期标的价，USD", "多头内在价值，USD", "空头负债，USD", "开仓净支出，USD", "净盈亏，USD"], "chart": [4], "chart_title": "不同到期价格对应的净盈亏", "chart_type": "line"}
software_screens: [{"key": "optionstrat", "product": "OptionStrat"}, {"key": "thinkorswim", "product": "thinkorswim Analyze", "index": 1}, {"key": "tastytrade", "product": "tastytrade"}, {"key": "livevol", "product": "Cboe LiveVol"}]
---

用同一个[看涨价差（英文）](../../../en/pedia/b/bull_call_spread.md)逐一试用平台。到期收益有清晰的形状。把分析日期往前移几天，再观察[隐含波动率（英文）](../../../en/pedia/i/implied_volatility_%28iv%29.md)如何改变估值。

OptionStrat 便于直观搭建价差并查看到期曲线。thinkorswim 与 tastytrade 可以结合平台上的其他数据检查风险情景。Cboe LiveVol 则适合从波动率、成交与报价入手研究期权。

## 各软件的实际用法

### OptionStrat

OptionStrat 是网页期权构造器，可边改行权价、到期日和价格边读收益曲线，很快看清结构实际持有哪些权利与义务。

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 腿编辑和收益图会同时响应行权价变动，方便反复测情境。

**局限。** 到期前要考虑报价时点和模型波动率，模型曲线无法给出整组腿按该值成交的成本。

**动手试试。** 搭建假设净支出 2.00 美元的 100/105 认购价差，读出到期盈亏平衡点 102。再把估值日期向前移动，观察标的仍在 102 时的模型价值。 [官方文档](https://optionstrat.com/build/bull-call-spread)

### thinkorswim Analyze

thinkorswim 的 Analyze 选项卡展示模拟或现有仓位的模型价值随标的和日期而变，Risk Profile 可在一个视图放入多条曲线。

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 调整期权腿和估值日期可比较事件前后情境，价格切片则给出具体金额。

**局限。** 希腊值、波动率与理论价格都受输入和定价模型影响。图形无法说明每条腿会何时、以什么盘口价差成交。

**动手试试。** 输入假设垂直价差的两个行权价，日期设为到期前一周，在较低行权价处比较模型曲线与到期线。 [官方文档](https://toslc.thinkorswim.com/center/howToTos/thinkManual/Analyze/Risk-Profile)

### tastytrade

tastytrade 的分析模式和期权订单票据相邻，可以搭建多腿结构并检查收益曲线和各腿报价。

{% assign product_screenshot = page.editorial_screenshots[2] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 无需把腿与到期日重录到另一个应用，订单票据可区分组合估价和单腿报价。

**局限。** 多腿订单显示的中间价只是参考。报价延迟、单腿价差和账户访问范围都会影响测试。

**动手试试。** 搭建宽度为五点的假设认购价差，比较中间价净支出与买腿用 ask、卖腿用 bid 的净支出，在记录中注明采用哪种估价。 [官方文档](https://support.tastytrade.com/)

### Cboe LiveVol

Cboe LiveVol 用于查期权链、隐含波动率和历史市场活动，适合从行权价或历史差异开始分析。

{% assign product_screenshot = page.editorial_screenshots[3] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 查看各行权价的波动率和成交，有助于判断看似相近的到期日是否暴露于同样风险。

**局限。** 数据历史、行情权限和产品版本决定可用视图。某个快照看起来流动性好，仍不足以估计多腿成交价。

**动手试试。** 选择公开事件前后的两个到期日，在价内外程度相近的行权价比较隐含波动率，同时保存报价观察时间。 [官方文档](https://datashop.cboe.com/livevol-pro)

## 根据要看的数据选工具

| 软件 | 适合的流程 | 应核对的输入 |
| --- | --- | --- |
| OptionStrat | 组合各腿并查看到期收益 | 到期日、行权价、数量、乘数与开仓净支出。 |
| thinkorswim Analyze | 比较价格、时间和隐含波动率变化时的风险 | 分析日期和价格切片。 |
| tastytrade Analysis Mode | 对照理论盈亏与到期盈亏 | 已选合约和情景参数。 |
| Cboe LiveVol | 研究波动率与期权市场数据 | 报价时间和来源，历史研究时尤其重要。 |

先保存完整的期权类别和合约规格。检查结算方式和乘数，尤其是经过公司行动调整的合约。能取得组合报价时，与各腿买卖报价一起保存。之后复查计算，可以重新输入当时可能的开仓价格。

## OptionStrat 用于理解到期曲线

选取同一到期日的两个看涨期权，分别输入多头与空头，然后确认组合的净支出。更换一个行权价，观察最大收益在什么位置出现。若界面使用参考价格，另存计划使用的净支出并重算一次。[OptionStrat 计算器说明](https://optionstrat.com/blog/the-wheel-with-options-profit-calculator)

## thinkorswim 与 tastytrade 用于检查情景

打开 thinkorswim Analyze 的风险图，设定分析日期，在盈亏平衡附近取一个价格切片。对比该日期与到期日的曲线。到期前，价格、剩余时间和隐含波动率都会影响模型估值。保存截图时一同记录情景假设。

在 tastytrade Analysis Mode，用相同合约对照理论盈亏和到期盈亏。核对各腿、日期和波动率输入。跨平台对比时统一开仓净支出，并且保留市场快照时刻。[Schwab 风险图](https://www.schwab.com/learn/story/analyze-trades-using-risk-profile-on-thinkorswim) · [tastytrade 分析模式](https://support.tastytrade.com/support/s/solutions/articles/43000435210)

## Cboe LiveVol 用于核查市场输入

LiveVol 提供期权市场分析，包括波动率和成交分析。使用同一时点的期权链，确认各行权价的最优买卖报价。某一腿若使用较早的报价，计算出的净支出可能对应两个不同的市场时刻。[Cboe LiveVol 平台](https://datashop.cboe.com/livevol-pro)

## 看涨价差的收益在哪个价格封顶

以 5.20 买入行权价 100 的看涨期权，同时以 1.80 卖出行权价 110 的看涨期权。乘数为 100，开仓净支出为 340 USD。样例另计 1.30 USD 开仓费用，并用到期内在价值计算结果。与工具核对时输入相同的单位权利金和组合费用。

{% include editorial_example.html chart_only=true %}

标的价格为 105 时，多头内在价值 500 USD，空头无内在价值，扣除支出和费用后盈利 158.70 USD。价格达到 110 后，组合到期价值上限为 1,000 USD，净收益上限为 658.70 USD。价格在 100 或以下时亏损 341.30 USD。盈亏平衡价为 103.413 USD。费用升到 2.60 USD 时，曲线上每个价格对应的净盈亏都会再少 1.30 USD。

## 用订单和成交核对图表

保存组合报价、实际成交和费用。分析提前退出时，保留那天的隐含波动率和剩余期限。用到期收益曲线核对行权价和现金流，再用情景曲线查看其他日期的估值。[核对部分成交](/zh/articles/partial-fills/) · [交易日志软件比较](/zh/articles/best-trading-journal-software-2026/)
