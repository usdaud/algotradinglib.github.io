---
layout: "editorial_article"
lang: "zh"
permalink: "/zh/articles/cloud-vs-self-hosted-trading-software-2026/"
title: "2026 年交易机器人托管与自托管比较"
description: "对照托管运行与自建环境，计算哪些维护时间会改变总月成本。"
author: "gromo-zeka"
topic: "software"
editorial_order: 11
reviewed: "2026-12-03"
software_screens: [{"key": "quantconnect", "product": "QuantConnect", "index": 1}, {"key": "lean_cli", "product": "LEAN CLI"}, {"key": "stocksharp_runner", "product": "StockSharp Runner"}, {"key": "ctrader", "product": "cTrader"}, {"key": "freqtrade", "product": "Freqtrade"}]
---

想象升级时还有一张活动订单。无论用哪种[托管方式（英文）](../../../en/pedia/c/cloud_computing_in_trading.md)，都要清楚[订单状态（英文）](../../../en/pedia/o/order_management_systems_%28oms%29.md)存在哪里，哪一个实例有权发出后续请求。

托管方案决定谁维护进程、日志存放在哪里以及重启后的控制范围。先确定所需连接器和运行依赖，再选择比较托管运行、自建部署或两者。

| 方式 | 首先验收 | 恢复材料 |
| --- | --- | --- |
| QuantConnect Cloud 或本地 LEAN CLI | 验证目标经纪商、数据权限和参数，固定版本后重启同一策略。 | 项目版本、配置与账户对账日志。 |
| 自托管 StockSharp Runner | 在目标 Windows 或 Linux 主机上启动策略。重启后检查行情订阅并核对未结订单。 | Runner 版本、策略文件、连接配置和对账日志。 |
| cTrader Cloud 或本地 cBot | 检查依赖和执行要求是否能用于选定模式。 | 已验证的 cBot、标的、参数和账户历史。 |
| Docker 中的 Freqtrade | 使用选定镜像启动，从备份恢复用户目录并检查配置和成交库。 | 镜像版本、持久化策略、数据库、配置与密钥引用。 |

[QuantConnect 云端部署](https://www.quantconnect.com/docs/v2/cloud-platform/live-trading/deployment) · [LEAN CLI 部署](https://www.quantconnect.com/docs/v2/lean-cli/api-reference/lean-live-deploy) · [StockSharp Runner 命令行](https://doc.stocksharp.com/en/topics/runner/command_line) · [cTrader 云端运行](https://help.ctrader.com/ctrader-algo/documentation/cloud-features/) · [Freqtrade Docker](https://www.freqtrade.io/en/stable/docker_quickstart/)

## 各软件的实际用法

### QuantConnect

QuantConnect 提供在浏览器里编写 LEAN 策略和查看回测的工作流。可以从资金变化追溯到订单。

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 订单、日志和资金曲线集中在同一结果页，团队更容易复核一笔可疑成交。

**局限。** 复现实验必须保留数据权限、股票池、复权及经纪商模型。云端和本地运行要使用相同输入。

**动手试试。** 挑一只样本内拆股的股票，核对事件前后的仓位与现金，再检查订单成交和费用。 [官方文档](https://www.quantconnect.com/docs/v2/cloud-platform/backtesting/results)

### LEAN CLI

LEAN CLI 通过 Docker 在自己的设备运行 LEAN 项目，便于把输出与项目版本一起保存。

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 固定容器镜像后，更容易跨设备重跑同一历史并比较结果文件。

**局限。** 需要可用的 Docker、数据和存储。搬到不同环境时还要对齐数据权限、成交和费用模型。

**动手试试。** 固定镜像回测一个标的，然后在新的工作区用相同数据重跑。先核对第一笔成交及费用。 [官方文档](https://www.quantconnect.com/docs/v2/lean-cli/api-reference/lean-backtest)

### StockSharp Runner

StockSharp Runner 用命令行启动策略，支持历史测试和配置后的交易运行。适用于策略和配置一同放在独立机器的部署。

{% assign product_screenshot = page.editorial_screenshots[2] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 保存启动命令和策略文件，容易复现与审计，也可脱离编辑器单独检查。

**局限。** 主机、连接设置、凭据管理和进程监控由部署方负责。

**动手试试。** 先用目标配置跑一次历史。再在模拟账户带活动订单重启，核准该订单后再恢复策略。 [官方文档](https://doc.stocksharp.com/en/topics/runner/command_line)

### cTrader

cTrader Algo 把 cBot、终端和经纪商的标的规则连在一起。测试时可同时观察行情与订单事件。

{% assign product_screenshot = page.editorial_screenshots[3] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 模拟账户能核对实际接受的订单类型和数量，cBot 日志有助于解释报表。

**局限。** 交易时段、手数转换和经纪商代码会变化。云端启动还要检查依赖及本地文件。

**动手试试。** 在模拟账户发送一笔预设数量的订单，导出成交，核对基本单位和取消或重启后的头寸。 [官方文档](https://help.ctrader.com/ctrader-algo/how-tos/cbots/backtest-a-trading-bot/)

### Freqtrade

Freqtrade 是自托管加密交易机器人，策略一般从蜡烛、交易对和退出条件开始。历史回测与 dry-run 分别检验同一流程的不同部分。

{% assign product_screenshot = page.editorial_screenshots[4] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 回测导出、持久化成交记录和 dry-run 日志提供多个检查点，接入交易账户前就能核对。

**局限。** 运行环境和数据由用户维护。蜡烛无法描述排队位置，每家交易所也有自己的订单规则及精度。

**动手试试。** 先用一个交易对与固定周期运行。找到接近蜡烛高点或低点退出的成交，核对导出价与退出规则，再在 dry-run 日志中寻找同类决策。 [官方文档](https://www.freqtrade.io/en/stable/backtesting/)

## 把一次恢复演练写进预算

在模拟账户仍有挂单时停止进程，测量何时重新得到可用行情。在放行新订单之前核对挂单和头寸。用备份在另一台设备上启动副本，检查是否只有一个进程能够发送请求。记录恢复耗时、日志留存期以及操作人员投入的分钟数。

## 把维护机器人的时间计入成本

示例价格为假设的美元月成本。托管运行 55、数据两边各 25、托管维护半小时按每小时 30 计，合计 95。自建实例 20，加相同数据费后固定成本为 45。每月维护 100 分钟时也达到 95，三小时时为 135。

### 用演练测得的时间来估价

分别度量例行升级和恢复。按需要计入备份存储和额外的数据连接。若升级期间需要第二副本，同时计入运行成本与防止重复提交的工作量。应先确认可用的恢复流程，再比较同一策略在不同环境的费用。

把样例替换成自己的费用和时间。[恢复期间漏过的决策](/zh/articles/best-algorithmic-trading-software-2026/) · [超时后的重复提交](/zh/articles/prevent-duplicate-orders/)。
