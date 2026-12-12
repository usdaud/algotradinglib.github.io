---
layout: editorial_article
lang: en
permalink: /en/articles/kraken-vs-coinbase-btc-usd/
title: "Kraken Pro vs Coinbase Advanced for BTC/USD"
description: "Compare equivalent BTC/USD order books and include spread, depth and each account’s fees."
author: gromo-zeka
topic: platforms
editorial_order: 2
reviewed: "2026-12-12"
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

**Try it.** Collect the BTC-USD book alongside Kraken BTC/USD and apply the timing rule below. Compare available size at the best and next prices, then record the account fee assumption for the hypothetical fill. [Documentation](https://help.coinbase.com/en/coinbase/trading-and-funding/advanced-trade/dashboard-overview)

## Compare the same hypothetical order

Select a pair of observations using the sampling rule below. For each book compute `spread_bps = 10,000 × (ask − bid) / ((ask + bid) / 2)`. Keep the tested size fixed in BTC. For an immediate buy, consume ask levels from lowest price upward until filled, then divide the sum of price times size by filled size. Record insufficient depth as its own outcome.

For example, a bid of 59,990 and ask of 60,010 gives a spread near 3.33 bps. With only 0.02 BTC available at 60,010 and the remaining 0.03 at 60,025, a 0.05 BTC order averages 60,019. Use the market midpoint at the decision time as the reference for execution cost.

Repeat over a defined UTC interval and report median and tail values, sample count, and rejected samples. Add the applicable taker fee in the same units. For resting orders collect fill probability and time, since a displayed bid does not guarantee a fill. [Kraken depth reference](https://docs.kraken.com/api-reference/market-data/get-order-book) · [Coinbase book reference](https://docs.cdp.coinbase.com/api-reference/advanced-trade-api/rest-api/public/get-public-product-book)

See [how to compare the cost of the same fill](/en/articles/compare-exchange-trading-costs/).

## Compare the depth curve instead of a single quote

The example uses two fictional BTC/USD books with the same reference price of 60,000 USD. A offers 0.03 BTC at 60,010, 0.04 at 60,040 and 0.02 at 60,120. B offers 0.06 at 60,020, 0.08 at 60,065 and 0.06 at 60,100. Use the same target quantity for each comparison. That keeps order-size effects out of the fee calculation and lets you inspect the effect of the book alone.

At 0.02 BTC, A fills entirely at its first level. At 0.05 BTC, A pays 60,010 for the first 0.03 and 60,040 for the next 0.02. The sum of the fills is 3,001.10 USD, so the average is 60,022. B still fills all 0.05 BTC at 60,020. At 0.12 BTC, A offers only 0.09 BTC in the recorded levels. Treat that outcome as incomplete. It belongs in a separate coverage statistic and should never enter a median as a zero-cost fill.

{% include editorial_example.html chart_only=true %}

### Collect a comparable real sample

Fetch both books concurrently from the same collector. Record the request and response times in UTC and measure round-trip time with a monotonic clock. For each response keep the venue, spot pair, number of levels on each side, any price grouping and the venue's reported timestamp when available.

**Which time describes the book?** The Coinbase Advanced REST schema includes `pricebook.time`. Kraken's WebSocket v2 book snapshot documents a snapshot `timestamp`. Store the field and the endpoint it came from. If a response gives times for individual levels only, keep those with the levels. Use a venue-time comparison when both timestamps describe comparable events and the clocks are close enough for your study. Log pairs with receipt times alone as a separate sample and report their coverage. [Coinbase Advanced book](https://docs.cdp.coinbase.com/api-reference/advanced-trade-api/rest-api/public/get-public-product-book) · [Kraken WebSocket book](https://docs.kraken.com/exchange/api-reference/spot-websocket-v2/book)

For example, the collector receives two books **8 ms** apart. Comparable venue timestamps on the books differ by **420 ms**. If the experiment allows a maximum of **100 ms**, reject that pair. The threshold is chosen here for illustration. Report the acceptance rate and the reasons that other observations failed. Coinbase documents a one-second cache for public REST responses and the `cache-control: no-cache` request header for live data. [Coinbase REST documentation](https://docs.cdp.coinbase.com/coinbase-app/advanced-trade-apis/rest-api) · [Event time and receive time](/en/articles/trade-event-vs-receive-time/)

**How much of the book did you collect?** Kraken REST `count` caps the number of bids and asks. Coinbase Advanced `limit` sets the number returned, and `aggregation_price_increment` can group quotes into wider price buckets. Keep the grouping setting in the log. Calculate an average across individual level prices using observations that retain that detail. If the captured levels cover only 0.09 BTC out of a target of 0.12 BTC, mark the observation as depth-limited and report the 0.09 BTC as the visible amount. The price for the rest of the order is unknown. Report fill-price statistics for full coverage and give the coverage rate for each target size. [Kraken REST depth](https://docs.kraken.com/api-reference/market-data/get-order-book) · [Coinbase Advanced book parameters](https://docs.cdp.coinbase.com/api-reference/advanced-trade-api/rest-api/public/get-public-product-book)

Use the venue's own midpoint to measure slippage against that venue. To compare the two modeled execution prices, use a common benchmark and convert fees to the same quote currency. Record the delay between observing the quote and when an order would have reached the venue because available size can change in that time.

Pick a different order size on the depth curve and compare the fill price. Then map the two APIs to the same decimal price-and-size records and replay the synthetic case before replacing those rows. [Compare fees and price costs together](/en/articles/compare-exchange-trading-costs/).
