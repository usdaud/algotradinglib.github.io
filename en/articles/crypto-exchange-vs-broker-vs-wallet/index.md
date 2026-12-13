---
layout: editorial_article
lang: en
permalink: /en/articles/crypto-exchange-vs-broker-vs-wallet/
title: Crypto exchange, broker or wallet? Who executes the trade and holds the asset?
description: "Trace a spot ETH purchase through Kraken Pro, Interactive Brokers or a wallet checkout. Check the fill, the custodian and the transaction that reaches your address."
author: gromo-zeka
topic: platforms
editorial_order: 11
reviewed: "2026-12-13"
editorial_thumbnail: /assets/images/editorial-thumbnails/crypto-exchanges.webp
software_screens: [{"key": "kraken_pro", "product": "Kraken Pro"}]
---

You bought ether. Your app shows 0.1 ETH, your personal wallet still shows zero and you cannot find a transaction hash. Is anything missing? The answer depends on where the purchase was supposed to end.

On a centralized exchange, an executed spot order can put ETH in your trading balance. A broker's screen can display crypto held in a separate account with a partner. A wallet's Buy button can open a payment provider that sends the asset to your address. The clearest way to tell these purchases apart is to trace the order, the account and the next transfer.

## What should you have after buying?

| Where you started | Who handles this purchase | Where to check the result |
| --- | --- | --- |
| Kraken Pro spot order | Kraken's matching engine pairs orders in the spot book. | Trade history and the exchange account balance. An external withdrawal has its own record. |
| Eligible Interactive Brokers LLC crypto account | The crypto service provider named in the agreement executes the crypto trade and holds the asset. | The provider account identified alongside the position in the IBKR interface. |
| Wallet checkout through an on-ramp such as MoonPay | The checkout provider processes the purchase and arranges delivery to the selected address. | Provider order status and the transaction on the selected network. |

These examples cover spot crypto. Check the instrument description before following the trail. A share of an exchange-traded product that tracks ether is a security in a brokerage account. Its shareholder statement records shares. The examples below follow purchases denominated in units of ETH. The available services depend on the account, contracting entity and jurisdiction. [SEC investor bulletin on bitcoin and ether ETPs](https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins/ETPBulletinSeptember2024) · [Spot market](../../pedia/s/spot_market.md)

## 1. You placed an ETH/USD order on an exchange

Look at the order ticket at the left of the Kraken Pro screenshot. The pair is ETH/USD, the Spot tab is selected, and the order form shows a quantity in ETH. The lower panel has separate tabs for open orders, trades and balances. Those tabs answer different questions.

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

