---
layout: editorial_article
lang: en
permalink: /en/articles/buy-bitcoin-euros-france/
title: "Buying Bitcoin in France on Kraken Pro or Coinbase Advanced"
description: "Compare BTC/EUR on Kraken Pro and Coinbase Advanced in France. Follow €504 from a SEPA transfer to a wallet and see when the withdrawal fee changes the result."
author: gromo-zeka
topic: platforms
editorial_order: 12
reviewed: "2026-12-15"
editorial_thumbnail: /assets/images/editorial-thumbnails/crypto-exchanges.webp
software_screens: [{"key": "kraken_pro", "product": "Kraken Pro"}, {"key": "coinbase_advanced", "product": "Coinbase Advanced"}]
---

Would you take an extra 500 satoshis for the same €504? You might, until you discover that sending the purchase to your wallet costs an extra 1,000 satoshis. The better quote just became the worse deal.

That difference matters if you live in France, pay in euros by SEPA and want to hold [bitcoin](../../pedia/b/bitcoin.md) in your own wallet. We compared **Kraken Pro and Coinbase Advanced** on a single route. Buy BTC on the spot market with euros, then make one transfer on the Bitcoin network to a wallet you control. A card purchase, a leveraged position or a Lightning payment would change the comparison.

**Kraken makes it easier to estimate a small withdrawal before opening the trading screen.** It publishes a Bitcoin withdrawal minimum and fee. **Coinbase Advanced can still deliver more BTC** if the execution price and your fee tier leave enough to cover the network charge. The deciding number is the amount the receiving wallet gets for the same total euro debit. Below we work out the exact point where the lead changes hands.

## What we could verify from the public registers

