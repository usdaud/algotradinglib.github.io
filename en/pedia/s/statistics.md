# Statistics

Statistics is a branch of mathematics dealing with the collection, analysis, interpretation, presentation, and organization of data. It is a crucial component in a wide array of fields including [finance](../f/finance.md), [economics](../e/economics.md), engineering, medicine, [social sciences](../s/social_sciences.md), and natural sciences. In the realm of trading and [finance](../f/finance.md), particularly in [algorithmic trading](../a/algorithmic_trading.md) and FinTech (Financial Technology), statistics play a pivotal role in driving data-based decisions, optimizing [trading strategies](../t/trading_strategies.md), and managing risks. This document provides a deep dive into the fundamental and advanced statistical concepts essential for professionals in these fields.

## Descriptive Statistics

[Descriptive statistics](../d/descriptive_statistics.md) involves methods for summarizing and organizing data. Descriptive methods help us understand the features of the data by providing simple summaries about the sample and measures.

### Measures of Central Tendency

Central tendency measures provide insights into the central point around which data points cluster.

1. **Mean (Arithmetic Average)**:
 The mean is the sum of all data points divided by the number of data points. It is highly sensitive to outliers.
<!-- formula-chart: descriptive-statistics -->

 \[
 \text{Mean} = \frac{\sum_{i=1}^{n} x_i}{n}
 \]

{% include formula_chart.html id="descriptive-statistics" %}


2. **[Median](../m/median.md)**:
 The [median](../m/median.md) is the middle [value](../v/value.md) of a data set when it is ordered. If the number of observations is even, the [median](../m/median.md) is the average of the two middle numbers.

3. **[Mode](../m/mode.md)**:
 The [mode](../m/mode.md) is the most frequently occurring [value](../v/value.md) in a data set.

### Measures of Dispersion

[Dispersion](../d/dispersion.md) measures [offer](../o/offer.md) insights into the spread or [variability](../v/variability.md) of the data.

1. **[Range](../r/range.md)**:
 The [range](../r/range.md) is the difference between the maximum and minimum values in the data set.
<!-- formula-chart: descriptive-statistics -->

 \[
 \text{[Range](../r/range.md)} = \max(x_i) - \min(x_i)
 \]

2. **Variance**:
 Variance measures the average degree to which each point differs from the mean.
<!-- formula-chart: descriptive-statistics -->

 \[
 \text{Variance} (\sigma^2) = \frac{\sum_{i=1}^{n} (x_i - \mu)^2}{n}
 \]

3. **[Standard Deviation](../s/standard_deviation.md)**:
 The [standard deviation](../s/standard_deviation.md) is the square root of the variance and provides a measure of the amount of variation or [dispersion](../d/dispersion.md) in a set of values.
<!-- formula-chart: descriptive-statistics -->

 \[
 \text{[Standard Deviation](../s/standard_deviation.md)} (\sigma) = \sqrt{\frac{\sum_{i=1}^{n} (x_i - \mu)^2}{n}}
 \]

4. **Interquartile [Range](../r/range.md) (IQR)**:
 The IQR measures the spread of the middle 50% of the data and is the difference between the first [quartile](../q/quartile.md) (Q1) and the third [quartile](../q/quartile.md) (Q3).
<!-- formula-chart: sample-quantiles -->

 \[
 \text{IQR} = Q3 - Q1
 \]

{% include formula_chart.html id="sample-quantiles" %}


### Skewness and Kurtosis

These measures describe the shape of the data [distribution](../d/distribution.md).

1. **[Skewness](../s/skewness.md)**:
 [Skewness](../s/skewness.md) quantifies how asymmetrical the [distribution](../d/distribution.md) of data is around the mean. Positive skew indicates a [distribution](../d/distribution.md) with a long right tail, while negative skew indicates a long left tail.
<!-- formula-chart: sample-shape -->

 \[
\text{Skewness} = \frac{n}{(n-1)(n-2)} \sum_{i=1}^{n} \left( \frac{x_i - \bar{x}}{s} \right)^3
\]

