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
software_screens: [{"key":"tradervue","product":"Tradervue"},{"key":"tradezella","product":"TradeZella"}]
worked_example: {"title":"按逐笔成交核对四笔已平仓交易","columns":["交易","形态","毛盈亏，USD","费用，USD","净盈亏，USD","累计净盈亏，USD"],"equation":"\\Pi_{\\mathrm{net}}=\\sum_{i\\in\\mathrm{sells}}q_i p_i-\\sum_{j\\in\\mathrm{buys}}q_j p_j-\\sum_k f_k","expression":"仓位已归零时，用所有卖出收入减去所有买入支出与成交费用。","chart":[5],"chart_title":"汇总部分成交后的累计净盈亏","chart_type":"line"}
---

选择交易日志时，先检查它能否准确复原成交，以及能帮助回答什么复盘问题。Tradervue 文档明确区分导入和估算的佣金。TradeZella 提供初次导入分析。TraderSync 可以按条件筛选报告，Edgewonk 便于一起复盘形态和实际决策。

## 对比导入与复盘方式

| 日志 | 适合的流程 | 应核对的项目 |
| --- | --- | --- |
| Tradervue | 明确记录佣金和其他费用 | 费用来自经纪商文件还是日志设置。 |
| TradeZella | 检查新账号的首次导入 | 成交分组、重复导入、毛盈亏和净盈亏。 |
| TraderSync | 按交易方式查看表现报告 | 标签的一致性和经纪商导入方法。 |
| Edgewonk | 对照入场形态和执行决策 | 形态命名方式以及哪些标签出现在报告中。 |

先选一段能取得经纪商账单的时间，包括一笔部分退出的仓位、一笔小亏损及一项明确的交易费用。在设置图表或添加笔记前，核对头寸、时间、币种和现金流。这样可以先找出导入误差。

## 用 Tradervue 和 TradeZella 检查导入

Tradervue 说明了佣金与费用的记录方式。挑选两条记录与账单核对。若费用来自原文件，保存字段名。若日志根据设置填入估计值，先与经纪商费用合计对照。[Tradervue 佣金与费用](https://help.tradervue.com/article/3417-tracking-commissions-and-fees)

TradeZella 的 First Import Analysis 用于检查上传的初始数据。核对日期和交易后，从经纪商成交明细还原一笔分批退出的仓位。某些连接的当日费用与历史费用采用不同导入方式，核对自己使用的连接。[TradeZella 首次导入](https://help.tradezella.com/en/articles/14072606-first-import-analysis-in-tradezella) · [Tradovate 同步费用示例](https://help.tradezella.com/en/articles/8423105-tradovate-p-l-issues)

## 用 TraderSync 和 Edgewonk 按形态复盘

在 TraderSync 先从一个账户和少量标签开始。对比两组结果时统一日期范围和盈亏口径。某种形态的样本较少时，把每笔成交明细放在总表旁边，查看单笔大额交易对总数的影响。

在 Edgewonk，先定义每种形态的条件，再应用标签。用不同字段保存计划交易方式和执行错误。可以据此查看结果与策略条件及执行过程的关系。下一周复查时沿用同样的分类。[TraderSync 功能](https://tradersync.com/features/) · [Edgewonk 教程](https://edgewonk.com/video-tutorials)

{% include software_screenshots.html screenshots=page.editorial_screenshots %}

## 核对包含部分成交的四笔交易

B1 以 100 买入 60 股，再以 100.25 买入 40 股。分别以 101 和 101.20 各卖出 50 股。买入共 10,010 USD，卖出共 10,110 USD。四次成交每次费用 0.65 USD，100 USD 毛盈利扣费后为 97.40 USD。

{% include editorial_example.html %}

P1 毛亏损 8 USD，扣除三次成交费用后亏损 9.95 USD。四笔的毛盈亏合计 102 USD，费用共 7.15 USD，净盈亏 94.85 USD。两笔突破交易净赚 56.10 USD，两笔回调交易净赚 38.75 USD。用 `--fee-per-fill 1.00` 计算每次成交费用为一美元时的结果。

{% include editorial_example_code.html %}

## 检查重复导入和成交分组

在测试日志账户再次导入同一账单，核对交易总数或记录软件的去重方式。仓位归零时检查进出数量之和是否一致。保留这份测试账单，方便以后更换经纪商或导入方式时重新验证。[部分成交账本](/zh/articles/partial-fills/) · [盈利因子和胜率](/zh/articles/profit-factor-vs-win-rate/)
