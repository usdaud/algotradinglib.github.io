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
worked_example: {"title": "A quote-currency conversion reverses the first discrepancy", "columns": ["UTC", "Composite USD", "Venue USD", "Converted USD", "Raw delta (bp)", "Converted delta (bp)"], "equation": "\\begin{gathered}P_{\\mathrm{USD}}=P_{\\mathrm{USDT}}\\cdot Q_{\\mathrm{USDT/USD}}\\\\ \\Delta_{\\mathrm{bp}}=10^4\\left(P_{\\mathrm{USD}}/P_{\\mathrm{reference}}-1\\right)\\end{gathered}", "expression": "Convert the rate to USD first. The relative difference in bp is 10,000 × (converted/reference − 1).", "chart": [1, 2, 3], "chart_title": "Prices after conversion into USD", "chart_type": "line"}
---
CoinGecko publishes an aggregated reference price. Its methodology describes filtering anomalous tickers and weighting the remaining constituents by volume. A Kraken last-trade field records a trade on that venue and pair. The order book’s bid and ask describe available quotes at a particular size. A daily close is tied to the end of a historical interval. [CoinGecko methodology](https://www.coingecko.com/en/methodology) · [Kraken ticker fields](https://docs.kraken.com/api-reference/market-data/get-ticker-information)

## Compare matching values

Use the same asset and quote currency and write down the timestamp and field from both sources. A hypothetical reference price of 60,000 and an exchange trade at 60,030 differ by `10,000 × (60,030/60,000 − 1) = 5` basis points. The cause could involve constituent markets, different update times or a briefly wide spread. That difference by itself is a comparison between definitions. To evaluate an executable price, inspect the relevant bid or ask and the size available.

The home page shows BTC and ETH through CoinGecko. The historical indicator demo uses closed Kraken BTC/USD candles. To study a strategy’s fills, start with the specific venue, market and time convention used by the execution model. To show a market overview, an aggregated price gives a different view.

[Compare same-currency Kraken and Coinbase order books](/en/articles/kraken-vs-coinbase-btc-usd/).

## Normalize the quote before interpreting the spread

Suppose the aggregate USD price is 60,000 at 10:00 UTC. Another USD venue last traded at 60,030. A USDT market shows 60,100. If you read 60,100 USDT as dollars, the apparent difference relative to the aggregate is +16.67 basis points. With a contemporaneous USDT/USD rate of 0.998, however, the converted price is 59,979.80 USD and the difference is −3.37 basis points. These are illustrative snapshots chosen to expose the unit error. The conversion removes the assumption that one stablecoin unit always equals a dollar.

After quote conversion there can still be meaningful differences. The aggregate is constructed from multiple sources, a venue last trade can be stale compared with its order book, and snapshots may have different times. A 60,030 last trade gives a 5 bp difference from the aggregate in the first snapshot. It does not imply that 60,030 is available for a desired buy size.

{% include editorial_example.html %}

### Make the comparison reproducible

Log the coin identifier, pair, price field, provider update time and local receipt. Cache the conversion rate with its own timestamp and reject comparisons across a gap that exceeds your latency policy. Pick either last trade, midpoint or side-specific executable quote for the measurement. If comparing to an aggregate, label the residual as the difference versus a reference. For an execution study use the relevant depth and fees. CoinGecko documents its aggregation method and its treatment of anomalous tickers. [CoinGecko methodology](https://www.coingecko.com/en/methodology)

{% include editorial_example_code.html %}

Change the conversion to 1.000 for the first row and observe the raw and converted differences meet. Then repeat with one stale quote to see why timestamp alignment remains separate. [Measure feed delay and coverage](/en/articles/measure-market-data-latency/).
