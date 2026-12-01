# Relative Performance Metrics

In the realm of [algorithmic trading](../a/algorithmic_trading.md), evaluating the performance of [trading algorithms](../t/trading_algorithms.md) is crucial. Relative [performance metrics](../p/performance_metrics.md) are a set of measures designed to assess how well a [trading strategy](../t/trading_strategy.md) performs compared to a [benchmark](../b/benchmark.md) or other strategies. These metrics are particularly useful for [fund](../f/fund.md) managers, individual investors, and traders to ensure that their [trading models](../t/trading_models.md) generate maximum returns while managing [risk](../r/risk.md) effectively. Below are some of the most widely used relative [performance metrics](../p/performance_metrics.md) in [algorithmic trading](../a/algorithmic_trading.md), their calculation methodologies, and their implications.

#### 1. **Alpha**
[Alpha](../a/alpha.md) measures the excess returns of a strategy relative to the returns of a [benchmark](../b/benchmark.md) [index](../i/index_instrument.md). It shows how much better or worse a [trading strategy](../t/trading_strategy.md) has performed compared to a standard [index](../i/index_instrument.md).

**Formula:**
\[ \alpha = R_a - (R_f + \beta\cdot (R_m - R_f)) \]
Where:
- \(R_a\) = [Return](../r/return.md) of the [asset](../a/asset.md),
- \(R_f\) = [Risk](../r/risk.md)-free rate,
- \(\[beta](../b/beta.md)\) = [Beta](../b/beta.md) of the [asset](../a/asset.md),
- \(R_m\) = [Return](../r/return.md) of the [market](../m/market.md).

**Implications:**
A positive [alpha](../a/alpha.md) indicates the [trading strategy](../t/trading_strategy.md) has outperformed the [benchmark](../b/benchmark.md), while a negative [alpha](../a/alpha.md) indicates underperformance.

#### 2. **Beta**
[Beta](../b/beta.md) measures the [volatility](../v/volatility.md) or [systematic risk](../s/systematic_risk.md) of an [asset](../a/asset.md) or strategy relative to the overall [market](../m/market.md).

**Formula:**
<!-- formula-chart: RollingBeta -->
\[ \[beta](../b/beta.md) = \frac{Cov(R_a, R_m)}{Var(R_m)} \]

{% include indicator_chart.html id="RollingBeta" %}

Where:
- \(R_a\) = [Return](../r/return.md) of the [asset](../a/asset.md),
- \(R_m\) = [Return](../r/return.md) of the [market](../m/market.md).

**Implications:**
A [beta](../b/beta.md) greater than 1 indicates that the [asset](../a/asset.md) is more volatile than the [market](../m/market.md), whereas a [beta](../b/beta.md) less than 1 indicates less [volatility](../v/volatility.md) compared to the [market](../m/market.md).

#### 3. **Sharpe Ratio**
The [Sharpe Ratio](../s/sharpe_ratio.md) measures the [risk-adjusted return](../r/risk-adjusted_return.md) of a [trading strategy](../t/trading_strategy.md) by comparing its [excess return](../e/excess_return.md) per unit of [risk](../r/risk.md).

**Formula:**
<!-- formula-chart: sample-performance-ratios -->
\[ \operatorname{Sharpe}=\frac{\overline R_p-R_f}{s(R_p-R_f)} \]
Where:
- \(R_a\) = [Return](../r/return.md) of the [asset](../a/asset.md),
- \(R_f\) = [Risk](../r/risk.md)-free rate,
- \(\sigma_a\) = [Standard deviation](../s/standard_deviation.md) of the [asset](../a/asset.md)’s returns.

**Implications:**
A higher [Sharpe Ratio](../s/sharpe_ratio.md) indicates better [risk](../r/risk.md)-adjusted returns, suggesting that the strategy generates higher returns for a given level of [risk](../r/risk.md).

#### 4. **Sortino Ratio**
The [Sortino Ratio](../s/sortino_ratio.md) is a variation of the [Sharpe Ratio](../s/sharpe_ratio.md) that only considers [downside risk](../d/downside_risk.md) (i.e., returns falling below a certain threshold, typically a [risk](../r/risk.md)-free rate).

