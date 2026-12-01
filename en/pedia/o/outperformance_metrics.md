# Outperformance Metrics

In the realm of [algorithmic trading](../a/algorithmic_trading.md), the ability to measure the performance of [trading strategies](../t/trading_strategies.md) is paramount. Outperformance metrics, also known as [performance metrics](../p/performance_metrics.md) or performance measures, are key tools used by traders, analysts, and portfolio managers to evaluate how well a [trading strategy](../t/trading_strategy.md) has performed relative to a [benchmark](../b/benchmark.md) or its [expected return](../e/expected_return.md). This detailed examination covers various outperformance metrics vital in [algorithmic trading](../a/algorithmic_trading.md).

## 1. Alpha

[Alpha](../a/alpha.md) is a measure of an investment's performance compared to a [market index](../m/market_index.md) or [benchmark](../b/benchmark.md) that represents the [market](../m/market.md)'s broad movement. Essentially, [alpha](../a/alpha.md) indicates the [excess return](../e/excess_return.md) of an investment relative to the [return](../r/return.md) of a [benchmark](../b/benchmark.md) [index](../i/index_instrument.md).

### Calculation
[Alpha](../a/alpha.md) can be calculated using the following formula:
<!-- formula-chart: capm-alpha -->

\[ \alpha=R_i-[R_f+\beta\cdot(R_m-R_f)] \]

{% include formula_chart.html id="capm-alpha" %}

where:
- \(R_i\) is the [return](../r/return.md) of the investment.
- \(\[beta](../b/beta.md)\) is the [beta](../b/beta.md) of the investment.
- \(R_m\) is the [market](../m/market.md) [return](../r/return.md).
- \(R_f\) is the [risk](../r/risk.md)-free rate.

[Alpha](../a/alpha.md) is often used in conjunction with [beta](../b/beta.md) in the [Capital Asset](../c/capital_asset.md) Pricing Model (CAPM).

### Interpretation
- **Positive [Alpha](../a/alpha.md)** indicates that the investment has outperformed the [market](../m/market.md).
- **Negative [Alpha](../a/alpha.md)** indicates underperformance.

## 2. Sharpe Ratio

The [Sharpe Ratio](../s/sharpe_ratio.md) measures the performance of an investment compared to a [risk-free asset](../r/risk-free_asset.md), after adjusting for its [risk](../r/risk.md). It is a measure of the [excess return](../e/excess_return.md) per unit of [risk](../r/risk.md) in an investment.

### Calculation
<!-- formula-chart: sample-performance-ratios -->
\[ \operatorname{Sharpe}=\frac{\overline R_p-R_f}{s(R_p-R_f)} \]
where:
- \(S\) is the [Sharpe Ratio](../s/sharpe_ratio.md).
- \(R_p\) is the [average return](../a/average_return.md) of the investment.
- \(R_f\) is the [risk](../r/risk.md)-free rate.
- \(\sigma_p\) is the [standard deviation](../s/standard_deviation.md) of the investment's [excess return](../e/excess_return.md).

### Interpretation
- A higher [Sharpe Ratio](../s/sharpe_ratio.md) indicates better [risk](../r/risk.md)-adjusted performance.
- A [Sharpe Ratio](../s/sharpe_ratio.md) above 1 is generally considered acceptable, above 2 is very good, and above 3 is excellent.

## 3. Information Ratio

The [Information Ratio](../i/information_ratio.md) (IR) measures a [portfolio manager](../p/portfolio_manager.md)'s ability to generate excess returns relative to a [benchmark](../b/benchmark.md), adjusted for the [risk](../r/risk.md) taken in causing those excess returns. It is similar to the [Sharpe Ratio](../s/sharpe_ratio.md) but focuses on the [excess return](../e/excess_return.md) of the [active management](../a/active_management.md) strategy over a [benchmark](../b/benchmark.md).

### Calculation
<!-- formula-chart: paired-active-returns -->
\[ \mathrm{IR}=\frac{\overline a}{s_a},\qquad a_t=R_{p,t}-R_{b,t} \]

The active return is the difference between portfolio and benchmark returns in the same period. Tracking error is the sample standard deviation of those differences.

