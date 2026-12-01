# Wilder's DMI (ADX)

Wilder's Directional Movement [Index](../i/index_instrument.md) (DMI), often known simply as ADX ([Average Directional Index](../a/average_directional_index_(adx).md)), is a [technical analysis](../t/technical_analysis.md) [indicator](../i/indicator.md) designed by J. Welles Wilder. It is primarily used to quantify the strength of a [trend](../t/trend.md) in a financial [market](../m/market.md), be it an upward (bullish) or downward (bearish) [trend](../t/trend.md). Traders and analysts use ADX extensively because of its ability to reflect the dynamism or stability of trading patterns in diverse financial instruments, including [stocks](../s/stock.md), commodities, forex, and more.

The ADX forms part of a comprehensive set of indicators introduced by Wilder in his seminal book, "New Concepts in Technical [Trading Systems](../t/trading_systems.md)," published in 1978. Besides ADX, Wilder also introduced the [Relative Strength](../r/relative_strength.md) [Index](../i/index_instrument.md) (RSI), [Parabolic SAR](../p/parabolic_sar.md), and more, which have become indispensable tools in modern [technical analysis](../t/technical_analysis.md).

## Components of the DMI

The Directional Movement [Index](../i/index_instrument.md) is comprised of three lines:

1. **Plus Directional [Indicator](../i/indicator.md) (+DI)** - Represents positive directional movement.
2. **Minus Directional [Indicator](../i/indicator.md) (-DI)** - Represents negative directional movement.
3. **[Average Directional Index](../a/average_directional_index_(adx).md) (ADX)** - Represents the strength of the [trend](../t/trend.md), regardless of the direction.

### Calculating the DI Lines

Let \(H_t\), \(L_t\), and \(C_t\) denote each candle’s high, low, and close. Calculate true range and the upward and downward changes for candles with a previous close.

<!-- formula-chart: DirectionalIndex -->

\[
\begin{aligned}
\mathrm{TR}_t &= \max(H_t-L_t,\lvert H_t-C_{t-1}\rvert,\lvert L_t-C_{t-1}\rvert) \\
u_t &= H_t-H_{t-1} \\
d_t &= L_{t-1}-L_t
\end{aligned}
\]

Only the larger positive change contributes to directional movement. If the changes are equal, both components are zero.

<!-- formula-chart: DirectionalIndex -->

\[
\mathrm{DM}^+_t=\begin{cases}u_t&u_t>\max(0,d_t)\\0&\text{otherwise}\end{cases},
\qquad
\mathrm{DM}^-_t=\begin{cases}d_t&d_t>\max(0,u_t)\\0&\text{otherwise}\end{cases}
\]

Apply Wilder’s smoothing to each of \(X=\mathrm{TR},\mathrm{DM}^+,\mathrm{DM}^-\). Start with the sum of the first \(n-1\) values and apply the recurrence from the \(n\)-th value. The usual period is 14 candles.

<!-- formula-chart: DirectionalIndex -->

\[
S_t(X)=S_{t-1}(X)-\frac{S_{t-1}(X)}{n}+X_t
\]

Divide each smoothed directional movement by the smoothed true range to obtain \(\mathrm{DI}^+\) and \(\mathrm{DI}^-\). If the smoothed range is zero, both indices are set to zero.

<!-- formula-chart: DirectionalIndex -->

\[
\mathrm{DI}^+_t=100\cdot\frac{S_t(\mathrm{DM}^+)}{S_t(\mathrm{TR})},
\qquad
\mathrm{DI}^-_t=100\cdot\frac{S_t(\mathrm{DM}^-)}{S_t(\mathrm{TR})}
\]

Compute DX from the two dimensionless indices. When their sum is zero, carry forward the previous DX, starting at zero.

<!-- formula-chart: AverageDirectionalIndex -->

\[
\mathrm{DX}_t=100\cdot\frac{\lvert\mathrm{DI}^+_t-\mathrm{DI}^-_t\rvert}{\mathrm{DI}^+_t+\mathrm{DI}^-_t}
\]

