# Compound Annual Growth Rate (CAGR)

### Introduction
The Compound Annual Growth Rate (CAGR) is a metric that is used to measure the mean annual growth rate of an investment over a specified time period longer than one year. CAGR is a useful measure because it represents one of the most accurate ways to calculate and determine returns for anything that can rise or fall in [value](../v/value.md) over time. Unlike average annual returns, CAGR represents one rate that, if compounded over a period of years, would [yield](../y/yield.md) the investment's ending [value](../v/value.md).

### Formula and Calculation
The formula for CAGR is:

<!-- formula-chart: compound-growth -->

\[ \text{CAGR} = \left( \frac{EV}{BV} \right)^{\frac{1}{n}} - 1 \]

Where:
- \( EV \) = Ending [Value](../v/value.md)
- \( BV \) = Beginning [Value](../v/value.md)
- \( n \) = Number of years

Let's break it down with an example:

1. Suppose you have an investment that was worth $1,000 at the beginning and $2,000 after 5 years.
2. The formula would be applied as follows:

<!-- formula-chart: compound-growth -->

\[ \mathrm{CAGR}=\left(\frac{2000}{1000}\right)^{1/5}-1\approx14.87\% \]


{% include formula_chart.html id="compound-growth" %}

Thus, the investment has grown at an annual compound growth rate of approximately 14.87%.

### Importance in Algorthmic Trading
In [algorithmic trading](../a/algorithmic_trading.md), CAGR is essential for the following reasons:

1. **Performance Measurement:** It provides a single annualized rate that shows the consistent growth of an investment portfolio over time, even if the growth happened at an irregular rate year over year.

2. **Portfolio Comparison:** Traders can use CAGR to compare the performance of different portfolios or investment strategies over the same period because it normalizes the [growth rates](../g/growth_rates_in_trading.md).

3. **[Risk](../r/risk.md) Evaluation:** By comparing CAGR with the [volatility](../v/volatility.md) of the investment (measured in terms of the [standard deviation](../s/standard_deviation.md) of returns), traders can evaluate the [risk](../r/risk.md)-adjusted performance of a strategy.

### Practical Applications

#### Portfolio "A" vs. Portfolio "B"
Consider two portfolios over a 3-year period:

- Portfolio "A" grows from $10,000 to $13,000.
- Portfolio "B" fluctuates wildly but grows from $10,000 to $12,500.

To compare the portfolios' compounded growth, calculate their CAGRs.

**Portfolio "A":**

<!-- formula-chart: compound-growth-portfolio-a -->

\[ \mathrm{CAGR}=\left(\frac{13000}{10000}\right)^{1/3}-1\approx9.14\% \]

{% include formula_chart.html id="compound-growth-portfolio-a" model="compound-growth" inputs='{"initialValue":10000,"endingValue":13000,"growthYears":3}' %}


**Portfolio "B":**

<!-- formula-chart: compound-growth-portfolio-b -->

\[ \mathrm{CAGR}=\left(\frac{12500}{10000}\right)^{1/3}-1\approx7.72\% \]

{% include formula_chart.html id="compound-growth-portfolio-b" model="compound-growth" inputs='{"initialValue":10000,"endingValue":12500,"growthYears":3}' %}


Portfolio A had the higher compounded return. Both calculations use only the beginning and ending values.

### Comparison to Other Metrics

#### Average Annual Return
An [asset](../a/asset.md) that gains 100% in one year and loses 50% the next has an arithmetic average [annual return](../a/annual_return.md) of 25%. Its value doubles and then halves, returning to its starting value.

<!-- formula-chart: annual-return-sequence -->

\[ \mathrm{CAGR}=\left(\prod_{i=1}^{n}(1+R_i)\right)^{1/n}-1 \]

{% include formula_chart.html id="annual-return-sequence" inputs='{"sampleObservations":[100,-50],"annualReturnsCount":2}' %}

#### Total Return
[Total return](../t/total_return.md) refers to the total [gain](../g/gain.md) or loss on an investment, including dividends, [interest](../i/interest.md), and [capital](../c/capital.md) gains. Unlike CAGR, it does not [annualize](../a/annualize.md) the returns, making CAGR a preferable metric for comparing investments of different lengths.

### Real-World Usage

#### Investors
Private and institutional investors use CAGR to gauge the performance of investments like [stocks](../s/stock.md), bonds, and mutual funds. Websites like Morningstar often use CAGR when showcasing the historical performance of investment funds.

#### Financial Analysts
Analysts use CAGR in their financial models to predict future [earnings](../e/earnings.md) and to evaluate the historical performance of a company. This can be seen in Analyst reports from companies like Goldman Sachs.

#### Businesses
Businesses use CAGR to monitor and report the growth of key [performance indicators](../p/performance_indicators.md) (KPIs) such as [revenue](../r/revenue.md), profits, and user base. Companies like Amazon display such data in their annual reports to showcase performance growth over time.

### Limitations of CAGR
Despite its usefulness, CAGR has some limitations:

1. **Does Not Reflect [Volatility](../v/volatility.md):** CAGR smoothes returns to show an average rate of growth, thereby masking the [volatility](../v/volatility.md) an investment might experience from year to year.

2. **Past Performance:** It’s backward-looking and may not necessarily predict future performance.

3. **Single Metric:** It should not be used in isolation but rather combined with other metrics like [standard deviation](../s/standard_deviation.md), [Sharpe ratio](../s/sharpe_ratio.md), and maximum [drawdown](../d/drawdown.md) to get a comprehensive view.

### Conclusion
CAGR provides a clear and straightforward metric for comparing the annual [growth rates](../g/growth_rates_in_trading.md) of investments over time. It's a critical tool for traders, investors, analysts, and businesses to measure and compare performance accurately. Its main advantage is its ability to normalize the [growth rates](../g/growth_rates_in_trading.md) of different investments, providing a 'smoother' perspective on performance. However, users should be aware of its limitations and use it in conjunction with other metrics for a well-rounded analysis.
