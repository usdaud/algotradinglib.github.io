---
layout: editorial_article
lang: en
permalink: /en/articles/uk-crypto-exchanges/
title: "UK crypto exchanges compared for buying and selling bitcoin in GBP"
description: "Compare Kraken Pro and Coinbase Advanced for BTC/GBP. Trace £200 through both order books and see where a bank fee can outweigh the price difference."
author: gromo-zeka
topic: platforms
editorial_order: 15
reviewed: "2026-12-20"
editorial_thumbnail: /assets/images/editorial-thumbnails/crypto-exchanges.webp
software_screens: [{"key": "kraken_pro", "product": "Kraken Pro"}, {"key": "coinbase_advanced", "product": "Coinbase Advanced"}]
---

At first glance Coinbase looked 69p cheaper. At the top of the two order books, one bitcoin cost £36,778.41 on Coinbase Advanced and £36,779.10 on Kraken Pro. But our example buyer had £200 and wanted 0.005 BTC. For that quantity, the difference was **about a third of a penny**.

The more useful question for someone with a UK bank account was how much of the £200 could come back to the bank. One of the withdrawal methods carried a £1.95 charge. That single payment costs more than 500 times the difference between the two purchase prices.

We followed the same amount of [bitcoin](../../pedia/b/bitcoin.md) through two public BTC/GBP books, then applied the published UK funding rules. No funds moved and no orders were submitted. The exercise keeps the prices still long enough to isolate the costs. A real trade also carries price risk, and you could lose the entire amount.

## Which route fits a UK account?

**If you need to budget a sterling withdrawal in advance**, Kraken publishes both a minimum and a fee for two Faster Payments routes. The fixed fee matters most for small balances. If an account only offers a different provider, that provider's terms decide the comparison.

**If you want to fund Coinbase from your banking app**, Easy Bank Transfer may be available through a supported bank. The UK list gives it no cash-out function. Check that you can also withdraw to a verified bank using Faster Payments and get the actual trading fees from Advanced. The cheapest visible ask alone cannot answer either question.

This comparison covers a personal account in the UK, an existing bank balance in pounds and a purchase on the [spot market](../../pedia/s/spot_market.md). Both routes keep the trade in GBP. Paying in another currency would bring in the bank's [exchange rate](../../pedia/e/exchange_rate.md) and any conversion fees. A card purchase, a one-click quote and a transfer to an external wallet each have different costs.

## Check the name on the agreement first

Two decisions happen before the first payment. One is whether the legal entity can provide the service. The other is whether your account can actually use it. A public price answers neither.

