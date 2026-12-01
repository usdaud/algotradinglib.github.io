# Interest Rate Parity

[Interest Rate](../i/interest_rate.md) [Parity](../p/parity.md) (IRP) is a fundamental theory in the field of international [finance](../f/finance.md) and [foreign exchange](../f/foreign_exchange.md) markets. It conveys the relationship between the [interest](../i/interest.md) rates of two different countries and the spot and forward [exchange](../e/exchange.md) rates of their currencies. The theory asserts that the difference in national [interest](../i/interest.md) rates for financial assets of similar [risk](../r/risk.md) and [maturity](../m/maturity.md) should be equal to the forward [exchange rate](../e/exchange_rate.md) [premium](../p/premium.md) or [discount](../d/discount.md), assuming no [arbitrage opportunities](../a/arbitrage_opportunities.md) exist. IRP plays a vital role in [currency](../c/currency.md) [valuation](../v/valuation.md), [risk management](../r/risk_management.md), and [hedging strategies](../h/hedging_strategies.md) for multinational corporations and investors involved in cross-border transactions.

## Basic Concepts and Types of Interest Rate Parity

There are two main types of [Interest Rate](../i/interest_rate.md) [Parity](../p/parity.md): [Covered Interest Rate Parity](../c/covered_interest_rate_parity.md) (CIRP) and Uncovered [Interest Rate](../i/interest_rate.md) [Parity](../p/parity.md) (UIRP).

### Covered Interest Rate Parity (CIRP)

Quote the spot rate \(S\) and the forward rate \(F\) in units of quote currency per unit of base currency. The annual simple rates \(r_q\) and \(r_b\) belong to the quote and base currencies. The period \(\tau\) is in years.

<!-- formula-chart: fx-forward-prices -->

\[ F=S\cdot\frac{1+r_q\tau}{1+r_b\tau} \]

{% include formula_chart.html id="fx-forward-prices" %}

### Uncovered Interest Rate Parity (UIRP)

With a zero currency risk premium, uncovered parity equates the expected return on a base-currency investment converted at the future spot rate to the return on a quote-currency investment.

<!-- formula-chart: fx-expected-spot -->

\[ \frac{\mathbb{E}_t[S_T]}{S_t}=\frac{1+r_q\tau}{1+r_b\tau} \]

{% include formula_chart.html id="fx-expected-spot" %}

## Practical Implications and Applications

[Interest Rate](../i/interest_rate.md) [Parity](../p/parity.md) is crucial for the functioning of the global [financial markets](../f/financial_market.md). It has various practical implications, including:

### Currency Arbitrage

Investors and financial institutions use the principles of IRP to engage in [currency arbitrage](../c/currency_arbitrage.md), ensuring that price discrepancies are exploited to secure [risk](../r/risk.md)-free profits. For example, if CIRP is violated, arbitrageurs can borrow in the lower [interest rate](../i/interest_rate.md) [currency](../c/currency.md), invest in the higher [interest rate](../i/interest_rate.md) [currency](../c/currency.md), and lock in the [forward rate](../f/forward_rate.md) to secure [arbitrage](../a/arbitrage.md) profits.

### Risk Management

Multinational corporations and financial institutions utilize IRP to [hedge](../h/hedge.md) their exposure to [foreign exchange risk](../f/foreign_exchange_risk.md). By engaging in [forward contracts](../f/forward_contracts.md) or other hedging instruments, they can stabilize cash flows and protect against adverse [currency](../c/currency.md) fluctuations.

### Exchange Rate Determination

IRP plays a role in helping to determine [exchange](../e/exchange.md) rates in the [foreign exchange](../f/foreign_exchange.md) [market](../m/market.md). Under normal [market](../m/market.md) conditions, deviations from IRP are corrected through the actions of arbitrageurs, aligning the spot and forward [exchange](../e/exchange.md) rates with the [interest rate](../i/interest_rate.md) differential.

### Investment Decisions

Institutional investors and portfolio managers consider IRP when making investment decisions involving foreign assets. By analyzing the [interest rate](../i/interest_rate.md) differentials and expected [currency](../c/currency.md) movements, they can optimize their portfolios and manage [currency](../c/currency.md) [risk](../r/risk.md) more effectively.