**Formula:**
<!-- formula-chart: sample-performance-ratios -->
\[ \operatorname{Sortino}=\frac{\overline R_p-T}{\sqrt{\frac1n\sum_{t=1}^n\min(0,R_{p,t}-T)^2}} \]

{% include formula_chart.html id="sample-performance-ratios" %}
Where:
- \(R_a\) = [Return](../r/return.md) of the [asset](../a/asset.md),
- \(R_f\) = [Risk](../r/risk.md)-free rate,
- \(\sigma_d\) = [Standard deviation](../s/standard_deviation.md) of downside returns.

**Implications:**
A higher [Sortino Ratio](../s/sortino_ratio.md) suggests that the strategy has better [risk](../r/risk.md)-adjusted returns with a focus on downside protection.

#### 5. **Treynor Ratio**
The [Treynor Ratio](../t/treynor_ratio.md) measures returns earned in excess of that which could have been earned on a [risk](../r/risk.md)-free investment per unit of [market risk](../m/market_risk.md).

**Formula:**
\[ \text{[Treynor Ratio](../t/treynor_ratio.md)} = \frac{R_a - R_f}{\[beta](../b/beta.md)} \]
Where:
- \(R_a\) = [Return](../r/return.md) of the [asset](../a/asset.md),
- \(R_f\) = [Risk](../r/risk.md)-free rate,
- \(\[beta](../b/beta.md)\) = [Beta](../b/beta.md) of the [asset](../a/asset.md).

**Implications:**
A higher [Treynor Ratio](../t/treynor_ratio.md) indicates a more favorable [risk-adjusted return](../r/risk-adjusted_return.md) given the [market risk](../m/market_risk.md) taken on.

#### 6. **Information Ratio**
The [Information Ratio](../i/information_ratio.md) compares the returns of a strategy to its [benchmark](../b/benchmark.md) [index](../i/index_instrument.md) by considering the relative performance per unit of [tracking error](../t/tracking_error.md).

**Formula:**
<!-- formula-chart: paired-active-returns -->
\[ \mathrm{IR}=\frac{\overline a}{s_a},\qquad a_t=R_{p,t}-R_{b,t} \]

The active return is the difference between portfolio and benchmark returns in the same period. Tracking error is the sample standard deviation of those differences.

{% include formula_chart.html id="paired-active-returns" %}
Where:
- \(R_a\) = [Return](../r/return.md) of the [asset](../a/asset.md),
- \(R_b\) = [Return](../r/return.md) of the [benchmark](../b/benchmark.md),
- \(\sigma_{a-b}\) = [Standard deviation](../s/standard_deviation.md) of the [return](../r/return.md) difference between the [asset](../a/asset.md) and the [benchmark](../b/benchmark.md) ([tracking error](../t/tracking_error.md)).

**Implications:**
A higher [Information Ratio](../i/information_ratio.md) suggests that the strategy has consistently outperformed the [benchmark](../b/benchmark.md) relative to the [risk](../r/risk.md) taken.

#### 7. **Jensen’s Alpha**
Jensen’s [Alpha](../a/alpha.md) measures the [risk](../r/risk.md)-adjusted performance of a portfolio relative to the expected [market](../m/market.md) [return](../r/return.md) based on the [Capital Asset](../c/capital_asset.md) Pricing Model (CAPM).

