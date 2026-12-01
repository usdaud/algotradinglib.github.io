# Attribution Analysis

{% include formula_chart.html id="factor-realized-return" %}

Attribution analysis is a sophisticated method used in the field of [finance](../f/finance.md) to systematically track and evaluate the performance of an investment portfolio. It helps investors understand the impact of different factors, such as investment decisions and [market](../m/market.md) movements, on the performance. This technique decomposes the [excess return](../e/excess_return.md) of the portfolio over a [benchmark](../b/benchmark.md) into various components, allowing for a detailed examination of where [value](../v/value.md) is being added or lost. To effectively delve into this topic, we [will](../w/will.md) cover the following areas: the theory behind attribution analysis, types of attribution analysis, [performance metrics](../p/performance_metrics.md), models used, and real-world applications.

## Theory Behind Attribution Analysis

Attribution analysis is fundamentally rooted in the theory of [portfolio management](../p/par.md) and performance measurement. The primary aim is to discern the sources of portfolio returns and to determine whether those returns are derived from skill or luck.

The basic model for [return attribution](../r/return_attribution.md) can be formulated as follows:

<!-- formula-chart: portfolio-return-attribution -->

\[ \text{Excess Return} = \text{Portfolio Return} - \text{Benchmark Return} \]

[Excess return](../e/excess_return.md) can be further decomposed into several factors depending on the type of attribution analysis being conducted. This process involves evaluating [multiple](../m/multiple.md) influences such as [asset allocation](../a/asset_allocation.md), [security selection](../s/security_selection.md), [market timing](../m/market_timing.md), and [sector rotation](../s/sector_rotation.md).

## Types of Attribution Analysis

### Brinson-Fachler Model

One of the most widely used frameworks for attribution analysis is the Brinson-Fachler model which decomposes portfolio returns into two primary components:

1. **[Asset Allocation](../a/asset_allocation.md)**: Measures the impact of the decision to allocate resources to various [asset](../a/asset.md) classes differently from the [benchmark](../b/benchmark.md).
2. **[Security Selection](../s/security_selection.md)**: Measures the success or failure of picking individual securities within each [asset class](../a/asset_class.md) compared to the [benchmark](../b/benchmark.md).

<!-- formula-chart: portfolio-return-attribution -->

\[ R_p-R_b=\sum_j (w_{pj}-w_{bj})(r_{bj}-R_b)+\sum_j w_{bj}(r_{pj}-r_{bj})+\sum_j (w_{pj}-w_{bj})(r_{pj}-r_{bj}) \]

{% include formula_chart.html id="portfolio-return-attribution" %}

The sums give allocation, selection and interaction for one period. The two weight columns are each normalized to one. \(R_b\) is the overall benchmark return, and the index \(j\) identifies a sector or other group.


Where:
- \( R_i \) is the [excess return](../e/excess_return.md)
- \( w_{ij} \) is the weight of [asset](../a/asset.md) j in portfolio i
- \( w_{bj} \) is the weight of [asset](../a/asset.md) j in the [benchmark](../b/benchmark.md)
- \( r_{ij} \) is the [return](../r/return.md) of [asset](../a/asset.md) j in portfolio i
- \( r_{bj} \) is the [return](../r/return.md) of [asset](../a/asset.md) j in the [benchmark](../b/benchmark.md)
- \( r_b \) is the [benchmark](../b/benchmark.md) [return](../r/return.md)

### Factor-Based Attribution

This type places emphasis on understanding the impact of different macroeconomic and financial factors on portfolio returns. Common factors include:

1. **[Market Risk](../m/market_risk.md)**: Usually measured using the [Capital Asset](../c/capital_asset.md) Pricing Model (CAPM) which explains returns based on [market](../m/market.md) movements.
2. **Size and [Value](../v/value.md) Factors**: Matters like small-cap vs. large-cap and [value](../v/value.md) vs. [growth stocks](../g/growth_stocks.md).
3. **Sector-Specific Factors**: Impact of being [overweight](../o/overweight.md) or [underweight](../u/underweight.md) in specific economic sectors.

