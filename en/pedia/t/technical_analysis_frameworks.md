# Technical Analysis Frameworks

[Technical analysis](../t/technical_analysis.md) is an essential component of [algorithmic trading](../a/algorithmic_trading.md), where historical [market](../m/market.md) data is analyzed to predict future price movements. Unlike [fundamental analysis](../f/fundamental_analysis.md) that considers [economic indicators](../e/economic_indicators.md) and [financial statements](../f/financial_statements.md), [technical analysis](../t/technical_analysis.md) focuses solely on price charts, trading [volume](../v/volume.md), and other [market](../m/market.md)-generated data. This document delves into various popular [technical analysis](../t/technical_analysis.md) frameworks employed in [algorithmic trading](../a/algorithmic_trading.md).

### Moving Averages

#### Simple Moving Average (SMA)
The Simple Moving Average (SMA) is the [arithmetic mean](../a/arithmetic_mean.md) of a given set of prices over a specified number of periods. It smooths out price data to identify trends over time.

**Formula:**
<!-- formula-chart: sma -->

\[ \text{SMA} = \frac{P_1 + P_2 +... + P_n}{n} \]

{% include indicator_chart.html id="sma" %}


#### Exponential Moving Average (EMA)
The Exponential Moving Average (EMA) gives more weight to the most recent prices, making it more responsive to new information.

**Formula:**
<!-- formula-chart: ema -->

\[ \text{EMA}_t = \[alpha](../a/alpha.md) \cdot P_t + (1 - \[alpha](../a/alpha.md)) \cdot EMA_{t-1} \]

{% include indicator_chart.html id="ema" %}

Where \( \[alpha](../a/alpha.md) = \frac{2}{n + 1} \)

#### Moving Average Convergence Divergence (MACD)
MACD is a [trend](../t/trend.md)-following [momentum](../m/momentum.md) [indicator](../i/indicator.md) that shows the relationship between two moving averages of prices.

**Formulas:**
<!-- formula-chart: MovingAverageConvergenceDivergenceHistogram -->
\[ \mathrm{MACD}_t = \operatorname{EMA}_{12}(C)_t-\operatorname{EMA}_{26}(C)_t \]
<!-- formula-chart: MovingAverageConvergenceDivergenceHistogram -->
\[ \mathrm{Signal}_t = \operatorname{EMA}_{9}(\mathrm{MACD})_t \]

{% include indicator_chart.html id="MovingAverageConvergenceDivergenceHistogram" %}

### Relative Strength Index (RSI)

The [Relative Strength](../r/relative_strength.md) [Index](../i/index_instrument.md) (RSI) measures the magnitude of recent price changes to evaluate [overbought](../o/overbought.md) or [oversold](../o/oversold.md) conditions in [asset](../a/asset.md) prices.

**Formula:**

{% include indicator_chart.html id="rsi" %}

<!-- formula-chart: rsi -->
\[ RSI = 100 - \frac{100}{1 + RS} \]
\[ RS = \frac{\text{Average [Gain](../g/gain.md)}}{\text{Average Loss}} \]

### Bollinger Bands

[Bollinger Bands](../b/bollinger_bands.md) consist of a middle band (usually a 20-day SMA) and two outer bands set two standard deviations away from the middle band, capturing [volatility](../v/volatility.md).

**Formulas:**
<!-- formula-chart: bollinger -->

\[ M_t=\operatorname{SMA}_n(C)_t \]

{% include indicator_chart.html id="bollinger" %}

<!-- formula-chart: bollinger -->

\[ U_t=M_t+k\sigma_{n,t} \]
<!-- formula-chart: bollinger -->

\[ L_t=M_t-k\sigma_{n,t} \]

### Stochastic Oscillator

The [Stochastic Oscillator](../s/stochastic_oscillator.md) compares a particular closing price of an [asset](../a/asset.md) to its price [range](../r/range.md) over a period, providing indications of [momentum](../m/momentum.md).

**Formulas:**
<!-- formula-chart: StochasticOscillator -->

\[ \%K = \frac{(C - L_{14})}{(H_{14} - L_{14})} \times 100 \]

{% include indicator_chart.html id="StochasticOscillator" %}

<!-- formula-chart: StochasticOscillator -->

\[ \%D_t=\operatorname{SMA}_m(\%K)_t,\qquad m=3 \]

### Fibonacci Retracement

[Fibonacci retracement](../f/fibonacci_retracement.md) levels are horizontal lines that indicate possible [support and resistance](../s/support_and_resistance.md) levels based on the Fibonacci sequence. Key levels include 23.6%, 38.2%, 50%, 61.8%, and 100%.

### Ichimoku Cloud

Ichimoku Kinko Hyo ([Ichimoku Cloud](../i/ichimoku_cloud.md)) provides [support and resistance](../s/support_and_resistance.md) levels along with [trend](../t/trend.md) direction, [momentum](../m/momentum.md), and [trading signals](../t/trading_signals.md).

#### Components:
- **Tenkan-sen (Conversion Line)**
<!-- formula-chart: Ichimoku -->

\[ T_t=\tfrac12(H_{n_T,t}+L_{n_T,t}),\qquad n_T=9 \]

