---
layout: editorial_article
lang: en
permalink: /en/articles/verify-crypto-platform-license/
title: How to check if a crypto platform is licensed
description: "Check a crypto platform’s company, domain and permissions. Follow Coinbase from the New York license list to the EU register and a French wallet transfer."
author: gromo-zeka
topic: platforms
editorial_order: 10
reviewed: "2026-12-14"
editorial_thumbnail: /assets/images/editorial-thumbnails/market-coverage.webp
---

Before sending money to a crypto platform, match four things: the company you will contract with, the site or app you are using, the country or state where you live, and the service you intend to use. A name printed in a register is one part of the check. The checkout, terms and publisher identity tell you whether that entry describes the product in front of you.

Start by writing one sentence about the route. For example, a New York resident wants to buy BTC with U.S. dollars in a consumer account and then send it to an external wallet. That gives you a jurisdiction, a product and an end point to check. If you start from a wallet's **Buy** button, record the provider shown on the payment screen as well as the name of the wallet.

## Find the entity that provides the service

Open the current terms and look for the contracting company. Save its exact legal name and the URL of the terms. In a group with several subsidiaries, do the match for the chosen product. An exchange, a custody service and a payment processor can each have a separate entity. An app's publisher name and a receipt's merchant name can also help identify which part of the route each company provides.

Check the service description in the terms. If the route starts in one app and the payment opens in another, record both names and note who takes the fiat payment, who supplies the crypto and who handles delivery. Use the independent lookup for the firm responsible for the service you need.

## Use the register for your jurisdiction