The [FCA explains which cryptoasset activities require registration](https://www.fca.org.uk/firms/cryptoassets/who-needs-register). Its [anti-money laundering rules](https://www.fca.org.uk/firms/financial-crime/money-laundering-terrorist-financing/cryptoassets-aml-ctf-regime) are distinct from authorisation to issue electronic money. Registration does not amount to an endorsement or provide Financial Services Compensation Scheme protection for the bitcoin in this example.

- [Kraken’s UK disclosures](https://www.kraken.com/gb/legal/disclosures) identify **Payward Ltd, FRN 928768**, for cryptoasset exchange and custody under the Money Laundering Regulations, subject to conditions. A separate company, **Payward Services Limited, FRN 1010381**, handles electronic money. Safeguarding of that money is different from bank deposit insurance.
- The [Coinbase UK agreement](https://www.coinbase.com/en-gb/legal/user_agreement/uk) identifies **CB Payments Ltd, FRN 900635**, for specified cryptoasset activities under those regulations and for issuing electronic money under a separate authorisation. It also explains that the order books available to an individual account can vary.

We checked the provider terms against [Chain Daily’s 24 November 2026 copy of the FCA list](https://chaindaily.co.uk/uk-crypto-register). Both cryptoasset firms appeared as registered in that snapshot. We could not verify the two live register entries directly. Look up the numbers in the [Financial Services Register](https://www.fca.org.uk/firms/financial-services-register), read the current status and any restrictions, and compare the web address with the one you are using. A matching brand or reference number on an unfamiliar website is insufficient.

The account checks can also affect your timing. [Kraken’s UK retail checks](https://support.kraken.com/gb/articles/changes-for-clients-residing-in-the-united-kingdom) include self-categorisation and a questionnaire. [Coinbase describes a 24-hour wait for new UK customers](https://help.coinbase.com/en-gb/coinbase/getting-started/getting-started-with-coinbase/fca-financial-promo-changes), along with client categorisation and an appropriateness assessment. That clock is separate from the time a bank transfer takes.

## Kraken Pro and the £2 that cannot buy the minimum

The Kraken Pro workspace below shows **ETH/USD**. Look at the pair selector in the upper left and the two units in the order form. One field is the amount of the asset and another is the estimated cost. Those units explain a surprisingly common failure when someone sends a small test deposit.

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

For a UK account, Kraken’s [GBP deposit schedule](https://support.kraken.com/gb/articles/360000381846-cash-deposit-options-fees-minimums-and-processing-times-) lists Faster Payments via Plaid from £1 and via Banking Circle or Openpayd from £2. The listed deposit fee is zero and the processing estimate is zero to one business day. Check the provider assigned to the account, its current bank details, any reference and your bank's own payment limits.

Suppose £2 has arrived. In the [Kraken pair record filtered for Great Britain](https://api.kraken.com/0/public/AssetPairs?pair=XBTGBP&country_code=GB), bitcoin is called XBT. The XBT/GBP book was online and the record showed two separate thresholds.

- The [minimum quantity](https://support.kraken.com/articles/360001389303-overview-of-cryptocurrency-minimums) was **0.00006 BTC**, or 6,000 satoshis.
- The [minimum order value](https://support.kraken.com/articles/12425041458708-cost-minimum-for-trading) was **£0.43**.

Both conditions apply. At £36,779.10 per BTC the minimum quantity alone would cost £2.206746 before fees. The £2 deposit clears the sterling minimum for an order but cannot buy 6,000 satoshis at that price. If bitcoin fell below £33,333.33, the same £2 would cover that quantity before fees. The next time you see an order-size warning, compare the units in the warning with the units on your deposit receipt.

The reverse trip has a third minimum. The [GBP cash withdrawal schedule](https://support.kraken.com/gb/articles/360000423043-cash-withdrawal-options-fees-minimums-and-processing-times-) lists £5 and a **£1.95 fee** for Faster Payments through Banking Circle or Openpayd. Both are described as near-instant, subject to availability and processing checks. These are sterling payments to a bank. An on-chain bitcoin transfer has its own fee, network and minimum.

## Coinbase Advanced and the missing cash-out option

The Coinbase Advanced screen shows **BTC-USD**. The order book sits next to the order form. Find the market name above the chart and the currency beside the price in the ticket. For this comparison both must refer to the sterling market, BTC-GBP. The screenshot illustrates the controls. It records none of the prices used below.

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

[Coinbase’s UK funding instructions](https://help.coinbase.com/en-gb/coinbase/trading-and-funding/depositing-or-withdrawing-fiat-money/funding-your-account-emea) require a verified identity and mobile number, with a matching bank account in your own name. For Faster Payments, use the account details displayed under the GBP balance. With Easy Bank Transfer the bank must appear in the supported list.

This is where it pays to read across the [UK payment methods table](https://help.coinbase.com/en-gb/coinbase/getting-started/add-a-payment-method/add-and-verify-pm-emea). Easy Bank Transfer supports buying and adding cash, with an estimate of up to two hours. Faster Payments Transfer supports adding cash and cashing out, with a published estimate of one to three working days. The two rows describe different jobs. A completed Easy Bank Transfer by itself does not show that a return payment to the same bank is set up.

The [Advanced BTC-GBP product record](https://api.coinbase.com/api/v3/brokerage/market/products/BTC-GBP) showed an online spot market, a £1 quote minimum and a base minimum of one satoshi. The £2 example passes those public size tests at the observed price, before fees and rounding. An account may still see a [view-only market](https://help.coinbase.com/en-gb/coinbase/trading-and-funding/advanced-trade/market-availability). Check that a GBP-funded order can reach the preview and that your bank is available under cash out. The chart can remain live even when the account cannot trade.

## What happened to the £200?

We requested five price levels from the [Kraken order book](https://docs.kraken.com/api-reference/market-data/get-order-book) and the [Coinbase Advanced order book](https://docs.cdp.coinbase.com/api-reference/advanced-trade-api/rest-api/public/get-public-product-book) in parallel. Both replies arrived at **09:19:05 UTC on 19 December 2026**. The replies were separate observations. The endpoints update continuously, so the numbers below preserve what we saw.

| BTC/GBP, in pounds per bitcoin | Kraken Pro | Coinbase Advanced |
| --- | ---: | ---: |
| Best ask, the price a buyer takes | £36,779.10 | £36,778.41 |
| Best bid, the price a seller takes | £36,764.00 | £36,768.50 |
| Quantity available at the ask | 0.501 BTC | 0.01134672 BTC |
| Quantity available at the bid | 1.082 BTC | 0.01206034 BTC |

The proposed 0.005 BTC fits on both sides at both venues. At 0.02 BTC the Coinbase best ask would already be too small. You would need to include the next level of the [order book](../../pedia/o/order_book.md) and recalculate the average price. That is why the quantity belongs next to every quote.

For the smaller size, buying and immediately selling at these unchanged prices costs **7.55p on Kraken and 4.955p on Coinbase** before fees. That is one [bid–ask spread](../../pedia/b/bid-ask_spread.md) multiplied by the number of coins. Adding another spread to the difference between the two fills would double count it.

### A complete cash calculation for Kraken

Use the [Kraken Pro UK Tier 1 spot schedule](https://www.kraken.com/gb/pro/fees) for an illustration. It showed 0.40% maker and 0.80% taker. Both example orders take available liquidity, so we apply 0.80% on each side, pay fees in GBP, and assume no discounts, bank charges or movement in the book. We round only the final bank credit.

1. The purchase costs £183.8955. The trading fee is £1.471164. The £200 balance now contains £14.633336 in cash alongside the bitcoin.
2. Selling the same 0.005 BTC brings in £183.82 before a £1.47056 trading fee. Together with the unused cash that makes £196.982776.
3. After the £1.95 bank withdrawal fee the estimated amount reaching the bank is **£195.03**.

The remaining cash in step one is easy to miss. Comparing the final sale proceeds alone with the original deposit would turn that £14.63 of unspent money into a fictitious loss.

### The number to look for on Coinbase

The Coinbase price difference costs £0.04955 for this size. [Coinbase Advanced uses the order book](https://help.coinbase.com/en-gb/getting-started/other/coinbase-vs-coinbase-advanced) and [shows applicable trading fees in the preview](https://help.coinbase.com/en/coinbase/trading-and-funding/advanced-trade/advanced-trade-fees). The decisive figure is the sum of both trading fees and any cash transfer charges. With the same £200 starting balance, the two routes would break even at about **£4.92 in combined Coinbase charges**. That threshold comes from this snapshot. Only the account preview can supply a trading fee for the actual order.

For a small cash balance the fixed part often deserves the first look. A £1.95 fee is 7.8% of £25 and 0.39% of £500. If you intend to hold the bitcoin, leave the hypothetical sale out of today's cost. If the destination is a wallet, compare the bitcoin that arrives there using the [wallet withdrawal example](/en/articles/buy-bitcoin-euros-france/) with your own pair and network.

To repeat the bank comparison, save the GBP deposited, the actual BTC received after fees, any unused pounds and the bank credit. Check each amount against the [individual fills](/en/articles/partial-fills/). If a fee came out of bitcoin, the quantity available to sell has changed. That single detail can explain more of a discrepancy than a better-looking price on a second screen.
