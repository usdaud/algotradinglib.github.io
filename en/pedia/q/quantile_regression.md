# Quantile Regression

Quantile regression estimates conditional quantiles of a response variable rather than the mean. It is useful when the distribution of outcomes is asymmetric or when tail behavior matters.

## Fitting a conditional quantile

The \(\tau\)-quantile, with \(0<\tau<1\), is the threshold with probability \(\tau\) below it in a continuous conditional distribution. For example, \(\tau=0.5\) gives the conditional median. In the one-predictor model, the threshold is a line.

<!-- formula-chart: quantile-regression-line -->

\[ Q_\tau(Y\mid X=x)=a_\tau+b_\tau x \]

For observation \(i\), use residual \(u_i=y_i-a-bx_i\). Choose the intercept and slope that minimize the sum of the asymmetric pinball losses.

<!-- formula-chart: quantile-regression-line -->

\[ (\hat a_\tau,\hat b_\tau)=\arg\min_{a,b}\sum_{i=1}^n \rho_\tau(y_i-a-bx_i) \]

{% include formula_chart.html id="quantile-regression-line" %}

<!-- formula-chart: pinball-loss -->

\[ \rho_\tau(u)=\max(\tau u,(\tau-1)u) \]

At \(\tau=0.5\), pinball loss is half the absolute residual. At \(\tau=0.9\), the same error magnitude costs nine times as much when the fitted value lies below the observation.

{% include formula_chart.html id="pinball-loss" %}

## Quantile forecast on BTC/USD

For each target candle \(t\), use the preceding \(n\) closes as responses and their positions \(0,\ldots,n-1\) as predictors. Refit the line at the selected quantile and evaluate it at position \(n\) for the target candle.

<!-- formula-chart: RollingQuantileForecast -->

\[ \widehat Q_{\tau,t}=\hat a_{\tau,t-1}+n\hat b_{\tau,t-1} \]

{% include indicator_chart.html id="RollingQuantileForecast" %}

## Why It Is Useful
Traditional regression focuses on average outcomes, but trading often depends on tail risk. Quantile regression can model the behavior of returns during extreme conditions, which is valuable for risk management and stress testing.

## Trading Applications
Quantile regression can forecast downside risk thresholds and help build signals that respond to skewed distributions. Estimating expected shortfall requires an estimate of the mean loss beyond the threshold. It can also identify factors that impact the tails differently than the center of the distribution.

## Considerations
Results are sensitive to sample size and regime shifts. Selecting the right quantiles and covariates requires domain knowledge and careful validation. Transaction costs must still be considered when turning quantile predictions into trades.

## Conclusion
Quantile regression adds insight beyond average behavior and helps traders focus on tail outcomes that drive real world risk.

## Practical checklist
- Define the time horizon for Quantile Regression and the market context.
- Identify the data inputs you trust, such as price, volume, or schedule dates.
- Write a clear entry and exit rule before committing capital.
- Size the position so a single error does not damage the account.
- Document the result to improve repeatability.

## Common pitfalls
- Treating Quantile Regression as a standalone signal instead of context.
- Ignoring liquidity, spreads, and execution friction.
- Using a rule on a different timeframe than it was designed for.
- Overfitting a small sample of past examples.
- Assuming the same behavior in abnormal volatility.

## Data and measurement
Good analysis starts with consistent data. For Quantile Regression, confirm the data source, the time zone, and the sampling frequency. If the concept depends on settlement or schedule dates, align the calendar with the exchange rules. If it depends on price action, consider using adjusted data to handle corporate actions.

## Risk management notes
Risk control is essential when applying Quantile Regression. Define the maximum loss per trade, the total exposure across related positions, and the conditions that invalidate the idea. A plan for fast exits is useful when markets move sharply.

## Variations and related terms
Many traders use Quantile Regression alongside broader concepts such as trend analysis, volatility regimes, and liquidity conditions. Similar tools may exist with different names or slightly different definitions, so clear documentation prevents confusion.
