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
worked_example: {"title": "The order size at which the lower fee stops helping", "columns": ["Notional", "B price bp", "A total bp", "B total bp", "A cash", "B cash"]}
---

A fee schedule is easy to compare. Now write down the [spread](../../pedia/b/bid-ask_spread.md) and the prices available for the full order size at both venues. You can then compare [trading costs](../../pedia/t/trading_costs.md) for a trade the bot could actually make.

Compare the cost of a fixed side and quantity, with the same quote currency and decision time. For a buy, execution price cost is the filled quantity multiplied by fill price minus the reference price per unit. For a sell, reverse the price difference. Add the commission translated to the quote currency if it was deducted in another asset.

## Try two hypothetical venues

For a 1,000-unit order, a 10 bp fee costs 1.00. An execution price cost of 5 bp adds 0.50. A different venue with a 6 bp fee and a 12 bp execution cost totals 1.80 on the same notional. One basis point is 0.01%. The calculator holds the reference notional constant, a useful approximation for small price changes. For a ledger use actual fill quantities and fee amounts.

{% include formula_chart.html id="execution-cost" %}

## Account for both sides

Evaluate entry and exit separately. Compute the execution price cost against each side’s decision-time midpoint so the spread already present in that cost is counted once. If an order consumes multiple levels, use its volume-weighted fill price and keep any unfilled quantity visible. For a resting limit compare fill rate and waiting time in addition to the maker fee.

Verify the pair’s current fee with the venue. Use [the Kraken and Coinbase BTC/USD example](/en/articles/kraken-vs-coinbase-btc-usd/) for order-book inputs and [the exchange comparison](/en/articles/best-crypto-exchanges/) for links to fee schedules.

## Find the break-even impact before picking a venue

Suppose A charges 12 basis points and adds about 4 through execution price over the sizes you care about. B has a lower fee of 7 basis points, but its depth is uneven. Build a size grid and estimate price cost relative to a consistent decision midpoint. These numbers are a hypothetical input, not rates for the venues listed in the comparison. At 1,000 units of quote notional and 1 basis point of price cost, B costs 0.80 units versus 1.60 at A. At 10,000 and 15 basis points of impact, B costs 22 while A costs 16. The fee saving is 5 basis points, so B can absorb up to 9 total basis points of price cost and still tie A.

The convenient basis-point sum is an approximation when the commission is charged on actual executed notional. For exact post-trade accounting, store the benchmark and actual fill cashflows per fill plus the actual fee, then compare. A negative price cost can correctly represent price improvement against the chosen benchmark.

{% include editorial_example.html %}

### Keep the benchmark consistent

For a buy, compare average paid price to the midpoint observed before you route the order. For a sell, reverse the sign. If you benchmark to the best ask or bid you have moved the half-spread outside the price-cost term. Add it only if your chosen measure requires it. Incomplete fills need a coverage column, and remainders routed elsewhere may add delay and a separate fee. Report entry and exit independently before adding their expenses.

Replace the synthetic B column with depth-walk results from multiple snapshots, then calculate several percentiles for each size. Net results can be highly sensitive to a few large orders. [Walk the ask ladder for four sizes](/en/articles/kraken-vs-coinbase-btc-usd/).

## Compare card and bank funding on the same purchase

Choose one asset and destination and compare what the same total budget buys. Suppose you spend **$250** and both routes execute at **$100,000 per BTC**. After a hypothetical **$2.50** card charge included in that budget, $247.50 buys **0.00247500 BTC**. With a hypothetical **$0.75** bank charge, $249.25 buys **0.00249250 BTC**, or **1,750 more satoshis** at that price.

The cheaper funding route ties the card purchase if its eventual quote rises to about **$100,707.07 per BTC**. Divide its $249.25 of buying power by the 0.00247500 BTC the card route buys. If the bank-funded buy instead executes at **$101,000**, it buys about **0.00246782 BTC**. Take the actual purchase time and any withdrawal hold from the platform. A balance can be available to trade before it is available to send. If you need an external-wallet delivery, add the sending step to both routes before choosing. [Coinbase funds on hold](https://help.coinbase.com/en/coinbase/getting-started/getting-started-with-coinbase/funds-on-hold) · [Compare routes for buying crypto](/en/articles/best-crypto-buying-services/)

## Compare an order that rests with an order that crosses

Suppose your liquidity-taking run costs an average of $8 for a fixed amount. An order resting at the best bid may save some spread and qualify for a different fee. It may also fail to fill while the market rises. Keep fill probability and the cost of any follow-on trade in the same experiment. If you post at a price for ten minutes, compare a filled result, cancellation with no position, and completion by crossing after the deadline.

In an invented set of ten orders, six maker orders save $3 each when they fill. Four later completions cost $6 extra apiece. That is $18 saved and $24 added costs, an average of $0.60 extra across the ten intended orders. The six fills alone would give a much more favorable picture. Change the follow-up policy only after preserving the original experiment.

### Re-run across books of different depth

Take synchronized books at a calm time and during a move, with both bid and ask. Recalculate a small order and a much larger one. Separate the price concession from the fee and report the filled fraction if the snapshot lacks enough depth. For an executed trade, compare against a defined decision-time benchmark and keep arrival time so you can also measure the move while the order travelled. The simple fee comparison is quick for an early shortlist; a proposed strategy needs the distribution of costs it will actually face, including orders it could not complete.