## Real-World Examples

Here are a few examples that illustrate the application of [Interest Rate](../i/interest_rate.md) [Parity](../p/parity.md) in real-world [financial markets](../f/financial_market.md):

### Example 1: Covered Interest Arbitrage

Assume the spot rate is 110 yen per dollar and the one-year forward rate is 108. The annual JPY rate is 1% and the USD rate is 2%. Borrowing one dollar and investing its 110 yen proceeds gives 111.10 yen at maturity. The forward purchase of the $1.02 loan repayment costs 110.16 yen, leaving a difference of 0.94 yen.

<!-- formula-chart: covered-fx-arbitrage -->

\[ 110\cdot1.01-108\cdot1.02=0.94 \]

{% include formula_chart.html id="covered-fx-arbitrage" inputs='{"fxSpotRate":110,"fxQuoteRate":1,"fxBaseRate":2,"fxObservedForward":108,"fxQuoteNotional":110}' %}

### Example 2: Hedging with Forward Contracts

A US-based company expects to receive 1 million euros in six months and wants to [hedge](../h/hedge.md) against the [risk](../r/risk.md) of the [euro](../e/euro.md) depreciating against the dollar. The company can use a [forward contract](../f/forward_contract.md) to lock in the [exchange rate](../e/exchange_rate.md) at which the euros can be converted to dollars in six months, thereby eliminating the [exchange rate](../e/exchange_rate.md) [risk](../r/risk.md). By using the [forward rate](../f/forward_rate.md) implied by CIRP, the company ensures it receives a predictable dollar amount, regardless of future [spot rate](../s/spot_rate.md) movements.

## Limitations of Interest Rate Parity

While [Interest Rate](../i/interest_rate.md) [Parity](../p/parity.md) is a fundamental concept, it has limitations that can affect its practical application:

### Transaction Costs

[Transaction costs](../t/transaction_costs.md), such as [bid](../b/bid.md)-ask [spreads](../s/spreads.md), brokerage fees, and [taxes](../t/taxes.md), can create deviations from IRP by making [arbitrage](../a/arbitrage.md) less profitable or unfeasible.

### Capital Controls

Government-imposed [capital](../c/capital.md) controls can restrict the free flow of [capital](../c/capital.md) across borders, preventing investors from engaging in [arbitrage](../a/arbitrage.md) and causing deviations from IRP.

### Market Imperfections

Real-world [financial markets](../f/financial_market.md) are not always perfectly competitive. Information asymmetry, [market](../m/market.md) inefficiencies, and other imperfections can lead to deviations from the [parity](../p/parity.md) conditions.

### Risk Aversion and Uncertainty

Investors are not always [risk](../r/risk.md)-[neutral](../n/neutral.md) and may require a [risk premium](../r/risk_premium.md) to compensate for [uncertainty](../u/uncertainty_in_trading.md) and potential losses. This can cause deviations from UIRP as investors [demand](../d/demand.md) higher returns for bearing [foreign exchange risk](../f/foreign_exchange_risk.md).

### Exchange Rate Expectations

Expected future [exchange rate](../e/exchange_rate.md) movements are not always accurate. Misaligned expectations can lead to deviations from UIRP, as actual [exchange rate](../e/exchange_rate.md) changes may differ from those anticipated by investors.

## Conclusion

[Interest Rate](../i/interest_rate.md) [Parity](../p/parity.md) is a fundamental principle in international [finance](../f/finance.md) that establishes a critical link between [interest](../i/interest.md) rates, spot [exchange](../e/exchange.md) rates, and forward [exchange](../e/exchange.md) rates. Both [Covered Interest Rate Parity](../c/covered_interest_rate_parity.md) and Uncovered [Interest Rate](../i/interest_rate.md) [Parity](../p/parity.md) [offer](../o/offer.md) valuable insights into [currency](../c/currency.md) [valuation](../v/valuation.md), [arbitrage opportunities](../a/arbitrage_opportunities.md), and [risk management](../r/risk_management.md) strategies. Despite its limitations and potential deviations, IRP remains a key analytical tool for understanding and navigating the complexities of the global [financial markets](../f/financial_market.md).
