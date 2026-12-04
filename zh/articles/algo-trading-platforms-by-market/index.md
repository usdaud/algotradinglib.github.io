---
layout: editorial_article
lang: zh
permalink: /zh/articles/algo-trading-platforms-by-market/
title: "按交易市场筛选量化交易平台"
description: "按加密资产、股票或经纪商外汇选择平台，并设计小规模验收测试。"
author: gromo-zeka
topic: platforms
editorial_order: 5
reviewed: "2026-12-03"
software_screens: [{"key": "nautilustrader", "product": "NautilusTrader"}, {"key": "lean_cli", "product": "LEAN CLI"}, {"key": "metatrader5", "product": "MetaTrader 5", "index": 1}, {"key": "ctrader", "product": "cTrader"}, {"key": "backtrader", "product": "Backtrader"}, {"key": "backtestingpy", "product": "Backtesting.py"}, {"key": "vectorbt", "product": "vectorbt"}]
---

先从可以实际连接的市场缩小名单。即使[算法交易平台（英文）](../../../en/pedia/a/algorithmic_trading_platforms.md)能跑历史策略，也用一个标的和一笔订单单独验证它的[交易 API（英文）](../../../en/pedia/a/api_trading.md)。

先明确市场和事件类型。日频股票策略、加密订单簿策略和经纪商外汇程序需要不同的数据与执行模型。可用下表安排第一轮测试。

| 市场与任务 | 建议考察 | 首要验证 |
| --- | --- | --- |
| 加密报价及逐笔成交 | NautilusTrader 或交易所客户端 | 行情适配器、品种类型与事件回放 |
| 股票或 ETF 日线信号 | LEAN 或 Python 引擎加数据集 | 对应交易时段、公司行动与复权规则 |
| 经纪商外汇及 CFD | MetaTrader 5 或 cTrader | 代码、起始手数、逐笔历史与账户类型 |
| 本地固定历史样本 | Backtrader、Backtesting.py 或 vectorbt | 下一根开盘成交、费用与可复现环境 |

