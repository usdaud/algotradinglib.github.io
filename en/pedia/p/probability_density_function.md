# Probability Density Function (PDF)

In [probability theory](../p/probability_theory_in_trading.md) and [statistics](../s/statistics.md), a probability density function (PDF) describes how probability is distributed across the values of a continuous random variable. Integrating the density over a range gives the probability of that range.

## Introduction to PDFs

The PDF, denoted typically by \( f(x) \), provides a density rather than direct probabilities. For a continuous random variable \( X \), the probability that \( X \) falls within a particular [range](../r/range.md) of values \( [a, b] \) is given by the integral of the PDF over that [range](../r/range.md):

<!-- formula-chart: continuous-interval-probability -->

\[ P(a \leq X \leq b) = \int_{a}^{b} f(x) \, dx = F(b)-F(a),\quad a\le b \]

{% include formula_chart.html id="continuous-interval-probability" %}

Unlike discrete distributions where we sum probabilities, for continuous distributions, we integrate the PDF.

## Properties of PDFs

### Non-negativity

A PDF never takes a negative [value](../v/value.md):

<!-- formula-chart: continuous-interval-probability -->

\[ f(x) \geq 0 \text{ for all } x \]

### Normalization

The total integral of the PDF over all possible values of the random variable must be equal to 1:

<!-- formula-chart: continuous-interval-probability -->

\[ \int_{-\infty}^{\infty} f(x) \, dx = 1 \]

### Probability from a PDF

The probability that the random variable \( X \) falls within the interval \( [a, b] \) can be calculated as:

<!-- formula-chart: continuous-interval-probability -->

\[ P(a \leq X \leq b) = \int_{a}^{b} f(x) \, dx \]

This implies that the area under the curve of the PDF over the interval \( [a, b] \) represents the probability of \( X \) falling within that interval.

## Common PDFs in Algo-trading

### Normal (Gaussian) Distribution

One of the most commonly used PDFs is the [normal distribution](../n/normal_distribution_in_trading.md), also known as the [Gaussian distribution](../g/gaussian_distribution.md). Its PDF is given by:

<!-- formula-chart: normal-density -->
\[ f(x | \mu, \sigma^2) = \frac{1}{\sqrt{2\pi\sigma^2}} e^{-\frac{(x-\mu)^2}{2\sigma^2}} \]

{% include formula_chart.html id="normal-density" %}

Here \(\mu\) is the mean and \(\sigma^2\) is the variance. Under the conditions of the [central limit theorem](../c/central_limit_theorem_in_trading.md), standardized sums converge in distribution to a standard normal random variable.

### Log-normal Distribution

The [log-normal distribution](../l/log-normal_distribution.md) is another important PDF in [finance](../f/finance.md). If a random variable \( X \) follows a [normal distribution](../n/normal_distribution_in_trading.md), then \( Y = \exp(X) \) follows a [log-normal distribution](../l/log-normal_distribution.md). The PDF of a [log-normal distribution](../l/log-normal_distribution.md) is:

<!-- formula-chart: lognormal-density -->
\[ f(y | \mu, \sigma^2) = \frac{1}{y\sigma\sqrt{2\pi}} e^{-\frac{(\ln y - \mu)^2}{2\sigma^2}} \]

{% include formula_chart.html id="lognormal-density" %}

This [distribution](../d/distribution.md) is useful for modeling prices of [stocks](../s/stock.md) and other financial assets, as it assumes that the [underlying](../u/underlying.md) log returns are normally distributed.

### Exponential Distribution

The exponential [distribution](../d/distribution.md) is often used to model time intervals in algo-trading, such as the time between trades. Its PDF is given by:

<!-- formula-chart: exponential-density -->

\[ f(x\mid\lambda)=\begin{cases}\lambda e^{-\lambda x}&x\ge0\\0&x<0\end{cases},\qquad \lambda>0 \]

{% include formula_chart.html id="exponential-density" %}

Here \(\lambda\) is the rate parameter. The exponential distribution is memoryless.

### Cauchy Distribution

The Cauchy [distribution](../d/distribution.md) is a heavy-tailed [distribution](../d/distribution.md) that can model large price movements in the [market](../m/market.md). Its PDF is:

<!-- formula-chart: cauchy-density -->

\[ f(x\mid x_0,\gamma)=\frac{1}{\pi\gamma\left[1+\left(\frac{x-x_0}{\gamma}\right)^2\right]},\qquad \gamma>0 \]

{% include formula_chart.html id="cauchy-density" model="continuous-interval-probability" inputs='{"intervalFamily":"intervalCauchy"}' %}

Here \(x_0\) is the location parameter and \(\gamma\) is the scale.

## Application of PDFs in Algo-trading

### Risk Management

Understanding the [distribution](../d/distribution.md) of returns, volatilities, and other financial metrics is critical in managing [risk](../r/risk.md). PDFs help in measuring and predicting these distributions, thus enabling traders to [hedge](../h/hedge.md) their portfolios effectively.

### Option Pricing

PDFs play a crucial role in the pricing of [options](../o/options.md) and other [derivatives](../d/derivatives.md). The famous [Black-Scholes model](../b/black-scholes_model.md) uses the [normal distribution](../n/normal_distribution_in_trading.md) to estimate the prices of [European options](../e/european_options.md).

**[Black-Scholes Model](../b/black-scholes_model.md):**
<!-- formula-chart: black-scholes-call -->
\[ C = S_0 N(d_1) - Xe^{-rt} N(d_2) \]

{% include formula_chart.html id="black-scholes-call" %}

Where:
\[ d_1 = \frac{\ln(S_0/X) + (r+\sigma^2/2) \cdot t}{\sigma \cdot \sqrt{t}} \]
\[ d_2 = d_1 - \sigma \cdot \sqrt{t} \]

Here, \( N(\cdot) \) is the [cumulative distribution function](../c/cumulative_distribution_function_in_trading.md) (CDF) of the standard [normal distribution](../n/normal_distribution_in_trading.md), which is derived from its PDF.

### Statistical Arbitrage

Statistical [arbitrage](../a/arbitrage.md) strategies rely heavily on the statistical properties of financial data. PDFs help in creating models to find and exploit small inefficiencies in the [market](../m/market.md). [Hedge](../h/hedge.md) funds and trading firms, like Renaissance Technologies and Two Sigma, develop sophisticated statistical models based on PDFs to identify [arbitrage](../a/arbitrage.md) opportunities.

**Renaissance Technologies:** Renaissance Technologies
**Two Sigma:** Two Sigma

### Backtesting Strategies

PDFs are used in [backtesting](../b/backtesting.md) to model the historical performance of a [trading strategy](../t/trading_strategy.md). By assuming certain distributions for [return](../r/return.md) data, traders can predict probable outcomes and understand the [risk](../r/risk.md)-reward profile of their strategies.

## Conclusion

The Probability Density Function is a foundational concept in [statistics](../s/statistics.md) that finds extensive application in the world of algo-trading. Whether it's for [risk management](../r/risk_management.md), pricing [derivatives](../d/derivatives.md), or developing [trading strategies](../t/trading_strategies.md), understanding and leveraging PDFs allows traders to build more accurate and sophisticated models. As [financial markets](../f/financial_market.md) continue to evolve, the role of PDFs in driving innovations within algo-trading [will](../w/will.md) only grow.
