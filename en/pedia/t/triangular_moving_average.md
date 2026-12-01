# Triangular Moving Average (TMA)

The Triangular Moving Average (TMA) is a unique form of a moving average that applies a double-smoothing process to price data. This [technical analysis](../t/technical_analysis.md) tool is widely used by traders to smooth out price fluctuations and better identify trends.

{% include indicator_chart.html id="TriangularMovingAverage" %}

## Objective and Concept

The primary objective of the Triangular Moving Average is to smooth price data to identify trends over a specified period. The TMA achieves this by calculating the average of an average, thereby giving more weight to the central elements of the period under consideration. This results in a smoother curve, which can reduce the impact of short-term [volatility](../v/volatility.md) and [noise](../n/noise.md), making it easier to identify the [underlying](../u/underlying.md) [trend](../t/trend.md).

## Calculation

{% include indicator_chart.html id="sma" length="10" %}

The calculation of the Triangular Moving Average involves several steps. First, you calculate the moving average over a specified period. Then, you calculate a moving average of that moving average. Let's break this down:

1. **First-level Moving Average (FLMA):**
 The first step is to calculate a simple moving average (SMA) of the [time series](../t/time_series.md) data over a specified period, `N`. This can be denoted as:
 <!-- formula-chart: sma -->

 \[
 FLMA_t = \frac{1}{N} \sum_{i=0}^{N-1} P_{t-i}
 \]
 where \( P \) represents the price, \( t \) represents the current time period, and \( N \) represents the number of periods.

2. **Second-level Moving Average (SLMA):**
 Next, we calculate the simple moving average of the first-level moving averages over the same period. This can be expressed as:
 <!-- formula-chart: TriangularMovingAverage -->

 \[
 SLMA_t = \frac{1}{N} \sum_{i=0}^{N-1} FLMA_{t-i}
 \]

This double-smoothing process ensures that the final Triangular Moving Average curve is smoother and better represents the overall [market](../m/market.md) [trend](../t/trend.md).

## Implementation

Implementation of the TMA in trading platforms can significantly vary, but most platforms that support programming or scripting (like MetaTrader, [NinjaTrader](../n/ninjatrader.md), Python with libraries like Pandas and NumPy) allow you to compute it easily.

### Example in Python

Here is an example of how you might calculate the TMA using Python:

~~~python
import pandas as pd

def triangular_moving_average(prices, period):
    return prices.rolling(period).mean().rolling(period).mean()

prices = pd.Series([10, 12, 11, 15, 13, 14, 16])
print(triangular_moving_average(prices, period=3))
~~~

## Comparisons with Other Moving Averages

With period \(N\) for each pass, the final average uses \(2N-1\) closes with weights \(1,2,\ldots,N,\ldots,2,1\). The average age of the weighted candles is \(N-1\) periods.

- **SMA** provides [equal weight](../e/equal_weight.md) to all prices within the given period.
- **EMA** gives more weight to the latest prices.
- **TMA** focuses on the central prices, [offering](../o/offering.md) a more balanced and smoother representation.

## Applications

### Trend Identification

As with other moving averages, the TMA is primarily used to identify trends. Because it is smoother than other moving averages, it can be particularly effective at revealing longer-term trends and reducing the impact of short-term price swings.

### Crossover Strategies

Traders often use moving averages to form "crossover strategies." These involve using two or more moving averages with different periods. For example, a [trader](../t/trader.md) might use a short-period TMA and a long-period TMA. A buy signal could be generated when the short-period TMA crosses above the long-period TMA, and a sell signal could be generated when the opposite occurs.

### Price Filters

Another common application is to use TMAs to filter out false price movements or breakouts. Here, the TMA serves as a dynamic support or resistance level. Trades might be initiated or closed based on the price's relationship with the TMA.

## Limitations

While the Triangular Moving Average has its strengths, it also has some limitations:

- **Lag:** With the same period per pass, the TMA responds more slowly than a single SMA.
- **Responsiveness:** In very volatile markets, the TMA might smooth out too much, causing traders to miss quick-moving opportunities.
- **Complexity:** The calculation is more complex than SMAs and EMAs, which might be a downside for those looking for simpler indicators.

## Conclusion

The Triangular Moving Average is a highly effective technical tool for smoothing price data and identifying trends. Its double-smoothing process creates a more refined [trend](../t/trend.md) line, which can be particularly useful for identifying longer-term trends and reducing the [noise](../n/noise.md) present in shorter-term price movements. However, like any [indicator](../i/indicator.md), it has its limitations and should be used in combination with other tools and techniques for best results.

Understanding the mechanics and applications of the TMA can help traders improve their [market](../m/market.md) analysis and develop more effective [trading strategies](../t/trading_strategies.md). By [offering](../o/offering.md) a clearer picture of the [underlying](../u/underlying.md) [trend](../t/trend.md), the TMA allows traders to make more informed decisions, contributing to more successful trading outcomes.