An open order tells you what is still waiting. Trades tell you how much has actually changed hands. The account balance reflects the trades, fees and other account movements. Kraken describes a central limit order book with price and time priority. One order can therefore match multiple resting orders. [Kraken exchange trading rules](https://www.kraken.com/legal/exchangetradingrules) · [How an order book works](../../pedia/o/order_book.md)

Suppose a hypothetical 0.10 ETH order gets two fills, 0.04 ETH at $2,500 and 0.06 ETH at $2,510. The first fill is worth $100.00 and the second $150.60. The trade history now accounts for **0.10 ETH at an average of $2,506 per ETH** before fees. If the second fill is still missing, the first trade accounts for 0.04 ETH. Look up the state of the remaining 0.06 ETH in the order record. A cancelled remainder and a pending remainder call for different explanations. [Partial fills](../../pedia/p/partial_fill.md)

### Why the wallet can still show zero

Under Kraken's global terms for ordinary custody, the platform may hold assets at shared blockchain addresses and keep its own account records. An exchange balance change can therefore appear without any transfer to your personal address. If you also requested an external withdrawal, look up its status, network, destination, amount after deductions and blockchain transaction ID when available. The terms applicable to your account govern withdrawal limits and availability. [Kraken custody and withdrawals](https://www.kraken.com/legal/global-terms)

## 2. You bought crypto through a brokerage screen

An IBKR portfolio can show stocks and crypto together. Start with the name on the crypto agreement. For the Interactive Brokers LLC arrangement described in its FAQ, an eligible client opens an account with a cryptocurrency service provider. IBKR lists Paxos Trust Company and Zero Hash, with the applicable provider depending on the account and residence. [IBKR crypto service provider FAQ](https://www.interactivebrokers.com/support/faq/content/mean-that-cryptocurrencies-held-cryptocurrency-164273591)

If you saw a USD debit in the securities account and an ETH position in the same interface, reconcile two records. The cash movement shows how the purchase was funded. The crypto account's trade record provides the quantity and execution price. IBKR describes its role in moving the cash and the provider's role in execution and custody. The same disclosure explains why the protections on the securities account have a different scope from the crypto service. [Interactive Brokers](../../pedia/i/interactive_brokers.md) · [Custodian](../../pedia/c/custodian.md)

If your goal is to transfer ETH, check the send function for your specific provider account, network and address. The ability to trade a pair answers only the execution question. Save the provider name and any withdrawal restrictions alongside the purchase confirmation. These facts can vary even for two people using the same brokerage software.

## 3. You used the Buy button in a wallet

A wallet can show an offer from a company that converts dollars into crypto. In a direct-to-address purchase, the wallet supplies the receiving address, the on-ramp processes payment and the purchase ends with a network transfer. MoonPay's purchase guide shows where to enter the address and check the rate and payment method. Check which company appears on the final quote, especially if several providers were available. [Buying through MoonPay](https://support.moonpay.com/en/articles/380500-how-do-i-buy-cryptocurrency-with-moonpay)

Suppose the card charge appears while the wallet still shows zero. Start with the provider's order reference. Check whether payment is pending, the order is under review or the transfer has been sent. Once the provider supplies a transaction hash, use the explorer for that network to check status, destination, asset and amount. A fiat charge has a payment reference. The blockchain transaction has its own hash. [MoonPay on transaction hashes](https://support.moonpay.com/en/articles/526601-what-is-a-cryptocurrency-transaction-hash-txid-and-how-can-i-find-or-use-it)

For a self-custody address, the owner manages the keys that authorize subsequent transfers. A provider can also send to a deposit address controlled by another service. In that case the receiving service controls the keys and credits its own customer account. This is why the destination address and its operator both matter. [SEC investor bulletin on crypto custody](https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins/crypto-asset-custody-basics-retail-investors-investor-bulletin-0)

## One check you can run before committing money

Take an existing receipt or an unconfirmed quote and try to fill in three lines. Who would send the trade confirmation? Who could authorize the next transfer? Which record would show that the asset arrived at the intended destination?

An order book gives you a view of price and available quantity, with delivery handled separately. A brokerage screen can consolidate the portfolio while the crypto provider maintains its own account. A direct-to-address checkout can include delivery in one purchase, with the network and receiving address fixed in that order. If any of the three answers is unclear, use the product agreement and the withdrawal terms to identify the missing step.

## What to keep if a balance looks wrong

- **Trade quantity looks wrong.** Compare the order ID with its individual fills, cancelled quantity and any fees charged in the base asset.
- **The broker shows a different balance.** Check the account and provider on the crypto statement and the time of the linked cash movement.
- **The destination still shows zero.** Match the provider's delivery status to the network transaction, then confirm the destination account and any receiving-service credit requirements.

Keep enough information to identify the transaction through an official support channel. Keep private keys and recovery phrases out of any support request.

To compare total costs, use the amount that reaches the destination you actually intend to use. For account eligibility and provider checks, start with the agreement for that specific product. [Compare crypto buying services](/en/articles/best-crypto-buying-services/) · [Check a crypto platform's license](/en/articles/verify-crypto-platform-license/) · [Compare spot exchanges and APIs](/en/articles/best-crypto-exchanges/)
