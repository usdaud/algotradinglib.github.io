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
worked_example: {"title": "审核样本中最后六根 BTC/USD 日线", "columns": ["UTC 日", "收盘（USD）", "波幅（USD）", "收盘涨跌（%）", "成交量（BTC）"], "equation": "\\begin{gathered}R_t=100\\left(\\frac{C_t}{C_{t-1}}-1\\right)\\\\\\mathrm{Range}_t=H_t-L_t\\end{gathered}", "expression": "Daily return (%) = 100 × (today's close / previous close − 1). Daily range = high − low.", "chart": [1], "chart_title": "固定样本中的 BTC/USD 收盘价", "chart_type": "line", "dataset": true}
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

## 输入回测前先检查 CSV

这里使用 2026-08-02 至 2026-11-29 的 120 个已完成 UTC 日，取自本站的 [Kraken BTC/USD K 线](/assets/data/market/kraken/btc-usd/1d.json)，并按窗口起点附上 ETH/USD 收盘，供后续实验使用。固定样本适合回归验证，实时 REST 返回的范围会变化。

检查日期是否按连续市场的日历逐日推进，并验证开盘、收盘落在最高与最低之间。成交量单位是 BTC，估计美元交易额需要成交价或明确假设。日收益对比两个收盘价，日内波幅只看同一根日线的高低。样本最后一天 **60,933.10 − 58,200.00 = 2,733.10 USD**，收盘为 59,953.90 USD。较大的日内波幅可以伴随较小的收盘变化。

{% include editorial_example.html %}

### 记录数据版本

保存交易所、交易对、周期、时区、拉取时间及实际范围。增量查询时允许日期重叠，并按时间合并完成的 K 线。需要按当时可见信息回放时，要保留每次修订的到达时间。合并 BTC 与 ETH 时应用日期作为键，避免单个缺口导致之后各行错位。

{% include editorial_example_code.html %}

将 CSV 和脚本放在一起运行。复制样本并删除中间一行作为失败检查，脚本将在计算下一日收益前报告缺口。[检查 K 线缺口](/zh/articles/find-ohlcv-gaps/) · [分钟线聚合为小时线](/zh/articles/resample-minute-candles-to-hourly/)。