{% include formula_chart.html id="paired-active-returns" %}
where:
- \(R_p\) is the [return](../r/return.md) of the portfolio.
- \(R_b\) is the [return](../r/return.md) of the [benchmark](../b/benchmark.md).
- \(\sigma_{(R_p - R_b)}\) is the [standard deviation](../s/standard_deviation.md) of the difference between the portfolio returns and the [benchmark](../b/benchmark.md) returns.

### Interpretation
- Higher IR values indicate higher performance per unit of [risk](../r/risk.md).
- An IR greater than 0.5 is often considered good, while values around 1.0 are exceptional.

## 4. Sortino Ratio

The [Sortino ratio](../s/sortino_ratio.md) measures the return relative to a target per unit of [downside deviation](../d/downside_deviation.md). The downside deviation is the root mean square of the shortfalls, counting periods at or above the target as zero.

### Calculation
<!-- formula-chart: sample-performance-ratios -->
\[ \operatorname{Sortino}=\frac{\overline R_p-T}{\sqrt{\frac1n\sum_{t=1}^n\min(0,R_{p,t}-T)^2}} \]

{% include formula_chart.html id="sample-performance-ratios" %}
where:
- \(R_p\) is the portfolio [return](../r/return.md).
- \(R_t\) is the target or required [return](../r/return.md).
- \(\sigma_d\) is the [downside deviation](../d/downside_deviation.md).

### Interpretation
- A higher [Sortino Ratio](../s/sortino_ratio.md) means a better [risk-adjusted return](../r/risk-adjusted_return.md).
- It is particularly useful when assessing investments where [downside risk](../d/downside_risk.md) is a major concern.

## 5. Treynor Ratio

The [Treynor Ratio](../t/treynor_ratio.md) measures returns earned in excess of that which could have been earned on a [risk](../r/risk.md)-free investment per each unit of [market risk](../m/market_risk.md).

### Calculation
\[ \text{[Treynor Ratio](../t/treynor_ratio.md)} = \frac{R_p - R_f}{\beta_p} \]
where:
- \(R_p\) is the [return](../r/return.md) of the portfolio.
- \(R_f\) is the [risk](../r/risk.md)-free rate.
- \(\beta_p\) is the [beta](../b/beta.md) of the portfolio.

### Interpretation
- A higher [Treynor Ratio](../t/treynor_ratio.md) indicates better [risk](../r/risk.md)-adjusted performance in terms of [market risk](../m/market_risk.md).

## 6. Jensen's Alpha

Jensen’s [Alpha](../a/alpha.md) quantifies the [excess return](../e/excess_return.md) that a portfolio generates over its [expected return](../e/expected_return.md), given its [beta](../b/beta.md) and the average [market](../m/market.md) returns.

### Calculation
<!-- formula-chart: capm-alpha -->

\[ \text{[Jensen's Alpha](../j/jensen's_alpha.md)} = R_p - [R_f + \beta_p \times (R_m - R_f)] \]
where:
- \(R_p\) is the [return](../r/return.md) on the portfolio.
- \(R_m\) is the [return](../r/return.md) of the [market](../m/market.md).
- \(R_f\) is the [risk](../r/risk.md)-free rate.
- \(\beta_p\) is the [beta](../b/beta.md) of the portfolio.

### Interpretation
- Positive Jensen’s [Alpha](../a/alpha.md) indicates outperformance relative to the [expected return](../e/expected_return.md).
- Negative Jensen’s [Alpha](../a/alpha.md) indicates underperformance.

## 7. Calmar Ratio

The Calmar Ratio measures the [risk-adjusted return](../r/risk-adjusted_return.md) of an investment by comparing the average annual compounded [rate of return](../r/rate_of_return.md) and its maximum [drawdown](../d/drawdown.md).

### Calculation
\[ \text{Calmar Ratio} = \frac{\text{CAGR}}{\text{Maximum [Drawdown](../d/drawdown.md)}} \]
where:
- CAGR is the Compound Annual Growth Rate.
- Maximum [Drawdown](../d/drawdown.md) is the maximum observed loss from a peak to a [trough](../t/trough.md).

### Interpretation
- Higher Calmar Ratio indicates a better [risk-adjusted return](../r/risk-adjusted_return.md) over a given period.

## 8. Omega Ratio

The [Omega ratio](../o/omega.md) measures expected gains above a threshold divided by expected shortfalls below the same threshold.

