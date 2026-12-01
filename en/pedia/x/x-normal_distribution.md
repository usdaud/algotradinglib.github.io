# X-Normal Distribution

The X-[Normal Distribution](../n/normal_distribution_in_trading.md), often referred to as the Johnson's SU [distribution](../d/distribution.md) or simply the SU [distribution](../d/distribution.md), is a continuous [probability distribution](../p/probability_distribution.md) used extensively within the field of [statistics](../s/statistics.md) and more specifically in the analysis of financial data and [algorithmic trading](../a/algorithmic_trading.md). This [distribution](../d/distribution.md) belongs to the family of Johnson distributions, which were introduced by Norman L. Johnson in 1949. These distributions are particularly useful for modeling data that does not conform to the [normal distribution](../n/normal_distribution_in_trading.md) ([Gaussian distribution](../g/gaussian_distribution.md)), especially skewed and heavy-tailed data sets, which are common in financial returns.

## Mathematical Formulation

The Johnson SU family transforms a standard normal variable \(Z\). The shape parameters are \(\gamma\) and \(\delta\). The location is \(\xi\) and the scale is \(\lambda\).

<!-- formula-chart: johnson-su-distribution -->

\[ Y=\xi+\lambda\sinh\left(\frac{Z-\gamma}{\delta}\right),\qquad Z\sim\mathcal N(0,1),\quad\delta>0,\ \lambda>0 \]

### Probability Density Function (PDF)

The density follows from the derivative of the inverse transformation. The standard normal density is \(\phi\).

<!-- formula-chart: johnson-su-distribution -->

\[ z=\frac{y-\xi}{\lambda},\qquad f_Y(y)=\frac{\delta}{\lambda\sqrt{1+z^2}}\,\phi\bigl(\gamma+\delta\operatorname{arsinh}(z)\bigr) \]

### Cumulative Distribution Function (CDF)

Since the transformation is increasing, evaluate the standard normal CDF \(\Phi\) at the inverse transform of \(y\).

<!-- formula-chart: johnson-su-distribution -->

\[ F_Y(y)=\Phi\bigl(\gamma+\delta\operatorname{arsinh}(z)\bigr) \]

### Mean and variance

The mean and variance follow from the exponential moments of a normal variable.

<!-- formula-chart: johnson-su-distribution -->

\[ a=-\gamma/\delta,\qquad w=e^{1/\delta^2},\qquad \mathbf E[Y]=\xi+\lambda\sqrt w\,\sinh(a) \]

<!-- formula-chart: johnson-su-distribution -->

\[ \operatorname{Var}(Y)=\frac{\lambda^2}{2}(w-1)\bigl[w\cosh(2a)+1\bigr] \]

{% include formula_chart.html id="johnson-su-distribution" %}

## Applications in Algorithmic Trading

The field of [algorithmic trading](../a/algorithmic_trading.md) involves the use of complex algorithms and [mathematical models](../m/mathematical_models_in_trading.md) to make trading decisions. The X-[Normal Distribution](../n/normal_distribution_in_trading.md) is particularly useful in this context for several reasons:

### Modeling Financial Returns

Financial returns often exhibit [skewness](../s/skewness.md) and heavy tails—characteristics that are not well modeled by the [normal distribution](../n/normal_distribution_in_trading.md). The flexibility of the X-[Normal Distribution](../n/normal_distribution_in_trading.md) in accommodating these features makes it a valuable tool for financial engineers and quants.

### Risk Management

Proper [risk management](../r/risk_management.md) requires accurate modeling of [asset](../a/asset.md) returns to understand the likelihood of extreme losses. The X-[Normal Distribution](../n/normal_distribution_in_trading.md)'s ability to model heavy tails makes it suitable for [Value](../v/value.md)-at-[Risk](../r/risk.md) (VaR) and Conditional [Value](../v/value.md)-at-[Risk](../r/risk.md) (CVaR) calculations, which are critical in [risk management](../r/risk_management.md) contexts.

### Option Pricing

