# Sortino Ratio

The Sortino Ratio measures mean return above a chosen target per unit of downside deviation. The Sortino Ratio is a popular metric used by traders, investors, and portfolio managers in the field of [algorithmic trading](../a/algorithmic_trading.md) (algo-trading) to assess the [risk-adjusted return](../r/risk-adjusted_return.md) of an investment or [trading strategy](../t/trading_strategy.md).

### Calculation of the Sortino Ratio

For observations \(R_1,\ldots,R_n\), use the same target \(T\) in both the numerator and the downside deviation. A risk-free rate can be chosen as that target.

<!-- formula-chart: sample-performance-ratios -->

\[ D_T=\sqrt{\frac{1}{n}\sum_{i=1}^n\min(0,R_i-T)^2} \]

<!-- formula-chart: sample-performance-ratios -->

\[ S_T=\frac{\bar R-T}{D_T} \]

Returns at or above the target contribute zero squared shortfall. The denominator in the average includes all \(n\) observations. The ratio is undefined when the downside deviation is zero.

{% include formula_chart.html id="sample-performance-ratios" %}

### Sortino ratio on BTC/USD

The chart computes the ratio for each window of observed daily returns. Changing the annual target changes the corresponding daily threshold for all windows.

<!-- formula-chart: RollingSortinoRatio -->

\[ S_{T,t}=\frac{\bar R_{t,n}-T}{D_{T,t,n}} \]

{% include indicator_chart.html id="RollingSortinoRatio" %}

### Application in Algorithmic Trading

#### Performance Evaluation

The Sortino Ratio provides a more nuanced view of an algorithm's performance by focusing on [downside risk](../d/downside_risk.md). In algo-trading, strategies are often backtested over historical data to optimize and validate their effectiveness. The Sortino Ratio helps in assessing whether a strategy is generating returns that are worth the downside risks taken.

#### Strategy Comparison

When comparing [multiple](../m/multiple.md) [algorithmic trading](../a/algorithmic_trading.md) strategies, the Sortino Ratio allows for a more accurate comparison by emphasizing [risk](../r/risk.md)-adjusted returns. A higher Sortino Ratio indicates a higher [risk-adjusted return](../r/risk-adjusted_return.md), making it a preferred metric for strategy selection.

#### Risk Management

[Algorithmic trading](../a/algorithmic_trading.md) involves sophisticated [risk management](../r/risk_management.md) techniques to maintain a portfolio's [risk](../r/risk.md) at an acceptable level. By targeting [downside risk](../d/downside_risk.md), the Sortino Ratio aids in developing strategies that withhold adverse [market](../m/market.md) conditions, reducing the likelihood of significant losses.

### Advantages over the Sharpe Ratio

1. **Focus on [Downside Risk](../d/downside_risk.md)**: The [Sharpe Ratio](../s/sharpe_ratio.md) penalizes both [upside](../u/upside.md) and downside [volatility](../v/volatility.md) equally, whereas the Sortino Ratio focuses only on [downside risk](../d/downside_risk.md).
2. **Realistic Performance Evaluation**: For many investors, particularly those in [algorithmic trading](../a/algorithmic_trading.md), the primary concern is minimizing losses rather than the total [volatility](../v/volatility.md). The Sortino Ratio aligns better with this concern.
3. **Differentiation in Volatile Markets**: In highly volatile markets, the [Sharpe Ratio](../s/sharpe_ratio.md) can be misleading as it doesn't differentiate between good and bad [volatility](../v/volatility.md). The Sortino Ratio provides clearer insight in such scenarios.

### Examples of Applications

#### Quantitative Hedge Funds

[Quantitative hedge funds](../q/quantitative_hedge_funds.md), such as Renaissance Technologies, often use the Sortino Ratio to evaluate their [algorithmic trading](../a/algorithmic_trading.md) models. By focusing on [downside risk](../d/downside_risk.md), these funds aim to optimize their strategies for consistent and reliable performance.

#### Robo-Advisors

Robo-advisors like Betterment and Wealthfront implement sophisticated algorithms to manage portfolios. The Sortino Ratio is a critical measure in ensuring that these algorithms not only generate returns but also manage [risk](../r/risk.md) effectively.

### Criticisms and Limitations

1. **Assumption of Target [Return](../r/return.md)**: The selection of an appropriate target [return](../r/return.md) or minimum acceptable [return](../r/return.md) (MAR) is critical and can significantly influence the Sortino Ratio results.
2. **Dependence on Historical Data**: The Sortino Ratio relies on historical performance, which may not always be indicative of future returns, especially in rapidly changing markets.
3. **Complexity**: Compared to the [Sharpe Ratio](../s/sharpe_ratio.md), the Sortino Ratio is more complex and may not be as widely understood or used by less sophisticated investors.

### Conclusion

The Sortino Ratio is an invaluable tool in the domain of [algorithmic trading](../a/algorithmic_trading.md), providing a more refined view of [risk](../r/risk.md)-adjusted performance by focusing exclusively on [downside risk](../d/downside_risk.md). It serves not only as a metric for evaluating and comparing [trading strategies](../t/trading_strategies.md) but also as a core component of [risk management](../r/risk_management.md) frameworks in sophisticated trading environments.

For further exploration:
- Renaissance Technologies
- Betterment
- Wealthfront
