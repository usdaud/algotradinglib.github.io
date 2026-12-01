# Pivot Point

[Pivot Points](../p/pivot_points.md) are a popular [technical analysis](../t/technical_analysis.md) [indicator](../i/indicator.md) used by traders in various [financial markets](../f/financial_market.md), including [stocks](../s/stock.md), commodities, and forex. The concept of [pivot points](../p/pivot_points.md) stems from the idea that the [market](../m/market.md) tends to have recurring patterns, and using these patterns can help traders identify critical [support and resistance](../s/support_and_resistance.md) levels. These levels can be pivotal in determining entry and exit points for trades, thus aiding in the decision-making process.

## Definition and Calculation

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

## Application in Trading
[Pivot points](../p/pivot_points.md) serve as a predictive [indicator](../i/indicator.md) and help traders in different ways:
- **[Trend](../t/trend.md) Identification**: When the price is above the pivot point, it generally indicates a bullish [trend](../t/trend.md), while a price below the pivot point indicates a bearish [trend](../t/trend.md).
- **Entry and Exit Points**: [Pivot points](../p/pivot_points.md) can provide traders with specific levels to enter or exit trades. Breakouts above resistance levels or breakdowns below [support levels](../s/support_levels.md) can signal entry points.
- **[Risk Management](../r/risk_management.md)**: By identifying potential [support and resistance](../s/support_and_resistance.md) levels, [pivot points](../p/pivot_points.md) allow traders to set stop losses and take profits more effectively.

### Day Trading
Day traders often rely on [pivot points](../p/pivot_points.md) since they condense price data into clear and actionable levels. Given that [day trading](../d/day_trading.md) involves rapid decision making, having predefined levels for [support and resistance](../s/support_and_resistance.md) simplifies the trading process.

### Swing Trading
For swing traders who [hold](../h/hold.md) positions for several days or weeks, weekly or monthly [pivot points](../p/pivot_points.md) are more useful. These provide higher-level economic insights and help in understanding broader [market](../m/market.md) trends.

## Pros and Cons
### Pros
- **Simplicity**: [Pivot points](../p/pivot_points.md) are straightforward and easy to calculate.
- **Versatility**: They can be used across all [market](../m/market.md) types and timeframes.
- **Effective Levels**: Provide clear [support and resistance](../s/support_and_resistance.md) levels, aiding in trading decisions.
- **Predictive Abilities**: Help in [forecasting](../f/forecasting.md) [market](../m/market.md) movements.

### Cons
- **[Lagging Indicator](../l/lagging_indicator.md)**: As they are based on historical prices, they may lag current [market](../m/market.md) conditions.
- **[False Signals](../f/false_signals_in_trading.md)**: In volatile markets, [pivot points](../p/pivot_points.md) can sometimes give [false signals](../f/false_signals_in_trading.md).
- **Subjectivity**: Different types of [pivot points](../p/pivot_points.md) can [yield](../y/yield.md) different [support and resistance](../s/support_and_resistance.md) levels.

## Automation and Algo Trading
With the rise of [algorithmic trading](../a/algorithmic_trading.md), [pivot points](../p/pivot_points.md) can be integrated into [trading algorithms](../t/trading_algorithms.md) for automated decision making. By programming pivot point calculations and associated [trading rules](../t/trading_rules.md), traders can design algorithms that automatically place trades when certain levels are reached. These algorithms can include:
- **[Breakout](../b/breakout.md) Strategies**: Algorithms can be programmed to buy when the price crosses above resistance levels or sell when it crosses below [support levels](../s/support_levels.md).
- **[Mean Reversion](../m/mean_reversion.md)**: Algorithms can execute trades when the price is expected to revert to the pivot point.
- **[Risk Management](../r/risk_management.md)**: Automated systems can set stop-loss and take-[profit](../p/profit.md) levels based on [pivot points](../p/pivot_points.md), ensuring disciplined trading.

## Conclusion
[Pivot points](../p/pivot_points.md) are a [robust](../r/robust.md) tool in the [trader](../t/trader.md)'s arsenal. Whether used alone or in conjunction with other [technical indicators](../t/technical_indicator.md), they [offer](../o/offer.md) insightful levels that help traders make informed decisions. Their simplicity, combined with predictive abilities, makes them valuable for traders across all markets and timeframes. Although not without their drawbacks, the strategic application of [pivot points](../p/pivot_points.md) can lead to more effective [trading strategies](../t/trading_strategies.md) and improved [risk management](../r/risk_management.md).