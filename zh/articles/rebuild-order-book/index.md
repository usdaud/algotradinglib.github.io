---
layout: editorial_article
lang: zh
permalink: /zh/articles/rebuild-order-book/
title: "如何用快照和更新重建订单簿"
description: "按协议应用绝对档位更新，验证同步后才把订单簿交给策略。"
author: gromo-zeka
topic: market-data
editorial_order: 5
reviewed: "2026-12-03"
---
L2 快照给出按价格聚合的数量，增量消息改写后续档位。更新顺序、数量含义与恢复流程须遵循交易所协议。Kraken WebSocket v2 中，数量为零表示删除该档。客户端裁剪到订阅深度，并可校验前十档的校验和。[Kraken 订单簿校验指南](https://docs.kraken.com/exchange/guides/websockets/book-checksum-v2)

## 手动回放一个小例子

买盘为 `100 × 3` 和 `99 × 2`，卖盘为 `101 × 1` 和 `102 × 4`。应用买档 `100 × 0` 和卖档 `101 × 2` 后，买一变成 99、数量 2，卖一仍为 101、数量改为 2。若误将新旧数量相加，卖一数量会错误地变成 3。

买盘按价格降序、卖盘升序。同一条消息的所有档位都应用后再发布订单簿。应保留价格及数量的十进制精度，尤其在校验依赖原始数字时。

## 检测失步

用协议的序号或校验和检测丢失更新。发现缺口后标记订单簿不可用，并按对应同步流程获取新快照。回放时删掉一帧，验证发现失步后不会把错误的中间订单簿交给策略。[Binance 本地订单簿流程](https://developers.binance.com/en/docs/products/spot/websocket-streams#how-to-manage-a-local-order-book-correctly) · [重连与订阅恢复](/zh/articles/websocket-reconnect/)。
