# Conditional Value at Risk (CVaR)

Conditional [Value](../v/value.md) at [Risk](../r/risk.md) (CVaR), also known as Expected [Shortfall](../s/shortfall.md) (ES), is a [risk](../r/risk.md) assessment metric commonly used in [finance](../f/finance.md) and [economics](../e/economics.md) to measure the [risk](../r/risk.md) of loss in investments and portfolios. CVaR is particularly useful in scenarios where the [distribution](../d/distribution.md) of returns is not normal and is skewed. It provides a more comprehensive [risk](../r/risk.md) measure than the traditional [Value](../v/value.md) at [Risk](../r/risk.md) (VaR) by focusing not only on the threshold [value](../v/value.md) but also on the average losses that occur beyond this threshold.

### Introduction to CVaR

Conditional Value at Risk gives the average loss in the worst fraction of outcomes for a chosen horizon and confidence level. VaR identifies the threshold at the edge of that tail.

### Mathematical Definition

Let \(L\) denote losses over the chosen period, with positive values indicating a loss. At confidence level \(c\), \(Q_c(L)\) is the quantile of the loss distribution.

<!-- formula-chart: HistoricalTailRisk -->
\[ \operatorname{VaR}_c(L) = Q_c(L) \]


<!-- formula-chart: HistoricalTailRisk -->
\[ \operatorname{ES}_c(L) = \frac{1}{1-c} \int_c^1 Q_u(L)\,du \]


Expected shortfall averages the worst fraction \(1-c\) of outcomes. For an empirical distribution, a boundary observation contributes only the weight needed to fill that fraction. [Acerbi and Tasche on expected shortfall](https://arxiv.org/abs/cond-mat/0104295)

{% include indicator_chart.html id="HistoricalTailRisk" %}

### Why Use CVaR?

1. **Better [Tail Risk](../t/tail_risk.md) Measurement**: CVaR provides a more accurate measure of potential extreme losses, particularly in non-normal distributions which are common in [financial markets](../f/financial_market.md).
2. **Regulatory Compliance**: Regulatory bodies like Basel Committee on Banking Supervision (BCBS) recommend using CVaR for [risk management](../r/risk_management.md) in banks and financial institutions.
3. **[Robust](../r/robust.md) [Risk Management](../r/risk_management.md)**: By considering the average loss beyond a certain point, CVaR helps in creating more resilient [risk management](../r/risk_management.md) strategies.

### Calculating CVaR

The example has 20 equally likely observations sorted by loss. Negative values represent gains.

<!-- formula-chart: sample-tail-risk -->

\[ \{-2\%, -1.5\%, -1\%, -0.5\%, 0\%, 0.5\%, 1\%, 1.5\%, 2\%, 2.5\%, 3\%, 3.5\%, 4\%, 4.5\%, 5\%, 5.5\%, 6\%, 6.5\%, 7\%, 10\%\} \]

At 95% confidence the VaR rank is \(\lceil20\cdot0.95\rceil=19\). One observation makes up the worst 5% of outcomes.

<!-- formula-chart: sample-tail-risk -->
\[ \operatorname{VaR}_{95\%}=L_{(19)}=7\%,\quad \operatorname{CVaR}_{95\%}=10\% \]


{% include formula_chart.html id="sample-tail-risk" %}

### CVaR in Modern Financial Practices

CVaR is widely used in various financial applications, including [portfolio optimization](../p/portfolio_optimization.md), [risk management](../r/risk_management.md), and regulatory reporting.

#### Portfolio Optimization

In [portfolio optimization](../p/portfolio_optimization.md), CVaR is used to create portfolios that not only maximize returns but also minimize extreme losses. By incorporating CVaR into the [optimization](../o/optimization.md) process, investors can achieve a better balance between [risk](../r/risk.md) and [return](../r/return.md).

#### Risk Management

Banks and financial institutions use CVaR to assess and manage the [risk](../r/risk.md) of loss from their trading activities. By focusing on [tail risk](../t/tail_risk.md), they can prepare more effectively for potential financial downturns.

#### Regulatory Reporting

Regulations often require financial institutions to report [risk measures](../r/risk_measures.md). The [Basel III](../b/basel_iii.md) framework, for instance, recommends using CVaR for determining [capital](../c/capital.md) reserves.

### Tools and Software for CVaR Calculation

Several tools and [software platforms](../s/software_platforms_for_trading.md) facilitate CVaR calculation, including:

- **RiskMetrics**: RiskMetrics provides comprehensive [risk](../r/risk.md) analytics tools, including CVaR calculation (
- **MATLAB**: MATLAB offers various financial toolboxes that can calculate CVaR for different [asset](../a/asset.md) classes (
- **R Programming**: The `PerformanceAnalytics` package in R can be used for [financial risk](../f/financial_risk.md) assessment, including CVaR computation (

### Conclusion

Conditional [Value](../v/value.md) at [Risk](../r/risk.md) (CVaR) provides a deeper understanding of potential extreme losses in a portfolio by considering the average losses beyond a certain confidence threshold. As [financial markets](../f/financial_market.md) become more complex and unpredictable, CVaR stands out as a crucial tool for investors and [risk](../r/risk.md) managers to mitigate and manage financial risks effectively. From [portfolio optimization](../p/portfolio_optimization.md) to regulatory compliance, the application of CVaR spans [multiple](../m/multiple.md) facets of modern financial practices, making it an indispensable measure in today's [risk management](../r/risk_management.md) toolbox.
