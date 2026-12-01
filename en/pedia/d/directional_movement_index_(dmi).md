# Directional Movement Index (DMI)

The Directional Movement [Index](../i/index_instrument.md) (DMI) is a technical [indicator](../i/indicator.md) developed by J. Welles Wilder as part of his book "New Concepts in Technical [Trading Systems](../t/trading_systems.md)," published in 1978. The DMI assesses the strength of a price [trend](../t/trend.md) and helps traders distinguish between trending and non-trending conditions. It serves as a tool for both [trend](../t/trend.md)-following and filtering out [market](../m/market.md) [noise](../n/noise.md), thus aiding in more informed decision-making in [financial markets](../f/financial_market.md).

### Components of DMI

The DMI consists of three main components:
1. **Plus Directional [Indicator](../i/indicator.md) (+DI):** This [indicator](../i/indicator.md) measures upward movement or the strength of positive price changes. It captures the largest part of daily high movements over a specified period.
2. **Minus Directional [Indicator](../i/indicator.md) (-DI):** This element captures downward price movements and shows the strength of negative price changes, considering the largest part of daily low movements over a specified period.
3. **[Average Directional Index](../a/average_directional_index_(adx).md) (ADX):** This component specifies the overall strength of the [trend](../t/trend.md), regardless of its direction. The ADX is derived from the smoothed averages of the difference between +DI and -DI.

### Calculating DMI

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

### Interpreting DMI

#### Trend Strength

The ADX [value](../v/value.md) represents the overall [trend](../t/trend.md) strength on a scale from 0 to 100:
- **0-20:** Weak [trend](../t/trend.md) or [market](../m/market.md) is likely moving sideways.
- **20-40:** Building or moderately strong [trend](../t/trend.md).
- **40-60:** Strong [trend](../t/trend.md).
- **60-100:** Very strong [trend](../t/trend.md).

#### Directional Indicators

- When **+DI is above -DI**, it indicates an upward [trend](../t/trend.md).
- When **-DI is above +DI**, it suggests a downward [trend](../t/trend.md).

#### Crossovers

Crossover points between +DI and -DI are particularly significant:
- A **bullish crossover** occurs when +DI crosses above -DI, suggesting a potential buying signal.
- A **bearish crossover** occurs when -DI crosses above +DI, signaling a potential selling opportunity.

### DMI in Algorithmic Trading

[Algorithmic trading](../a/algorithmic_trading.md) systems often incorporate DMI as part of complex [trading algorithms](../t/trading_algorithms.md). DMI offers clear quantitative criteria, enabling [trading systems](../t/trading_systems.md) to automatically generate buy or sell signals. By integrating DMI with other indicators like Moving Average Convergence [Divergence](../d/divergence.md) (MACD), [Relative Strength](../r/relative_strength.md) [Index](../i/index_instrument.md) (RSI), or [Bollinger Bands](../b/bollinger_bands.md), algorithms can enhance decision-making accuracy and potentially improve profitability.

Here are a couple of use cases of the Directional Movement [Index](../i/index_instrument.md) in [algorithmic trading](../a/algorithmic_trading.md):

#### Use Case 1: Trend Following Systems

A [trend](../t/trend.md)-following algo might use ADX to confirm the existence of a [trend](../t/trend.md). The system might:
- Enter long positions when ADX exceeds a threshold (e.g., 25) and +DI is above -DI.
- Enter short positions when ADX exceeds the threshold, but -DI is above +DI.
- Exit positions when the ADX falls below a certain [value](../v/value.md) (indicating weakening [trend](../t/trend.md) strength).

#### Use Case 2: Range-Bound Market Filtering

Another use case is a [range](../r/range.md)-bound or sideways [market](../m/market.md) filtering:
- If ADX drops below a certain threshold (e.g., 20), the algo may avoid opening new directional trades as this indicates less likelihood of [trend](../t/trend.md) formation.
- This filter can also be applied to [trend](../t/trend.md)-following strategies to avoid losses during non-trending periods.

### Popular Algorithmic Trading Providers

Several [algorithmic trading](../a/algorithmic_trading.md) platforms and providers incorporate DMI in their strategies. Some notable ones include:

- **[QuantConnect](../q/quantconnect.md)**: A cloud-based [algorithmic trading](../a/algorithmic_trading.md) platform QuantConnect
- **[AlgoTrader](../a/algotrader.md)**: An institutional multi-[asset](../a/asset.md) [algorithmic trading](../a/algorithmic_trading.md) software AlgoTrader
- **Quantopian (Defunct)**: This platform ceased operations in November 2020. Its open-source library Zipline continues as zipline-reloaded, maintained by the community for educational and backtesting purposes

### Conclusion

The Directional Movement [Index](../i/index_instrument.md) (DMI) is a powerful tool in the arsenal of both manual and algorithmic traders. Its ability to quantify [trend](../t/trend.md) strength and deliver clear buy and sell signals makes it invaluable for crafting sophisticated [trading strategies](../t/trading_strategies.md). When used in conjunction with other [technical indicators](../t/technical_indicators.md), DMI offers enriched insights and [robust](../r/robust.md) trading opportunities, further emphasizing its enduring significance in the world of [financial markets](../f/financial_market.md).
