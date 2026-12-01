# Pivot Point Strategies

[Pivot Point](../p/pivot_point.md) strategies are a widely used approach in [algorithmic trading](../a/algorithmic_trading.md) to identify potential [support and resistance](../s/support_and_resistance.md) levels in the [market](../m/market.md). These strategies revolve around the calculation and use of [Pivot Points](../p/pivot_points.md), which are derived from the previous trading day's high, low, and closing prices. [Pivot Points](../p/pivot_points.md) provide traders with potential entry and exit points for their trades and are especially popular among day traders and scalpers. Below is an in-depth exploration of [Pivot Point](../p/pivot_point.md) strategies, their calculation, implementation, and application in [algorithmic trading](../a/algorithmic_trading.md).

## Calculation of Pivot Points

Let \(H\), \(L\), \(C\) and \(O\) be the previous candle’s high, low, close and open. The levels apply to the next candle. Switch between daily and weekly candles to change the period used by the calculation.

The central pivot is the average of the high, low and close. The first three support and resistance pairs follow from the central pivot and the range \(D=H-L\).

<!-- formula-chart: PivotPoints -->

\[
P=\frac{H+L+C}{3}
\]

<!-- formula-chart: PivotPoints -->

\[
\begin{aligned}
R_1 &= 2P-L & S_1 &= 2P-H \\
R_2 &= P+D & S_2 &= P-D \\
R_3 &= H+2(P-L) & S_3 &= L-2(H-P)
\end{aligned}
\]

{% include indicator_chart.html id="PivotPoints" %}

## Types of Pivot Points

### Traditional Pivot Points

The first chart plots the traditional levels.

### Fibonacci Pivot Points

Use the same central pivot and multiply the previous range \(D\) by the Fibonacci ratios shown below.

<!-- formula-chart: FibonacciPivotPoints -->

\[
\begin{gathered}
P=\frac{H+L+C}{3},\qquad (a_1,a_2,a_3)=(0.382,\,0.618,\,1) \\
R_i=P+a_iD,\qquad S_i=P-a_iD
\end{gathered}
\]

{% include indicator_chart.html id="FibonacciPivotPoints" %}

### Woodie's Pivot Points

Woodie gives twice the weight to the current candle’s open \(O_t\). The support and resistance levels still use the previous candle’s high and low.

<!-- formula-chart: WoodiePivotPoints -->

\[
\begin{gathered}
P=\frac{H+L+2O_t}{4} \\
\begin{aligned}
R_1 &= 2P-L & S_1 &= 2P-H \\
R_2 &= P+D & S_2 &= P-D
\end{aligned}
\end{gathered}
\]

{% include indicator_chart.html id="WoodiePivotPoints" %}

### Camarilla Pivot Points

The four pairs of Camarilla levels extend from the previous close \(C\). The denominators \(d_i\) determine the distance of each pair from that close.

<!-- formula-chart: CamarillaPivotPoints -->

\[
\begin{gathered}
(d_1,d_2,d_3,d_4)=(12,\,6,\,4,\,2) \\
R_i=C+\frac{1.1D}{d_i},\qquad S_i=C-\frac{1.1D}{d_i}
\end{gathered}
\]

{% include indicator_chart.html id="CamarillaPivotPoints" %}

### DeMark's Pivot Points

DeMark changes the pivot weights based on the previous candle’s direction, determined by comparing its close with its open.

<!-- formula-chart: DeMarkPivotPoints -->

\[
X=\begin{cases}
H+2L+C & C<O \\
2H+L+C & C>O \\
H+L+2C & C=O
\end{cases},
\qquad
P=\frac{X}{4},\quad R_1=\frac{X}{2}-L,\quad S_1=\frac{X}{2}-H
\]

{% include indicator_chart.html id="DeMarkPivotPoints" %}