We checked the [French AMF register for Kraken](https://protectepargne.amf-france.org/acteurs-listes-blanches/psca/payward-europe-solutions-limited-kraken-digital-asset-exchange-kraken) and [the entry for Coinbase](https://protectepargne.amf-france.org/acteurs-listes-blanches/psca/coinbase-luxembourg-sa) against the [ESMA list of crypto-asset service providers](https://www.esma.europa.eu/esmas-activities/digital-finance-and-innovation/markets-crypto-assets-regulation-mica). Both firms use EU passporting to provide services in France. Payward Europe Solutions Limited, the Kraken entity, is authorised in Ireland. Coinbase Luxembourg S.A. is authorised in Luxembourg. The [ESMA data](https://www.esma.europa.eu/sites/default/files/2024-12/CASPS.csv) list France and cover custody, exchanging crypto-assets for money, executing client orders and transferring crypto-assets for both firms.

Match the company in your account to the [Kraken EEA terms](https://www.kraken.com/legal/eea-terms) or [Coinbase EEA agreement](https://www.coinbase.com/en-fr/legal/eea/user_agreement_irlux). The provider handling the euro balance can differ from the one handling BTC. If a name looks unfamiliar, follow our [walkthrough of the French register and account terms](/en/articles/verify-crypto-platform-license/). For another EU country, repeat the country and service checks before using this comparison.

We checked the public records, fee pages and market data on **December 15, 2026**. We did not log in, send money or place orders. The arithmetic uses a hypothetical price. Your account determines whether you can trade the pair, use a given bank transfer method and send BTC out.

## Start with the bank debit

Suppose €504 is the most that can leave your bank. Check how much will reach the exchange in euros. Kraken lists several [SEPA deposit methods](https://support.kraken.com/fr/articles/360000381846-cash-deposit-options-fees-minimums-and-processing-times-) with a €1 minimum and no deposit fee. Coinbase lists SEPA transfers among its [European payment methods](https://help.coinbase.com/en/coinbase/getting-started/add-a-payment-method/add-and-verify-pm-emea). Look up the instructions for your own account, including any reference to include with the payment. Check bank charges and the date the funds become available for a crypto withdrawal.

If a bank charges €2 on top of the transfer, only €502 can go to the exchange. If both accounts receive the full €504, the comparison gets simpler. There is no currency conversion in our example. Opening BTC/USD by habit would introduce a different trade.

## Kraken Pro and the €5 purchase that gets stuck

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

Use the panel on the left to locate **Spot** and the order size. The screenshot shows ETH/USD. Switch to **BTC/EUR** and check the units beside the quantity and price. Use the history below the chart to review a completed order.

Open [Kraken's public pair record for France](https://api.kraken.com/0/public/AssetPairs?pair=XBTEUR&country_code=FR). We found `XXBTZEUR` with status `online`, a minimum quantity of **0.00006 BTC** (`ordermin`), a minimum order value of **€0.45** (`costmin`) and a price increment of **€0.10** (`tick_size`). The [API reference](https://docs.kraken.com/api-reference/market-data/get-tradable-asset-pairs) explains the country filter. Both fee arrays were empty in this response. That tells us nothing about the trading fee on a particular account.

Imagine BTC trades at €50,000. An order for **0.00010 BTC** costs €5 before fees and clears both size thresholds. But the [Bitcoin withdrawal table](https://support.kraken.com/articles/360000767986-cryptocurrency-withdrawal-fees-and-minimums) shows a minimum of **0.000218 BTC including the fee**. With no existing BTC balance, this purchase alone falls short. Even a free trade would leave the buyer unable to complete the planned transfer.

This is why the [minimum trade size](../../pedia/l/lot_size.md) can be the wrong number to start with. If an immediate transfer matters, check the network and withdrawal minimum first. Kraken lists separate rows for Bitcoin, Lightning and wrapped versions of BTC. Only the Bitcoin row applies here.

## Coinbase Advanced and the price in the middle of the screen

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

The screenshot shows BTC-USD, the [order book](../../pedia/o/order_book.md) in the middle and a limit order on the right. Look up **BTC-EUR** in the [French Advanced market list](https://www.coinbase.com/fr-fr/advanced-markets) before comparing prices. A [limit order](../../pedia/l/limit_order.md) that immediately trades against an existing offer can incur a taker fee. If the rest waits in the book and trades later, the maker fee can apply to that portion. See [Coinbase Advanced fees](https://help.coinbase.com/en/coinbase/trading-and-funding/advanced-trade/advanced-trade-fees) and check the rates shown for your account.

In the [public BTC-EUR record](https://api.coinbase.com/api/v3/brokerage/market/products/BTC-EUR), `product_type` was `SPOT` and `status` was `online`. The minimum euro amount was **€1** (`quote_min_size`), the BTC increment was **0.00000001** (`base_increment`) and the price increment was **€0.01** (`price_increment`). A one-satoshi increment does not make a one-satoshi order valid. This [public product lookup](https://docs.cdp.coinbase.com/api-reference/advanced-trade-api/rest-api/public/get-public-product) also lacks the French account context of a logged-in order preview.

There is a further wrinkle. Under [section 7.2 of the EEA execution policy](https://www.coinbase.com/en-fr/legal/eea/order-execution-policy), Coinbase can seek competing quotes for eligible Advanced orders and compare them with prices in the book. A snapshot of the best ask misses that possibility and the size available at each price. Use the preview as an estimate and the actual fills when reviewing a completed trade. Coinbase also [estimates the network fee](https://help.coinbase.com/en/coinbase/trading-and-funding/pricing-and-fees/fees) when sending crypto. You can still put a price on how much that uncertainty matters.

## How much Bitcoin reaches the wallet for €504?

Take the **0.80%** taker rate from the first spot tier on the [Kraken Pro fee page](https://www.kraken.com/fr/pro/fees) as an illustration. Check pair discounts and your actual tier before reusing it. Assume no bank charge, no deposit fee, a trading fee paid in euros and a single withdrawal at the published Bitcoin fee.

| Stage | Amount |
| --- | ---: |
| Total bank debit | €504.00 |
| Purchase at an average fill of €50,000 per BTC | €500.00 |
| Trading fee on €500 | €4.00 |
| BTC credited to the exchange balance | 0.010000 BTC |
| Bitcoin withdrawal fee | 0.000015 BTC |
| **Delivered to the wallet** | **0.009985 BTC** |

That is **998,500 satoshis**. The all-in cost per bitcoin delivered is **€50,475.71** (`504 / 0.009985`). Using the average fill already accounts for the prices paid across the book. Adding a separate estimate of the spread to that fill would count part of the cost twice.

Now suppose the same total €504 on Coinbase Advanced would leave **1,000,500 satoshis** after trading fees. We chose that figure to illustrate a narrow lead. An actual Coinbase quote will vary. Subtract the target of 998,500 and you have **2,000 satoshis** to spend on the transfer before losing the lead.

- With a 1,500-satoshi charge you receive **999,000**, ahead by 500.
- At 2,000 satoshis the two routes tie.
- At 2,500 satoshis you receive **998,000**, behind by 500.

If the send preview already states what the recipient will get, use that number directly. Subtracting the fee again would create a fictitious cost.

## How to compare your two previews

Record the time, the total euros charged, any unspent euros, the BTC credited after trading and the amount the destination wallet would receive. Compare quotes taken close together. A partial fill that leaves €40 in the account belongs in a separate row until you account for that cash.

Check the destination and when the BTC can actually move. [Kraken explains its own-wallet checks](https://support.kraken.com/articles/updates-to-crypto-transfer-procedures-for-eu-and-uk-clients). Section 5.5 of [Coinbase's EEA agreement](https://www.coinbase.com/en-fr/legal/eea/user_agreement_irlux) requires French residents to be the beneficial owners of the external wallets they send crypto to. If a platform requires proof of wallet ownership or does not yet show a withdrawal quote, mark that step as unresolved. A missing fee is an unknown cost.

For an occasional small purchase followed by immediate withdrawal, the minimum can settle the choice before a single fee calculation. For a larger purchase, compare the two net wallet amounts. If you plan to leave the BTC on an exchange, the transfer disappears from today's calculation and custody becomes a separate decision. Our [BTC/USD order-book comparison](/en/articles/kraken-vs-coinbase-btc-usd/) covers the execution side in more detail.
