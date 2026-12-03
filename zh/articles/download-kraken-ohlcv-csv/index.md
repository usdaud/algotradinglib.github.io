---
layout: editorial_article
lang: zh
permalink: /zh/articles/download-kraken-ohlcv-csv/
title: "如何将 Kraken OHLCV 导出为 CSV"
description: "导出带 UTC 开始时间的 BTC/USD 或 ETH/USD 已收盘 K 线并检查文件。"
author: gromo-zeka
topic: market-data
editorial_order: 1
reviewed: "2026-12-03"
---
一行 OHLCV 记录区间内的开盘价、最高价、最低价、收盘价和基础币种成交量。历史测试应使用已收盘的数据。Kraken 的公开 OHLC 接口把正在形成的 K 线附在末尾，这一行会随交易变化。[Kraken OHLC 文档](https://docs.kraken.com/api-reference/market-data/get-ohlc-data)

## 导出新文件

[下载 kraken-ohlcv.py](/assets/downloads/kraken-ohlcv.py)，在下载目录用 Python 3 运行。

```text
python kraken-ohlcv.py --pair XBTUSD --interval 1440 --output btc-usd-1d.csv
```

`XBTUSD` 对应 BTC/USD，`1440` 表示日线周期的分钟数。ETH/USD 用 `ETHUSD`，四小时 K 线用 `240`。脚本删除最后一行，检查价格、成交量和时间顺序，然后创建 UTF-8 CSV。省略 `--output` 时写入标准输出。

文件包含 `time_utc,open,high,low,close,volume_base,trades`。时间戳是区间的**起点**。2026 年 12 月 2 日 00:00 UTC 开始的日线覆盖该 UTC 日，收盘价到区间结束时才能使用。

## 核对样本范围

2026 年 12 月 3 日的请求返回 720 条已收盘日线，覆盖 2024 年 12 月 13 日至 2026 年 12 月 2 日。接口仅提供最近一段数据。`since` 游标适合获取新增记录，更早的数据可查档案。持续保存时，使用交易对、周期和 UTC 时间作为记录键。[Kraken OHLCVT 历史档案](https://support.kraken.com/articles/360047124832-downloadable-historical-ohlcvt-open-high-low-close-volume-trades-data)

计算收益前检查时间间隔。缺失记录和已知零成交量的记录含义不同。[查找 OHLCV 时间缺口](/zh/articles/find-ohlcv-gaps/)。