[TradingView pivot formulas](https://www.tradingview.com/support/solutions/43000521824-pivot-points-standard/)

## Implementing Pivot Point Strategies in Algorithmic Trading

### Reversal Trading Strategy

One of the most common strategies using [Pivot Points](../p/pivot_points.md) is the [Reversal](../r/reversal.md) [Trading Strategy](../t/trading_strategy.md). This strategy involves taking buy or sell positions when the price reverses at key [Pivot Point](../p/pivot_point.md) levels.

- **Buy Signal**: When the price falls to a support level (S1, S2, or S3) and shows signs of reversing, a buy signal is generated.
- **Sell Signal**: When the price rises to a resistance level (R1, R2, or R3) and shows signs of reversing, a sell signal is generated.

### Breakout Trading Strategy

In a [Breakout Trading](../b/breakout_trading.md) Strategy, traders look for prices to break through key [Pivot Point](../p/pivot_point.md) levels with substantial [volume](../v/volume.md), indicating the potential for a continued move in the [breakout](../b/breakout.md) direction.

- **Buy Signal**: When the price breaks through a resistance level (R1, R2, or R3) with increased [volume](../v/volume.md), a buy signal is generated.
- **Sell Signal**: When the price breaks through a support level (S1, S2, or S3) with increased [volume](../v/volume.md), a sell signal is generated.

### Range-Bound Trading Strategy

For markets that tend to [trade](../t/trade.md) within tight ranges, the [Range](../r/range.md)-Bound [Trading Strategy](../t/trading_strategy.md) involves buying at [support levels](../s/support_levels.md) and selling at resistance levels.

- **Buy Signal**: When the price reaches a support level and moves sideways, potential for a [range](../r/range.md)-bound [trade](../t/trade.md).
- **Sell Signal**: When the price reaches a resistance level and moves sideways, potential for a [range](../r/range.md)-bound [trade](../t/trade.md).

### Combining Pivot Points with Other Indicators

Combining [Pivot Points](../p/pivot_points.md) with other [technical indicators](../t/technical_indicators.md) can enhance the effectiveness of [trading strategies](../t/trading_strategies.md). Commonly combined indicators include:

- **Moving Averages**: To confirm the [trend](../t/trend.md) direction when a [Pivot Point](../p/pivot_point.md) level is reached.
- **[Relative Strength](../r/relative_strength.md) [Index](../i/index_instrument.md) (RSI)**: To identify [overbought](../o/overbought.md) or [oversold](../o/oversold.md) conditions at [Pivot Point](../p/pivot_point.md) levels.
- **MACD (Moving Average Convergence [Divergence](../d/divergence.md))**: To validate [momentum](../m/momentum.md) at [Pivot Point](../p/pivot_point.md) levels.

## Example of an Algorithm Using Pivot Points

Below is a basic example of a Python algorithm using [Pivot Points](../p/pivot_points.md) and the `pandas` and `numpy` libraries:

```python
import pandas as pd

def calculate_pivots(data):
    high = data["High"].shift()
    low = data["Low"].shift()
    close = data["Close"].shift()
    pivot = (high + low + close) / 3
    spread = high - low
    return data.assign(
        P=pivot,
        R1=2 * pivot - low,
        S1=2 * pivot - high,
        R2=pivot + spread,
        S2=pivot - spread,
        R3=high + 2 * (pivot - low),
        S3=low - 2 * (high - pivot),
    )

data = pd.DataFrame({
    "High": [150, 155, 160, 165, 170],
    "Low": [140, 142, 145, 148, 150],
    "Close": [147, 150, 155, 160, 165],
})
levels = calculate_pivots(data)
levels["Signal"] = "Hold"
levels.loc[levels["Close"] > levels["R1"], "Signal"] = "Buy"
levels.loc[levels["Close"] < levels["S1"], "Signal"] = "Sell"
print(levels[["P", "R1", "S1", "Signal"]])
```

## Popular Tools and Platforms for Pivot Point Strategies

Many trading platforms and tools provide built-in capabilities to calculate and use [Pivot Points](../p/pivot_points.md) in [trading strategies](../t/trading_strategies.md). Some of these platforms include:

- **MetaTrader 4 and 5 (MT4/MT5)**: Widely used trading platforms that feature [Pivot Point](../p/pivot_point.md) indicators and allow for the development of custom algorithms using MetaQuotes Language (MQL4/MQL5).
- **[NinjaTrader](../n/ninjatrader.md)**: Offers advanced charting and [backtesting](../b/backtesting.md) capabilities, including [Pivot Point](../p/pivot_point.md)
- **[TradingView](../t/tradingview.md)**: Provides charting tools with [Pivot Point](../p/pivot_point.md) indicators and supports
- **[QuantConnect](../q/quantconnect.md)**: An [algorithmic trading](../a/algorithmic_trading.md) platform that allows you to develop, backtest, and deploy [trading strategies](../t/trading_strategies.md) using Python and C#.
- **[Interactive Brokers](../i/interactive_brokers.md) (IBKR)**: Offers [Trader](../t/trader.md) Workstation (TWS) which includes [Pivot Point](../p/pivot_point.md) analysis tools and APIs for [algorithmic trading](../a/algorithmic_trading.md).

## Conclusion

[Pivot Point](../p/pivot_point.md) strategies are an essential part of the toolkit for both manual and algorithmic traders. These strategies [leverage](../l/leverage.md) historical price data to identify key levels where the [market sentiment](../m/market_sentiment.md) may shift. Implementing [Pivot Point](../p/pivot_point.md) strategies in [algorithmic trading](../a/algorithmic_trading.md) involves calculating [Pivot Points](../p/pivot_points.md), determining [support and resistance](../s/support_and_resistance.md) levels, and developing algorithms that generate [trading signals](../t/trading_signals.md) based on these levels. When combined with other [technical indicators](../t/technical_indicators.md) and tools, [Pivot Point](../p/pivot_point.md) strategies can become a powerful component of a [trader](../t/trader.md)’s overall strategy. The adoption of platforms like MetaTrader, [NinjaTrader](../n/ninjatrader.md), [TradingView](../t/tradingview.md), [StockSharp](../s/stocksharp.md), and [Interactive Brokers](../i/interactive_brokers.md) can facilitate the development and [execution](../e/execution.md) of [Pivot Point](../p/pivot_point.md)-based algorithms.
