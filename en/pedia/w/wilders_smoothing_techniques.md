# Wilder’s Smoothing Techniques

Wilder’s smoothing techniques refer to the methods of smoothing and filtering financial data developed by J. Welles Wilder, an influential figure in [technical analysis](../t/technical_analysis.md). These techniques are used by algorithmic traders and technical analysts to smooth out price data, reduce the impact of short-term fluctuations, and reveal [underlying](../u/underlying.md) trends in [financial markets](../f/financial_market.md).

J. Welles Wilder Jr. introduced several key indicators and methods in his seminal work, "New Concepts in Technical [Trading Systems](../t/trading_systems.md)" (1978). Among his contributions are popular indicators such as the [Relative Strength](../r/relative_strength.md) [Index](../i/index_instrument.md) (RSI), [Average True Range](../a/average_true_range_(atr).md) (ATR), [Parabolic SAR](../p/parabolic_sar.md) (Stop and Reverse), and the Directional Movement [Index](../i/index_instrument.md) (DMI). Let’s dive into the specifics of some of these smoothing techniques and their applications in [algorithmic trading](../a/algorithmic_trading.md).

### Relative Strength Index (RSI)

The RSI is a [momentum](../m/momentum.md) [oscillator](../o/oscillator.md) that measures the speed and change of price movements. It oscillates between 0 and 100 and is commonly used to identify [overbought](../o/overbought.md) or [oversold](../o/oversold.md) conditions in a [market](../m/market.md).

#### Calculation
The RSI is calculated using the following formula:


{% include indicator_chart.html id="rsi" %}

<!-- formula-chart: rsi -->
\[ RSI = 100 - \frac{100}{1 + RS} \]


\[ RS = \frac{\text{Average [Gain](../g/gain.md)}}{\text{Average Loss}} \]

The average [gain](../g/gain.md) and average loss are typically computed using a 14-period timeframe.

Wilder devised a smoothing technique to calculate these averages using the following steps:

1. **Compute the first average [gain](../g/gain.md) and average loss** using simple arithmetic means for the initial 14 periods.
2. **Use the subsequent periods' data** to smooth these values using an exponential moving average approach:

\[ \text{Average [Gain](../g/gain.md)}_{\text{New}} = \frac{(\text{Previous Average [Gain](../g/gain.md)} \times 13) + \text{Current [Gain](../g/gain.md)}}{14} \]

\[ \text{Average Loss}_{\text{New}} = \frac{(\text{Previous Average Loss} \times 13) + \text{Current Loss}}{14} \]

This smoothing method significantly reduces the [noise](../n/noise.md) in the price data, making RSI a reliable [indicator](../i/indicator.md) for identifying trends and potential [reversal](../r/reversal.md) points.

### Average True Range (ATR)

ATR is a [volatility](../v/volatility.md) [indicator](../i/indicator.md) that measures the degree of price [variability](../v/variability.md). It was originally developed for commodities but can be applied to [stocks](../s/stock.md) and other financial instruments as well.

#### Calculation
The ATR is calculated as follows:

1. **True [Range](../r/range.md) (TR)** is the greatest of the following:

 - Current High minus Current Low
 - Absolute [value](../v/value.md) of Current High minus Previous Close
 - Absolute [value](../v/value.md) of Current Low minus Previous Close

\[ \text{True [Range](../r/range.md)} = \max(\text{Current High} - \text{Current Low}, |\text{Current High} - \text{Previous Close}|, |\text{Current Low} - \text{Previous Close}|) \]

2. **[Average True Range](../a/average_true_range_(atr).md) (ATR)** is then computed using a 14-period smoothing technique:

\[ \text{ATR}_{\text{New}} = \frac{(\text{Previous ATR} \times 13) + \text{Current TR}}{14} \]

The ATR gives traders an idea of the [historical price volatility](../h/historical_price_volatility.md), which can help in setting stop-loss levels, [position sizing](../p/position_sizing.md), and identifying potential [breakout](../b/breakout.md) points.

### Parabolic SAR (Stop and Reverse)

The [Parabolic SAR](../p/parabolic_sar.md) is a [trend](../t/trend.md)-following [indicator](../i/indicator.md) that indicates potential [reversal](../r/reversal.md) points in the [market](../m/market.md). It plots points on the chart that define the price [trend](../t/trend.md) direction.

#### Calculation
The [Parabolic SAR](../p/parabolic_sar.md) is computed as:

1. For an [uptrend](../u/uptrend.md):

<!-- formula-chart: ParabolicSar -->

\[ \mathrm{SAR}_{t+1}=\mathrm{SAR}_t+\alpha(EP_t-\mathrm{SAR}_t) \]

{% include indicator_chart.html id="ParabolicSar" %}

2. For a [downtrend](../d/downtrend.md):

<!-- formula-chart: ParabolicSar -->

\[ \mathrm{SAR}_{t+1}=\mathrm{SAR}_t-\alpha(\mathrm{SAR}_t-EP_t) \]

where EP (Extreme Point) is the highest high or lowest low of the current [trend](../t/trend.md), and \(\[alpha](../a/alpha.md)\) (acceleration [factor](../f/factor.md)) starts at 0.02 and increases by 0.02 up to a maximum of 0.20 every time a new EP is reached.

The resulting SAR values create a parabola that moves closer to the price under trending conditions, [offering](../o/offering.md) a dynamic system for setting trailing stops.

### Directional Movement Index (DMI) and Average Directional Index (ADX)

The DMI is used to identify the presence and strength of a [trend](../t/trend.md). It consists of three components:

1. **+DI (Positive Directional [Indicator](../i/indicator.md))** - measures the strength of upward movement
2. **-DI (Negative Directional [Indicator](../i/indicator.md))** - measures the strength of downward movement
3. **ADX ([Average Directional Index](../a/average_directional_index_(adx).md))** - measures the overall strength of the [trend](../t/trend.md) without regard to direction

#### Calculation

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

### Applications in Algorithmic Trading

Algorithmic traders utilize Wilder's smoothing techniques in various strategies, including:

1. **[Mean Reversion](../m/mean_reversion.md) Strategies**: Using RSI to identify [overbought](../o/overbought.md) or [oversold](../o/oversold.md) conditions for triggering buy or sell signals.
2. **[Trend Following](../t/trend_following.md) Strategies**: Implementing [Parabolic SAR](../p/parabolic_sar.md) and ADX to determine entry and exit points in line with prevailing trends.
3. **[Volatility](../v/volatility.md)-Based Strategies**: Leveraging ATR to dynamically set stop-loss levels and adjust [position sizing](../p/position_sizing.md) according to [market](../m/market.md) [volatility](../v/volatility.md).

These techniques provide a [robust](../r/robust.md) framework for [systematic trading](../s/systematic_trading.md) due to their ability to filter out [noise](../n/noise.md) and focus on significant price movements and trends.

For more information about their applications in modern [trading systems](../t/trading_systems.md), consider reviewing resources provided by financial [market](../m/market.md) education services or professional trading firms that specialize in [algorithmic trading](../a/algorithmic_trading.md).

- Investopedia: Relative Strength Index (RSI)
- Investopedia: Average True Range (ATR)
- Investopedia: Parabolic SAR
- Investopedia: Directional Movement Index (DMI)