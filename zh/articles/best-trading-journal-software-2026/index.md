---
layout: "editorial_article"
lang: "zh"
permalink: "/zh/articles/best-trading-journal-software-2026/"
title: "2026 年交易日志软件推荐"
description: "比较 Tradervue、TradeZella、TraderSync 和 Edgewonk，并按部分成交和佣金核对毛盈亏及净盈亏。"
author: "gromo-zeka"
topic: "software"
editorial_order: 17
reviewed: "2026-12-03"
software_screens: [{"key": "tradervue", "product": "Tradervue"}, {"key": "tradezella", "product": "TradeZella"}, {"key": "tradersync", "product": "TraderSync"}, {"key": "edgewonk", "product": "Edgewonk"}]
---

账单上有四次成交，你记得的是一笔交易。试用[交易日志（英文）](../../../en/pedia/t/trading_journals.md)时，先看它如何合并这些成交，再用账单核对[盈亏（英文）](../../../en/pedia/p/profit_and_loss_%28p%26l%29_analysis.md)。

选择交易日志时，先检查它能否准确复原成交，以及能帮助回答什么复盘问题。Tradervue 文档明确区分导入和估算的佣金。TradeZella 提供初次导入分析。TraderSync 可以按条件筛选报告，Edgewonk 便于一起复盘形态和实际决策。

先选一段能取得经纪商账单的时间，包括一笔部分退出的仓位、一笔小亏损及一项明确的交易费用。在设置图表或添加笔记前，核对头寸、时间、币种和现金流。这样可以先找出导入误差。

## 各软件的实际用法

### Tradervue

Tradervue 是将导入成交与图表、笔记和绩效报告关联的网页日志，适合每周对账并复盘成组交易。

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 总额、费用与净额分开，便于观察高频操作扣掉成本后如何。标签和笔记能留下分类理由。

**局限。** 加仓、部分平仓和跨时段交易取决于经纪商映射与分组规则，搬迁历史前应试导。

**动手试试。** 导入三笔成交完成进场、两笔完成退出的一组交易，共核对五条执行和费用并与报告净损益对账。 [官方文档](https://help.tradervue.com/)

### TradeZella

TradeZella 将导入、图表复盘、标签、交易手册和回放放在同一处，适合把成交证据变成定期练习。

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 可以把错误标签回看至具体入场。重复策略的要求可统一保存在手册中。

**局限。** 回放覆盖与导入细节取决于市场、套餐和经纪商格式。若事后打标签口径不同，手册仍可能看起来很一致。

**动手试试。** 导入同一模式下两笔交易，其中一笔入场迟。打相同模式标签，另标迟入场，然后只看当时已有的信息重新演练。 [官方文档](https://help.tradezella.com/)

### TraderSync

TraderSync 是带导入、绩效视图与市场回放的交易日志，收盘后可以从交易详情开始复核入场。

{% assign product_screenshot = page.editorial_screenshots[2] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 可直接进入载有成交的回放，也能将同一批交易按模式、时刻或错误分组报告。

**局限。** 同步方式和回放历史随经纪商、市场及套餐而变。解读图表和报告前先核对时区、费用及部分成交。

**动手试试。** 选一笔有两次成交的已平仓交易，在详情核对各笔，添加笔记并从进场播放，记录最早何时能遵守原规则。 [官方文档](https://tradersync.com/support/how-do-i-replay-an-existing-trade/)

### Edgewonk

Edgewonk 是带统计、日历和流程笔记的交易日志，可单独记录交易是否按计划执行与最终盈亏。

{% assign product_screenshot = page.editorial_screenshots[3] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 检查清单和自定义统计便于按具体决定分组，例如是否先确认模式，日历有助于发现这种行为集中在哪里。

**局限。** 报告是否一致取决于标签定义和记录习惯。经纪商导入可先用小样本验证。

**动手试试。** 增加一项「进场前确认模式」，标记一周交易，找一笔违规但盈利的案例，把决策与盈亏分开复盘。 [官方文档](https://edgewonk.com/video-tutorials)

## 用 Tradervue 和 TradeZella 检查导入

Tradervue 说明了佣金与费用的记录方式。挑选两条记录与账单核对。若费用来自原文件，保存字段名。若日志根据设置填入估计值，先与经纪商费用合计对照。[Tradervue 佣金与费用](https://help.tradervue.com/article/3417-tracking-commissions-and-fees)

TradeZella 的 First Import Analysis 用于检查上传的初始数据。核对日期和交易后，从经纪商成交明细还原一笔分批退出的仓位。某些连接的当日费用与历史费用采用不同导入方式，核对自己使用的连接。[TradeZella 首次导入](https://help.tradezella.com/en/articles/14072606-first-import-analysis-in-tradezella) · [Tradovate 同步费用示例](https://help.tradezella.com/en/articles/8423105-tradovate-p-l-issues)

## 用 TraderSync 和 Edgewonk 按形态复盘

在 TraderSync 先从一个账户和少量标签开始。对比两组结果时统一日期范围和盈亏口径。某种形态的样本较少时，把每笔成交明细放在总表旁边，查看单笔大额交易对总数的影响。

在 Edgewonk，先定义每种形态的条件，再应用标签。用不同字段保存计划交易方式和执行错误。可以据此查看结果与策略条件及执行过程的关系。下一周复查时沿用同样的分类。[TraderSync 功能](https://tradersync.com/features/) · [Edgewonk 教程](https://edgewonk.com/video-tutorials)

## 四次成交如何归成一笔交易

B1 以 100 买入 60 股，再以 100.25 买入 40 股。分别以 101 和 101.20 各卖出 50 股。买入共 10,010 USD，卖出共 10,110 USD。四次成交每次费用 0.65 USD，100 USD 毛盈利扣费后为 97.40 USD。

P1 毛亏损 8 USD，扣除三次成交费用后亏损 9.95 USD。四笔的毛盈亏合计 102 USD，费用共 7.15 USD，净盈亏 94.85 USD。两笔突破交易净赚 56.10 USD，两笔回调交易净赚 38.75 USD。若每次成交费用为 1 USD，这四笔交易的净盈亏为 91 USD。

## 检查重复导入和成交分组

在测试日志账户再次导入同一账单，核对交易总数或记录软件的去重方式。仓位归零时检查进出数量之和是否一致。保留这份测试账单，方便以后更换经纪商或导入方式时重新验证。[部分成交账本](/zh/articles/partial-fills/) · [盈利因子和胜率](/zh/articles/profit-factor-vs-win-rate/)
