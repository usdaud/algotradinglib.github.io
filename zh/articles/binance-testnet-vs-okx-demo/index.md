---
layout: editorial_article
lang: zh
permalink: /zh/articles/binance-testnet-vs-okx-demo/
title: "Binance Spot Testnet 与 OKX Demo Trading 对比"
description: "比较两种现货模拟 API，并复现 BTC/USDT 交易对规则检查。"
author: gromo-zeka
topic: platforms
editorial_order: 3
reviewed: "2026-12-03"
software_screens: [{"key": "binance_testnet", "product": "Binance Spot Testnet"}, {"key": "okx_demo", "product": "OKX Demo Trading"}]
---

在两个模拟环境各发一笔小额[限价单（英文）](../../../en/pedia/l/limit_order.md)。检查[交易 API（英文）](../../../en/pedia/a/api_trading.md)返回的接受数量、订单 ID，以及撤单或成交后的最终状态。

先用模拟环境测试客户端能否在下单前正确读取价格与数量约束。两平台连接模拟环境的方式各有要求。

| 检查项目 | Binance Spot Testnet | OKX Demo Trading |
| --- | --- | --- |
| REST | `testnet.binance.vision` | 账户所属区域的 API 地址与 `x-simulated-trading: 1` 请求头 |
| 交易对标识 | `BTCUSDT` | `BTC-USDT` |
| 市场规则 | `exchangeInfo` 的 `PRICE_FILTER`、`LOT_SIZE` 与名义金额过滤器 | 公开产品信息中的 `tickSz`、`lotSz` 和 `minSz` |
| 私有接口 | 测试网凭据 | 模拟凭据、模拟请求头和独立的私有 WebSocket |

## 各平台的实际操作

### Binance Spot Testnet

Binance Spot Testnet 是独立凭证、虚拟余额的 API 练习环境，适合测试现货请求、过滤器和响应。

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 可以自动验证请求、受理状态、撤单与成交对账，无需出资账户。

**局限。** 重置可能清除状态，接口范围也与生产不同。这里的市场行为不适合估计实盘成交质量。

**动手试试。** 在测试账户先读取交易对元数据，构造一条有效请求与一条刻意违反数量步长的请求，记下订单跟踪器如何区分参数拒绝和已挂单。 [官方文档](https://developers.binance.com/docs/binance-spot-api-docs/faqs/testnet)

### OKX Demo Trading

OKX Demo Trading 是交易所的模拟环境。使用 API 时，对适用请求需使用演示凭证与文档中的模拟标志。

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**优点。** 网页、App 和测试 API 的独立入口有助于验证订单是否出现在预期环境、应用是否正确识别状态。

**局限。** 地区及账户模式影响可用市场和接口。队列行为与成交价格只属于模拟。

**动手试试。** 先查模式和产品类别，再按 ID 回读测试订单，撤掉剩余数量，并在同一个演示环境确认最终状态。 [官方文档](https://www.okx.com/help/how-do-i-use-demo-trading)

## 运行公开检查

[下载 sandbox-preflight.py](/assets/downloads/sandbox-preflight.py)，运行 `python sandbox-preflight.py`。脚本先查询 Binance 测试网规则，再携带模拟请求头读取 OKX 公开产品信息。签名下单与账户事件需单独使用模拟凭据验证。

2026 年 12 月 3 日，两接口均返回所需交易对。Binance 的价格步长为 0.01，数量步长为 0.00001 BTC。OKX 响应分别为 0.1 和 0.00000001 BTC。每次实验应重新查询规则，包括最小金额和订单类型对应的过滤器。

## 验证相同流程

1. 输入两个有效价位之间的价格，检查客户端能否解释错误并保留数量。
2. 使用模拟凭据提交合规限价单，记录客户端订单编号、受理结果及最终状态。若挂单仍开放，测试撤单以及撤单同时发生的成交。
3. 回放订单受理后断线的情况。重连时先核对订单和成交明细，再恢复处理。每次从已知的虚拟余额和空订单列表开始。

比较客户端如何处理事件。成交价与成交频率受各环境订单簿影响。[Binance Spot Testnet 文档](https://developers.binance.com/en/docs/products/spot/testnet/general-info) · [OKX 模拟交易 API](https://www.okx.com/docs-v5/en/#overview-demo-trading-services)

后续可运行[市价单和限价单测试场景](/zh/articles/market-vs-limit-orders-sandbox/)。

## 发送模拟订单前验证舍入规则

本文前面的接口请求会获取当前品种信息。将所需规则固定为小型测试样本。A 的价格步长为 0.01、数量步长为 0.00001 BTC，最小名义金额为 5。B 的价格步长为 0.1、数量步长为 0.00000001 BTC，最小数量为 0.00002 BTC。这个离线 B 样本未启用最小名义金额检查。实际账户可能还有其他限制。`OK` 表示通过本示例所检查的规则。

场景 2 以 60,000.03 买 0.0001 BTC。价格在 A 的分位网格上，但处于 B 的两个有效价位之间。场景 3 的名义金额为 **60,000 × 0.00005 = 3**，数量满足 A 的步进，金额低于 5。场景 4 名义金额达到 5.46，此时单独触发 A 的数量步长检查。

### 是否应自动舍入

使用十进制或交易所定义的整数刻度。买单价格向上舍入会提高用户授权的限价，数量向下舍入可能再次低于最小金额。保留原始参数，返回清楚的拒绝原因，由策略选择新价格或数量。记录规则获取时间，并在收到相关拒绝时刷新。余额、市场状态、订单类型与价格范围仍由场所校验。

[下载 Python 校验脚本](../../../assets/downloads/editorial/binance-testnet-vs-okx-demo.py)

四个用例可以离线运行。连接模拟环境后，将场所返回与本地结果并排记录。[Binance 现货过滤器](https://developers.binance.com/en/docs/products/spot/filters) · [市价与限价测试](/zh/articles/market-vs-limit-orders-sandbox/)
