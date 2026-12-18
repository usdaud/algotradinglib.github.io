---
layout: editorial_article
lang: en
permalink: /en/articles/buy-crypto-bank-transfer/
title: "How to buy crypto by bank transfer with ACH, wire or SEPA"
description: "Compare ACH and wire at Coinbase in the US and SEPA options at Kraken in France. See what a $10 fee costs and when you can actually send your bitcoin."
author: gromo-zeka
topic: platforms
editorial_order: 14
reviewed: "2026-12-18"
editorial_thumbnail: /assets/images/editorial-thumbnails/trading-costs.webp
software_screens: [{"key": "coinbase_advanced", "product": "Coinbase Advanced"}, {"key": "kraken_pro", "product": "Kraken Pro"}]
---

Your bank says “completed.” Your exchange shows the bitcoin you bought. The amount you can send to your wallet is still zero. Did the transfer fail?

All three screens can be right. The bank tracks a payment, the exchange tracks a trade and the withdrawal screen tracks what you are allowed to move. The best way to buy crypto from a bank account depends on which of those events you need to happen first.

For a **$500 purchase from a personal US account**, check the linked bank option at Coinbase first. If your account offers a direct purchase by ACH, you can review the bitcoin quote before committing to the payment. A US wire has a $10 incoming fee at Coinbase and funds a cash balance. You still have to place the order. The wire may be useful when the bank and exchange can process it within your timing constraints.

For a **euro deposit from France**, compare the two SEPA options under the same funding provider at Kraken. If both banks support SEPA Instant and your bank charges the same for either transfer, instant gives you the earlier opportunity to place an order. The trading price and the time you can withdraw bitcoin remain separate questions.

These are two local comparisons for verified personal accounts. We checked public fee schedules, payment instructions and regulatory registers. We did not move money or measure a customer's private limits. Prices and order fees in the examples are illustrative. Crypto can lose value while you wait and after you buy.

## Decide what has to happen by Friday

Imagine it is Friday morning. You want to spend $500 and move the purchase to a wallet you control before the weekend. There are three questions worth writing down before opening the bank app.

1. **Can I accept a price now?** A direct purchase can show you the asset amount in advance. A transfer to a cash balance leaves the price open until an order executes.
2. **When can I use the cash?** The bank's transfer receipt and the exchange's available cash balance can update at different times. Check the estimated credit date and any account limits.
3. **When can I send the bitcoin?** Look for the transferable amount, withdrawal minimum, network and fee. If you have a deadline, an estimated bank processing time alone cannot establish that you will meet it.

For this Friday deadline the third question decides whether the route works. If a wallet transfer on Friday is essential and the account gives no release date, treat the deadline as unconfirmed. A second deposit could leave you with two pending payments.

## United States. A linked account gives you two choices