- **Kijun-sen (Base Line)**
<!-- formula-chart: Ichimoku -->

\[ K_t=\tfrac12(H_{n_K,t}+L_{n_K,t}),\qquad n_K=26 \]

- **Senkou Span A (Leading Span A)**
<!-- formula-chart: Ichimoku -->

\[ A_{t+d}=\tfrac12(T_t+K_t),\qquad d=26 \]

- **Senkou Span B (Leading Span B)**
<!-- formula-chart: Ichimoku -->

\[ B_{t+d}=\tfrac12(H_{n_B,t}+L_{n_B,t}),\qquad n_B=52 \]

- **Chikou Span (Lagging Span)**
<!-- formula-chart: Ichimoku -->

\[ \chi_{t-d}=C_t \]

{% include indicator_chart.html id="Ichimoku" %}

For each period, the chart uses the highest high and lowest low over the corresponding window. The two leading spans are plotted forward, and the lagging span is plotted backward.

### Volume Analysis

#### On-Balance Volume (OBV)
OBV uses [volume](../v/volume.md) flow to predict changes in stock price. OBV is a cumulative total of [volume](../v/volume.md), adding [volume](../v/volume.md) on up days and subtracting on down days.

**Formula:**
<!-- formula-chart: OnBalanceVolume -->

\[ OBV_t = OBV_{t-1} + V \text{ (if } P_t > P_{t-1}) \]

{% include indicator_chart.html id="OnBalanceVolume" %}

<!-- formula-chart: OnBalanceVolume -->

\[ \mathrm{OBV}_t=\mathrm{OBV}_{t-1}-V_t\quad(C_t<C_{t-1}) \]

#### Volume-Weighted Average Price (VWAP)
VWAP calculates a trading period's average price, [weighted](../w/weighted.md) by [volume](../v/volume.md), often used to assess the [efficiency](../e/efficiency.md) of [trade](../t/trade.md) executions.

**Formula:**
\[ VWAP = \frac{\sum{(P_t \times V_t)}}{\sum{V_t}} \]

### Candlestick Patterns

[Candlestick patterns](../c/candlestick_patterns.md) visually depict price movements using bars representing [open](../o/open.md), high, low, and close (OHLC) prices for a given period.

#### Common Patterns:
- **[Doji](../d/doji.md)**: Indicates indecision, where the opening and closing prices are virtually the same.
- **Hammer**: A bullish [reversal](../r/reversal.md) pattern, where a small body is at the upper end with a long lower wick.
- **Engulfing Pattern**: When a larger candle follows and engulfs a smaller preceding candle, indicating a potential [reversal](../r/reversal.md).

### Advanced Techniques

#### Machine Learning and AI
Algorithmic traders increasingly employ [machine learning](../m/machine_learning.md) and [artificial intelligence](../a/artificial_intelligence_in_trading.md) to enhance [technical analysis](../t/technical_analysis.md) strategies. Techniques such as [supervised learning](../s/supervised_learning.md), [unsupervised learning](../u/unsupervised_learning.md), and [reinforcement learning](../r/reinforcement_learning.md) are used to identify patterns and optimize [trading algorithms](../t/trading_algorithms.md).

#### Backtesting and Optimization
[Backtesting](../b/backtesting.md) involves testing a [trading strategy](../t/trading_strategy.md) using historical data to validate its effectiveness. Algorithmic traders use [backtesting](../b/backtesting.md) tools like [QuantConnect](../q/quantconnect.md) ( and MetaTrader 5 ( to fine-tune their strategies.

#### Algorithmic Trading Platforms
Several platforms enable algorithmic traders to deploy and manage their strategies, often integrating [technical analysis](../t/technical_analysis.md) frameworks.

- **[StockSharp](../s/stocksharp.md)**: An [open](../o/open.md)-source platform for [algorithmic trading](../a/algorithmic_trading.md) and [quantitative research](../q/quantitative_research.md).

- **MetaTrader 5**: A popular platform [offering](../o/offering.md) comprehensive tools for both [technical analysis](../t/technical_analysis.md) and [algorithmic trading](../a/algorithmic_trading.md).

- **[Interactive Brokers](../i/interactive_brokers.md)**: Offers advanced trading tools, including algo trading capabilities.

### Conclusion

[Technical analysis](../t/technical_analysis.md) frameworks play a crucial role in [algorithmic trading](../a/algorithmic_trading.md) by providing traders with actionable insights derived from historical [market](../m/market.md) data. From moving averages and [momentum indicators](../m/momentum_indicators.md) to [candlestick patterns](../c/candlestick_patterns.md) and [machine learning](../m/machine_learning.md) techniques, a wide [range](../r/range.md) of tools is available to help traders develop [robust](../r/robust.md) [trading strategies](../t/trading_strategies.md). As technology continues to evolve, the ability to incorporate advanced analytics and [machine learning](../m/machine_learning.md) into [technical analysis](../t/technical_analysis.md) frameworks [will](../w/will.md) further enhance the precision and effectiveness of [algorithmic trading](../a/algorithmic_trading.md).
