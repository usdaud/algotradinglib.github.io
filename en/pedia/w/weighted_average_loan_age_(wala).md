# Weighted Average Loan Age (WALA)

The [Weighted Average](../w/weighted_average.md) [Loan](../l/loan.md) Age (WALA) is a crucial metric in the realm of [finance](../f/finance.md), particularly in [mortgage](../m/mortgage.md)-backed securities (MBS) and other types of [asset](../a/asset.md)-backed securities (ABS). WALA provides insights into the average age of loans within a pool, and it serves as an important [indicator](../i/indicator.md) of the performance and potential risks associated with these securities.

## Definition and Calculation of WALA

WALA is the [weighted average](../w/weighted_average.md) of the number of months since the [origination](../o/origination.md) of the loans in a portfolio. It is typically expressed in months and calculated using the following formula:

<!-- formula-chart: weighted-loan-age -->

\[ \mathrm{WALA}=\frac{\sum_{i=1}^n A_i B_i}{\sum_{i=1}^n B_i} \]

{% include formula_chart.html id="weighted-loan-age" model="weighted-observations" inputs='{"weightedValues":[12,36,24],"weightedMasses":[100000,200000,150000],"weightedObservation":3}' %}

Where:
- \( [Loan](../l/loan.md)\_Age_i \) is the age in months of [loan](../l/loan.md) \( i \).
- \( Balance_i \) is the outstanding balance of [loan](../l/loan.md) \( i \).
- \( n \) is the total number of loans in the pool.

By weighting each [loan](../l/loan.md) by its outstanding balance, WALA offers a mean [value](../v/value.md) that reflects the age [distribution](../d/distribution.md) of an entire [loan](../l/loan.md) pool, giving more significance to larger loans that have a greater impact on the pool's overall performance.

## Importance in Mortgage-Backed Securities

In the context of MBS, WALA provides insight into the [prepayment](../p/prepayment.md) behavior of [mortgage](../m/mortgage.md) loans. [Mortgage](../m/mortgage.md) loans typically experience different [prepayment](../p/prepayment.md) rates at different stages of their lifecycle. Loans that are newer or older may have different [prepayment](../p/prepayment.md) profiles, which can affect the cash flows that investors in MBS receive.

### Example of WALA Calculation

Consider a pool of three loans with the following properties:

1. [Loan](../l/loan.md) 1: Age = 12 months, Outstanding Balance = $100,000
2. [Loan](../l/loan.md) 2: Age = 36 months, Outstanding Balance = $200,000
3. [Loan](../l/loan.md) 3: Age = 24 months, Outstanding Balance = $150,000

The WALA can be calculated as follows:

<!-- formula-chart: weighted-loan-age -->

\[ WALA = \frac{(12 \times 100,000) + (36 \times 200,000) + (24 \times 150,000)}{100,000 + 200,000 + 150,000} = \frac{1,200,000 + 7,200,000 + 3,600,000}{450,000} = \frac{12,000,000}{450,000} \approx 26.67 \text{ months} \]

Thus, the WALA for this pool of loans is 26.67 months.

## Applications of WALA

### Risk Management

For investors and [risk](../r/risk.md) managers, WALA is a key measure to assess the [risk](../r/risk.md) profile of a portfolio. Older loans in the pool are usually seen as less risky because they have a lower probability of [default](../d/default.md), having passed through the initial high-[risk](../r/risk.md) phase. Conversely, pools with a lower WALA may indicate higher [risk](../r/risk.md) due to the presence of newer loans.

### Portfolio Management

In [portfolio management](../p/par.md), WALA helps in understanding the [amortization schedule](../a/amortization.md), [interest rate](../i/interest_rate.md) risks, and potential returns. By examining the WALA, managers can estimate the expected life of the [loan](../l/loan.md) pool and make informed decisions about purchasing or [restructuring](../r/restructuring.md) portfolios.

### Pricing and Valuation

WALA is also critical in the pricing and [valuation](../v/valuation.md) of MBS and ABS. The average age of loans affects the [prepayment](../p/prepayment.md) speeds and the [duration](../d/duration.md) of cash flows, which are important factors in pricing models.

## Relationship with Other Metrics

### Weighted Average Maturity (WAM)

While WALA measures the average age of loans, [Weighted Average](../w/weighted_average.md) [Maturity](../m/maturity.md) (WAM) measures the remaining time to [maturity](../m/maturity.md) for the pool of loans. Together, these metrics provide a comprehensive view of the [loan](../l/loan.md) pool’s characteristics.

### Constant Prepayment Rate (CPR)

CPR is an annualized percentage that indicates the [prepayment](../p/prepayment.md) rate of a pool of loans. A pool's WALA can affect its CPR, as loans of different ages have varying likelihoods to be prepaid.

## Implications for Different Stakeholders

### Investors

Investors use WALA to identify potential returns and risks. Given that [mortgage](../m/mortgage.md) prepayments can significantly impact the yields and cash flows from MBS, understanding WALA helps investors gauge the performance stability of their investments.

### Issuers

Issuers of MBS and ABS use WALA to structure and [market](../m/market.md) their securities. A pool with a desirable WALA can attract more investors by providing a balanced [risk](../r/risk.md)-[return](../r/return.md) profile.

### Regulators

Regulators monitor WALA to ensure the soundness of financial institutions. WALA affects the [credit risk](../c/credit_risk.md) and [liquidity](../l/liquidity.md) profile of financial instruments, impacting [systemic risk](../s/systemic_risk.md) assessments.

## Conclusion

[Weighted Average](../w/weighted_average.md) [Loan](../l/loan.md) Age is a valuable metric that provides crucial insights into the age [distribution](../d/distribution.md) of loans within a pool. It informs [risk management](../r/risk_management.md), [portfolio management](../p/par.md), pricing, and investment decisions. By understanding WALA, stakeholders can better navigate the complexities of [mortgage](../m/mortgage.md)-backed and [asset](../a/asset.md)-backed securities, enhancing their ability to manage [risk](../r/risk.md) and maximize returns.