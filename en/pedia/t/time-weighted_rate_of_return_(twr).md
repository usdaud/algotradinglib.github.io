# Time-Weighted Rate of Return (TWR)

The Time-[Weighted](../w/weighted.md) [Rate of Return](../r/rate_of_return.md) (TWR) is a method of measuring the compound rate of growth in a portfolio. It neutralizes the impact of external funds flow such as deposits and withdrawals, making it an excellent choice for evaluating the performance of investment managers. TWR is especially relevant when there are [multiple](../m/multiple.md) cash flows in and out of the portfolio over a period of time and is designed to give a clear picture of the manager's performance independent of the [investor](../i/investor.md)'s actions.

## Key Components

### Definition
Divide the evaluation period at each external cash flow. Calculate the return within each sub-period and link those returns geometrically to obtain the cumulative return for the full period.

### Formula

<!-- formula-chart: portfolio-time-weighted-return -->
\[ TWR = \prod_{t=1}^{n} (1 + R_t) - 1 \]

For sub-period \(t\), let \(B_t\) be the starting portfolio value after the opening cash flow, and \(E_t\) the ending value before the next cash flow.

<!-- formula-chart: portfolio-time-weighted-return -->
\[ R_t = \frac{E_t}{B_t} - 1 \]

## Calculation Steps

1. **Segment the period.** Use a portfolio valuation at every external cash flow.
2. **Calculate each sub-period return.** Start from the valuation after any opening cash flow and end at the valuation before the next one.
3. **Link the returns.** Multiply the growth factors \(1+R_t\) and subtract one.
4. **Annualize a multi-year return when needed.** Raise the cumulative growth factor \(1+\mathrm{TWR}\) to the inverse of the number of years and subtract one.

## Example Calculation

The portfolio has the following valuations immediately before each external cash flow.

| Date | Portfolio value before flow | External cash flow |
|---|---:|---:|
| Jan 1, 2021 | $100,000 | $0 |
| Apr 1, 2021 | $120,000 | +$10,000 |
| Jul 1, 2021 | $115,000 | −$5,000 |
| Oct 1, 2021 | $130,000 | +$20,000 |
| Dec 31, 2021 | $140,000 | $0 |

Use the starting value of $100,000 and the post-flow values of $130,000, $110,000 and $150,000 for the remaining three quarters.

<!-- formula-chart: portfolio-time-weighted-return -->
\[ R_1 = \frac{E}{B} - 1 = \frac{120\,000}{100\,000} - 1 = 20\% \]

<!-- formula-chart: portfolio-time-weighted-return -->
\[ R_2 = \frac{E}{B} - 1 = \frac{115\,000}{130\,000} - 1 \approx -11.54\% \]

<!-- formula-chart: portfolio-time-weighted-return -->
\[ R_3 = \frac{E}{B} - 1 = \frac{130\,000}{110\,000} - 1 \approx 18.18\% \]

<!-- formula-chart: portfolio-time-weighted-return -->
\[ R_4 = \frac{E}{B} - 1 = \frac{140\,000}{150\,000} - 1 \approx -6.67\% \]

Linking the exact growth factors gives the return for the year.

<!-- formula-chart: portfolio-time-weighted-return -->
\[ TWR = (1+R_1) \times (1+R_2) \times (1+R_3) \times (1+R_4) - 1 = (1 + 0.20) \times (1 + (\frac{115}{130} - 1)) \times (1 + (\frac{130}{110} - 1)) \times (1 + (\frac{140}{150} - 1)) - 1 \approx 17.09\% \]

{% include formula_chart.html id="portfolio-time-weighted-return" inputs='{"returnStartValue":100000,"returnValuations":"130000 10000\n110000 -5000\n150000 20000\n140000 0","returnSubperiod":4}' %}

## Advantages
1. **Neutralizes Cash Flows**: TWR removes the impact of external cash flows, making it a fair assessment of the [portfolio manager](../p/portfolio_manager.md)'s performance.
2. **Standardized Measure**: Financial [industry](../i/industry.md) standards often require TWR because it precisely isolates the manager's investment acumen.
3. **Comparability**: Allows for a direct comparison between different portfolios or against a [benchmark](../b/benchmark.md) without the influence of [investor](../i/investor.md) contributions or withdrawals.

## Disadvantages
1. **Complexity**: The calculation of TWR is more complex compared to other methods like the [Money-Weighted Rate of Return](../m/money-weighted_rate_of_return.md) (MWR).
2. **Sub-period Performance**: May not adequately reflect performance over very small sub-periods, where very large cash flows occur.

## Applications

### Performance Measurement
Investment firms and portfolio managers often use TWR to report their performance. By standardizing the measure as TWR, they ensure that their reported returns are comparable across different portfolios and time periods, regardless of [investor](../i/investor.md)-specific cash flows.

### Benchmarking
TWR allows comparison against benchmarks such as indices. Since benchmarks do not have cash flows, comparing the TWR of a portfolio against a [market index](../m/market_index.md) provides a clear view of the manager’s relative performance.

### Regulatory Requirement
In many jurisdictions, financial regulators mandate the use of TWR for performance reporting, ensuring [transparency](../t/transparency.md) and fairness in assessing investment results.

### Popular Tools and Software
Several financial software packages and tools provide TWR calculation capabilities, including:

- **[Morningstar](../m/morningstar.md) Direct**: Provides comprehensive performance measurement and analysis tools, including TWR.
- **[Bloomberg Terminal](../b/bloomberg_terminal.md)**: Offers detailed analytics, including TWR calculations.
- **[FactSet](../f/factset.md)**: Known for its extensive data and performance measurement abilities.
- **Addepar**: A [wealth management](../w/wealth_management.md) platform that includes TWR among its suite of performance measurement tools.

For more details on these solutions, you can visit their respective websites:
- Morningstar Direct
- Bloomberg Terminal
- FactSet
- Addepar

Understanding and correctly applying the Time-[Weighted](../w/weighted.md) [Rate of Return](../r/rate_of_return.md) (TWR) is essential for investment professionals who are tasked with evaluating [portfolio performance](../p/portfolio_performance.md) accurately and fairly. Given its ability to mitigate the effects of [cash flow](../c/cash_flow.md) timing, TWR stands out as the preferred choice in [portfolio performance](../p/portfolio_performance.md) measurement in the sphere of [finance](../f/finance.md) and investments.
