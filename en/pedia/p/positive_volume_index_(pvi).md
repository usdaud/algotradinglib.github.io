# Positive Volume Index (PVI)

The positive volume index is a momentum indicator that focuses on days when volume increases. It assumes that informed traders are more active on higher volume days.

{% include indicator_chart.html id="PositiveVolumeIndex" %}

## Calculation

Start at 1,000 on the first candle and apply the closing-price return on candles with strictly higher volume than the preceding candle. Equal or lower volume leaves the index at its previous value.

<!-- formula-chart: PositiveVolumeIndex -->

\[ \mathrm{PVI}_t=\begin{cases}\mathrm{PVI}_{t-1}\cdot\frac{C_t}{C_{t-1}},&V_t>V_{t-1}\\ \mathrm{PVI}_{t-1},&V_t\le V_{t-1}\end{cases} \]

Here \(C_t\) and \(V_t\) are closing price and volume for candle \(t\).

## Interpretation
A rising PVI suggests accumulation on higher volume days. Traders often compare the PVI to a moving average to identify trend direction.

## Example
Price rises on days of increasing volume, causing the PVI to trend upward. A trader sees this as confirmation of bullish participation.

## Practical notes
PVI is usually paired with the negative volume index for a more complete view of volume behavior.

## Practical checklist

- Define the time horizon for the Positive Volume Index (PVI) and the market context
- Identify the data inputs you trust, such as price, volume, or schedule dates
- Write a clear entry and exit rule before committing capital
- Size the position so a single error does not damage the account
- Document the result to improve repeatability

## Common pitfalls

- Treating the Positive Volume Index (PVI) as a standalone signal instead of context
- Ignoring liquidity, spreads, and execution friction
- Using a rule on a different timeframe than it was designed for
- Overfitting a small sample of past examples
- Assuming the same behavior in abnormal volatility

## Data and measurement

Good analysis starts with consistent data. For the Positive Volume Index (PVI), confirm the data source, the time zone, and the sampling frequency. If the concept depends on settlement or schedule dates, align the calendar with exchange rules. If it depends on price action, consider using adjusted data to handle corporate actions.

## Risk management notes

Risk control is essential when applying the Positive Volume Index (PVI). Define the maximum loss per trade, the total exposure across related positions, and the conditions that invalidate the idea. A plan for fast exits is useful when markets move sharply.

## Variations and related terms

Many traders use the Positive Volume Index (PVI) alongside broader concepts such as trend analysis, volatility regimes, and liquidity conditions. Similar tools may exist with different names or slightly different definitions, so clear documentation prevents confusion.
