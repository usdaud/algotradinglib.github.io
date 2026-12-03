---
layout: editorial_article
lang: en
permalink: /en/articles/kraken-vs-coinbase-btc-usd/
title: "Kraken Pro vs Coinbase Advanced for BTC/USD"
description: "Compare equivalent BTC/USD order books and include spread, depth and each account’s fees."
author: gromo-zeka
topic: platforms
editorial_order: 2
reviewed: "2026-12-03"
---
The two spot markets use the same quote currency. That makes a same-time BTC/USD order-book comparison possible. Start with the public REST depth responses and keep fees as a separate input from each account.

| Field | Kraken | Coinbase Advanced |
| --- | --- | --- |
| Market ID | `XBTUSD` in the request | `BTC-USD` |
| Book shape | Price and quantity in each row of `asks` and `bids` | `pricebook.asks` and `pricebook.bids` carry `price` and `size` |
| Public request | [Kraken Depth](https://api.kraken.com/0/public/Depth?pair=XBTUSD&count=5) | [Coinbase Product Book](https://api.coinbase.com/api/v3/brokerage/market/product_book?product_id=BTC-USD&limit=5) |

## Compare the same hypothetical order

Fetch both snapshots concurrently, record local UTC receive times and discard pairs too far apart for your study. For each book compute `spread_bps = 10,000 × (ask − bid) / ((ask + bid) / 2)`. Keep the tested size fixed in BTC. For an immediate buy, consume ask levels from lowest price upward until filled, then divide the sum of price times size by filled size. Record insufficient depth as its own outcome.

For example, a bid of 59,990 and ask of 60,010 gives a spread near 3.33 bps. With only 0.02 BTC available at 60,010 and the remaining 0.03 at 60,025, a 0.05 BTC order averages 60,019. Use the market midpoint at the decision time as the reference for execution cost.

Repeat over a defined UTC interval and report median and tail values, sample count, and rejected samples. Add the applicable taker fee in the same units. For resting orders collect fill probability and time, since a displayed bid does not guarantee a fill. [Kraken depth reference](https://docs.kraken.com/api-reference/market-data/get-order-book) · [Coinbase book reference](https://docs.cdp.coinbase.com/api-reference/advanced-trade-api/rest-api/public/get-public-product-book)

See [how to compare the cost of the same fill](/en/articles/compare-exchange-trading-costs/).
