# McClellan Oscillator

The McClellan [Oscillator](../o/oscillator.md) is a [technical analysis](../t/technical_analysis.md) tool that traders and financial analysts use to gauge the sentiment and [momentum](../m/momentum.md) of stock markets. Developed by Sherman and Marian McClellan in 1969, the [oscillator](../o/oscillator.md) is derived from the difference between two exponential moving averages (EMAs) of a [stock market](../s/stock_market.md)’s breadth, which is typically measured using advancing and declining issues on a stock [exchange](../e/exchange.md). The McClellan [Oscillator](../o/oscillator.md) functions as both a [momentum](../m/momentum.md) [oscillator](../o/oscillator.md) and a [market](../m/market.md) [breadth indicator](../b/breadth_indicator.md).

## The Concept Behind Market Breadth

[Market breadth](../m/market_breadth.md) represents the number of individual [stocks](../s/stock.md) participating in a [market](../m/market.md) move. When more [stocks](../s/stock.md) are advancing than declining, the [market](../m/market.md) is generally considered to be healthy. Conversely, a greater number of declining [stocks](../s/stock.md) could imply [market](../m/market.md) weakness. The McClellan [Oscillator](../o/oscillator.md) aims to provide a clearer picture of [market breadth](../m/market_breadth.md) by smoothing out the data and revealing [underlying](../u/underlying.md) trends.

## Calculation Methodology

The McClellan [Oscillator](../o/oscillator.md) is calculated in three main steps:
1. **Determine the Daily Breadth**: First, calculate the daily difference between advancing [stocks](../s/stock.md) ([stocks](../s/stock.md) that closed higher than the previous day's close) and declining [stocks](../s/stock.md) ([stocks](../s/stock.md) that closed lower than the previous day's close).

<!-- formula-chart: market-breadth-oscillator -->

\[ B_t=A_t-D_t,\qquad B^{\rm adj}_t=1000\,\frac{A_t-D_t}{A_t+D_t} \]

2. **Compute the EMA of Daily Breadth**: Next, compute two exponential moving averages of this Daily Breadth number. The standard periods used are 19 days and 39 days.

3. **Compute the McClellan [Oscillator](../o/oscillator.md)**: Finally, subtract the 39-day EMA from the 19-day EMA.

<!-- formula-chart: market-breadth-oscillator -->

\[ M_t=\operatorname{EMA}_{n_f}(B)_t-\operatorname{EMA}_{n_s}(B)_t,\qquad (n_f,n_s)=(19,39) \]