[NautilusTrader 回测](https://nautilustrader.io/docs/latest/concepts/backtesting/) · [LEAN 股票复权数据](https://www.quantconnect.com/docs/v2/writing-algorithms/securities/asset-classes/us-equity/requesting-data) · [MetaTrader 5 测试器](https://www.metatrader5.com/en/terminal/help/algotrading/testing)

## 各平台的实际操作

### NautilusTrader

NautilusTrader 以带时间的市场事件驱动策略，也可重放数据目录里的行情。适合区分报价、成交与订单簿更新的策略。

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 逐事件重放支持检查订单有效期与成交顺序，且可分别控制时钟和执行设置。

**局限。** 结果依赖历史事件是否齐全且顺序正确，整理数据目录比读日线 CSV 更费时。

**动手试试。** 重放一个标的的行情缺口，记录断点前最后一条有效消息、恢复时点和策略重新发单的第一刻。 [官方文档](https://nautilustrader.io/docs/latest/concepts/backtesting/)

### LEAN CLI

LEAN CLI 通过 Docker 在自己的设备运行 LEAN 项目，便于把输出与项目版本一起保存。

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 固定容器镜像后，更容易跨设备重跑同一历史并比较结果文件。

**局限。** 需要可用的 Docker、数据和存储。搬到不同环境时还要对齐数据权限、成交和费用模型。

**动手试试。** 固定镜像回测一个标的，然后在新的工作区用相同数据重跑。先核对第一笔成交及费用。 [官方文档](https://www.quantconnect.com/docs/v2/lean-cli/api-reference/lean-backtest)

### MetaTrader 5

MetaTrader 5 策略测试器用经纪商的标的及所选历史模式运行 EA。账户类型、服务器数据和测试模式都会影响结果。

{% assign product_screenshot = page.editorial_screenshots[2] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 在同一终端回测已有 EA，再用经纪商模拟账户检查成交，流程清晰。真实逐笔历史能显示按常规 K 线难以看到的细节。

**局限。** 交易代码、最小量、账户模式和数据来源会随经纪商变化。

**动手试试。** 在目标服务器选择 EUR/USD，核对手数步长并检查一次价差变动前后的成交，保存测试模式及成交时间。 [官方文档](https://www.metatrader5.com/en/terminal/help/algotrading/testing)

### cTrader

cTrader Algo 把 cBot、终端和经纪商的标的规则连在一起。测试时可同时观察行情与订单事件。

{% assign product_screenshot = page.editorial_screenshots[3] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 模拟账户能核对实际接受的订单类型和数量，cBot 日志有助于解释报表。

**局限。** 交易时段、手数转换和经纪商代码会变化。云端启动还要检查依赖及本地文件。

**动手试试。** 在模拟账户发送一笔预设数量的订单，导出成交，核对基本单位和取消或重启后的头寸。 [官方文档](https://help.ctrader.com/ctrader-algo/how-tos/cbots/backtest-a-trading-bot/)

### Backtrader

Backtrader 在 Cerebro 中运行 Python 策略。接入行情、模拟经纪商和分析器后，策略通过蜡烛与订单回调处理事件。

{% assign product_screenshot = page.editorial_screenshots[4] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 支持多个行情源，订单生命周期清晰，方便定位信号、受理和成交在哪一步分开。可以直接使用本地数据。

**局限。** 需要核对行情同步与经纪商参数。旧示例可能依赖不同的连接器或 Python 环境，OHLC 无法提供一根蜡烛内的事件顺序。

**动手试试。** 载入一份包含明显跳空的小 CSV，记录 `next` 与 `notify_order` 的时间和价格，再用订单通知核对跳空当天的成交。 [官方文档](https://www.backtrader.com/docu/quickstart/quickstart/)

### Backtesting.py

Backtesting.py 用 pandas 的 OHLC 表和一个简短的 `Strategy` 类运行策略，生成可交互的本地报告。只有一条价格序列、想逐笔查看信号时，可以从这里开始。

{% assign product_screenshot = page.editorial_screenshots[5] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 策略、蜡烛图上的成交标记和净值曲线容易互相核对，首次试验无需搭建报表系统。

**局限。** 默认市价单在下一根蜡烛的开盘价成交。只有蜡烛数据时，同一根蜡烛内多张订单的顺序和多资产执行都需要额外建模。

**动手试试。** 在自带的 GOOG 样本上运行 10/30 均线交叉。找到第一笔入场，回看前一根蜡烛的交叉，核实成交用的是下一根开盘价。 [官方文档](https://kernc.github.io/backtesting.py/doc/backtesting/backtesting.html)

### vectorbt

vectorbt 用对齐的数组构造信号和投资组合，适合查看相邻参数或一组数据结构相近的标的。

{% assign product_screenshot = page.editorial_screenshots[6] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 通过广播一次评估参数网格，再下钻某一组的订单或净值。这样更容易识别孤立的高分配置。

**局限。** 大型参数网格仍会消耗内存，也容易诱发过拟合。信号生效时点、共享现金及同根蜡烛内的订单优先次序都需要明确配置。

**动手试试。** 用 8、10、12 三个快周期和 24、30、36 三个慢周期组成网格。从中间选一组，打开订单图并回到原始价格序列核对第一笔成交时间。 [官方文档](https://vectorbt.dev/getting-started/usage/)

## 用典型场景验收

对股票挑选一次拆股或分红，追踪价格与持仓数量。对加密行情回放一次断线，确认重新获得有效快照后订单簿才被使用。对外汇，用经纪商最低交易量验证一笔对点差敏感的成交。保存数据来源、时间与订单日志，便于他人复现。

迁移时先跑一条策略和一段成交已知的短样本。成交一致后，再比较扩展、部署和维护成本。[三种 Python 引擎的同策略实验](/zh/articles/one-strategy-three-python-engines/) · [交易软件目录](/zh/soft/)。

## 两个平台可以分别赢得不同测试

做每月股票轮动，先用相同历史数据重复生成成交列表。做市程序则可以在有活动报价时中断行情，再检查平台如何恢复订单簿和头寸。先淘汰无法取得所需标的或数据粒度的平台。

假设 A 的离线结果更容易复现，B 在执行边缘情况上更强。给可复现性 60% 的权重，示例中 A 得 4.20、B 得 3.80。改成执行测试并给成交处理 60% 的权重，B 得 4.30、A 得 3.05。任务变了，排位也随之改变。

若结果接近，就用同样三个问题再次检查。

- 另一人能否下载相同数据，得到同样的成交？
- 日志能否看到数量步长拒单、部分成交与迟到的确认？
- 重启策略并核对前一时段，分别需要多少工作？

把答案和用于验证的策略一起保留。[MetaTrader 5 与 cTrader 对比](/zh/articles/metatrader-5-vs-ctrader/) · [三个 Python 引擎运行同一策略](/zh/articles/one-strategy-three-python-engines/)
