---
layout: editorial_article
lang: en
permalink: /en/articles/coingecko-price-vs-exchange-ticker/
title: "Why CoinGecko prices differ from exchange tickers"
description: "Tell an aggregated reference price, last trade, displayed quotes and candle closes apart."
author: gromo-zeka
topic: market-data
editorial_order: 4
reviewed: "2026-12-03"
software_screens: [{"key": "coingecko", "product": "CoinGecko"}, {"key": "kraken_pro", "product": "Kraken Pro"}]
---

An aggregator shows one number while the exchange’s [spot market](../../pedia/s/spot_market.md) shows a different one. Open the venue’s bid and ask and record when you looked. On an actual order the [spread](../../pedia/b/bid-ask_spread.md) matters alongside the displayed price.

CoinGecko publishes an aggregated reference price. Its methodology describes filtering anomalous tickers and weighting the remaining constituents by volume. A Kraken last-trade field records a trade on that venue and pair. The order book’s bid and ask describe available quotes at a particular size. A daily close is tied to the end of a historical interval. [CoinGecko methodology](https://www.coingecko.com/en/methodology) · [Kraken ticker fields](https://docs.kraken.com/api-reference/market-data/get-ticker-information)

## Working with the data sources

### CoinGecko

CoinGecko aggregates coin prices across eligible markets and shows the result alongside history and listed exchanges. It is useful as a market-wide reference series.

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** The asset ID and quote currency make it easy to store the same reference consistently. Coverage across venues puts a single venue's print in context.

**Limitations.** The publication time, quote conversion and filtering differ from a specific exchange feed. The displayed aggregate cannot be filled as an order price.

**Try it.** Take an API response for Bitcoin in USD with the last-update field enabled. Store your receive time too, then compare it with a Kraken BTC/USD quote of known age. [Documentation](https://www.coingecko.com/en/api/price-aggregation-methodology)

### Kraken Pro

Kraken Pro provides a market workspace with charts, trade prints and an order book. The public market API gives a second view of the exchange data if you need to keep a reproducible record.

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** It's practical to see the book and tape together and to tie changes to the exact pair. Kraken documents how its pair names and market data responses are represented.

**Limitations.** Fee tier, region, precision rules and API history limits need checking for the exact pair. A top level for a small size says little about the average price of a larger order.

**Try it.** Open BTC/USD, record top bid and ask along with their sizes, then snapshot enough further levels for a hypothetical 0.1 BTC. Note the timestamp and calculate the size-weighted average separately. [Documentation](https://support.kraken.com/articles/kraken-pro-trading-interface-guide)

## Compare matching values

Use the same asset and quote currency and write down the timestamp and field from both sources. A hypothetical reference price of 60,000 and an exchange trade at 60,030 differ by `10,000 × (60,030/60,000 − 1) = 5` basis points. The cause could involve constituent markets, different update times or a briefly wide spread. That difference by itself is a comparison between definitions. To evaluate an executable price, inspect the relevant bid or ask and the size available.

The home page shows BTC and ETH through CoinGecko. The historical indicator demo uses closed Kraken BTC/USD candles. To study a strategy’s fills, start with the specific venue, market and time convention used by the execution model. To show a market overview, an aggregated price gives a different view.

[Compare same-currency Kraken and Coinbase order books](/en/articles/kraken-vs-coinbase-btc-usd/).

## Normalize the quote before interpreting the spread

Suppose the aggregate USD price is 60,000 at 10:00 UTC. Another USD venue last traded at 60,030. A USDT market shows 60,100. If you read 60,100 USDT as dollars, the apparent difference relative to the aggregate is +16.67 basis points. With a contemporaneous USDT/USD rate of 0.998, however, the converted price is 59,979.80 USD and the difference is −3.37 basis points. These are illustrative snapshots chosen to expose the unit error. The conversion removes the assumption that one stablecoin unit always equals a dollar.

After quote conversion there can still be meaningful differences. The aggregate is constructed from multiple sources, a venue last trade can be stale compared with its order book, and snapshots may have different times. A 60,030 last trade gives a 5 bp difference from the aggregate in the first snapshot. It does not imply that 60,030 is available for a desired buy size.

### Make the comparison reproducible

Log the coin identifier, pair, price field, provider update time and local receipt. Cache the conversion rate with its own timestamp and reject comparisons across a gap that exceeds your latency policy. Pick either last trade, midpoint or side-specific executable quote for the measurement. If comparing to an aggregate, label the residual as the difference versus a reference. For an execution study use the relevant depth and fees. CoinGecko documents its aggregation method and its treatment of anomalous tickers. [CoinGecko methodology](https://www.coingecko.com/en/methodology)

Change the conversion to 1.000 for the first row and observe the raw and converted differences meet. Then repeat with one stale quote to see why timestamp alignment remains separate. [Measure feed delay and coverage](/en/articles/measure-market-data-latency/).

## Troubleshoot a price discrepancy in three passes

Start by identifying the product: Bitcoin against dollars in an aggregate is a different observation from a leveraged contract, even if both screens say BTC. Save the source's asset identifier, venue, instrument and quote currency. On the exchange, keep last trade, bid and ask separately. An aggregator may be close to the venue midpoint while the last trade lands at the ask.

Next compare the clocks. Suppose an aggregate update is timestamped 12:00:00, the venue last trade is at 12:00:06 and you receive both responses at 12:00:07. The snapshots are six seconds apart by event time even though the client saw them together. Pair the aggregate with the closest earlier venue observation as a second check. If the gap shrinks, record the timing effect before looking for a market explanation.

Finally, check how much of the residual difference falls inside one venue's quoted spread. If the bid is 59,995 and the ask 60,005, a reference reading of 60,002 is inside it. That may be close enough for an overview card. Strategy testing still needs historical, tradeable inputs from the intended product. Save the threshold and your fallback when the aggregate age is unknown. Trending discrepancies deserve different treatment from one stale sample.