The chart offers the raw difference and its ratio-adjusted form. It uses the first full window to seed each EMA. [McClellan Financial](https://www.mcoscillator.com/learning_center/kb/mcclellan_oscillator/Calculating_the_McClellan_Oscillator/)

{% include formula_chart.html id="market-breadth-oscillator" %}

### Example Calculation

Assume the following simplified inputs for a specified stock [exchange](../e/exchange.md):

- Number of advancing issues on a given day: 600
- Number of declining issues on the same day: 400

Calculating the Daily Breadth:

\[
\text{Daily Breadth} = 600 - 400 = 200
\]

Let’s assume:
- 19-day EMA of Daily Breadth is 150
- 39-day EMA of Daily Breadth is 100

Then, the McClellan [Oscillator](../o/oscillator.md) [value](../v/value.md) would be:

\[
\text{McClellan [Oscillator](../o/oscillator.md)} = 150 - 100 = 50
\]

## Interpretation

The McClellan [Oscillator](../o/oscillator.md) oscillates around a zero line. A series of positive values generally indicates that advancing issues are outperforming declining ones, which is a sign of bullish [market sentiment](../m/market_sentiment.md). Conversely, negative values suggest a bearish [market sentiment](../m/market_sentiment.md).

### Key Points for Interpretation:

1. **Crossing Above/Below Zero**: When the [oscillator](../o/oscillator.md) crosses above zero, it signals an increasing breadth [momentum](../m/momentum.md), often perceived as a buying opportunity. Conversely, crossing below zero indicates decreasing breadth [momentum](../m/momentum.md), seen as a potential signal to sell.

2. **[Overbought](../o/overbought.md) and [Oversold](../o/oversold.md) Conditions**: Extreme positive readings suggest an [overbought](../o/overbought.md) condition, while extreme negative readings point to an [oversold](../o/oversold.md) [market](../m/market.md). Traders may use these extremes to anticipate reversals.

3. **Divergences**: When prices of the [index](../i/index_instrument.md) hit new highs or lows, but the [oscillator](../o/oscillator.md) does not follow suit, it signals potential divergences, indicating a possible [reversal](../r/reversal.md).

 - **[Bullish Divergence](../b/bullish_divergence.md)**: Occurs when prices are making new lows, but the [oscillator](../o/oscillator.md) is not. This can indicate the selling pressure is waning, and a [rally](../r/rally.md) might be near.

 - **[Bearish Divergence](../b/bearish_divergence.md)**: Occurs when prices make new highs, but the [oscillator](../o/oscillator.md) fails to reach new highs. This suggests buying pressure is diminishing, possibly signaling an upcoming downturn.

## Applications in Trading Strategies

Traders utilize the McClellan [Oscillator](../o/oscillator.md) in various ways within their [trading strategies](../t/trading_strategies.md). Here are some common applications:

1. **[Trend](../t/trend.md) Confirmation**: As a [momentum](../m/momentum.md) [indicator](../i/indicator.md), it helps validate the ongoing [trend](../t/trend.md). A strong [uptrend](../u/uptrend.md) accompanied by a rising McClellan [Oscillator](../o/oscillator.md) confirms the move, similarly, for a [downtrend](../d/downtrend.md).

2. **Timing Entries and Exits**: By recognizing [overbought](../o/overbought.md) and [oversold](../o/oversold.md) conditions, traders can better time their [market](../m/market.md) entries (buying in [oversold](../o/oversold.md) conditions) and exits (selling in [overbought](../o/overbought.md) conditions).

3. **[Divergence](../d/divergence.md) Signals**: Using [divergence](../d/divergence.md) analysis helps traders preempt potential reversals, benefiting from shifts in [market](../m/market.md) direction.

4. **[Support and Resistance](../s/support_and_resistance.md) Levels**: Identifying [support and resistance](../s/support_and_resistance.md) based on historical performance of the [oscillator](../o/oscillator.md) can aid in setting stop-loss levels or [profit](../p/profit.md) targets.

### Example Trading Strategy

A swing [trading strategy](../t/trading_strategy.md) could incorporate the McClellan [Oscillator](../o/oscillator.md) as follows:

1. **Entry Point**: Enter a long position when the McClellan [Oscillator](../o/oscillator.md) crosses above zero after being below it, indicating an [uptrend](../u/uptrend.md).

2. **Exit Point**: Exit the position when the [oscillator](../o/oscillator.md) reaches an extreme positive [value](../v/value.md), suggestive of an [overbought](../o/overbought.md) condition.

3. **Stop-Loss**: Place a [stop-loss order](../s/stop-loss_order.md) slightly below the recent low.

## Limitations and Considerations

While the McClellan [Oscillator](../o/oscillator.md) can be a potent tool, it has limitations:
1. **Sensitive to EMA Periods**: The selection of EMA periods can affect the readings. The [default](../d/default.md) periods (19 and 39) may not suit all [market](../m/market.md) conditions or [trading strategies](../t/trading_strategies.md).
2. **[False Signals](../f/false_signals_in_trading.md)**: During low-[volume](../v/volume.md) periods, the [oscillator](../o/oscillator.md) can produce [false signals](../f/false_signals_in_trading.md). It’s essential to corroborate with other [technical indicators](../t/technical_indicator.md).
3. **[Market](../m/market.md)-Specific**: The [Oscillator](../o/oscillator.md) is most effective when tailored to a specific [market](../m/market.md) or [exchange](../e/exchange.md) with consistent breadth data.

## Advanced Usage in Algorithmic Trading

In [algorithmic trading](../a/algorithmic_trading.md), automatic [trading algorithms](../t/trading_algorithms.md) integrate the McClellan [Oscillator](../o/oscillator.md) to make data-driven decisions. Here is a high-level overview of this application:

### Step-by-Step Implementation:

1. **Data Collection**: Use financial APIs (such as [Alpha](../a/alpha.md) Vantage, [Polygon.io](../p/polygonio.md), or [Yahoo Finance](../y/yahoo_finance.md)) to collect real-time [market breadth](../m/market_breadth.md) data.

2. **[Oscillator](../o/oscillator.md) Calculation**: Implement the McClellan [Oscillator](../o/oscillator.md) formula programmatically in a script:

 ```python
 [import](../i/import.md) pandas as pd
 [import](../i/import.md) numpy as np

 def calculate_ema(data, period):
 [return](../r/return.md) data.ewm(span=period, adjust=False).mean()

 def McClellan_Oscillator(breadth_values, period1=19, period2=39):
 ema1 = calculate_ema(breadth_values, period1)
 ema2 = calculate_ema(breadth_values, period2)
 [oscillator](../o/oscillator.md) = ema1 - ema2
 [return](../r/return.md) [oscillator](../o/oscillator.md)

 # Example usage with random data
 breadth_values = pd.Series(np.random.randn(100)) # Replace with actual breadth values
 mcclellan_osc = McClellan_Oscillator(breadth_values)
 ```

3. **Signal Generation**: Define [trading signals](../t/trading_signals.md):

 ```python
 def generate_signals([oscillator](../o/oscillator.md)):
 signals = pd.DataFrame([index](../i/index_instrument.md)=[oscillator](../o/oscillator.md).[index](../i/index_instrument.md))
 signals['signal'] = 0

 # Buy signal
 signals.loc[([oscillator](../o/oscillator.md) > 0) & ([oscillator](../o/oscillator.md).shift(1) <= 0), 'signal'] = 1

 # Sell signal
 signals.loc[([oscillator](../o/oscillator.md) < 0) & ([oscillator](../o/oscillator.md).shift(1) >= 0), 'signal'] = -1

 [return](../r/return.md) signals

 # Generate signals
 signals = generate_signals(mcclellan_osc)
 ```

4. **[Backtesting](../b/backtesting.md)**: Utilize [backtesting frameworks](../b/backtesting_frameworks.md) such as [Backtrader](../b/backtrader.md) or Zipline to test the strategy's performance over historical data.

 ```python
 [import](../i/import.md) [backtrader](../b/backtrader.md) as bt
 ```

5. **[Execution](../e/execution.md)**: Incorporate the [oscillator](../o/oscillator.md)-based strategy into your [trading platform](../t/trading_platform.md) (such as MetaTrader or an API-based platform).

By combining the McClellan [Oscillator](../o/oscillator.md) with [algorithmic trading](../a/algorithmic_trading.md), one can [leverage](../l/leverage.md) the power of automation to execute trades with precision and speed, often leading to better trading outcomes.

## Conclusion

The McClellan [Oscillator](../o/oscillator.md) remains a critical tool in the arsenal of traders and analysts. By effectively gauging [market breadth](../m/market_breadth.md) and sentiment, it provides valuable insights that aid in understanding [market dynamics](../m/market_dynamics.md) and making informed trading decisions. When combined with other [technical indicators](../t/technical_indicator.md) and comprehensive analysis, the McClellan [Oscillator](../o/oscillator.md) can significantly enhance one's [trading strategy](../t/trading_strategy.md).
