# Forward Rate Agreement (FRA)

A [Forward Rate](../f/forward_rate.md) Agreement (FRA) is a financial contract between two parties to [exchange](../e/exchange.md) [interest](../i/interest.md) payments on a [notional principal amount](../n/notional_principal_amount.md) at a future date. The fundamental premise of an FRA is to lock in an [interest rate](../i/interest_rate.md) for a future period, thereby hedging against the [risk](../r/risk.md) of [interest rate](../i/interest_rate.md) fluctuations. FRAs are a type of [derivative](../d/derivative.md) instrument and are predominantly traded over-the-counter (OTC).

## Structure of FRAs

FRAs involve two key dates: the [trade](../t/trade.md) date, which is the date the contract is agreed upon, and the settlement date, which is the future date when the notional amount is exchanged. The period between these two dates is referred to as the "rate period."

### Key Components

1. **[Notional Principal Amount](../n/notional_principal_amount.md)**: This is the amount on which the [interest](../i/interest.md) payments are calculated, though the [principal](../p/principal.md) itself is never exchanged.
2. **Contract Rate (FRA Rate)**: The [fixed interest rate](../f/fixed_interest_rate.md) agreed upon by the two parties for the future borrowing/lending period.
3. **[Reference Rate](../r/reference_rate.md)**: This is the [variable interest rate](../v/variable_interest_rate.md) used to calculate the actual [interest](../i/interest.md) [payment](../p/payment.md) when the contract matures, often linked to SOFR (Secured Overnight Financing Rate), which replaced LIBOR in June 2023, or EURIBOR ([Euro](../e/euro.md) Interbank Offered Rate).
4. **Settlement Date**: The date on which the [interest rate](../i/interest_rate.md) payments are exchanged.

## Calculation of Payments

For the party receiving floating and paying fixed, let \(N\) be the notional, \(R\) the reset rate, \(K\) the contract rate, and \(\tau\) the day-count year fraction. The usual start-of-period payment discounts the difference in interest due at the end of the rate period.

<!-- formula-chart: fra-settlement -->

\[ A_{\mathrm{start}}=\frac{N\cdot(R-K)\cdot\tau}{1+R\tau} \]

## Uses of FRAs

### Hedging

Participants use FRAs to manage exposure to [interest rate](../i/interest_rate.md) movements. For example, a company expecting to borrow funds in the future may lock in an [interest rate](../i/interest_rate.md) using an FRA to protect against the [risk](../r/risk.md) of rising rates. Similarly, an [investor](../i/investor.md) anticipating a decrease in [interest](../i/interest.md) rates might enter into an FRA to secure a higher [interest rate](../i/interest_rate.md) on a future investment.

### Speculation

Because FRAs are [derivative](../d/derivative.md) instruments, they can also be used by traders and investors to speculate on future movements in [interest](../i/interest.md) rates. If the [market](../m/market.md) anticipates a rise or fall in [interest](../i/interest.md) rates, participants can use FRAs to potentially [profit](../p/profit.md) from these movements.

### Arbitrage

[Arbitrage opportunities](../a/arbitrage_opportunities.md) may arise in the FRA [market](../m/market.md) when discrepancies exist between the forward rates implied by the FRA and the rates observed in the [market](../m/market.md). Skilled traders can exploit these differences to earn a [risk](../r/risk.md)-free [profit](../p/profit.md).

## Example

A company plans to borrow $1,000,000 in three months for a 180-day rate period. It pays a fixed rate of 1.75% under the FRA and receives the floating reset rate of 2%. Under actual/360 the interest difference at the end is $1,250. Its discounted payment at the start of the rate period is about $1,237.62.

<!-- formula-chart: fra-settlement -->

\[ A_{\mathrm{end}}=N\cdot(R-K)\cdot\tau \]

{% include formula_chart.html id="fra-settlement" inputs='{"fraPrincipal":1000000,"fraContractRate":1.75,"fraResetRate":2,"fraDays":180,"fraBasis":360}' %}

## Advantages of FRAs

