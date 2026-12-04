---
layout: "editorial_article"
lang: "zh"
permalink: "/zh/articles/best-order-flow-software-2026/"
title: "2026 年推荐的订单流分析软件"
description: "比较 ATAS、Sierra Chart 与 Jigsaw Trading 的足迹图、深度和回放，并按逐笔成交检查 Delta。"
author: "gromo-zeka"
topic: "software"
editorial_order: 9
reviewed: "2026-12-03"
software_screens: [{"key": "atas", "product": "ATAS"}, {"key": "sierra_chart", "product": "Sierra Chart"}, {"key": "jigsaw_trading", "product": "Jigsaw Trading", "index": 1}]
---

在足迹图里找一个买方明显占优的价位，再去成交记录核对。用这个动作比较[订单流分析（英文）](../../../en/pedia/o/order_flow_analysis.md)工具，比单看指标数量更直接。若两边数字不同，先确认[累积成交量差（英文）](../../../en/pedia/c/cumulative_volume_delta.md)从何时开始计算。

足迹图按成交价显示分类成交量。订单簿反映挂单，逐笔成交显示实际交易。先看哪个视图支持策略的决策，再确认同一标的、同一时段的数据源能提供所需内容。

| 软件 | 可以先看的视图 | 首要的数据检查 |
| --- | --- | --- |
| ATAS | 按价聚合的足迹图及 Delta | 对齐足迹计算模式、价格合并和数据来源。 |
| Sierra Chart | Numbers Bars 与独立的已记录深度回放 | 分别检查日内记录、买卖侧分类和历史深度。 |
| Jigsaw Trading | Depth & Sales 与短区间 Market Replay | 检查标的和回放连接，并将一次已知成交前后的盘口与成交流对齐。 |

[ATAS 足迹设置](https://help.atas.net/en/support/solutions/articles/72000606631-cluster-settings) · [Sierra Chart Numbers Bars](https://www.sierrachart.com/index.php?l=doc%2FNumbersBars.php) · [Sierra Chart 回放](https://www.sierrachart.com/index.php?file=doc%2FReplayChart.html) · [Jigsaw 回放指南](https://daytradr.jigsawtrading.com/market-replay.html)

## 各软件的实际用法

### ATAS

ATAS 是订单流工作台，有集群图、成交量与深度视图。每个价位的活动可以放在对应蜡烛里观察。

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 集群和联动视图能显示普通 OHLC 难以体现的成交量。保存布局后便于在同样数据上复查。

**局限。** 行情源、聚合及买卖方向判定都会改变画面。高亮成交量本身无法重建历史限价队列。

**动手试试。** 打开两根触及同价位的蜡烛，比较该水平的成交量，再看逐笔序列，分清变化来自时序还是总量。 [官方文档](https://help.atas.net/)

### Sierra Chart

Sierra Chart 是桌面图表与执行平台，提供 Chart DOM、Numbers Bars 和回放，便于明确控制时段、记录类型与图表研究。

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 详细的图表参数和本地文件便于复查同一合约并分析各价位成交量。

**局限。** 配置学习成本较高。深度需要相应行情源，复刻另一套环境还要统一服务、图表和时段。

**动手试试。** 回放同一价格突然有大量成交的一小段，用逐笔胶带核对 Numbers Bars 的价位成交量，再打开可用的深度历史，确认原文件中确实记录了哪些事件。 [官方文档](https://www.sierrachart.com/index.php?page=doc/ReplayChart.html)

### Jigsaw Trading

Jigsaw Trading 的核心是订单阶梯与已成交记录。Depth & Sales 适合复查入场或撤单前的一瞬间。

{% assign product_screenshot = page.editorial_screenshots[2] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 价格、挂单量和逐笔成交在同一个视图，容易区分成交和挂单消失。

**局限。** 可演练的内容取决于所录深度与模拟设置。可见数量减少未必有成交，阶梯也无法推断背后动机。

**动手试试。** 回放一小段，记录一个挂单量明显下降的价位，与成交胶带对照，确认多少减少量有实际成交佐证。 [官方文档](https://www.jigsawtrading.com/)

## 读取足迹图之前先对齐配置

在一段明显的成交活动附近导出 30 秒数据。对齐合约月份、交易时段、时区、最小价位与成交量过滤。保留成交价、数量、ID 和可用的主动方信息。重连与导入历史后都应检查分类覆盖。数据源可以传来完整数量，同时缺少一部分方向标记。不同推断规则会让相同成交在图上呈现不同结果。

## 绿色的足迹图也可能有两种解释

样例里有 15 个单位归到卖价侧，11 个归到买价侧，已知 Delta 为 +4。另有五个单位方向未知。若全部归买价侧，总 Delta 为 −1；若全归卖价侧，则为 +9。

放大 100.25 价位。无论采用哪种归类，该价位的 Delta 都在 −6 到 −4。这个结论可以拿足迹图和原始成交一起检查。保留方向未知的成交量，同时核对成交方向是交易所提供的，还是软件自行推断的。[按事件重建订单簿](/zh/articles/rebuild-order-book/) · [期货回放与换月](/zh/articles/ninjatrader-vs-sierra-chart-futures-replay/)