The chart uses the entered observations as the empirical distribution. For the adjusted excess kurtosis \(G_2\), \(s\) is the sample standard deviation with denominator \(n-1\). [NIST handbook](https://www.itl.nist.gov/div898/handbook/eda/section3/eda35b.htm)

{% include formula_chart.html id="sample-shape" %}


2. **[Kurtosis](../k/kurtosis.md)**:
 [Kurtosis](../k/kurtosis.md) measures the "peakedness" of the [distribution](../d/distribution.md). High [kurtosis](../k/kurtosis.md) means more of the variance is due to infrequent extreme deviations.
<!-- formula-chart: sample-shape -->

 \[
G_2 = \frac{n(n+1)}{(n-1)(n-2)(n-3)} \sum_{i=1}^{n} \left( \frac{x_i - \bar{x}}{s} \right)^4 - \frac{3(n-1)^2}{(n-2)(n-3)}
\]

## Inferential Statistics

Inferential statistics allow us to make inferences and predictions about a population based on a sample of data. This involves using [probability theory](../p/probability_theory_in_trading.md) to measure the outcomes of hypotheses and determine the reliability of conclusions.

### Probability Distributions

1. **[Normal Distribution](../n/normal_distribution_in_trading.md)**:
 The [normal distribution](../n/normal_distribution_in_trading.md), also known as [Gaussian distribution](../g/gaussian_distribution.md), is a bell-shaped curve that is symmetrical around the mean. Many financial models assume that returns are normally distributed.

<!-- formula-chart: normal-density -->
\[ f(x|\mu, \sigma) = \frac{1}{\sqrt{2\pi\sigma^2}} e^{ -\frac{(x-\mu)^2}{2\sigma^2} } \]

{% include formula_chart.html id="normal-density" %}

2. **[Binomial Distribution](../b/binomial_distribution.md)**:
 The [binomial distribution](../b/binomial_distribution.md) models the number of successes in a fixed number of independent Bernoulli trials.

<!-- formula-chart: binomial-distribution -->
\[ P(X = k) = \binom{n}{k} p^k (1-p)^{n-k} \]

{% include formula_chart.html id="binomial-distribution" %}

3. **[Poisson Distribution](../p/poisson_distribution_in_trading.md)**:
 The [Poisson distribution](../p/poisson_distribution_in_trading.md) models the number of events occurring within a given interval of time or space.

<!-- formula-chart: poisson-distribution -->
\[ P(X = k) = \frac{\lambda^k e^{-\lambda}}{k!} \]

{% include formula_chart.html id="poisson-distribution" %}

4. **[Log-Normal Distribution](../l/log-normal_distribution.md)**:
 In [finance](../f/finance.md), [asset](../a/asset.md) prices are often modeled as log-normally distributed, which implies that the logarithm of the [asset](../a/asset.md) price is normally distributed.

### Hypothesis Testing

[Hypothesis testing](../h/hypothesis_testing.md) involves making assumptions (hypotheses) about a population parameter and using sample data to test those assumptions.

1. **[Null Hypothesis](../n/null_hypothesis.md) (H0)**:
 A statement of no effect or no difference, which we seek to test.

2. **Alternative Hypothesis (H1)**:
 A statement that indicates the presence of an effect or a difference.

3. **Test Statistics**:
 Calculated statistics that are compared to a threshold [value](../v/value.md) to determine whether to reject the [null hypothesis](../n/null_hypothesis.md).

4. **p-[Value](../v/value.md)**:
 The probability of obtaining test results at least as extreme as the results actually observed, under the assumption that the [null hypothesis](../n/null_hypothesis.md) is correct.

### Confidence Intervals

If the sampling distribution of the mean is normal and the population standard deviation is known, the following interval procedure covers the population mean in a fraction \(1-\alpha\) of repeated samples.

<!-- formula-chart: mean-z-interval -->

\[ \bar x\pm z_{1-\alpha/2}\frac{\sigma}{\sqrt n} \]

{% include formula_chart.html id="mean-z-interval" %}

Here \(\bar x\) is the sample mean, \(z_{1-\alpha/2}\) is the standard normal quantile, \(\sigma\) is the population standard deviation, and \(n\) is the sample size.

### Regression Analysis

[Regression analysis](../r/regression_analysis.md) examines the relationship between one dependent variable and one or more independent variables.

1. **[Linear Regression](../l/linear_regression.md)**:
 \[
 y = \beta_0 + \beta_1 x + \epsilon
 \]
 Where \( y \) is the dependent variable, \( x \) is the independent variable, \( \beta_0 \) is the intercept, \( \beta_1 \) is the slope, and \( \epsilon \) is the [error term](../e/error_term.md).

2. **[Multiple](../m/multiple.md) Regression**:
<!-- formula-chart: factor-linear-prediction -->

 \[
 y = \beta_0 + \beta_1 x_1 + \beta_2 x_2 +... + \beta_p x_p + \epsilon
 \]

{% include formula_chart.html id="factor-linear-prediction" %}


### Time Series Analysis

[Time series analysis](../t/time_series_analysis.md) involves analyzing data that are collected over time to identify trends, seasonal patterns, and other time-dependent structures.

1. **[Autocorrelation](../a/autocorrelation.md)**:
 Measures the similarity between current data points and their past values.


<!-- formula-chart: RollingAutocorrelation -->
\[ \rho(k)=\frac{\sum_{t=1}^{n-k}(x_t-\bar{x})\cdot(x_{t+k}-\bar{x})}{\sum_{t=1}^{n}(x_t-\bar{x})^2} \]

Here \(\bar x\) is the mean of all \(n\) observations.

{% include indicator_chart.html id="RollingAutocorrelation" %}


2. **Moving Averages**:
 Smoothing techniques to investigate trends in the data.

3. **ARIMA Models**:
 AutoRegressive Integrated Moving Average models are used to predict future points in a [time series](../t/time_series.md) by considering past values and past forecast errors.
<!-- formula-chart: ArimaForecast -->

\[ \mathrm{ARIMA}(p,d,q) \]

{% include indicator_chart.html id="ArimaForecast" %}
 Where \( p \) is the [order](../o/order.md) of the autoregressive part, \( d \) is the degree of differencing, and \( q \) is the [order](../o/order.md) of the moving average part.

## Applications in Trading and Finance

### Risk Management

1. **[Value](../v/value.md) at [Risk](../r/risk.md) (VaR)**:
 The \(\alpha\)-quantile of the portfolio loss \(L\) over a chosen horizon.
<!-- formula-chart: HistoricalTailRisk -->

\[ \operatorname{VaR}_\alpha(L)=\inf\{x\in\mathbb R:P(L\le x)\ge\alpha\} \]

2. **Expected [Shortfall](../s/shortfall.md) (ES)**:
 The average of the worst \(1-\alpha\) fraction of losses. With a discrete loss distribution, include just enough probability at the cutoff to fill that fraction.
<!-- formula-chart: HistoricalTailRisk -->

\[ \operatorname{ES}_\alpha(L)=\frac{1}{1-\alpha}\int_\alpha^1\operatorname{VaR}_u(L)\,du \]

{% include indicator_chart.html id="HistoricalTailRisk" %}

### Portfolio Optimization

1. **[Markowitz Portfolio Theory](../m/markowitz_portfolio_theory.md)**:
 Balances expected returns against [risk](../r/risk.md) using the [mean-variance optimization](../m/mean-variance_optimization.md) approach.

2. **[Sharpe Ratio](../s/sharpe_ratio.md)**:
 Measures the performance of an investment compared to a [risk-free asset](../r/risk-free_asset.md), after adjusting for [risk](../r/risk.md).
 \[
 \text{[Sharpe Ratio](../s/sharpe_ratio.md)} = \frac{E(R_p) - R_f}{\sigma_p}
 \]
 Where \( E(R_p) \) is the expected portfolio [return](../r/return.md), \( R_f \) is the [risk](../r/risk.md)-free rate, and \( \sigma_p \) is the [standard deviation](../s/standard_deviation.md) of the portfolio’s [excess return](../e/excess_return.md).

### Algorithmic Trading

1. **Statistical [Arbitrage](../a/arbitrage.md)**:
 Involves [trading strategies](../t/trading_strategies.md) based on the statistical mispricing of one or more assets.

2. **[Mean Reversion](../m/mean_reversion.md)**:
 Assumes that [asset](../a/asset.md) prices [will](../w/will.md) revert to their historical mean over time.

## Advanced Topics

### Machine Learning in Finance

1. **[Supervised Learning](../s/supervised_learning.md)**:
 Models are trained on labeled data.
 - **Regression**: Predicting a continuous output.
 - **Classification**: Predicting a discrete category.

2. **[Unsupervised Learning](../u/unsupervised_learning.md)**:
 Models find hidden patterns in unlabeled data.
 - **Clustering**: Grouping similar data points together.

3. **[Deep Learning](../d/deep_learning.md)**:
 Uses multi-layered [neural networks](../n/neural_networks_in_trading.md) to model complex data relationships.

### Quantitative Finance

1. **[Stochastic Calculus](../s/stochastic_calculus.md)**:
 Used to model random processes in [financial markets](../f/financial_market.md), such as the [Black-Scholes model](../b/black-scholes_model.md) for option pricing.

2. **[Monte Carlo Simulation](../m/monte_carlo_simulation.md)**:
 Uses random [sampling](../s/sampling.md) to estimate the probabilistic outcomes of a model.

### Blockchain and Cryptocurrencies

1. **[Blockchain](../b/blockchain_in_trading.md) Technology**:
 Decentralized ledger technology used for securely recording transactions across a network of computers.

2. **Cryptocurrency Analytics**:
 Statistical and [machine learning](../m/machine_learning.md) techniques applied to the analysis of digital currencies.

## Conclusion

Statistics form the backbone of data analysis in trading and [finance](../f/finance.md). By understanding and applying statistical techniques, traders and financial professionals can make more informed decisions, optimize strategies, and effectively manage [risk](../r/risk.md) in an ever-evolving [market](../m/market.md) landscape. Whether it’s through traditional methods of descriptive and inferential statistics or through modern [machine learning](../m/machine_learning.md) approaches, the role of statistics in [finance](../f/finance.md) is indispensable.

For more detailed information on statistical applications in [finance](../f/finance.md), professionals can visit financial services institutions like Goldman Sachs or [quantitative research](../q/quantitative_research.md) firms like Two Sigma.
