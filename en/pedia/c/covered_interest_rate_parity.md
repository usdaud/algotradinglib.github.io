# Covered Interest Rate Parity

Covered [Interest Rate Parity](../i/interest_rate_parity.md) (CIRP) is a fundamental principle in the field of international [finance](../f/finance.md) and [foreign exchange](../f/foreign_exchange.md) markets, dictating the relationship between the spot [exchange](../e/exchange.md) rates, forward [exchange](../e/exchange.md) rates, and [interest](../i/interest.md) rates of two currencies. It basically ensures that there are no [arbitrage opportunities](../a/arbitrage_opportunities.md) available due to [interest rate](../i/interest_rate.md) differentials between two distinct [financial markets](../f/financial_market.md). CIRP is predicated on the notion that the [exchange rate](../e/exchange_rate.md) [forward contract](../f/forward_contract.md) can [hedge](../h/hedge.md) against [exchange rate](../e/exchange_rate.md) [risk](../r/risk.md), thus "covering" the [interest rate risk](../i/interest_rate_risk.md).

## Theoretical Foundation of CIRP

Quote the spot rate \(S\) and the forward rate \(F\) in units of quote currency per unit of base currency. The annual simple rates \(r_q\) and \(r_b\) belong to the quote and base currencies. The period \(\tau\) is in years.

<!-- formula-chart: fx-forward-prices -->

\[ F=S\cdot\frac{1+r_q\tau}{1+r_b\tau} \]

With annual effective rates, compound each currency’s rate over the full term. With continuously compounded rates, apply the exponential to the rate difference.

<!-- formula-chart: fx-forward-prices -->

\[ F_{\mathrm{annual}}=S\left(\frac{1+r_q}{1+r_b}\right)^\tau \]

<!-- formula-chart: fx-forward-prices -->

\[ F_{\mathrm{continuous}}=S e^{(r_q-r_b)\cdot\tau} \]

## No Arbitrage Condition

The underpinning logic of CIRP is the "no [arbitrage](../a/arbitrage.md)" condition in [financial markets](../f/financial_market.md). Arbitrageurs take advantage of price discrepancies in various markets; however, if CIRP holds, then it ensures that [arbitrage opportunities](../a/arbitrage_opportunities.md) are absent in the forex and [money](../m/money.md) markets. For example, if an [investor](../i/investor.md) could borrow in one [currency](../c/currency.md) at a lower [interest rate](../i/interest_rate.md), convert to another [currency](../c/currency.md), invest at a higher [interest rate](../i/interest_rate.md), and simultaneously lock in the future [exchange rate](../e/exchange_rate.md) with a [forward contract](../f/forward_contract.md), they would [gain](../g/gain.md) a [risk](../r/risk.md)-free [profit](../p/profit.md). CIRP posits that such opportunities should not exist because they would be corrected quickly by [market](../m/market.md) forces.

## Practical Application of CIRP

To illustrate the practical application, consider an [investor](../i/investor.md) who can either invest in the domestic [market](../m/market.md) or convert [currency](../c/currency.md) and invest abroad. If CIRP holds, both investments should [yield](../y/yield.md) the same [return](../r/return.md) when adjusted for [exchange](../e/exchange.md) rates. Here’s a step-by-step walkthrough:

1. **Initial Investment**:
 - Invest 1 unit of domestic [currency](../c/currency.md) over a period at domestic [interest rate](../i/interest_rate.md) \( i_d \).

2. **[Foreign Investment](../f/foreign_investment.md)**:
 - Convert 1 unit of domestic [currency](../c/currency.md) to foreign [currency](../c/currency.md) at current [spot rate](../s/spot_rate.md) \( S \).
 - Invest the converted foreign [currency](../c/currency.md) at foreign [interest rate](../i/interest_rate.md) \( i_f \).
 - [Hedge](../h/hedge.md) the future [value](../v/value.md) of this [foreign investment](../f/foreign_investment.md) using a [forward contract](../f/forward_contract.md) at [forward rate](../f/forward_rate.md) \( F \).

The no-[arbitrage](../a/arbitrage.md) condition states that the end [return](../r/return.md) (including [interest](../i/interest.md)) from both investments should be equal when converted back to the original [currency](../c/currency.md), which reinforces the CIRP formula.

## Empirical Evidence and Market Efficiency

Extensive empirical research has generally found that CIRP holds true most often in [liquid](../l/liquid.md) markets. However, deviations can and do occur due to:
- [Transaction costs](../t/transaction_costs.md),
- [Capital](../c/capital.md) controls,
- [Market segmentation](../m/market_segmentation.md) and [liquidity](../l/liquidity.md) constraints,
- Differences in [credit risk](../c/credit_risk.md) among countries,
- [Political risk](../p/political_risk.md).

In real-world applications, minor deviations from CIRP can exist, but they are usually not large enough to allow for substantial [arbitrage opportunities](../a/arbitrage_opportunities.md) after considering [transaction costs](../t/transaction_costs.md) and other related expenses.

## Role in Forex Markets and Hedging

CIRP is crucial for multinational corporations and financial institutions involved in forex transactions:
- **Hedging**: Businesses involved in international transactions use [forward contracts](../f/forward_contracts.md) to [hedge](../h/hedge.md) against [exchange rate](../e/exchange_rate.md) [risk](../r/risk.md). CIRP helps in setting the terms of these contracts.
- **Investment Decisions**: Investors use CIRP to decide whether to invest domestically or abroad, depending on the comparative returns adjusted for [interest](../i/interest.md) rates and [exchange](../e/exchange.md) rates.

## Exchange Rate Determination Mechanism

Understanding CIRP also aids in grasping how [exchange](../e/exchange.md) rates are determined in the forex [market](../m/market.md). Forward [exchange](../e/exchange.md) rates are crucial for numerous financial instruments and international funds management. They help in mitigating the [risk](../r/risk.md) associated with [currency](../c/currency.md) fluctuations by setting a predefined rate for future exchanges.

## Example Calculation

One euro costs $1.20 at spot. The annual USD rate is 2%, the annual EUR rate is 1%, and the term is one year. Covered parity gives a forward rate of approximately 1.21188 USD per EUR.

<!-- formula-chart: fx-forward-prices -->

\[ F=1.20\cdot\frac{1.02}{1.01}\approx1.21188 \]

{% include formula_chart.html id="fx-forward-prices" %}

## Conclusion

Covered [Interest Rate Parity](../i/interest_rate_parity.md) is an essential concept in international [finance](../f/finance.md), ensuring [equilibrium](../e/equilibrium.md) between the [foreign exchange](../f/foreign_exchange.md) and [money](../m/money.md) markets. By understanding and applying CIRP, investors and corporations can make informed decisions regarding hedging, [investing](../i/investing.md), and navigating the complex landscape of global [financial markets](../f/financial_market.md). While theoretical in nature, CIRP plays a pivotal role in real-world financial operations and [exchange rate](../e/exchange_rate.md) determination.

For more insights and practical applications on CIRP, financial institutions like **Investopedia** and **GetSmarter** provide extensive resources and examples (link to Investopedia, link to GetSmarter).

Understanding CIRP thoroughly provides one with not just theoretical knowledge but also practical tools to navigate the intricate web of global [finance](../f/finance.md).