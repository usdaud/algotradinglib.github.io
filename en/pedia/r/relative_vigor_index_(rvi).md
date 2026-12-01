# Relative Vigor Index (RVI)

The Relative Vigor [Index](../i/index_instrument.md) (RVI) is a [momentum](../m/momentum.md) [oscillator](../o/oscillator.md) that measures the conviction of a recent price move and the likelihood that it [will](../w/will.md) continue. The RVI is predicated on the premise that prices tend to close higher during an [uptrend](../u/uptrend.md) and lower during a [downtrend](../d/downtrend.md). Similar in construction to the [Stochastic Oscillator](../s/stochastic_oscillator.md) and [Relative Strength](../r/relative_strength.md) [Index](../i/index_instrument.md) (RSI), the RVI is a more complex calculation that emphasizes "vigor" or enthusiasm and uses a smoothed normalized method. By comparing the closing price of a [security](../s/security.md) to its trading [range](../r/range.md), it offers insights into the [underlying](../u/underlying.md) strength or weakness of a [trend](../t/trend.md).

{% include indicator_chart.html id="RelativeVigorIndex" %}

## Calculation

Let \(O_t,H_t,L_t,C_t\) be the open, high, low and close. Apply the same symmetric four-candle weighting to the candle body and range.

<!-- formula-chart: RelativeVigorIndex -->

\[ W_t(x)=\frac{x_t+2x_{t-1}+2x_{t-2}+x_{t-3}}{6} \]

Average the smoothed bodies and ranges separately over \(n\) candles, then divide. The chart starts at \(n=10\). Windows with zero average range have no defined RVI.

<!-- formula-chart: RelativeVigorIndex -->

\[ \mathrm{RVI}_t=\frac{\sum_{i=0}^{n-1}W_{t-i}(C-O)}{\sum_{i=0}^{n-1}W_{t-i}(H-L)} \]

The signal line applies the same four-candle weighting to RVI itself.

<!-- formula-chart: RelativeVigorIndex -->

\[ \mathrm{Signal}_t=W_t(\mathrm{RVI}) \]

## Interpretation

The main interpretation principle of the Relative Vigor [Index](../i/index_instrument.md) is to look for crossovers between the RVI line and the signal line:

- **Bullish Signal:** An RVI cross above the signal line can indicate a buy signal, suggesting the potential for an upward [trend](../t/trend.md).
- **Bearish Signal:** Conversely, an RVI cross below the signal line can signal selling opportunities, hinting at potential downward movement.

Additionally, when the RVI crosses above zero, it implies bullish [momentum](../m/momentum.md), while a cross below zero indicates bearish [momentum](../m/momentum.md). Many traders also look for divergences between the RVI and the price, which can be a powerful signal of [trend](../t/trend.md) reversals.

## Practical Uses

1. **[Trend](../t/trend.md) Confirmation:**
 Traders often use the Relative Vigor [Index](../i/index_instrument.md) to confirm the direction of the [market](../m/market.md) [trend](../t/trend.md). When the RVI aligns with the price [trend](../t/trend.md), it adds credence to the ongoing [market](../m/market.md) movement.

2. **[Divergence](../d/divergence.md) Analysis:**
 [Divergence](../d/divergence.md) occurs when the price moves in one direction while the RVI moves in another. [Bullish divergence](../b/bullish_divergence.md) happens when prices make lower lows, but the RVI makes higher lows. Conversely, [bearish divergence](../b/bearish_divergence.md) occurs when prices make higher highs, but the RVI makes lower highs.

3. **Entry and Exit Points:**
 The RVI can help pinpoint optimal entry and exit points by signaling potential shifts in [market](../m/market.md) direction based on the crossings above or below the zero line and signal line.

4. **Filter for Other Indicators:**
 The Relative Vigor [Index](../i/index_instrument.md) can be used alongside other [technical analysis](../t/technical_analysis.md) indicators to filter out [false signals](../f/false_signals_in_trading.md) and enhance trading accuracy.

## Limitations

While RVI can be a useful tool in [technical analysis](../t/technical_analysis.md), it also has some limitations:

- **[Lagging Indicator](../l/lagging_indicator.md):** As with many oscillators, RVI is a [lagging indicator](../l/lagging_indicator.md) and may sometimes provide delayed signals.
- **[False Signals](../f/false_signals_in_trading.md):** In volatile markets, the [indicator](../i/indicator.md) might generate [false signals](../f/false_signals_in_trading.md), leading to potential trading losses.
- **Complexity:** The RVI’s calculation is more complex than other simpler [momentum indicators](../m/momentum_indicators.md), which might be overwhelming for novice traders.

## Example

Here is a practical implementation of RVI in Python using the `pandas` and `numpy` libraries:

~~~python
import pandas as pd

def weighted_four(series):
    return (series + 2 * series.shift(1) + 2 * series.shift(2) + series.shift(3)) / 6

def relative_vigor_index(candles, period=10):
    body = weighted_four(candles['Close'] - candles['Open'])
    span = weighted_four(candles['High'] - candles['Low'])
    average_range = span.rolling(period).mean()
    rvi = body.rolling(period).mean() / average_range.where(average_range > 0)
    return pd.DataFrame({'RVI': rvi, 'Signal': weighted_four(rvi)})

candles = pd.DataFrame({
    'Open': [10, 11, 10, 12, 11, 10, 11, 12],
    'High': [12, 13, 12, 13, 13, 12, 13, 14],
    'Low': [9, 10, 9, 10, 9, 9, 10, 11],
    'Close': [11, 12, 11, 11, 10, 11, 12, 13],
})
print(relative_vigor_index(candles, period=2).dropna())
~~~

## Application in Algorithmic Trading

In [algorithmic trading](../a/algorithmic_trading.md), the implementation of the Relative Vigor [Index](../i/index_instrument.md) can be automated to create [trading strategies](../t/trading_strategies.md) and signals. For instance, using `Zipline`, a Pythonic [algorithmic trading](../a/algorithmic_trading.md) library, you could create a strategy that buys or sells assets based on RVI signals.

Given the complex nature of RVI, its integration within an [algorithmic trading](../a/algorithmic_trading.md) strategy often includes [backtesting](../b/backtesting.md) to validate its efficacy under different [market](../m/market.md) conditions. This can help in adjusting the parameters for optimal performance.

## Conclusion

The Relative Vigor [Index](../i/index_instrument.md) (RVI) is a valuable addition to the toolkit of both manual and algorithmic traders. By emphasizing the closing price relative to the trading [range](../r/range.md), it provides unique insights into [market](../m/market.md) [momentum](../m/momentum.md) and potential future price movements. However, as with all [technical indicators](../t/technical_indicator.md), it's crucial to use RVI in conjunction with other tools and analyses to enhance decision-making accuracy.