**Formula:**
\[ \text{Jensen's Alpha} = R_a - [R_f + \beta\cdot (R_m - R_f)] \]
Where:
- \(R_a\) = [Return](../r/return.md) of the [asset](../a/asset.md),
- \(R_f\) = [Risk](../r/risk.md)-free rate,
- \(\[beta](../b/beta.md)\) = [Beta](../b/beta.md) of the [asset](../a/asset.md),
- \(R_m\) = [Return](../r/return.md) of the [market](../m/market.md).

**Implications:**
Positive Jensen’s [Alpha](../a/alpha.md) indicates outperformance above the model predicted returns, and negative indicates underperformance.

#### 8. **Tracking Error**
[Tracking Error](../t/tracking_error.md) quantifies the deviation between the returns of a portfolio and its [benchmark](../b/benchmark.md).

**Formula:**
<!-- formula-chart: RollingTrackingError -->
\[ s_a=\sqrt{\frac{1}{n-1}\sum_{t=1}^n(a_t-\overline a)^2},\qquad a_t=R_{p,t}-R_{b,t} \]

{% include indicator_chart.html id="RollingTrackingError" %}
Where:
- \(R_{a,i}\) = [Return](../r/return.md) of the [asset](../a/asset.md) at time \(i\),
- \(R_{b,i}\) = [Return](../r/return.md) of the [benchmark](../b/benchmark.md) at time \(i\),
- \(N\) = Number of observations.

**Implications:**
Lower [tracking error](../t/tracking_error.md) indicates that the portfolio closely follows the [benchmark](../b/benchmark.md), while a higher [tracking error](../t/tracking_error.md) suggests higher deviation.

#### 9. **Maximum Drawdown**
Maximum [Drawdown](../d/drawdown.md) represents the maximum observed loss from a peak to a [trough](../t/trough.md) of a portfolio, before a new peak is achieved.

**Formula:**
\[ \text{Maximum [Drawdown](../d/drawdown.md)} = \frac{[Trough](../t/trough.md) [Value](../v/value.md) - Peak [Value](../v/value.md)}{Peak [Value](../v/value.md)} \]

**Implications:**
Smaller maximum [drawdown](../d/drawdown.md) indicates better performance in terms of managing losses.

#### 10. **Calmar Ratio**
The Calmar Ratio evaluates the performance of a [trading strategy](../t/trading_strategy.md) by comparing the average annual compounded [rate of return](../r/rate_of_return.md) to its maximum [drawdown](../d/drawdown.md).

**Formula:**
\[ \text{Calmar Ratio} = \frac{CAGR}{\text{Maximum [Drawdown](../d/drawdown.md)}} \]
Where:
- \(CAGR\) = Compound Annual Growth Rate.

**Implications:**
Higher Calmar Ratio indicates higher returns relative to the [risk](../r/risk.md) of drawdowns.

#### 11. **Up/Down Capture Ratio**
These ratios measure how well a strategy performs in up and down markets compared to a [benchmark](../b/benchmark.md).

**Formula (Up Capture Ratio):**
<!-- formula-chart: market-capture-ratios -->
\[ C_\uparrow=\frac{\overline{R}_{p,B_+}}{\overline{R}_{b,B_+}},\qquad B_+=\{t:R_{b,t}>0\} \]
Where:
- \(R_{a,i}\) = [Return](../r/return.md) of the [asset](../a/asset.md) at time \(i\),
- \(R_{m,i}\) = [Return](../r/return.md) of the [market](../m/market.md) at time \(i\),

**Formula (Down Capture Ratio):**
<!-- formula-chart: market-capture-ratios -->
\[ C_\downarrow=\frac{\overline{R}_{p,B_-}}{\overline{R}_{b,B_-}},\qquad B_-=\{t:R_{b,t}<0\} \]

Use the same averaging convention for both return series. The example can switch between arithmetic and geometric means. Multiply the ratio by 100 to express it as a percentage.

{% include formula_chart.html id="market-capture-ratios" inputs='{"captureMethod":"captureArithmetic"}' %}

**Implications:**
Up Capture Ratio greater than 100% indicates the strategy outperformed during [market](../m/market.md) upswings, while a Down Capture Ratio less than 100% indicates better performance during [market](../m/market.md) downturns.

### Summary

Relative [performance metrics](../p/performance_metrics.md) are indispensable tools in [algorithmic trading](../a/algorithmic_trading.md) for evaluating and comparing the effectiveness of [trading strategies](../t/trading_strategies.md) in relation to predefined benchmarks or indices. Utilizing these metrics allows traders and investors to make informed, data-driven decisions, optimize their portfolios, and manage risks effectively. Consequently, mastering these metrics can contribute significantly to achieving long-term investment success.

For further information, services, and advanced tools about [performance metrics](../p/performance_metrics.md), refer to companies like Bloomberg and Morningstar.