| Where the customer lives | Official starting point | What to look for |
| --- | --- | --- |
| New York | [NYDFS virtual currency businesses](https://www.dfs.ny.gov/apps_and_licensing/virtual_currency_businesses) | Exact entity and its listed virtual currency license or charter. Check that the route is covered for New York customers. |
| European Union | [ESMA MiCA register](https://www.esma.europa.eu/esmas-activities/digital-finance-and-innovation/markets-crypto-assets-regulation-mica) | The authorized crypto-asset service provider entry, its home authority and the scope of services. ESMA also provides a separate list of non-compliant entities. |
| United Kingdom | [FCA guidance on checking authorisation](https://www.fca.org.uk/consumers/how-check-firm-individual-authorised) | Follow the FCA's lookup route for the firm and activity. Read the entry's scope and whether it records a registration or a permission for the relevant service. |

A general company registration, a digital asset white paper and a crypto service authorization answer different questions. For a payment app, identify the crypto service before searching for permission. For a trading account, identify the instrument as well. A check done for a spot purchase gives no evidence about a futures product offered under separate terms.

## Verify the domain and the way you reached it

Open the regulator's site independently. Compare the domain and contact details shown by the regulator, where available, with the site you intend to use. If a register does not show a website, reach support from the official site you have independently located and ask it to confirm the exact app, domain or payment provider. Use the verified contact route to resolve any discrepancy before submitting a payment.

A clone can reuse a legitimate firm's name, registration number and branding. The FCA advises checking the exact website address and using the contact details from the regulator's record when checking a firm. Treat an app-store listing as a separate check too. Compare the publisher and the link to the app with the verified provider site. [FCA guidance on clone firms](https://www.fca.org.uk/consumers/clone-firms-individuals)

## Worked example. Coinbase for a New York spot purchase

1. Open the consumer section of the [Coinbase U.S. User Agreement](https://www.coinbase.com/legal/user_agreement/united_states). The consumer terms name **Coinbase, Inc.** Keep the exact name with the link.
2. Open the [NYDFS list](https://www.dfs.ny.gov/apps_and_licensing/virtual_currency_businesses) independently and find **Coinbase, Inc.** The list records a virtual currency license and a money transmitter license. Keep the matching row and the date checked.
3. Return to the provider through its independently verified domain. Check the purchase preview for the account, currency and asset. For a linked bank account or card, confirm that the method is available to your account and review any hold on sending the purchased asset. [Coinbase payment methods](https://help.coinbase.com/en/coinbase/getting-started/add-a-payment-method/add-and-verify-pm-namerica-latam) · [Availability to send](https://help.coinbase.com/en/coinbase/getting-started/getting-started-with-coinbase/funds-on-hold)
4. If the goal is an external wallet, check the supported network, destination and minimum before approving. Record the purchase and send as separate steps, so an available trading balance does not get confused with what can reach the address.

The example establishes the entity and the regulator entry on the date checked. The final payment preview confirms price, charges and whether the account can use that route. If you change location, product or provider, repeat those checks for the new route.

## How the Coinbase check changes when you buy BTC in France

Suppose you live in France and want to buy BTC with euros, then transfer it to your own wallet. Searching for the US company above will take you to the wrong record. Here is how to trace the French example, checked on December 14, 2026.

### Which company owes you what?

Open the [Coinbase EEA agreement](https://www.coinbase.com/en-fr/legal/eea/user_agreement_irlux) and read sections 2.1 and 2.2 side by side. The euro balance in the e-money wallet and the BTC balance can sit in the same app while different companies provide those services.

- **Euro e-money wallet.** Section 2.1 names Coinbase Ireland Limited. Look up [C188493 at the Central Bank of Ireland](https://registers.centralbank.ie/FirmDataPage.aspx?firmReferenceNumber=C188493) to verify the electronic money institution.
- **Buying, holding and transferring BTC.** Section 2.2 names Coinbase Luxembourg S.A. The agreement gives `N00000004` as its crypto-asset service provider number with Luxembourg's CSSF. The company registration number `B292147` identifies the business in the trade register. Use the first number for the [CSSF search](https://edesk.apps.cssf.lu/search-entities/search).

### Read the European record, then check France

In the [ESMA MiCA register](https://www.esma.europa.eu/esmas-activities/digital-finance-and-innovation/markets-crypto-assets-regulation-mica), choose **Crypto-asset service providers**. In the [CSV file](https://www.esma.europa.eu/sites/default/files/2024-12/CASPS.csv) dated December 10, we found the following details. The download is updated over time, so record the date on your copy.

1. Search for `Coinbase Luxembourg S.A.` in `ae_lei_name` or the legal entity identifier `984500F14CA4571AAC11` in `ae_lei`. The commercial name is Coinbase. The home country is Luxembourg (`LU`) and the authority is the CSSF.
2. Check `ac_authorisationEndDate`. It was blank for this entry. ESMA keeps records after an authorization is withdrawn, so the presence of a row alone is inconclusive.
3. Check `ac_serviceCode` for the steps you need. The row lists custody, exchange of crypto-assets for funds and transfer services, among other activities. France (`FR`) appears in `ac_serviceCode_cou`.

The website field in this copy of the CSV had a punctuation error. How would you verify the domain without guessing? Open the [French AMF record for Coinbase Luxembourg](https://protectepargne.amf-france.org/acteurs-listes-blanches/psca/coinbase-luxembourg-sa). It lists `www.coinbase.com` and the relevant services. Under the local authorization number it says **N/A - Passeport**. The comments explain that the firm can provide services in France under its Luxembourg authorization.

### A transfer that still fails the check

Change just one detail. Instead of sending BTC to your own wallet, you plan to send it directly to a friend's external wallet. The register entry stays the same. Section 5.5 of the [EEA agreement for this account](https://www.coinbase.com/en-fr/legal/eea/user_agreement_irlux) requires a resident of France making an external transfer to confirm that they are the beneficial owner of that wallet. You cannot make that declaration for a wallet owned by your friend.

This condition belongs to the provider's contract for that scenario. For a transfer to your own wallet, still check which network, address and amount the account will accept. The [exchange, broker and wallet guide](/en/articles/crypto-exchange-vs-broker-vs-wallet/) shows where to look for evidence of the purchase and the subsequent transfer.

## Keep enough evidence to repeat the check

| Record | Keep |
| --- | --- |
| Jurisdiction and service | Country or state, product, asset and intended destination |
| Provider | Legal name from the terms, terms URL, and the entity shown in the payment flow |
| Regulator | Official register URL, entry, scope and date checked |
| Domain | Actual hostname, verified app publisher or a confirmation from the published contact |
| Checkout | Amount, payment method, delivery estimate, account restrictions and final quote |

When you compare two offers, keep the evidence for each route. Use the [guide to crypto buying services](/en/articles/best-crypto-buying-services/) to compare what reaches the wallet and the [exchange comparison](/en/articles/best-crypto-exchanges/) if you also need spot trading or an API. The [counterparty risk overview](../../pedia/c/counterparty_risk.md) explains why the identity of the firm matters even after a product has passed the registration check.
