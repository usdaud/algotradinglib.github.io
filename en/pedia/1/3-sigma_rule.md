# 3-Sigma Rule

The 3-Sigma Rule, also commonly known as the [empirical rule](../e/empirical_rule.md), is a statistical concept that is fundamental in the realm of [quality control](../q/quality_control.md), process management, and, significantly, in [algorithmic trading](../a/algorithmic_trading.md). The rule states that for a [normal distribution](../n/normal_distribution_in_trading.md), almost all data [will](../w/will.md) fall within three standard deviations (σ) of the mean (µ). Specifically, it posits that:

- About 68% of data points lie within one [standard deviation](../s/standard_deviation.md) from the mean.
- Approximately 95% of data points lie within two standard deviations from the mean.
- Nearly 99.7% of data points lie within three standard deviations from the mean.

### Application in Algorithmic Trading

#### Risk Management
The 3-Sigma Rule is instrumental in [risk management](../r/risk_management.md) for [algorithmic trading](../a/algorithmic_trading.md). By understanding the [distribution](../d/distribution.md) of returns, traders can set [stop-loss orders](../s/stop-loss_orders.md) or take-[profit](../p/profit.md) levels that consider the probability of extreme events. For instance, a [trader](../t/trader.md) may decide to exit a [trade](../t/trade.md) if the price moves outside the three sigma [range](../r/range.md), which is statistically unlikely, indicating that the [market](../m/market.md) may be behaving atypically.

#### Volatility Analysis
In [algorithmic trading](../a/algorithmic_trading.md), [volatility](../v/volatility.md) is a critical [factor](../f/factor.md). The 3-Sigma Rule helps in measuring and analyzing [market](../m/market.md) [volatility](../v/volatility.md). By calculating the [standard deviation](../s/standard_deviation.md) of [asset](../a/asset.md) prices, traders can determine the expected [range](../r/range.md) of price movements and thus gauge the [market](../m/market.md)’s [volatility](../v/volatility.md). Knowing that about 95% of price movements fall within two standard deviations provides traders with a probabilistic understanding of [market](../m/market.md) behavior.

#### Statistical Arbitrage
Statistical [arbitrage](../a/arbitrage.md) strategies often rely on the 3-Sigma Rule. These strategies look for statistical mispricings between related financial instruments that are expected to revert to their historical norms over time. By applying the 3-Sigma Rule, traders can identify when pairs or groups of securities deviate significantly from their typical [correlation](../c/correlation.md), signaling a potential [arbitrage](../a/arbitrage.md) opportunity.

#### Backtesting
[Algorithmic trading](../a/algorithmic_trading.md) strategies are typically backtested over historical data to determine their efficacy. The 3-Sigma Rule is integral in this process as it helps in setting realistic thresholds and identifying outliers. By applying the rule, traders can filter [noise](../n/noise.md) from meaningful signals, ensuring that the strategy performs well not just in ideal conditions but also in times of [market](../m/market.md) stress.

#### Position Sizing
Proper [position sizing](../p/position_sizing.md) is crucial to managing [risk](../r/risk.md) and ensuring the longevity of an [algorithmic trading](../a/algorithmic_trading.md) strategy. The 3-Sigma Rule aids in this respect by [offering](../o/offering.md) a quantitative measure of an [asset](../a/asset.md)’s [risk](../r/risk.md) ([volatility](../v/volatility.md)). By understanding the [standard deviation](../s/standard_deviation.md) of [asset](../a/asset.md) returns, traders can size their positions in a way that minimizes the likelihood of catastrophic losses.

### Calculation and Interpretation

For a normal distribution with known \(\mu\) and \(\sigma\), the model probability within three standard deviations is about 99.73%.

<!-- formula-chart: normal-sigma-range -->

\[ P(\mu-3\sigma\le X\le\mu+3\sigma)=2\Phi(3)-1\approx99.73\% \]

{% include formula_chart.html id="normal-sigma-range" inputs='{"distributionCenter":0,"distributionSpread":1,"sigmaDistance":3}' %}

The sample interval uses the mean of the observed returns and the standard deviation with denominator \(n-1\).

<!-- formula-chart: sample-sigma-range -->

\[ \bar r=\frac{1}{n}\sum_{i=1}^{n}r_i \]

<!-- formula-chart: sample-sigma-range -->

\[ s=\sqrt{\frac{1}{n-1}\sum_{i=1}^{n}(r_i-\bar r)^2} \]

<!-- formula-chart: sample-sigma-range -->

\[ [\bar r-k s,\,\bar r+k s],\qquad k=3 \]

{% include formula_chart.html id="sample-sigma-range" %}

On historical BTC/USD data, the range for day \(t\) is computed from the \(n\) preceding consecutive daily returns.

<!-- formula-chart: RollingReturnSigmaBands -->

\[ [\bar r_{t-1}-k s_{t-1},\,\bar r_{t-1}+k s_{t-1}] \]

{% include indicator_chart.html id="RollingReturnSigmaBands" %}

### Python example

~~~python
import numpy as np

returns = np.array([0.001, 0.002, -0.003, 0.004, -0.002, 0.0015, -0.0015, 0.0025, -0.0035, 0.002])
center = np.mean(returns)
deviation = np.std(returns, ddof=1)
lower, upper = center - 3 * deviation, center + 3 * deviation

print('Sample mean', center)
print('Sample standard deviation', deviation)
print('Three-standard-deviation range', (lower, upper))
~~~

### Criticisms and Limitations

#### Assumption of Normality
The primary limitation of the 3-Sigma Rule is its reliance on the assumption that the [underlying](../u/underlying.md) data follows a [normal distribution](../n/normal_distribution_in_trading.md). In [financial markets](../f/financial_market.md), [asset](../a/asset.md) returns often exhibit fat tails and [skewness](../s/skewness.md), meaning the [normal distribution](../n/normal_distribution_in_trading.md) is not always an accurate model.

#### Extreme Events
Extreme [market](../m/market.md) movements, often termed as "[black swan](../b/black_swan.md)" events, fall outside the 3-Sigma [range](../r/range.md). These events are rare but can have profound impacts, and the 3-Sigma Rule does not account for them. Traders relying solely on this rule may find themselves unprepared for such anomalies.

### Conclusion
Despite its limitations, the 3-Sigma Rule is a valuable statistical tool in the arsenal of algorithmic traders. It offers a quantitative framework for understanding [market](../m/market.md) behavior, managing [risk](../r/risk.md), and developing [robust](../r/robust.md) [trading strategies](../t/trading_strategies.md). By incorporating the 3-Sigma Rule into their methodologies, traders can make more informed decisions and enhance the probability of long-term success.

For more on [algorithmic trading](../a/algorithmic_trading.md) and [risk management](../r/risk_management.md) solutions, you can visit Algorithmic Trading Group.
