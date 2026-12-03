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
worked_example: {"title": "四个客户端限价单校验用例", "columns": ["场景", "限价", "数量（BTC）", "样本 A", "样本 B"], "equation": "\\begin{gathered}p\\bmod\\Delta_p=0,\\quad q\\bmod\\Delta_q=0\\\\q\\ge q_{\\min},\\quad pq\\ge N_{\\min}\\end{gathered}", "expression": "Check price increment, quantity step, minimum quantity and the configured minimum notional."}
---
先用模拟环境测试客户端能否在下单前正确读取价格与数量约束。两平台连接模拟环境的方式各有要求。

| 检查项目 | Binance Spot Testnet | OKX Demo Trading |
| --- | --- | --- |
| REST | `testnet.binance.vision` | 账户所属区域的 API 地址与 `x-simulated-trading: 1` 请求头 |
| 交易对标识 | `BTCUSDT` | `BTC-USDT` |
| 市场规则 | `exchangeInfo` 的 `PRICE_FILTER`、`LOT_SIZE` 与名义金额过滤器 | 公开产品信息中的 `tickSz`、`lotSz` 和 `minSz` |
| 私有接口 | 测试网凭据 | 模拟凭据、模拟请求头和独立的私有 WebSocket |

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

{% include editorial_example.html %}

### 是否应自动舍入

使用十进制或交易所定义的整数刻度。买单价格向上舍入会提高用户授权的限价，数量向下舍入可能再次低于最小金额。保留原始参数，返回清楚的拒绝原因，由策略选择新价格或数量。记录规则获取时间，并在收到相关拒绝时刷新。余额、市场状态、订单类型与价格范围仍由场所校验。

{% include editorial_example_code.html %}

四个用例可以离线运行。连接模拟环境后，将场所返回与本地结果并排记录。[Binance 现货过滤器](https://developers.binance.com/en/docs/products/spot/filters) · [市价与限价测试](/zh/articles/market-vs-limit-orders-sandbox/)
