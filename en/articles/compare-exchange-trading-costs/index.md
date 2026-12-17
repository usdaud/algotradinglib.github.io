---
layout: editorial_article
lang: en
permalink: /en/articles/compare-exchange-trading-costs/
title: "Compare the cost of the same fill across exchanges"
description: "Compare fees and price impact with a calculator. Reconcile a three-fill entry and see how a fee paid in the purchased asset changes your balance."
author: gromo-zeka
topic: platforms
editorial_order: 6
reviewed: "2026-12-17"
worked_example: {"title": "The order size at which the lower fee stops helping", "columns": ["Notional", "B price bp", "A total bp", "B total bp", "A cash", "B cash"]}
---

Exchange B quotes a commission five basis points below A’s. You move a small purchase to B and save money. Then you send an order ten times the size and pay more. Did you misread the [maker and taker fees](../../pedia/m/maker_taker_fees.md)?

You can answer that with three records. Save the price when you made the decision, the actual fills and the [commission](../../pedia/c/commission.md) charged for each fill, including its currency. Start with one buy. The exit will have its own price, size and fees.

## Why a purchase worth 805 can cost 805.805

Suppose you intended to buy ten units of an asset. The midpoint between the best bid and ask was 100 when you made the decision. You bought four units at 100, three at 101 and one at 102. The remaining two were canceled. Follow the [partial fill ledger](/en/articles/partial-fills/) if your order history and trade history show different counts.

1. **Executed value.** The three purchases cost `400 + 303 + 102 = 805`. The average fill price is 100.625.
2. **Entry fee.** At a hypothetical 0.1% of the executed value, the fees are 0.40, 0.303 and 0.102. The total is **0.805** in the quote currency.
3. **Account debit.** You pay **805.805** for eight units. Each costs **100.725625** including the fee.

The eight units were worth 800 at the decision midpoint. Paying 805.805 means a cost of **5.805** relative to that benchmark. Five came from the prices you received and 0.805 from commission. Divide 5.805 by 800 and multiply by 10,000 to get **72.5625 basis points**.

Record the fill rate of 80% alongside that number. The two missing units have no execution price yet. Comparing this result with a venue that filled all ten requires a rule for completing the remaining two or measuring the cost of leaving them unfilled.

### What if the fee comes out of the asset you bought?

Check the fee currency on the statement. In the [Binance Spot commission examples](https://github.com/binance/binance-spot-api-docs/blob/master/faqs/commission_faq.md), the amount received on a buy is the quantity of the purchased asset. Discounts, other fee assets and account settings can change the actual debit.

Keep our fictional 0.1% and deduct it from the eight units. The fee is now **0.008 units**. The account receives **7.992** and spends **805**. Divide 805 by 7.992 for an effective cost of about **100.725726** per unit received. Adding a further 0.805 to the debit would count the fee twice. If a third asset paid the fee, record its amount and the conversion price you used at the time.

## Try two venues in the calculator

One basis point is 0.01%. The calculator applies both the price difference and the commission to the same reference notional. This gives a quick estimate for comparing routes before trading. The exact calculation above uses the real amount of each fill.

Start with **1,000** in the quote currency. With a fee of **10** basis points and a price cost of **5**, you should see 1.00 in commission and 0.50 in price cost. Now change the fee to **6** and the price cost to **12**. The second venue charges a smaller commission, yet the total rises from **1.50 to 1.80**.

{% include formula_chart.html id="execution-cost" %}

To estimate the price difference, use a common decision midpoint for both venues at the same instant. For a buy, subtract that midpoint from the average fill price. For a sell, subtract the fill price from the midpoint. Divide by the midpoint and multiply by 10,000 to express the difference in basis points. A negative result means the price improved relative to that reference.

Using a midpoint already captures the part of the [spread](../../pedia/b/bid-ask_spread.md) you crossed. Adding the full spread again inflates the [trading costs](../../pedia/t/trading_costs.md). Use a new midpoint when you evaluate the exit.

## How large can the order get before the saving disappears?

Return to the five-point fee advantage. Suppose A charges 12 basis points and execution adds another four over the sizes we care about. Its total is 16. B charges seven, leaving **nine basis points** of room for price cost before the two estimates meet. Assume both venues fill the requested quantity in this exercise.

{% include editorial_example.html %}

At 1,000 of reference value, B saves 0.80. At 5,000 the two estimates meet at 8.00. At 10,000 the less favorable prices on B put it **6.00 above A**. These are sample inputs. The crossover for your pair depends on the available [order book](../../pedia/o/order_book.md) and your fee tier.

[Download the four-size Python example](/assets/downloads/editorial/compare-exchange-trading-costs.py). Run `python compare-exchange-trading-costs.py`. In each pair in `sizes`, the first number is the reference value and the second is B’s price cost in basis points. The checks at the end verify the original example. If you replace the inputs, recalculate those expectations too. The script keeps A’s price cost constant to isolate B’s effect.

For a real comparison, take simultaneous snapshots and [walk the ask levels for each size](/en/articles/kraken-vs-coinbase-btc-usd/). Repeat in quiet and active markets. Check current account fees through the [exchange comparison](/en/articles/best-crypto-exchanges/) and flag any snapshot with too little depth.

## Compare card and bank funding on the same purchase

Choose one asset and destination and compare what the same total budget buys. Suppose you spend **$250** and both routes execute at **$100,000 per BTC**. After a hypothetical **$2.50** card charge included in that budget, $247.50 buys **0.00247500 BTC**. With a hypothetical **$0.75** bank charge, $249.25 buys **0.00249250 BTC**, or **1,750 more satoshis** at that price.

The cheaper funding route ties the card purchase if its eventual quote rises to about **$100,707.07 per BTC**. Divide its $249.25 of buying power by the 0.00247500 BTC the card route buys. If the bank-funded buy instead executes at **$101,000**, it buys about **0.00246782 BTC**. Take the actual purchase time and any withdrawal hold from the platform. A balance can be available to trade before it is available to send. If you need an external-wallet delivery, add the sending step to both routes before choosing. [Coinbase funds on hold](https://help.coinbase.com/en/coinbase/getting-started/getting-started-with-coinbase/funds-on-hold) · [Compare routes for buying crypto](/en/articles/best-crypto-buying-services/)

## Compare an order that rests with an order that crosses

Suppose your liquidity-taking run costs an average of $8 for a fixed amount. An order resting at the best bid may save some spread and qualify for a different fee. It may also fail to fill while the market rises. Keep fill probability and the cost of any follow-on trade in the same experiment. If you post at a price for ten minutes, compare a filled result, cancellation with no position, and completion by crossing after the deadline.

In a sample of ten attempts, six resting orders save $3 each when they fill. Four later completions cost $6 extra apiece. That is $18 saved and $24 added costs, an average of $0.60 extra across the ten intended orders. The six fills alone would give a much more favorable picture. Keep the full set of attempts when testing a new completion rule.

### Check the price move during submission

Keep the decision time and the order arrival time. If the market moved between them, you can separate that part of the cost from what happened as the order traded. For each size, count how often waiting cost more than the commission you saved. Keep attempts with no fills in that record.
