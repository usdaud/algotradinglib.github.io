# Sharpe Ratio Calculation

The [Sharpe Ratio](../s/sharpe_ratio.md), named after Nobel laureate [William F. Sharpe](../w/william_f._sharpe.md), is a measure that helps investors and portfolio managers understand the [return](../r/return.md) of an investment compared to its [risk](../r/risk.md). It serves to analyze the [risk-adjusted return](../r/risk-adjusted_return.md) or to [benchmark](../b/benchmark.md) the performance of different [asset](../a/asset.md) classes or investment strategies.

## Definition

Subtract the benchmark return from each corresponding portfolio return. Divide the mean of these differences by their standard deviation.

`Sharpe ratio = mean(R_portfolio − R_benchmark) / stdDev(R_portfolio − R_benchmark)`

The calculator takes a representative portfolio return and benchmark return for the same period, along with the standard deviation of the difference for that period. A risk-free asset can serve as the benchmark.

{% include formula_chart.html id="sharpe" %}

## Components of the Sharpe Ratio

### Expected Portfolio Return (\(E[R_p]\))

The [expected return](../e/expected_return.md) of the portfolio (\(E[R_p]\)) represents the [average return](../a/average_return.md) the portfolio is anticipated to generate over a specific period.

### Risk-Free Rate (\(R_f\))

The [risk](../r/risk.md)-free rate (\(R_f\)) is often proxied by the [return](../r/return.md) on short-term government securities, such as [U.S. Treasury](../u/u.s._treasury.md) bills. It represents the [return](../r/return.md) expected from an investment with zero [risk](../r/risk.md), serving as a [baseline](../b/baseline.md) for measuring [risk](../r/risk.md)-adjusted performance.

### Excess Return (\( E[R_p - R_f] \))

The [excess return](../e/excess_return.md) is the difference between the expected portfolio [return](../r/return.md) and the [risk](../r/risk.md)-free rate. It represents additional returns generated over an investment period after [accounting](../a/accounting.md) for the [risk](../r/risk.md)-free rate.

### Standard Deviation of Portfolio's Excess Return (\( \sigma_p \))

The [standard deviation](../s/standard_deviation.md) of a portfolio’s [excess return](../e/excess_return.md) (\( \sigma_p \)) quantifies the [volatility](../v/volatility.md) of the returns. A higher [standard deviation](../s/standard_deviation.md) indicates greater [risk](../r/risk.md) as the returns fluctuate widely from the mean [return](../r/return.md).

## Steps to Calculate the Sharpe Ratio

For \(n\) periods with observed returns \(R_i\), subtract a risk-free rate \(r_f\) expressed in the same period units. With a constant \(r_f\), the standard deviations of \(R_i\) and \(d_i=R_i-r_f\) are equal.

<!-- formula-chart: sample-performance-ratios -->

\[ \bar R=\frac{1}{n}\sum_{i=1}^n R_i,\qquad d_i=R_i-r_f \]

<!-- formula-chart: sample-performance-ratios -->

\[ \bar d=\frac1n\sum_{i=1}^n d_i,\qquad s_d=\sqrt{\frac1{n-1}\sum_{i=1}^n(d_i-\bar d)^2} \]

<!-- formula-chart: sample-performance-ratios -->

\[ S=\bar d/s_d \]

### Twelve monthly returns

The monthly returns in percent are 1.2, 0.8, 1.5, −0.5, 0.6, 1.3, 1.1, −0.2, 1.4, 0.9, 1.0, and 1.7. For an effective annual risk-free rate of 2%, the effective monthly rate is calculated by compounding.

\[ r_f=(1+r_a)^{1/12}-1=(1+0.02)^{1/12}-1\approx0.16516\% \]

The sample mean return is 0.9%. The mean excess return is approximately 0.73484%, and the sample standard deviation is approximately 0.66195%. The ratio is at monthly frequency.

<!-- formula-chart: sample-performance-ratios -->

\[ S\approx\frac{0.73484}{0.66195}\approx1.1101 \]

{% include formula_chart.html id="sample-performance-ratios" %}

### Sharpe ratio on BTC/USD

For each daily candle \(t\), compute the same ratio over the selected window of observed daily returns. Each point is placed on the last candle of its window.

<!-- formula-chart: RollingSharpeRatio -->

\[ S_t=\frac{\overline{d}_{t,n}}{s_{d,t,n}} \]

{% include indicator_chart.html id="RollingSharpeRatio" %}

## Sharpe Ratio in Algorithmic Trading

In [algorithmic trading](../a/algorithmic_trading.md), system inefficiencies are captured by algorithms that execute trades to [capitalize](../c/capitalize.md) on slight price differences. Effective algorithms should aim for a high [Sharpe Ratio](../s/sharpe_ratio.md) by achieving significant returns with minimal [risk](../r/risk.md). This is often done using techniques such as:
- **[Backtesting](../b/backtesting.md):** Calculating Sharpe Ratios on historical data to gauge expected performance.
- **[Risk Management](../r/risk_management.md):** Adjusting position sizes, stop losses, and other [risk](../r/risk.md) parameters to minimize portfolio [volatility](../v/volatility.md).

## Limitations of Sharpe Ratio

### Distribution shape

Mean and standard deviation can be computed for asymmetric returns. Portfolios with the same Sharpe ratio can have different tail losses.

### Risk-Free Rate Consistency

Choosing an appropriate [risk](../r/risk.md)-free rate is critical. Mismatches between the [investment horizon](../i/investment_horizon.md) and the [risk](../r/risk.md)-free instrument’s [maturity](../m/maturity.md) can distort the [Sharpe Ratio](../s/sharpe_ratio.md) measurement.

### Time Variation

The [Sharpe Ratio](../s/sharpe_ratio.md) might not be consistent over different periods. A strategy yielding a high [Sharpe Ratio](../s/sharpe_ratio.md) in a [bull market](../b/bull_market.md) may falter in a [bear market](../b/bear_market.md) or vice versa.

## Case Studies

### Renaissance Technologies

Renaissance Technologies boasts some of the highest Sharpe Ratios in the [industry](../i/industry.md), largely due to their Medallion [Fund](../f/fund.md). The [fund](../f/fund.md) leverages advanced [mathematical models](../m/mathematical_models_in_trading.md) to [trade](../t/trade.md) equities, [derivatives](../d/derivatives.md), and other financial instruments.

- **Renaissance Technologies**: RenTech

### Two Sigma

Two Sigma utilizes [machine learning](../m/machine_learning.md) and [big data](../b/big_data_in_trading.md) to develop [trading algorithms](../t/trading_algorithms.md), with their strategies often achieving considerable Sharpe Ratios over diverse timeframes and [market](../m/market.md) conditions.

- **Two Sigma**: Two Sigma

## Conclusion

Understanding and computing the [Sharpe Ratio](../s/sharpe_ratio.md) provides valuable insights into an investment's [risk-adjusted return](../r/risk-adjusted_return.md). For algorithmic traders, optimizing algorithms to achieve a higher [Sharpe Ratio](../s/sharpe_ratio.md) can enhance the robustness and profitability of [trading strategies](../t/trading_strategies.md). Nonetheless, investors should be mindful of its limitations and consider complementing the [Sharpe Ratio](../s/sharpe_ratio.md) with other metrics to achieve a comprehensive assessment of performance.
