# Net Internal Rate of Return

Net internal rate of return measures the return to investors after the fees and carried interest reflected in their net cash flows. It uses the timing and amounts of contributions, distributions and any ending net asset value included at the measurement date.

## Formula and Calculation

For equal periods, \(C_t\) is the investor’s net cash flow and \(r\) is the rate per period. Initial and later contributions are negative, distributions are positive, and any terminal net asset value is added to the last cash flow. Net IRR is a rate at which this NPV equals zero.

<!-- formula-chart: periodic-irr -->
\[ \operatorname{NPV}(r)=\sum_{t=0}^{n}\frac{C_t}{(1+r)^t} \]

Net and gross IRR use the same root calculation on different cash-flow series. Use actual dates and the chosen day-count convention when the periods are irregular. [ILPA performance reporting definitions](https://ilpa.org/wp-content/uploads/2025/04/ILPA-Performance-Template-Definitions-Granular-Methodology-v1.1.pdf#page=8)

## Uses and limitations of net IRR

### Advantages

- **Comprehensive Assessment**: Accounts for all financial aspects of an investment, including recurring costs and additional investments.
- **Realistic Projections**: Offers a more realistic projection of a project's profitability by considering all associated financial flows.
- **Better Decision-Making**: Provides more complete information for decision-makers, particularly in complex financial environments.

### Disadvantages

- **Cash-flow classification** — the result depends on which fees, expenses and carried interest are included and on their dates.
- **Data Requirements**: Necessitates detailed and accurate financial records of all cash flows.

## Practical Applications

### Project Evaluation

NIRR is particularly useful in evaluating long-term projects, [real estate](../r/real_estate.md) investments, and [capital](../c/capital.md)-intensive industries where cash flows can vary significantly over time.

### Portfolio Management

Investment managers use NIRR to assess the performance of investment portfolios, considering both the returns and additional costs or investments required over the investment period.

### Venture Capital

Venture capitalists use NIRR to evaluate the potential returns of [startup](../s/startup.md) investments, which often involve [multiple](../m/multiple.md) rounds of [financing](../f/financing.md) and varying cash flows.

## Example Calculation

Consider a project with the following cash flows:

- Initial Investment: $100,000
- Year 1: $30,000 inflow
- Year 2: $40,000 inflow
- Year 3: $50,000 inflow
- Year 4: $20,000 additional investment
- Year 5: $70,000 inflow

To calculate the NIRR, we would find the [discount rate](../d/discount_rate.md) that sets the NPV of these cash flows to zero.

<!-- formula-chart: periodic-irr -->
\[ 0=-100\,000+\frac{30\,000}{1+r}+\frac{40\,000}{(1+r)^2}+\frac{50\,000}{(1+r)^3}-\frac{20\,000}{(1+r)^4}+\frac{70\,000}{(1+r)^5} \]

Treating the listed amounts as net cash flows and each period as one year gives a net IRR of approximately 20.09% per year.

{% include formula_chart.html id="periodic-irr" inputs='{"cashFlows":[-100000,30000,40000,50000,-20000,70000]}' %}

## Conclusion

Net Internal [Rate of Return](../r/rate_of_return.md) provides a crucial, comprehensive measure for evaluating the profitability and feasibility of investments. By considering all inflows and outflows, it offers a more realistic view of an investment's potential returns. Despite its complexity, NIRR is essential for informed financial decision-making, particularly in environments with fluctuating cash flows.

For more comprehensive details on financial metrics and investment strategies, you can refer to financial management resources or visit Investopedia.

([Note](../n/note.md): This is a placeholder link; replace with actual relevant links if needed)

## Practical checklist
- Define the time horizon for Net Internal Rate of Return and the market context.
- Identify the data inputs you trust, such as price, volume, or schedule dates.
- Write a clear entry and exit rule before committing capital.
- Size the position so a single error does not damage the account.
- Document the result to improve repeatability.

## Common pitfalls
- Treating Net Internal Rate of Return as a standalone signal instead of context.
- Ignoring liquidity, spreads, and execution friction.
- Using a rule on a different timeframe than it was designed for.
- Overfitting a small sample of past examples.
- Assuming the same behavior in abnormal volatility.
