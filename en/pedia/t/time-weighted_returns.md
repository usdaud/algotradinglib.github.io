# Time-Weighted Returns

In the realm of investment performance evaluation, the Time-[Weighted](../w/weighted.md) [Return](../r/return.md) (TWR), also known as the [geometric mean](../g/geometric_mean_in_trading.md) [return](../r/return.md), is a vital metric. This method of [return](../r/return.md) calculation eliminates the effects of cash inflows and outflows, providing a fair assessment of an [investment manager](../i/investment_manager.md)'s performance over [multiple](../m/multiple.md) periods. The TWR is especially relevant in the context of performance measurement and comparison, where contributions and withdrawals can unduly influence the results.

#### Definition and Importance

Time-[Weighted Returns](../w/weighted_returns_in_trading.md) are used to evaluate the [rate of return](../r/rate_of_return.md) earned by an investment portfolio regardless of the effects of additional investments or withdrawals. This characteristic makes it a crucial tool for comparing the performance of investment funds, mutual funds, and any managed investment portfolios. The TWR is particularly beneficial when the timing and amount of cash flows are outside the control of the [portfolio manager](../p/portfolio_manager.md).

#### Calculation Method

Let \(V_0\) be the initial value. Value the portfolio immediately before and after each external flow. If \(V_i\) is the valuation after the flow \(F_i\), then \(V_i-F_i\) is the value before the flow. Use a positive \(F_i\) for a contribution and a negative \(F_i\) for a withdrawal.

<!-- formula-chart: portfolio-time-weighted-return -->

\[ R_i=\frac{V_i-F_i}{V_{i-1}}-1 \]

Multiply the gross returns \(1+R_i\). The denominator for each subperiod is the previous valuation after its external flow.

<!-- formula-chart: portfolio-time-weighted-return -->

\[ R_{\mathrm{TWR}}=\prod_{i=1}^{n}(1+R_i)-1 \]

#### Example Calculation

Consider a portfolio with the following values and cash flows:

- Portfolio [value](../v/value.md) at T0 (beginning): $100,000
- Portfolio [value](../v/value.md) at T1: $105,000 (no [cash flow](../c/cash_flow.md))
- Portfolio [value](../v/value.md) at T2: $110,000 (after withdrawing $5,000)
- Portfolio [value](../v/value.md) at T3: $120,000 (no [cash flow](../c/cash_flow.md))
- Portfolio [value](../v/value.md) at T4 (end): $130,000 (after [investing](../i/investing.md) an additional $10,000)

The period starts at 100,000. The withdrawal makes the value before the second flow 115,000. The last contribution leaves the final pre-flow value at 120,000.

<!-- formula-chart: portfolio-time-weighted-return -->

\[ R_1=\frac{105\,000}{100\,000}-1=5\% \]

<!-- formula-chart: portfolio-time-weighted-return -->

\[ R_2=\frac{110\,000+5\,000}{105\,000}-1\approx9.52\% \]

<!-- formula-chart: portfolio-time-weighted-return -->

\[ R_3=\frac{120\,000}{110\,000}-1\approx9.09\% \]

<!-- formula-chart: portfolio-time-weighted-return -->

\[ R_4=\frac{130\,000-10\,000}{120\,000}-1=0\% \]

<!-- formula-chart: portfolio-time-weighted-return -->

\[ R_{\mathrm{TWR}}=\frac{105}{100}\frac{115}{105}\frac{120}{110}\cdot 1-1\approx25.45\% \]

{% include formula_chart.html id="portfolio-time-weighted-return" %}

#### Advantages and Disadvantages

**Advantages:**
- **Eliminates [Cash Flow](../c/cash_flow.md) Effects**: TWR provides a pure measure of the portfolio’s performance by neutralizing the impact of cash flows.
- **Consistency in Comparison**: Enables fair comparison across different portfolios and managers.
- **Preferred by [Industry](../i/industry.md)**: Often recommended by [industry](../i/industry.md) standards and guidelines such as the Global Investment Performance Standards (GIPS).

**Disadvantages:**
- **Complex Calculation**: The necessity for detailed [transaction](../t/transaction.md) records and segmentation can make the calculation cumbersome.
- **May Not Reflect [Investor](../i/investor.md) Experience**: Ignores the actual timing and impact of cash flows from the [investor](../i/investor.md)'s perspective.

#### Applications in the Industry

Time-[Weighted Returns](../w/weighted_returns_in_trading.md) are widely used by mutual funds, [hedge](../h/hedge.md) funds, and investment managers to report performance. Regulatory bodies and performance reporting standards also prefer TWR for its consistency and comparability. Examples of entities using TWR include:

- **Vanguard**: Vanguard, a major player in the [mutual fund](../m/mutual_fund.md) [industry](../i/industry.md), reports TWR for its wide array of funds, allowing investors to gauge performance objectively. Vanguard Performance Reporting
- **Fidelity**: Fidelity Investment uses TWR to provide comparative [performance metrics](../p/performance_metrics.md) across their offerings, ensuring that investors can make informed decisions. Fidelity Performance Data
- **[Morningstar](../m/morningstar.md)**: [Morningstar](../m/morningstar.md), a leading investment research [firm](../f/firm.md), incorporates TWR in its [fund](../f/fund.md) analysis and ratings, enhancing the comparability and reliability of its data. Morningstar Methodology

Overall, Time-[Weighted Returns](../w/weighted_returns_in_trading.md) are indispensable in the financial [industry](../i/industry.md) for providing unbiased [performance metrics](../p/performance_metrics.md). It remains a cornerstone in performance evaluation, ensuring [transparency](../t/transparency.md) and fairness in the reporting of investment returns.
