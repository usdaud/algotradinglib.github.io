---
layout: editorial_article
lang: en
permalink: /en/articles/us-crypto-exchanges/
title: "US crypto exchanges for buying Bitcoin in New York and Louisiana"
description: "Compare Coinbase Advanced, Gemini ActiveTrader and OKX US by state. Follow $500 from an ACH deposit to a Bitcoin wallet, including fees and withdrawal holds."
author: gromo-zeka
topic: platforms
editorial_order: 21
reviewed: "2026-12-24"
editorial_thumbnail: /assets/images/editorial-thumbnails/crypto-exchanges.webp
software_screens: [{"key": "coinbase_advanced", "product": "Coinbase Advanced"}]
---

Imagine buying [bitcoin](../../pedia/b/bitcoin.md) on Monday and wanting it in your own wallet by Friday. The buy fills in seconds. On Thursday you can see the coins, sell them and even buy them back. The button to send them out still shows zero available.

That can happen when an exchange lets you trade against a bank deposit before the money clears. The first question for our $500 buyer is whether the exchange serves their state. The second is when the BTC can leave.

**In New York**, Coinbase Advanced and Gemini ActiveTrader make the shortlist among the three services we checked. OKX US excludes New York residents. **In Louisiana**, all three operators appear on the state's active virtual currency list. There the choice also depends on how you intend to use dollars, especially if you place orders through an API.

We checked US retail accounts, USD bank transfers and [spot trading](../../pedia/s/spot_market.md). The example ends at a personal Bitcoin address or, if you sell, at a US bank account. We used public terms, registers and market data. We placed no orders and sent no money. Bitcoin can lose its value while you wait for a withdrawal.

## Which company would hold your account?

