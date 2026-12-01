# Pivot Reversal Strategy

The Pivot [Reversal](../r/reversal.md) Strategy is a popular [technical analysis](../t/technical_analysis.md) tool used primarily in [algorithmic trading](../a/algorithmic_trading.md) to identify potential reverse points in the price movements of financial instruments such as [stocks](../s/stock.md), currencies, commodities, and indices. This strategy relies on [pivot points](../p/pivot_points.md)—specific price levels that act as indicators of [support and resistance](../s/support_and_resistance.md). Traders and algo developers use these [pivot points](../p/pivot_points.md) as reference points to make trading decisions. In this comprehensive article, we [will](../w/will.md) delve into the technical intricacies of the Pivot [Reversal](../r/reversal.md) Strategy, explore its components, and understand how it is implemented in an [algorithmic trading](../a/algorithmic_trading.md) framework.

## 1. Fundamentals of Pivot Points

### Definition and Calculation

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

### Types of Pivot Points

While the standard [pivot point](../p/pivot_point.md) is the most commonly used, there are several variations including:

- **Woodie’s Pivot Point** uses the current candle’s open and the previous candle’s high and low.
- **Camarilla [Pivot Point](../p/pivot_point.md)**: Provides additional levels based on a fraction of the previous day's [range](../r/range.md).
- **Fibonacci [Pivot Point](../p/pivot_point.md)**: Incorporates [Fibonacci retracement](../f/fibonacci_retracement.md) levels into the pivot calculation.

Each type may appeal to different trading styles and may be chosen based on specific [market](../m/market.md) conditions or personal preferences.

## 2. The Pivot Reversal Strategy Mechanism

### Overview

The Pivot [Reversal](../r/reversal.md) Strategy is designed to [capitalize](../c/capitalize.md) on anticipated price reversals at [pivot points](../p/pivot_points.md). The core concept revolves around buying low near [support levels](../s/support_levels.md) and selling high near resistance levels, essentially using [overbought](../o/overbought.md)/[oversold](../o/oversold.md) conditions to determine [trade](../t/trade.md) entry and exit points.

### Entry and Exit Signals

1. **Buying Opportunities**: A buy signal is generated when the price falls to a pivot support level (S1, S2, or S3) and shows signs of [reversal](../r/reversal.md), such as:
 - A bullish [candlestick](../c/candlestick.md) pattern forming at the support level.
 - Increased buying [volume](../v/volume.md) at the support level.
 - Positive [divergence](../d/divergence.md) on an accompanying [indicator](../i/indicator.md) like RSI or MACD near the support level.

2. **Selling Opportunities**: A sell signal is generated when the price rises to a pivot resistance level (R1, R2, or R3) and shows signs of [reversal](../r/reversal.md), such as:
 - A bearish [candlestick](../c/candlestick.md) pattern forming at the resistance level.
 - Increased selling [volume](../v/volume.md) at the resistance level.
 - Negative [divergence](../d/divergence.md) on an accompanying [indicator](../i/indicator.md) like RSI or MACD near the resistance level.

### Risk Management

Effective [risk management](../r/risk_management.md) is crucial for the success of the Pivot [Reversal](../r/reversal.md) Strategy. Some common techniques include:

- **[Stop-Loss Orders](../s/stop-loss_orders.md)**: Placing [stop-loss orders](../s/stop-loss_orders.md) below the support level for buy positions or above the resistance level for sell positions to limit potential losses.
- **[Position Sizing](../p/position_sizing.md)**: Calculating position size based [on account](../o/on_account.md) size, [risk tolerance](../r/risk_tolerance.md), and distance to the stop-loss level.
- **Trailing Stops**: Implementing trailing stops to [lock in profits](../l/lock_in_profits.md) and protect against reversals after a [trade](../t/trade.md) has moved favorably.

## 3. Implementation in Algorithmic Trading

### Algorithm Structure

An algorithm based on the Pivot [Reversal](../r/reversal.md) Strategy typically includes:

- **Data Collection**: Aggregating historical price data (high, low, close) for calculating [pivot points](../p/pivot_points.md).
- **[Indicator](../i/indicator.md) Calculation**: Computing [pivot points](../p/pivot_points.md) and corresponding [support and resistance](../s/support_and_resistance.md) levels.
- **Signal Generation**: Identifying buy and sell signals based on [price action](../p/price_action.md) at [pivot points](../p/pivot_points.md).
- **[Order](../o/order.md) [Execution](../e/execution.md)**: Automating the placement of buy and sell orders based on generated signals.
- **[Risk Management](../r/risk_management.md)**: Integrating stop-loss and take-[profit](../p/profit.md) rules to manage [risk](../r/risk.md).

### Example in Python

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
levels["Support_touched"] = levels["Low"] <= levels["S1"]
levels["Resistance_touched"] = levels["High"] >= levels["R1"]
print(levels[["P", "Support_touched", "Resistance_touched"]])
```

### Platforms and Tools

Several trading platforms and companies [offer](../o/offer.md) support for implementing and [backtesting](../b/backtesting.md) the Pivot [Reversal](../r/reversal.md) Strategy:

- **MetaTrader**: Provides tools for [algorithmic trading](../a/algorithmic_trading.md) and custom [indicator](../i/indicator.md) creation (
- **[QuantConnect](../q/quantconnect.md)**: Offers a algorithm [trading platform](../t/trading_platform.md) for [backtesting](../b/backtesting.md) and live trading in various [asset](../a/asset.md) classes (
- **[NinjaTrader](../n/ninjatrader.md)**: A [trading platform](../t/trading_platform.md) with an extensive [range](../r/range.md) of [technical indicators](../t/technical_indicators.md) and automated trading tools (

## 4. Advantages and Limitations

### Advantages

- **Simplicity**: The Pivot [Reversal](../r/reversal.md) Strategy is relatively simple to understand and implement, making it accessible for beginners.
- **Versatility**: Can be applied to various [asset](../a/asset.md) classes and trading timeframes.
- **Objective Decision-Making**: Provides clear entry and exit criteria based on predefined [pivot points](../p/pivot_points.md).

### Limitations

- **[False Signals](../f/false_signals_in_trading.md)**: The strategy can produce [false signals](../f/false_signals_in_trading.md) in highly volatile or trending markets, leading to potential losses.
- **Dependence on Past Data**: [Pivot points](../p/pivot_points.md) rely on historical price data, which may not always accurately predict future price movements.
- **Requires Confirmation**: Effective use of the strategy often requires additional confirmation from other [technical indicators](../t/technical_indicators.md) or patterns.

## 5. Conclusion

The Pivot [Reversal](../r/reversal.md) Strategy is a well-regarded approach in [technical analysis](../t/technical_analysis.md) and [algorithmic trading](../a/algorithmic_trading.md), known for its [robust](../r/robust.md) framework based on [pivot points](../p/pivot_points.md). By identifying potential [reversal](../r/reversal.md) levels, traders can make strategic decisions to enter or exit positions, potentially enhancing profitability. While it has its limitations, the strategy's simplicity and adaptability make it a valuable tool in the arsenal of both novice and experienced traders. As with any [trading strategy](../t/trading_strategy.md), thorough [backtesting](../b/backtesting.md) and [risk management](../r/risk_management.md) are essential for achieving consistent success in the markets.
