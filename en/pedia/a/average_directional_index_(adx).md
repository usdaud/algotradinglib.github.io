# Average Directional Index

The Average Directional [Index](../i/index_instrument.md) (ADX) is a [technical analysis](../t/technical_analysis.md) [indicator](../i/indicator.md) developed by J. Welles Wilder Jr. in 1978. It is used to quantify the strength of a [trend](../t/trend.md) in a financial [market](../m/market.md), whether the [trend](../t/trend.md) is upward or downward. The ADX is part of the Directional Movement System and is typically plotted as a single line, which helps traders to distinguish between strong and weak trends.

## Components of ADX

The ADX is calculated using the Moving Average of price [range](../r/range.md) [expansion](../e/expansion.md). The system it belongs to also involves two other indicators:

1. **Positive Directional [Index](../i/index_instrument.md) (+DI)**: Measures the presence and strength of upward movement in the [market](../m/market.md).
2. **Negative Directional [Index](../i/index_instrument.md) (-DI)**: Measures the presence and strength of downward movement in the [market](../m/market.md).

When combined, the ADX, +DI, and -DI provide a comprehensive view of [market](../m/market.md) trends and their strengths.

### Calculating the ADX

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

### Interpreting the ADX

- An **ADX [value](../v/value.md) above 25** typically indicates a strong [trend](../t/trend.md).
- An **ADX [value](../v/value.md) below 20** signals a weak [trend](../t/trend.md) or a ranging [market](../m/market.md).
- ADX values can help traders avoid [false signals](../f/false_signals_in_trading.md) by confirming the [trend](../t/trend.md) strength.

## Use Cases in Algorithmic Trading

In [algorithmic trading](../a/algorithmic_trading.md), the ADX is often used in various strategic approaches, including:

1. **[Trend Following](../t/trend_following.md)**: Algorithms can enter or exit trades based on whether the ADX indicates a strong or weak [trend](../t/trend.md).
2. **[Volatility](../v/volatility.md) Filters**: ADX values can act as filters to ensure that trades are only initiated when there is sufficient [market](../m/market.md) movement.
3. **[Risk Management](../r/risk_management.md)**: ADX can be used to adjust [position sizing](../p/position_sizing.md) according to [trend](../t/trend.md) strength to manage [risk](../r/risk.md) better.

## Limitations of ADX

While the ADX is a valuable tool, it has some limitations:

- **[Lagging Indicator](../l/lagging_indicator.md)**: Like many [trend](../t/trend.md)-following indicators, the ADX is often slow to respond to rapid [market](../m/market.md) changes.
- **No Directional Bias**: The ADX indicates [trend](../t/trend.md) strength but does not specify the direction – traders must use +DI and -DI or other indicators for directional cues.
- **Complex Calculation**: The multi-step calculation can be complex without software or algorithmic assistance.

## Implementation in Trading Algorithms

### Python Example

This example uses `numpy` and `TA-Lib`. With a period of two, the first ADX is available on the fourth candle.

```python
import numpy as np
import talib

high = np.array([1.20, 1.25, 1.30, 1.35, 1.40])
low = np.array([1.10, 1.15, 1.18, 1.20, 1.25])
close = np.array([1.15, 1.20, 1.25, 1.32, 1.35])
adx = talib.ADX(high, low, close, timeperiod=2)
print(adx[np.isfinite(adx)])
```

## Popular Tools and Platforms that Support ADX

Several financial platforms and tools support the ADX [indicator](../i/indicator.md). Notable examples include:

1. **MetaTrader**: One of the most popular trading platforms that [offer](../o/offer.md) ADX built-in indicators.
2. **[TradeStation](../t/tradestation.md)**: A comprehensive [trading platform](../t/trading_platform.md) that supports advanced [indicator](../i/indicator.md) scripting, including ADX.
3. **[TradingView](../t/tradingview.md)**: An online platform known for its powerful charting tools and extensive [indicator](../i/indicator.md) library, including ADX.

Each of these platforms provides customization features allowing traders to tweak ADX settings to fit their [trading strategies](../t/trading_strategies.md).

**MetaTrader**: MetaTrader

**[TradeStation](../t/tradestation.md)**: TradeStation

**[TradingView](../t/tradingview.md)**: TradingView

In conclusion, the Average Directional [Index](../i/index_instrument.md) (ADX) is an essential tool in the arsenal of both manual and algorithmic traders. It provides a quantitative measure of [trend](../t/trend.md) strength, helping traders make informed decisions on [market](../m/market.md) entry and exit points. While it has its limitations, when used correctly, the ADX can significantly enhance the effectiveness of a [trading strategy](../t/trading_strategy.md).
