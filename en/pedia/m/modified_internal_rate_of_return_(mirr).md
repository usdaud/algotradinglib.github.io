# Modified Internal Rate of Return (MIRR)

The Modified Internal [Rate of Return](../r/rate_of_return.md) (MIRR) is a financial metric used to evaluate the profitability of an investment or project. It is a modification of the traditional Internal [Rate of Return](../r/rate_of_return.md) (IRR) to provide a more accurate reflection of the investment's cost and [cash flow](../c/cash_flow.md) dynamics. The MIRR addresses two main shortcomings of the IRR: it assumes that all project cash flows are reinvested at the project's internal [rate of return](../r/rate_of_return.md) and does not distinguish between the [cost of capital](../c/cost_of_capital.md) and the rate of [reinvestment](../r/reinvestment.md).

## Understanding the Components of MIRR

### 1. Investment Outflows (Initial Costs)
The initial investment required to start a project or investment, also known as the initial outflows, are critical inputs. These costs may include [capital expenditure](../c/capital_expenditure.md), initial working [capital](../c/capital.md), and other cash outflows necessary to initiate the investment.

### 2. Cash Inflows (Future Revenues)
Future cash inflows represent the expected revenues or savings generated from the investment over its lifetime. These inflows may occur annually or at different intervals depending on the nature of the project.

### 3. Finance Rate (Cost of Capital)
The [finance](../f/finance.md) rate, often equivalent to the project's [cost of capital](../c/cost_of_capital.md), represents the [opportunity cost](../o/opportunity_cost.md) of [investing](../i/investing.md) in the project rather than in alternative investments. This rate is crucial for [discounting](../d/discounting.md) future cash inflows to [present value](../p/present_value.md) terms.

### 4. Reinvestment Rate
The [reinvestment rate](../r/reinvestment_rate.md) determines how interim cash inflows accumulate to the final period. MIRR takes this rate as an input, along with the rate used to discount outflows.

## Calculating MIRR

Let \(I_t=\max(C_t,0)\) be the inflow and \(O_t=\max(-C_t,0)\) the positive size of the outflow in period \(t\). The first cash flow is at \(t=0\) and the last is at \(t=n\). Let \(r_f\) be the finance rate and \(r_r\) the reinvestment rate, both given per period.

### Terminal value of inflows

<!-- formula-chart: modified-irr -->
\[ TV=\sum_{t=0}^{n}I_t\cdot(1+r_r)^{n-t} \]

### Present value of outflows

<!-- formula-chart: modified-irr -->
\[ PV_{\mathrm{out}}=\sum_{t=0}^{n}\frac{O_t}{(1+r_f)^t} \]

### Modified internal rate of return

<!-- formula-chart: modified-irr -->
\[ \mathrm{MIRR}=\left(\frac{TV}{PV_{\mathrm{out}}}\right)^{1/n}-1 \]

[MIRR definition and calculation](https://support.microsoft.com/en-us/excel/functions/mirr-function)

## Example Calculation

The project requires $10,000 at time zero and pays $3,000, $4,500, and $6,500 at the ends of years one, two, and three. The finance rate is 8% and the reinvestment rate is 10%.

<!-- formula-chart: modified-irr -->
\[ TV=3\,000\cdot1.10^2+4\,500\cdot1.10+6\,500=15\,080 \]

All outflows occur at time zero, so their present value is $10,000. The result is approximately 14.67% per year.

<!-- formula-chart: modified-irr -->
\[ \mathrm{MIRR}=\left(\frac{15\,080}{10\,000}\right)^{1/3}-1\approx14.67\% \]

{% include formula_chart.html id="modified-irr" %}

## Advantages and Disadvantages of MIRR

### Advantages
- **Better [Reinvestment](../r/reinvestment.md) Assumption**: MIRR provides a more realistic view by addressing the [reinvestment rate](../r/reinvestment_rate.md) assumption compared to IRR.
- **Single [Value](../v/value.md)**: It yields a single [value](../v/value.md), avoiding the problem of [multiple](../m/multiple.md) IRRs in non-normal [cash flow](../c/cash_flow.md) patterns.
- **[Cost of Capital](../c/cost_of_capital.md) [Incorporation](../i/incorporation.md)**: It takes into account the [cost of capital](../c/cost_of_capital.md), making [budget](../b/budget.md) allocation decisions more sound.

### Disadvantages
- **Complexity**: The calculation is more complex than the traditional IRR and may require detailed analysis.
- **Inputs Required**: It requires specific [reinvestment](../r/reinvestment.md) and [finance](../f/finance.md) rates, which may not always be easily determined.
- **Not as Common**: It is less commonly used and recognized compared to the traditional IRR, which might lead to confusion.

## Applications of MIRR

### 1. **Capital Budgeting**
MIRR is extensively used in [capital budgeting](../c/capital_budgeting.md) to evaluate the viability of projects. Companies use it to compare the profitability of different investments or projects, ensuring that they meet or exceed the company’s required [rate of return](../r/rate_of_return.md).

### 2. **Project Appraisal**
In [project management](../p/project_management.md), MIRR is used to appraise long-term projects where interim cash inflows occur. It provides a clearer picture of the project's expected performance and aids in justifying project investments to stakeholders.

### 3. **Real Estate Investment**
In the [real estate](../r/real_estate.md) [industry](../i/industry.md), MIRR can be employed to evaluate property investments where cash flows are subject to varying [interest](../i/interest.md) rates and [reinvestment](../r/reinvestment.md) assumptions. It aids in determining whether the investment aligns with the [investor](../i/investor.md)’s required [rate of return](../r/rate_of_return.md).

### 4. **Portfolio Management**
For portfolio managers, MIRR provides an additional tool for assessing the [return](../r/return.md) on investment for individual assets within a diversified portfolio. It helps in identifying assets that are likely to meet target returns after considering [reinvestment](../r/reinvestment.md) assumptions.

### 5. **Financial Planning**
Financial planners utilize MIRR to guide clients in investment decisions, ensuring that the chosen investments meet the desired financial goals and involve a realistic [reinvestment](../r/reinvestment.md) assumption.

## Conclusion

MIRR provides a refined approach to evaluating investment projects by addressing the limitations of the traditional IRR. With its ability to incorporate realistic [reinvestment](../r/reinvestment.md) assumptions and the [cost of capital](../c/cost_of_capital.md), MIRR offers a more accurate measure of an investment's profitability. Despite its complexity, the insights gained from MIRR are invaluable in making strategic investment decisions and optimizing [capital allocation](../c/capital_allocation.md).