Take a New York resident using a personal US dollar account. The [New York Department of Financial Services register](https://www.dfs.ny.gov/virtual_currency_businesses) lists Coinbase, Inc. with virtual currency and money transmitter licenses. Compare the legal name with the [US user agreement](https://www.coinbase.com/legal/user_agreement/united_states) and check which payment methods actually appear in the account. A license tells you which business is regulated. It does not settle whether your bank will send this payment or what limit you have.

Coinbase's [US payment method table](https://help.coinbase.com/en/coinbase/getting-started/add-a-payment-method/add-and-verify-pm-namerica-latam) lists a linked bank account using [ACH](../../pedia/a/automated_clearing_house_%28ach%29.md) for both buying crypto and adding cash. The distinction is easy to miss.

**Select the bank as the payment method for a buy.** The relevant screen is the purchase preview. Check the total bank debit, fees and amount of [bitcoin](../../pedia/b/bitcoin.md) you will receive. If the screen offers only a cash deposit, you have not yet agreed to a bitcoin purchase. Coinbase lists one to five business days for ACH processing. That range describes the payment, even if a trade appears in your account sooner.

**Add dollars and place the order separately.** This lets you inspect the market or enter a [limit order](../../pedia/l/limit_order.md) once cash is available. You choose the maximum purchase price with a limit, but the order may fill only partly or never trade. A completed bank deposit alone gives you no exposure to bitcoin.

The Coinbase Advanced screen below shows the BTC-USD trading pair. The chart and [order book](../../pedia/o/order_book.md) both show prices, yet the order ticket at the right says **Add funds to continue** and shows zero USD available. This is the field to check when you have a bank receipt and still cannot place a trade.

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

A simple purchase quote can include a spread. On Advanced, the order interacts with the book and trading fees depend on the order and fee tier. The nearest offer may cover only part of the order. Use the [Coinbase fee disclosure](https://help.coinbase.com/en/coinbase/trading-and-funding/pricing-and-fees/fees) and compare the amount actually received for the same total debit. Counting a spread again after using the quoted amount would overstate the cost.

### What changes with a US wire

A wire is a cash deposit at Coinbase. Get the current receiving instructions inside your verified account and initiate the transfer at the bank. The [US wire instructions](https://help.coinbase.com/en/coinbase/trading-and-funding/depositing-or-withdrawing-fiat-money/funding-your-account-namerica-latam) require a personal bank account with a matching name. Use the reference if Coinbase supplies one. Leave the field empty if those instructions provide none.

Coinbase lists **one to three business days** for a wire. Its guidance says one sent before **1 p.m. Pacific time** typically processes that business day. A bank may have its own earlier cutoff. A weekend, holiday or review can extend the wait. The $10 incoming wire charge is separate from any amount your bank charges to send it.

Suppose your bank balance can fall by exactly **$500**. To isolate the incoming fee, let both routes add cash and use the same eventual trade. Assume the bank charges nothing, ACH has no separate charge in this example, the order takes 0.5% of the cash and bitcoin trades at $100,000. One bitcoin is 100 million satoshis.

- **ACH deposit.** The full $500 arrives. After a $2.50 trading charge, $497.50 buys **497,500 satoshis**.
- **Wire deposit.** The $10 incoming charge leaves $490. After a $2.45 trading charge, $487.55 buys **487,550 satoshis**.

The difference is **9,950 satoshis**. At the same price, choosing the wire costs almost 10,000 satoshis before any wallet transfer. A fixed $10 represents 2% of $500 and 0.2% of $5,000. Use the amount you actually intend to send when assessing that fee.

There is a useful way to put the timing claim to a test. If the ACH order filled at $100,000, the wire order would need a price of **$98,000** to deliver exactly the same 497,500 satoshis under these assumptions. Being able to trade earlier gives no assurance of getting that price. A direct ACH buy would also have a different quote from this two-deposit experiment.

### The withdrawal screen can still say zero

[Coinbase's available balance explanation](https://help.coinbase.com/en/coinbase/trading-and-funding/sending-or-receiving-cryptocurrency/available-balance-faq) describes a hold that can let you trade an asset on the platform while preventing a send funded by the same deposit. Look up the amount available to transfer and the release information in the transaction confirmation. The date can depend on your account and can change. Banks and payment services cannot infer it from the debit entry.

If moving the bitcoin is the goal, finish the calculation on the withdrawal preview. A hypothetical network charge of 2,000 satoshis deducted from the purchase would leave 495,500 or 485,550 satoshis respectively. If the preview already shows the net amount arriving, use that number directly. A fee cannot tell you when the hold ends.

## France. The choice between SEPA and SEPA Instant

Now consider a resident of France with a personal euro account. Keep the budget in euros throughout. Choosing a dollar market by accident would introduce a separate [currency conversion](../../pedia/f/foreign_exchange.md) and make the funding comparison harder to read.

Open the [AMF list of authorised crypto service providers](https://www.data.gouv.fr/datasets/liste-blanche-des-prestataires-de-services-sur-crypto-actifs-psca) and search the CSV for `254900641D8KNHUZYX24`. This identifier belongs to Payward Europe Solutions Limited. It lets you match the Irish authorisation to the French entries for exchanging crypto for funds and executing orders. The [ESMA register](https://www.esma.europa.eu/esmas-activities/digital-finance-and-innovation/markets-crypto-assets-regulation-mica) lets you cross-check the legal name, services and destination country. Kraken's [EEA terms](https://www.kraken.com/legal/eea-terms) also identify Payward Ireland Limited as the e-money institution. The entity handling e-money and the entity executing a crypto order have different roles.

If your deposit page offers **Banking Circle**, open the euro instructions there. [Kraken describes a personal IBAN](https://support.kraken.com/fr/articles/banking-circle) with a German country prefix for this method. A customer in France can therefore see an IBAN beginning with DE. The sending account must be in the same legal name. This particular personal account method requires no deposit reference. Other funding providers can have different instructions. Use the exact beneficiary details in the account and pause if the bank's name check raises a mismatch.

Kraken's [cash deposit table](https://support.kraken.com/fr/articles/360000381846-cash-deposit-options-fees-minimums-and-processing-times-) lists a **€1 minimum**, no Kraken deposit charge and a processing range of **zero to three business days or instant** for this entry. Its row lists no method-specific withdrawal hold. Standard SEPA can be sufficient if the deposit is for a future purchase. For SEPA Instant, check that your bank offers instant delivery to the displayed beneficiary and review its charge before confirming. Account checks and withdrawal limits still apply.

Here is the Kraken Pro trading workspace. The example screen shows **ETH/USD**. The order ticket on the left offers to convert funds to USD. For this purchase, check the selected pair before accepting a conversion. Change both sides of the symbol to **BTC/EUR** and confirm the available euro balance.

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

### How much did waiting cost?

Suppose €500 reaches the exchange under either method. The bank charges nothing and an illustrative 0.5% trading fee leaves €497.50 to spend. If you buy at €80,000 per bitcoin, that purchases **621,875 satoshis**. At €80,800 the same amount buys about **615,718 satoshis**.

Those 6,157 satoshis reflect the price at the time of execution. If the lower quote came later, waiting would have helped. If you placed both orders at the same price, the difference would vanish. The €1 funding minimum only says how little you can deposit. Check the order minimum and the amount you can withdraw on your chosen network separately.

For a comparison across exchanges with the same currency and withdrawal network, see [buying bitcoin in France on Kraken Pro and Coinbase Advanced](/en/articles/buy-bitcoin-euros-france/).

## The bank says the money left. What should you check?

**No exchange credit.** Find the transfer receipt, its status, date, currency, beneficiary, bank reference and amount. Compare them with the current method's instructions. Check the processing window in business days. If it has passed or you spot a discrepancy, contact the bank and the exchange through their official channels before considering another transfer.

**Cash balance but no bitcoin.** Check the order history. A deposit may have completed with no order, or a limit order may still be open. A filled quantity and a trade confirmation answer different questions from a bank receipt.

**Bitcoin balance but no send.** Check the transferable balance, active hold, chosen network, withdrawal minimum and fee. Never send an extra payment to a new address supplied in a message to “release” the first transfer. Sign in through the verified service and [check the provider and its domain](/en/articles/verify-crypto-platform-license/) before sharing transaction details with support.

For the next purchase, keep the total bank debit, the time of the fill, the net bitcoin delivered and the time it reached your wallet. These records tell you what your chosen route actually cost and when it achieved your goal.