[Option pricing models](../o/option_pricing_models.md) often assume normally distributed returns; however, real [market](../m/market.md) data usually exhibits [skewness and kurtosis](../s/skewness_and_kurtosis.md). By using the X-[Normal Distribution](../n/normal_distribution_in_trading.md) to model the [underlying asset](../u/underlying_asset.md)'s [return](../r/return.md) [distribution](../d/distribution.md), traders can achieve more accurate option prices and [hedging strategies](../h/hedging_strategies.md).

### Portfolio Optimization

In [portfolio optimization](../p/portfolio_optimization.md), the assumption of normality can lead to suboptimal [asset](../a/asset.md) allocations. The X-[Normal Distribution](../n/normal_distribution_in_trading.md) allows for more accurate modeling of the [return](../r/return.md) distributions, leading to improved portfolio construction and performance.

## Implementation in R and Python

### R Implementation

```r
# Install the `sn` package
install.packages("sn")

library(sn)

# Fit X-Normal (Johnson's SU) distribution to data
data <- rnorm(100) # Example data
fit <- selm(y ~ 1, data.frame(y=data), family="SN")

# Parameters
params <- coef(fit)
[gamma](../g/gamma.md) <- params[1]
[delta](../d/delta.md) <- params[2]
xi <- params[3]
[lambda](../l/lambda.md) <- params[4]
```

### Python Implementation

```python
[import](../i/import.md) numpy as np
[import](../i/import.md) scipy.stats as stats
from scipy.optimize [import](../i/import.md) minimize

# Define the PDF of the X-Normal Distribution
def x_normal_pdf(y, [gamma](../g/gamma.md), [delta](../d/delta.md), xi, lambda_):
    sinh_part = np.sinh((y - xi) / [delta](../d/delta.md))
    z = (np.arcsinh(sinh_part) - [gamma](../g/gamma.md)) / lambda_
    pdf = ([delta](../d/delta.md) / np.sqrt(2 * np.pi)) * (np.exp(-0.5 * z**2) / np.sqrt(1 + sinh_part**2))
    [return](../r/return.md) pdf

# Sample data
data = np.random.randn(100)

# Log-likelihood function
def log_likelihood(params):
    [gamma](../g/gamma.md), [delta](../d/delta.md), xi, lambda_ = params
    pdf_vals = x_normal_pdf(data, [gamma](../g/gamma.md), [delta](../d/delta.md), xi, lambda_)
    [return](../r/return.md) -np.sum(np.log(pdf_vals))

# Initial parameter guesses
initial_params = [0, 1, 0, 1]

# Fit the model
result = minimize(log_likelihood, initial_params, method='Nelder-Mead')

fit_params = result.x
[gamma](../g/gamma.md), [delta](../d/delta.md), xi, lambda_ = fit_params
```

## Companies Utilizing X-Normal Distribution

Several companies and financial institutions employ advanced statistical methods like the X-[Normal Distribution](../n/normal_distribution_in_trading.md) for modeling [market](../m/market.md) behavior, [risk management](../r/risk_management.md), and [algorithmic trading](../a/algorithmic_trading.md). Notable examples include:

- **[QuantConnect](../q/quantconnect.md)**:
- **Kensho Technologies**:
- **Numerai**:
- **Two Sigma**:

## Conclusion

The X-[Normal Distribution](../n/normal_distribution_in_trading.md), or Johnson's SU [distribution](../d/distribution.md), is a powerful tool for modeling non-normal financial data. Its flexibility in capturing [skewness](../s/skewness.md) and heavy tails makes it particularly suitable for various applications in [algorithmic trading](../a/algorithmic_trading.md), [risk management](../r/risk_management.md), option pricing, and [portfolio optimization](../p/portfolio_optimization.md). Its usage in modern [financial analysis](../f/financial_analysis.md) highlights the importance of selecting appropriate [probability distributions](../p/probability_distributions_in_trading.md) to account for real-world data behaviors in [order](../o/order.md) to make more informed and effective financial decisions.
