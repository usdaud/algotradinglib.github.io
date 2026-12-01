# Kaufman Adaptive Moving Average (KAMA)

The Kaufman Adaptive Moving Average is a moving average that adapts its speed based on market noise. It responds quickly during trends and slows down during sideways markets to reduce whipsaws.

{% include indicator_chart.html id="KaufmanAdaptiveMovingAverage" %}

## Core components
- Efficiency Ratio (ER): measures trend strength relative to volatility.
- Smoothing Constant (SC): adapts based on ER.

## Common formula

<!-- formula-chart: kaufman-average-step -->

\[ \mathrm{ER}_t=\frac{|C_t-C_{t-n}|}{\sum_{i=0}^{n-1}|C_{t-i}-C_{t-i-1}|} \]

<!-- formula-chart: kaufman-average-step -->

\[ a_f=\frac{2}{f+1},\qquad a_s=\frac{2}{s+1} \]

<!-- formula-chart: kaufman-average-step -->

\[ \mathrm{SC}_t=\bigl[a_s+\mathrm{ER}_t(a_f-a_s)\bigr]^2 \]

<!-- formula-chart: KaufmanAdaptiveMovingAverage -->

\[ \mathrm{KAMA}_t=\mathrm{KAMA}_{t-1}+\mathrm{SC}_t(C_t-\mathrm{KAMA}_{t-1}) \]

Here \(n\) is the number of price changes, \(f\) and \(s\) are the fast and slow periods and \(C_t\) is the close. When the price path is flat, set the efficiency ratio to zero. The historical chart initializes the average at the close at index \(n\), counting the first candle as index zero.

{% include formula_chart.html id="kaufman-average-step" %}

## Interpretation
When ER is high, KAMA moves closer to price and captures trends. When ER is low, KAMA smooths more and avoids noise.

## Example
A trader uses a 10 period ER with fast 2 and slow 30. During a trend, KAMA hugs price and provides timely signals. During a range, it flattens and reduces false signals.

## Practical notes
KAMA works well as a trend filter when combined with breakouts or momentum signals.

## Practical checklist
- Define the time horizon for Kaufman Adaptive Moving Average (KAMA) and the market context.
- Identify the data inputs you trust, such as price, volume, or schedule dates.
- Write a clear entry and exit rule before committing capital.
- Size the position so a single error does not damage the account.
- Document the result to improve repeatability.

## Common pitfalls
- Treating Kaufman Adaptive Moving Average (KAMA) as a standalone signal instead of context.
- Ignoring liquidity, spreads, and execution friction.
- Using a rule on a different timeframe than it was designed for.
- Overfitting a small sample of past examples.
- Assuming the same behavior in abnormal volatility.

## Data and measurement
Good analysis starts with consistent data. For Kaufman Adaptive Moving Average (KAMA), confirm the data source, the time zone, and the sampling frequency. If the concept depends on settlement or schedule dates, align the calendar with the exchange rules. If it depends on price action, consider using adjusted data to handle corporate actions.

## Risk management notes
Risk control is essential when applying Kaufman Adaptive Moving Average (KAMA). Define the maximum loss per trade, the total exposure across related positions, and the conditions that invalidate the idea. A plan for fast exits is useful when markets move sharply.

## Variations and related terms
Many traders use Kaufman Adaptive Moving Average (KAMA) alongside broader concepts such as trend analysis, volatility regimes, and liquidity conditions. Similar tools may exist with different names or slightly different definitions, so clear documentation prevents confusion.
