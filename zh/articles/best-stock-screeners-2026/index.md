---
layout: "editorial_article"
lang: "zh"
permalink: "/zh/articles/best-stock-screeners-2026/"
title: "2026 年技术交易者的股票筛选器推荐"
description: "比较 Finviz、TradingView、StockCharts 和 thinkorswim Stock Hacker，并核对两个相对成交量口径。"
author: "gromo-zeka"
topic: "software"
editorial_order: 13
reviewed: "2026-12-03"
software_screens: [{"key":"finviz","product":"Finviz"},{"key":"tradingview","product":"TradingView Stock Screener","index":2},{"key":"stockcharts","product":"StockCharts Scan Workbench","index":1}]
---

上午十点，一只股票可能比平时同一时刻活跃，却还没达到平均全天成交量。[筛选器（英文）](../../../en/pedia/s/stock_screener.md)只会显示所选字段。剔除标的前，先确认它使用哪一种[相对成交量（英文）](../../../en/pedia/r/relative_volume.md)。

{% include software_screenshots.html screenshots=page.editorial_screenshots %}

Finviz 适合快速缩小列表，TradingView 方便从筛选结果打开图表，StockCharts 便于保留并复查筛选规则，thinkorswim Stock Hacker 则能把平台指标作为条件。比较前先统一市场范围、观察时间和各列的定义。

两边选相同市场和证券类型。若某列表包含 ETF 或其他证券，在比较前记下来。连同筛选参数、排名和时间一起保存结果，便于重建当时看见的候选名单。

## Finviz 适合快速缩小范围

Finviz 将过滤器分成描述、基本面和技术类别。可先按市场、价格范围和最低日均量筛选，再叠加技术条件。保存过滤器与排序后，在指定时点比较结果，观察哪些变化来自行情刷新。

帮助页面说明各字段的定义，Elite 页面列出该方案的功能。使用自动流程前核对自己的行情延迟和导出权限。[Finviz 筛选器帮助](https://finviz.com/help/screener) · [Finviz Elite 功能](https://finviz.com/elite)

## TradingView 适合从列表转到图表核对

TradingView 文档分别说明 Relative Volume 和 Relative Volume at Time 的算法。按分析问题选列，再打开一只候选股，确认图表使用同一代码和会话。观察早盘异常放量时，将当前值与过去同一时间的成交量比较。

交接筛选结果时保留市场、过滤参数与观察时刻。即使实时表格已更新，接手的人仍可根据记录重现条件。[相对成交量计算说明](https://www.tradingview.com/support/solutions/43000635874-how-do-we-calculate-relative-volume-and-relative-volume-at-time/)

## StockCharts 和 thinkorswim 适合保存规则

在 StockCharts Scan Workbench 中保存表达式、指标参数和日期偏移。选一只应通过及一只应被排除的股票，逐项核对原始值是否符合表达式。

Stock Hacker 能在普通筛选条件之外使用平台指标。日线收盘条件和五分钟指标在不同时点更新。混合使用时，把指标周期和交易时段都写进记录。[Scan Workbench 教程](https://help.stockcharts.com/scanning-and-alerts/scan-writing-resource-center/scanning-tutorials/scan-workbench-tutorial) · [Schwab Stock Hacker 指南](https://www.schwab.com/learn/story/scanning-stocks-with-stock-hacker-tool)

## 同一只股票为何同时显示 2.0 倍和 0.4 倍

用五个过去交易日 10:00 的平均累计量作为基准。旁边同时给出累计量占**全日平均量**的比例。样例条件是同期相对量至少 1.5 倍，且已经成交至少 50,000 股。

ALFA 已成交 240,000 股，同期均量 120,000 股，结果为 2.0 倍。若用 600,000 股的全日均量直接比较，则只得 0.4 倍。GAMA 同样达到 2.0 倍，但 30,000 股低于成交量门槛。DELT 恰好达到 1.5 倍，BETA 虽然股数足够，比例只有 0.8 倍。

把同期相对量门槛提高到 2 倍，最低成交量降到 20,000 股，ALFA 和 GAMA 就会通过。与供应商字段核对时使用该字段实际的周期和窗口，并保存计算基准的每个历史观测。

为回测保存每个决策时点的有效标的范围和过滤器参数，才能追溯当时实际可选的股票。[前视偏差检查](/zh/articles/detect-look-ahead-bias/) · [技术分析软件推荐](/zh/articles/best-technical-analysis-software-2026/)
