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
worked_example: {"title": "Size changes which ask side is cheaper", "columns": ["Buy (BTC)", "A VWAP", "A cost (bp)", "A unfilled BTC", "B VWAP", "B cost (bp)", "B unfilled BTC"], "chart": [2, 5], "chart_title": "Price cost relative to 60,000 USD, before fees", "chart_type": "line"}
software_screens: [{"key": "kraken_pro", "product": "Kraken Pro"}, {"key": "coinbase_advanced", "product": "Coinbase Advanced"}]
---

Open both BTC/USD [order books](../../pedia/o/order_book.md) at the same moment. The venue with the tighter [spread](../../pedia/b/bid-ask_spread.md) can still cost more once an order consumes several price levels. Walk through the depth with the size you would use.

The two spot markets use the same quote currency. That makes a same-time BTC/USD order-book comparison possible. Start with the public REST depth responses and keep fees as a separate input from each account.

| Field | Kraken | Coinbase Advanced |
| --- | --- | --- |
| Market ID | `XBTUSD` in the request | `BTC-USD` |
| Book shape | Price and quantity in each row of `asks` and `bids` | `pricebook.asks` and `pricebook.bids` carry `price` and `size` |
| Public request | [Kraken Depth](https://api.kraken.com/0/public/Depth?pair=XBTUSD&count=5) | [Coinbase Product Book](https://api.coinbase.com/api/v3/brokerage/market/product_book?product_id=BTC-USD&limit=5) |

## What each platform looks like in use

### Kraken Pro

Kraken Pro provides a market workspace with charts, trade prints and an order book. The public market API gives a second view of the exchange data if you need to keep a reproducible record.

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** It's practical to see the book and tape together and to tie changes to the exact pair. Kraken documents how its pair names and market data responses are represented.

**Limitations.** Fee tier, region, precision rules and API history limits need checking for the exact pair. A top level for a small size says little about the average price of a larger order.

**Try it.** Open BTC/USD, record top bid and ask along with their sizes, then snapshot enough further levels for a hypothetical 0.1 BTC. Note the timestamp and calculate the size-weighted average separately. [Documentation](https://support.kraken.com/articles/kraken-pro-trading-interface-guide)

### Coinbase Advanced

Coinbase Advanced exposes chart, orders, book and trade history on an eligible Coinbase account. It is a place to inspect an actual USD market and keep the chart and order ticket in context.

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** The ladder and trade history help separate quoted liquidity from completed trades. The public market data and the order workflow can be evaluated independently.

**Limitations.** Account tier and eligibility affect fees and features; verify the current spot product and jurisdiction. The Advanced Trade sandbox documents a limited set of mocked responses, which cannot reproduce a live queue.

**Try it.** Take a timestamped BTC-USD book snapshot during the same minute as your other exchange. Compare top size and the next levels, then record the account fee assumption before comparing a hypothetical fill. [Documentation](https://help.coinbase.com/en/coinbase/trading-and-funding/advanced-trade/dashboard-overview)

## Compare the same hypothetical order

Fetch both snapshots concurrently, record local UTC receive times and discard pairs too far apart for your study. For each book compute `spread_bps = 10,000 × (ask − bid) / ((ask + bid) / 2)`. Keep the tested size fixed in BTC. For an immediate buy, consume ask levels from lowest price upward until filled, then divide the sum of price times size by filled size. Record insufficient depth as its own outcome.

For example, a bid of 59,990 and ask of 60,010 gives a spread near 3.33 bps. With only 0.02 BTC available at 60,010 and the remaining 0.03 at 60,025, a 0.05 BTC order averages 60,019. Use the market midpoint at the decision time as the reference for execution cost.

Repeat over a defined UTC interval and report median and tail values, sample count, and rejected samples. Add the applicable taker fee in the same units. For resting orders collect fill probability and time, since a displayed bid does not guarantee a fill. [Kraken depth reference](https://docs.kraken.com/api-reference/market-data/get-order-book) · [Coinbase book reference](https://docs.cdp.coinbase.com/api-reference/advanced-trade-api/rest-api/public/get-public-product-book)

See [how to compare the cost of the same fill](/en/articles/compare-exchange-trading-costs/).

## Compare the depth curve instead of a single quote

The example uses two fictional BTC/USD books with the same reference price of 60,000 USD. A offers 0.03 BTC at 60,010, 0.04 at 60,040 and 0.02 at 60,120. B offers 0.06 at 60,020, 0.08 at 60,065 and 0.06 at 60,100. Use the same target quantity for each comparison. That keeps order-size effects out of the fee calculation and lets you inspect the effect of the book alone.

At 0.02 BTC, A fills entirely at its first level. At 0.05 BTC, A pays 60,010 for the first 0.03 and 60,040 for the next 0.02. The sum of the fills is 3,001.10 USD, so the average is 60,022. B still fills all 0.05 BTC at 60,020. At 0.12 BTC, A offers only 0.09 BTC in the recorded levels. Treat that outcome as incomplete. It belongs in a separate coverage statistic and should never enter a median as a zero-cost fill.

{% include editorial_example.html chart_only=true %}

### Collect a comparable real sample

For the live study save a row for each observation with the symbol, book depth, source timestamp, local receive time and both sides. Predefine the maximum time difference between two samples and count how many observations it rejects. Take the top-of-book midpoint from each actual snapshot when estimating that venue’s slippage relative to its own price. To compare the two executable prices directly, choose a common benchmark and convert fees to the same quote currency. Quote size may disappear between observation and arrival, so a replay provides an estimate of depth and latency sensitivity.

Coinbase documents a one-second cache for its public REST responses. When you need current snapshots, use its documented cache-control option or collect the book through WebSocket. Where the response provides a book timestamp, record it separately from the time your client received the response. Two replies received together can represent different moments. Count rejects using the time rule you set before collecting the sample. [Coinbase public REST endpoints](https://docs.cdp.coinbase.com/coinbase-app/advanced-trade-apis/rest-api)

Pick a different order size on the depth curve and compare the fill price. Then map the two APIs to the same decimal price-and-size records and replay the synthetic case before replacing those rows. [Compare fees and price costs together](/en/articles/compare-exchange-trading-costs/).