<!-- formula-chart: factor-realized-return -->

\[ R_{pt} = \alpha_p + \beta_1 F_{1t} + \beta_2 F_{2t} +... + \epsilon_t \]

Where:
- \( R_{pt} \) is portfolio [return](../r/return.md) at time t
- \(\alpha_p \) is the portfolio's [alpha](../a/alpha.md)
- \(\beta_n \) are the factors' sensitivities (betas)
- \(F_{nt} \) are [factor](../f/factor.md) returns
- \(\epsilon_t \) is an [error term](../e/error_term.md)

## Performance Metrics

### Alpha

[Alpha](../a/alpha.md) measures the [excess return](../e/excess_return.md) of the portfolio relative to the [benchmark](../b/benchmark.md), attributed to the manager's performance.

\[ \alpha = R_p - \left[ R_f + \beta\cdot (R_m - R_f) \right] \]

Where:
- \(R_p \) is portfolio [return](../r/return.md)
- \(R_f \) is [risk](../r/risk.md)-free rate
- \( \[beta](../b/beta.md)\) is portfolio [beta](../b/beta.md)
- \(R_m \) is [market](../m/market.md) [return](../r/return.md)

### Beta

[Beta](../b/beta.md) measures the sensitivity of the portfolio returns to the returns of the [market](../m/market.md) [benchmark](../b/benchmark.md).

### Sharpe Ratio

[Sharpe Ratio](../s/sharpe_ratio.md) provides a measure of [risk-adjusted return](../r/risk-adjusted_return.md), indicating how much [excess return](../e/excess_return.md) is received per unit of [risk](../r/risk.md) taken.

\[ \text{[Sharpe Ratio](../s/sharpe_ratio.md)} = \frac{R_p - R_f}{\sigma_p} \]

Where:
- \( \sigma_p \) is the portfolio [standard deviation](../s/standard_deviation.md)

## Models Used

### Single-Period Attribution

Single-period attribution models examine the performance of a portfolio over a single period. This is relatively straightforward and easy to implement but does not account for the effects of [compounding](../c/compounding.md) over [multiple](../m/multiple.md) periods.

### Multi-Period Attribution

For long-term investors, multi-period attribution can provide deeper insights by considering the effects of [compounding](../c/compounding.md). These models include the geometric attribution method, which means that returns are linked multiplicatively across periods rather than additively.

### Hybrid Models

Some sophisticated models can combine single-period and multi-period methods to provide more refined insights. These models often use a combination of arithmetic and geometric techniques to balance simplicity and accuracy.

## Real-World Applications

Attribution analysis is widely used by [fund](../f/fund.md) managers, financial analysts, and institutional investors to:

1. **Evaluate [Fund](../f/fund.md) Performance**: Determine whether returns are due to skill or [market](../m/market.md) conditions.
2. **Enhance Investment Strategies**: Identify weaknesses in strategy and make adjustments to improve future performance.
3. **Regulatory Reporting**: Provide detailed, transparent performance reports as required by regulatory bodies.
4. **Client Communication**: [Offer](../o/offer.md) clear explanations to clients about the sources of [portfolio performance](../p/portfolio_performance.md), building [trust](../t/trust.md) and satisfaction.

### Leading Companies and Resources

- **[Morningstar](../m/morningstar.md), Inc.**: A leading provider of independent investment research. Morningstar
- **[FactSet](../f/factset.md)**: A provider of integrated financial information and analytical applications. FactSet
- **[Bloomberg](../b/bloomberg.md)**: A global provider of [finance](../f/finance.md) news and information, including detailed analytics tools. Bloomberg
- **StatPro**: Specializes in cloud-based portfolio analytics and [performance attribution](../p/performance_attribution.md). StatPro

## Conclusion

Attribution analysis stands as a cornerstone in the field of investment performance evaluation. It equips investors with the tools to deeply analyze and understand the driving forces behind portfolio returns. By disentangling the myriad components that contribute to performance, attribution analysis not only aids in improving investment strategies but also enhances [transparency](../t/transparency.md) and accountability in [financial markets](../f/financial_market.md).