### Calculation
<!-- formula-chart: partial-performance-ratios -->
\[ \Omega(T)=\frac{\int_T^\infty[1-F(r)]\,\mathrm dr}{\int_{-\infty}^T F(r)\,\mathrm dr}=\frac{\operatorname{UPM}_1(T)}{\operatorname{LPM}_1(T)} \]
where:
- \(F(r)\) is the [cumulative distribution function](../c/cumulative_distribution_function_in_trading.md) of returns.
- \(R\) is the threshold [return](../r/return.md).

### Interpretation
- An [Omega](../o/omega.md) Ratio greater than 1 suggests a favorable [return](../r/return.md) [distribution](../d/distribution.md).
- The higher the [Omega](../o/omega.md) Ratio, the better the investment's returns relative to its risks.

## 9. Kappa Index

The [Kappa](../k/kappa.md) [index](../i/index_instrument.md) is an extension of the [Sortino Ratio](../s/sortino_ratio.md), where the [Kappa](../k/kappa.md) \(3\) or [Kappa](../k/kappa.md) \(4\) ratios are used to measure [risk](../r/risk.md)-adjusted returns based on higher-[order](../o/order.md) Lower Partial Moment [statistics](../s/statistics.md).

### Calculation
<!-- formula-chart: partial-performance-ratios -->
\[ \operatorname{Kappa}_n(T)=\frac{\mathbb E[R_p]-T}{\operatorname{LPM}_n(T)^{1/n}},\quad n>0 \]

{% include formula_chart.html id="partial-performance-ratios" %}
where:
- \(LPM_{\[lambda](../l/lambda.md)}\) is the Lower Partial Moment of [order](../o/order.md) \(\[lambda](../l/lambda.md)\).

### Interpretation
- Higher [Kappa](../k/kappa.md) values indicate better [risk](../r/risk.md)-adjusted performance.
- The higher \(\[lambda](../l/lambda.md)\), the more weight is given to extreme negative returns.

## 10. Active Share

Active Share measures the degree of [active management](../a/active_management.md) in a [fund](../f/fund.md) or portfolio. It represents the fraction of the portfolio that differs from the [benchmark](../b/benchmark.md).

### Calculation
<!-- formula-chart: portfolio-active-share -->
\[ \operatorname{ActiveShare}=\frac12\sum_{i=1}^N\left|w_{p,i}-w_{b,i}\right| \]

{% include formula_chart.html id="portfolio-active-share" %}
where:
- \(w_{p,i}\) is the weight of the \(i\)-th [asset](../a/asset.md) in the portfolio.
- \(w_{b,i}\) is the weight of the \(i\)-th [asset](../a/asset.md) in the [benchmark](../b/benchmark.md).

### Interpretation
- Higher Active Share values indicate higher levels of [active management](../a/active_management.md).
- Funds with over 60% Active Share are considered to be actively managed.

## 11. Tracking Error

[Tracking Error](../t/tracking_error.md) measures the deviation of the portfolio returns from the [benchmark](../b/benchmark.md) returns. It is used to gauge the consistency of a portfolio's returns relative to its [benchmark](../b/benchmark.md).

### Calculation
<!-- formula-chart: RollingTrackingError -->
\[ s_a=\sqrt{\frac{1}{n-1}\sum_{t=1}^n(a_t-\overline a)^2},\qquad a_t=R_{p,t}-R_{b,t} \]

{% include indicator_chart.html id="RollingTrackingError" %}
where:
- \(\sigma_{(R_p - R_b)}\) is the [standard deviation](../s/standard_deviation.md) of the difference between the portfolio and [benchmark](../b/benchmark.md) returns.

### Interpretation
- Lower [Tracking Error](../t/tracking_error.md) indicates that the portfolio closely follows the [benchmark](../b/benchmark.md).
- Higher [Tracking Error](../t/tracking_error.md) indicates more deviation from the [benchmark](../b/benchmark.md).

## Conclusion

Outperformance metrics are essential in evaluating [algorithmic trading](../a/algorithmic_trading.md) strategies. By understanding and utilizing these measures, traders can better assess the [risk](../r/risk.md) and [return](../r/return.md) profiles of their strategies, make informed investment decisions, and optimize their [portfolio management](../p/portfolio_management.md) processes. Each metric provides different insights, and using a combination of these metrics can [offer](../o/offer.md) a comprehensive view of a strategy's performance.