| State | What the records show |
| --- | --- |
| New York | [NYDFS](https://www.dfs.ny.gov/apps_and_licensing/virtual_currency_businesses) lists **Coinbase, Inc.** with virtual currency and money transmitter licenses and **Gemini Trust Company, LLC** with a limited purpose trust charter. [OKX US](https://www.okx.com/en-us/help/us-licenses) lists New York among the places it does not serve. |
| Louisiana | The [Office of Financial Institutions](https://ofi.la.gov/non-depository/virtual-currency-business-activity/licensees/) lists **Coinbase, Inc.**, **Gemini Moonbase, LLC** and **OKX INC.** for virtual currency business activity. Look in the entity column. The mailing address may be in another state. |

Two names in that table deserve a second look. The [Coinbase US consumer agreement](https://www.coinbase.com/legal/user_agreement/united_states) names Coinbase, Inc. A separate NYDFS row for Coinbase Custody Trust Company, LLC covers a different entity. At Gemini, open **Profile → Account entity**. [Gemini's account guidance](https://support.gemini.com/hc/en-us/articles/36190266508315-Moonbase-account-entity-changes-FAQ) keeps New York customers with the trust company and describes exceptions to its migration to Moonbase. Check the name shown on your own account, particularly if it predates the move.

Registration is one check. The provider still has to enable the asset, bank connection and withdrawal method for you. Our [license lookup walkthrough](/en/articles/verify-crypto-platform-license/) shows how to follow a legal name from the contract to a state record.

## Where the $500 can get stuck

### Coinbase Advanced

The useful part of this screen is the space between the order book and the order ticket. The lowest ask shows the first price a buyer can take. Check the size beside it. The ticket lets you see what your order would cost. Read the pair name, quantity and dollar total together.

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

On a simple Coinbase purchase, the quote includes a spread. On Advanced you trade against the [order book](../../pedia/o/order_book.md). Coinbase adds no spread to that price, though buyers and sellers still quote different prices. Use the [fee breakdown](https://help.coinbase.com/en/coinbase/trading-and-funding/pricing-and-fees/fees) and your [Advanced fee tier](https://help.coinbase.com/en/coinbase/trading-and-funding/advanced-trade/advanced-trade-fees) to compare the two offers for the same quantity.

Look closely at the [US payment table](https://help.coinbase.com/en/coinbase/getting-started/add-a-payment-method/add-and-verify-pm-namerica-latam). The bank account row supports adding cash and cashing out. The **Sell** column has a cross for ACH. You can sell BTC for USD on the exchange and then cash out those dollars. Those are two separate operations. Coinbase lists one to five business days for ACH and shows a separate [available balance](https://help.coinbase.com/en/coinbase/trading-and-funding/sending-or-receiving-cryptocurrency/available-balance-faq) for transfers. Buying BTC with funds on hold can leave those coins tradable but unavailable to send.

### Gemini ActiveTrader

Gemini publishes enough fee detail to reconstruct a purchase that fills in two parts. It also offers a good example of an easy mistake in reading a trading screen. In [Gemini's own ActiveTrader illustration](https://cdn.builder.io/api/v1/image/assets%2F1b77ce3a269a43e985e77f3d65f715ba%2Fa26fed19ab9947059578506cef9dba15?format=webp&width=1080), the left ticket shows **GUSD** beside **Price**. For this comparison we want to spend **USD**. Gemini can combine orders from different quote currencies in [one book](https://support.gemini.com/hc/en-us/articles/35607663470619-Combined-USD-and-Stablecoin-Order-Books), so check the currency selected on your ticket.

[Gemini lists ACH deposits and withdrawals as free](https://www.gemini.com/fees/transfer-fee-schedule). Early access for trading is discretionary. Its [bank transfer guide](https://support.gemini.com/hc/en-us/articles/4402719030171-What-payment-methods-are-supported) gives four to five business days for funds to become available for withdrawal. A weekend or bank holiday can push a transfer past your deadline. Check your deposit limit before counting on the full $500.

### OKX US in Louisiana

The [US agreement](https://www.okx.com/en-us/help/terms-of-service-us) names OKX INC. For an eligible individual, the [USD transfer table](https://www.okx.com/en-us/help/introducing-usd-deposits-and-withdrawals) gives a $1 minimum for ACH, with maximum amounts shown in the account. A domestic wire withdrawal carries a $30 fee. That's **6% of the original $500** before any bank charge. That fee belongs to the wire option.

In the [ACH instructions](https://www.okx.com/en-us/help/how-do-i-deposit-usd-with-ach-bank-transfer), check which balance the deposit will credit. The [example screen](https://www.okx.com/cdn/assets/plugins/announcements/contentful/tofttmniq0qv/4GKjOPXHX0vBG19m909tvq/7a8d9334e38e0848e5e77c44865f4edf/CT-Web-fiat_payment-ACH_deposit.png) shows **USDG balance** under **Select cash**. The spelling matters. [USDG](https://docs.paxos.com/guides/stablecoin/usdg) and [GUSD](https://support.gemini.com/hc/en-us/articles/360001334423-What-is-the-Gemini-Dollar-GUSD) are two different stablecoins. For the bank dollar example, the option to look for here is **USD balance**.

OKX describes a hold while the deposit clears and a possible additional security hold of up to 15 calendar days. There is also time in transit after a [withdrawal to a bank](https://www.okx.com/en-us/help/how-do-i-withdraw-usd-with-ach-bank-transfer) leaves the exchange. If your deadline is fixed, look up the release date in the deposit details before trading.

### Will the coins arrive by Friday?

Say the bank accepts the deposit on Monday and the first business day you count is Tuesday. Day four falls on Friday. Day five is the following Monday if there are no holidays. Even the earlier release leaves you waiting for the exchange to send the coins and for the network to confirm them. For a Friday morning deadline the date to check in your account is the release date.

## How one order can pay two rates

Suppose $500 has cleared. A buyer enters a [limit order](../../pedia/l/limit_order.md) for **0.0098 BTC at $50,000**. This is a fixed example price. We hold it constant to see what the fees do.

At the first [Gemini ActiveTrader spot tier](https://www.gemini.com/fees/activetrader-fee-schedule/), an immediate match costs 1.20% and a resting order that later trades costs 0.60%. BTC/USD fees are charged in dollars. Suppose only 0.006 BTC is available at the limit when our order arrives. A later seller fills the remaining 0.0038 BTC at the same price.

| What happened | USD charged |
| --- | --- |
| The first 0.006 BTC took liquidity | $300.00 plus $3.60 |
| The next 0.0038 BTC provided liquidity | $190.00 plus $1.14 |
| Total for 0.0098 BTC | **$494.74** |
| Dollars left on the exchange | **$5.26** |

The same quantity at the same price would cost $492.94 if it all filled as maker or $495.88 if it all filled as taker. Calling it a limit order tells you the maximum price per coin. It leaves open how much will fill, when it will fill and which rate each piece will pay.

For Coinbase Advanced, apply your own two rates to the $300 and $190 amounts. On OKX, [check the fee currency](https://www.okx.com/en-us/help/trading-fee-rules-faq) as well. If the exchange takes a fee out of the BTC you buy, subtract it from the coins available to send. Charging it a second time against dollars would overstate the cost.

## How much Bitcoin reaches the wallet?

The purchase credited 980,000 satoshis. Suppose the withdrawal preview now shows a **total debit of 980,000 sats** and **978,800 sats to the recipient**. The difference of 1,200 sats is illustrative. Gemini quotes a [dynamic transfer fee](https://www.gemini.com/fees/transfer-fee-schedule) for BTC. The minimum amount you can withdraw in BTC is the higher of the [$10 equivalent and the network dust threshold](https://support.gemini.com/hc/en-us/articles/12904406477595-What-are-the-crypto-withdrawal-minimums).

Divide the $494.74 spent by the 0.009788 BTC delivered. The result is **$50,545.57 per BTC received**. Using $500 in the numerator would count the unspent $5.26 as a cost. Subtracting another 1,200 sats from the recipient amount would count the withdrawal fee twice.

To compare another offer, record the dollars actually spent, the amount that will reach the same address on the same network and the earliest time it can leave. [Coinbase's send instructions](https://help.coinbase.com/en/coinbase/trading-and-funding/cryptocurrency-trading-pairs/steps-to-send-crypto) and [OKX's fee examples](https://www.okx.com/en-us/help/do-i-need-to-pay-fees-for-deposit-and-withdrawal) show where the withdrawal details enter the decision. Check that the destination accepts the network. A transfer to the wrong address or network can be irreversible.

## Why an API can reject a pair that appears on screen

We checked the public instrument records on December 23, 2026. A client asking three venues for the same economic trade needed three different lookups.

- [Coinbase Advanced](https://api.coinbase.com/api/v3/brokerage/market/products/BTC-USD) returned `BTC-USD` with a $0.01 quote increment.
- [Gemini](https://api.gemini.com/v1/symbols/details/btcusd) returned `BTCUSD` with a $0.01 quote increment and a 0.00001 BTC minimum order size.
- [OKX US for BTC-USD](https://us.okx.com/api/v5/public/instruments?instType=SPOT&instId=BTC-USD) returned HTTP 200 with application code `51001` and an empty list. [BTC-USDC on the same host](https://us.okx.com/api/v5/public/instruments?instType=SPOT&instId=BTC-USDC) returned a live instrument with `USD` among its allowed quote currencies and a 0.1 price increment.

[OKX explains the change](https://www.okx.com/en-us/help/okx-to-migrate-usd-spot-trading-pairs). Its interface can display BTC-USD while the instrument ID is `BTC-USDC`. For USD trading after that migration, the API needs `tradeQuoteCcy` set to `USD`. Check the pair and settlement currency again for the account. A valid public market response says nothing about whether a particular customer can place that order.

For a new integration, save the instrument ID, quote currency, increment and order minimum together. Our [exchange API comparison](/en/articles/best-crypto-exchange-apis/) covers how to test the next step. For a bank-funded purchase, the [bank transfer checklist](/en/articles/buy-crypto-bank-transfer/) follows the deposit from your statement to the first possible withdrawal.
