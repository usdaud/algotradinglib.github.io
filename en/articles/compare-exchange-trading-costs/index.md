---
layout: editorial_article
lang: en
permalink: /en/articles/compare-exchange-trading-costs/
title: "Compare the cost of the same fill across exchanges"
description: "Use a shared benchmark price, account fees and simulated fills to compare one order in basis points."
author: gromo-zeka
topic: platforms
editorial_order: 6
reviewed: "2026-12-03"
---
Compare the cost of a fixed side and quantity, with the same quote currency and decision time. For a buy, execution price cost is the filled quantity multiplied by fill price minus the reference price per unit. For a sell, reverse the price difference. Add the commission translated to the quote currency if it was deducted in another asset.

## Try two hypothetical venues

For a 1,000-unit order, a 10 bp fee costs 1.00. An execution price cost of 5 bp adds 0.50. A different venue with a 6 bp fee and a 12 bp execution cost totals 1.80 on the same notional. One basis point is 0.01%. The calculator holds the reference notional constant, a useful approximation for small price changes. For a ledger use actual fill quantities and fee amounts.

{% include formula_chart.html id="execution-cost" %}

## Account for both sides

Evaluate entry and exit separately. Compute the execution price cost against each side’s decision-time midpoint so the spread already present in that cost is counted once. If an order consumes multiple levels, use its volume-weighted fill price and keep any unfilled quantity visible. For a resting limit compare fill rate and waiting time in addition to the maker fee.

Verify the pair’s current fee with the venue. Use [the Kraken and Coinbase BTC/USD example](/en/articles/kraken-vs-coinbase-btc-usd/) for order-book inputs and [the exchange comparison](/en/articles/best-crypto-exchanges/) for links to fee schedules.