The first ADX is the average of the first \(n\) DX values. Update it using Wilder’s smoothing for each subsequent value. [TA-Lib ADX formula](https://ta-lib.org/functions/adx.html)

<!-- formula-chart: AverageDirectionalIndex -->

\[
\mathrm{ADX}_t=\frac{(n-1)\cdot\mathrm{ADX}_{t-1}+\mathrm{DX}_t}{n}
\]

{% include indicator_chart.html id="DirectionalIndex" %}

{% include indicator_chart.html id="AverageDirectionalIndex" %}

## Interpreting ADX Values

The ADX values generally [range](../r/range.md) from 0 to 100 but rarely exceed 60. These values provide insight into the strength of a [trend](../t/trend.md):

- **0-20**: A weak or non-existent [trend](../t/trend.md).
- **20-40**: An emerging or moderate [trend](../t/trend.md).
- **40-60**: A strong [trend](../t/trend.md).
- **60-100**: An extremely strong [trend](../t/trend.md).

Importantly, ADX does not indicate the direction of the [trend](../t/trend.md), only its strength. For instance, an ADX above 40 could indicate either a strong upward or downward [trend](../t/trend.md).

## Practical Applications of ADX

### Identifying Trends

One of the primary uses of ADX is to determine whether a [market](../m/market.md) is trending or ranging. When ADX is above 20, it suggests that the [market](../m/market.md) is trending, and thus, [trend](../t/trend.md)-following strategies might be effective. Conversely, an ADX below 20 implies a ranging [market](../m/market.md) where mean-reversion strategies may be more suitable.

### Momentum Confirmation

Traders often use ADX to confirm [momentum](../m/momentum.md). For example, if a stock breaks out of a [consolidation](../c/consolidation.md) phase with ADX rising above 20, it suggests that the [breakout](../b/breakout.md) is backed by strong [momentum](../m/momentum.md), increasing the probability of a sustained move.

### Divergence Analysis

Although less common, ADX can also be used in conjunction with +DI and -DI lines for [divergence](../d/divergence.md) analysis. For instance, if prices reach new highs while ADX is declining, it may indicate that the upward [trend](../t/trend.md) is losing strength.

## Real-World Example

Let's consider a real-world application of ADX in stock trading:

Suppose a [trader](../t/trader.md) is monitoring the stock of Tesla, Inc.. The [trader](../t/trader.md) can add the ADX [indicator](../i/indicator.md) to their [technical analysis](../t/technical_analysis.md) chart. If the ADX line crosses above 20 while the +DI line is above the -DI line, the [trader](../t/trader.md) may interpret this as a signal to go long, expecting the stock's [uptrend](../u/uptrend.md) to continue.

Similarly, if the ADX crosses below 20, it could signal a weakening [trend](../t/trend.md), prompting the [trader](../t/trader.md) to exit their position or implement [risk management](../r/risk_management.md) strategies.

## Integration with Algorithmic Trading

In the realm of [algorithmic trading](../a/algorithmic_trading.md), ADX can be utilized in developing automated [trading strategies](../t/trading_strategies.md). Here's how:

### Coded Strategies

By integrating ADX within [trading algorithms](../t/trading_algorithms.md), traders can automate entries and exits based on predetermined ADX thresholds. For instance, an algorithm could be programmed to initiate buy orders when the ADX rises above 20 and the +DI is greater than the -DI, and sell orders when the ADX declines below 20.

### Backtesting

Algorithms can backtest strategies that incorporate ADX to gauge their historical performance. This helps in refining the parameters and improving the strategy's robustness before deploying it in live trading.

### Optimization

Algorithmic traders often use optimized ADX parameters tailored to specific financial instruments or [market](../m/market.md) conditions. [Machine learning](../m/machine_learning.md) techniques can further enhance the adaptive nature of these strategies, allowing them to dynamically adjust to changing [market](../m/market.md) environments.

## Conclusion

Wilder's DMI (ADX) remains a cornerstone in the toolkit of technical analysts and traders worldwide. Its ability to quantitatively depict [trend](../t/trend.md) strength makes it invaluable for making informed trading decisions. Whether used in manual trading or as part of sophisticated algorithmic strategies, ADX serves as a reliable gauge of [market dynamics](../m/market_dynamics.md), contributing to more effective and profitable trading outcomes.