1. **Customization**: FRAs can be tailored to suit the specific requirements of the parties involved, including the notional amount, settlement dates, and contract rates.
2. **Enhanced [Liquidity](../l/liquidity.md)**: They provide a mechanism for companies and investors to manage their [interest rate](../i/interest_rate.md) exposure without involving the [exchange](../e/exchange.md) of [principal](../p/principal.md), reducing the need for substantial upfront [capital](../c/capital.md).
3. **Hedging [Efficiency](../e/efficiency.md)**: FRAs are efficient tools for [hedging interest rate risk](../h/hedging_interest_rate_risk.md), particularly for institutions with predictable future funding or investment needs.

## Disadvantages of FRAs

1. **[Counterparty Risk](../c/counterparty_risk.md)**: As OTC instruments, FRAs are subject to [counterparty risk](../c/counterparty_risk.md), where one party may [default](../d/default.md) on its [obligations](../o/obligation.md).
2. **Complexity**: [Valuation](../v/valuation.md) and settlement of FRAs can be complex, often requiring sophisticated financial models and knowledge.
3. **Regulatory and Reporting Requirements**: Engaging in FRA trading may necessitate compliance with specific regulatory standards and reporting requirements, which can entail additional costs and administrative burden.

## Market Participants

Typical participants in the FRA [market](../m/market.md) include:

- **Banks**: Both as [market](../m/market.md) makers providing [liquidity](../l/liquidity.md) and as users to manage their [interest rate risk](../i/interest_rate_risk.md) exposure.
- **Corporations**: To [hedge](../h/hedge.md) future funding costs or investment returns.
- **Investment Funds**: For hedging and speculative purposes.
- **[Insurance](../i/insurance.md) Companies**: To [hedge](../h/hedge.md) the [interest rate risk](../i/interest_rate_risk.md) associated with their policy liabilities.

## Current Trends and Developments

Following the global transition from LIBOR (discontinued in June 2023) to alternative reference rates like SOFR (Secured Overnight [Financing](../f/financing.md) Rate), the FRA [market](../m/market.md) has adapted to these new benchmarks. The need for [robust](../r/robust.md) frameworks to manage [interest rate risk](../i/interest_rate_risk.md) remains, but the instruments and reference rates used are evolving.

### Alternative Reference Rates

Since the discontinuation of LIBOR in June 2023, new benchmarks such as SOFR, SONIA (Sterling Overnight [Index](../i/index_instrument.md) Average), and €STR ([Euro](../e/euro.md) Short-Term Rate) are now the standard reference rates used in FRA contracts. This shift requires [market](../m/market.md) participants to adjust their [valuation models](../v/valuation_models.md) and [risk management](../r/risk_management.md) strategies accordingly.

### Regulatory Changes

Various regulatory initiatives aim to enhance the [transparency](../t/transparency.md) and stability of the OTC [derivatives](../d/derivatives.md) [market](../m/market.md). For instance, the implementation of the Dodd-Frank Act in the U.S. and [MiFID II](../m/mifid_ii.md) in the EU impose specific requirements on OTC transactions, including FRAs, regarding [clearing](../c/clearing.md), reporting, and [margin](../m/margin.md) requirements.

## Leading FRA Providers

Leading [investment banks](../i/investment_bank_(ib).md) and financial institutions globally [offer](../o/offer.md) FRA contracts. Notable among them are:

- Goldman Sachs
- JP Morgan Chase
- CitiBank
- HSBC
- Deutsche Bank

These institutions provide sophisticated trading platforms and [risk management](../r/risk_management.md) tools to facilitate FRA transactions.

## Conclusion

[Forward Rate](../f/forward_rate.md) Agreements are powerful tools for managing and [hedging interest rate risk](../h/hedging_interest_rate_risk.md). Their flexibility and customization [options](../o/options.md) make them attractive to a wide [range](../r/range.md) of [market](../m/market.md) participants, from corporations to financial institutions. While they [offer](../o/offer.md) significant benefits, they also come with risks and complexities that require a deep understanding of [financial markets](../f/financial_market.md) and sophisticated [risk management](../r/risk_management.md) practices. The ongoing transition to alternative reference rates and evolving regulatory landscape [will](../w/will.md) continue to shape the future of the FRA [market](../m/market.md).