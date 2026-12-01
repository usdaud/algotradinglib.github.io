# Sortino Ratio Calculation

The **[Sortino Ratio](../s/sortino_ratio.md)** is a financial metric that differentiates between good and bad [volatility](../v/volatility.md) in the assessment of an investment's [risk](../r/risk.md)-adjusted returns. While the widely-used [Sharpe Ratio](../s/sharpe_ratio.md) considers all [variability](../v/variability.md) in returns as [risk](../r/risk.md), the [Sortino Ratio](../s/sortino_ratio.md) focuses specifically on [downside risk](../d/downside_risk.md), providing a more nuanced view of an investment's performance. This is particularly useful for investors who are more concerned about downside events than [upside](../u/upside.md) [variability](../v/variability.md).

### Components of the Sortino Ratio

Use periodic returns \(R_i\) and a minimum acceptable return \(T\) for the same period. Compute their mean and the root mean square of the below-target deviations. Observations at or above the target contribute zero to the sum.

<!-- formula-chart: sample-performance-ratios -->

\[ \bar R=\frac1n\sum_{i=1}^n R_i \]

<!-- formula-chart: sample-performance-ratios -->

\[ D_T=\sqrt{\frac{1}{n}\sum_{i=1}^n\min(0,R_i-T)^2} \]

<!-- formula-chart: sample-performance-ratios -->

\[ S_T=\frac{\bar R-T}{D_T} \]

### Example calculation

The sample contains five annual returns of 10%, 5%, −2%, 12% and 8%. Set the annual target equal to the risk-free return of 3%. Only the third return falls below the target.

<!-- formula-chart: sample-performance-ratios -->

\[ \bar R=6.6\%,\qquad D_T=\sqrt{(-0.05)^2/5}\approx2.236\%,\qquad S_T\approx1.61 \]

The ratio compares the mean return above the target with the magnitude of below-target outcomes. Compare values using consistent periods and targets.

{% include formula_chart.html id="sample-performance-ratios" inputs='{"sampleObservations":"10\n5\n-2\n12\n8","sampleCount":5,"performanceRiskFree":3,"performanceTarget":3}' %}

### Practical Considerations

#### Use Cases

1. **[Risk Management](../r/risk_management.md)**: Investors and financial analysts use the [Sortino Ratio](../s/sortino_ratio.md) to understand better the [risk](../r/risk.md)-adjusted returns considering only the [downside risk](../d/downside_risk.md), which is especially critical for retirement funds, conservative portfolios, and [risk-averse](../r/risk-averse.md) investors.

2. **[Performance Benchmarking](../p/performance_benchmarking.md)**: Financial [performance metrics](../p/performance_metrics.md) often compare the [Sortino Ratio](../s/sortino_ratio.md) of different investments, funds, or portfolios to [benchmark](../b/benchmark.md) them against peers or [market](../m/market.md) averages.

#### Limitations

1. **Subjectivity in MAR**: The selection of the Minimum Acceptable [Return](../r/return.md) can significantly impact the ratio. Different investors may have different MARs, leading to inconsistent comparisons.
2. **Not Considering All Risks**: The [Sortino Ratio](../s/sortino_ratio.md) does not account for all kinds of risks, including macroeconomic risks, [market risk](../m/market_risk.md), and specific investment risks.
3. **Only Historical Data**: Like many financial metrics, the [Sortino Ratio](../s/sortino_ratio.md) relies on past performance, which may not necessarily predict future results.

### Tools for Calculation

Several online tools and financial software can help compute the [Sortino Ratio](../s/sortino_ratio.md) efficiently:

- **Portfolio Visualizer**: An online tool that provides detailed [portfolio analysis](../p/portfolio_analysis.md), including the [Sortino Ratio](../s/sortino_ratio.md) (
- **[Financial Planning](../f/financial_planning.md) Software**: Many platforms like **[Morningstar](../m/morningstar.md)**, **[Bloomberg](../b/bloomberg.md)**, and **Mint** [offer](../o/offer.md) [risk](../r/risk.md)-adjusted [performance metrics](../p/performance_metrics.md), including the [Sortino Ratio](../s/sortino_ratio.md) (
### Conclusion

The [Sortino Ratio](../s/sortino_ratio.md) is a valuable tool for investors seeking to evaluate the [risk](../r/risk.md)-adjusted returns of their investments while focusing specifically on [downside risk](../d/downside_risk.md). By filtering out the [upside](../u/upside.md) [volatility](../v/volatility.md), it offers a clearer picture of how well an investment compensates for the [risk](../r/risk.md) of undesirable returns. Employing the [Sortino Ratio](../s/sortino_ratio.md) in conjunction with other financial metrics can lead to more informed and effective investment decisions.
