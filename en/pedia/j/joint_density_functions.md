# Joint Density Functions

In [probability theory](../p/probability_theory_in_trading.md) and [statistics](../s/statistics.md), [joint](../j/joint.md) density functions are a crucial concept, especially in the realm of multivariate distributions. They are employed to describe the likelihood that two or more [random variables](../r/random_variables.md) take specific values at the same time.

## Joint Probability Density Function (PDF)

A joint density assigns probability to regions of values through integration. For a rectangle with limits \(a,b\) for \(X\) and \(c,d\) for \(Y\), the probability is

<!-- formula-chart: bivariate-normal-cdf -->

\[ P(a \leq X \leq b, c \leq Y \leq d) = \int_{a}^{b} \int_{c}^{d} f_{X,Y}(x, y) \, dy \, dx \]

For the [joint](../j/joint.md) density function \(f_{X,Y}\) to be valid, it must satisfy the following properties:
1. **Non-negativity**: \( f_{X,Y}(x, y) \geq 0 \) for all \(x, y\).
2. **Normalized**: The total integral of the density function over all possible values must equal 1:

<!-- formula-chart: bivariate-normal-cdf -->

\[ \int_{-\infty}^{\infty} \int_{-\infty}^{\infty} f_{X,Y}(x, y) \, dy \, dx = 1 \]

{% include formula_chart.html id="bivariate-normal-cdf" %}


## Marginal Density Functions

Given a [joint](../j/joint.md) density function of two [random variables](../r/random_variables.md), we can extract the marginal densities of each variable by integrating the [joint](../j/joint.md) density over the [range](../r/range.md) of the other variable. For a [joint](../j/joint.md) density function \(f_{X,Y}(x, y)\), the marginal densities \(f_X(x)\) and \(f_Y(y)\) are given by:

<!-- formula-chart: bivariate-normal-density -->

\[ f_X(x) = \int_{-\infty}^{\infty} f_{X,Y}(x, y) \, dy \]

<!-- formula-chart: bivariate-normal-density -->

\[ f_Y(y) = \int_{-\infty}^{\infty} f_{X,Y}(x, y) \, dx \]

A marginal density describes one variable after integrating over the other. The variables can still be dependent.

## Conditional Density Functions

The conditional density function provides the density of one variable given that the other variable takes a specific [value](../v/value.md). If we want the density of \(X\) given \(Y = y\), denoted by \(f_{X|Y}(x|y)\), we use:

<!-- formula-chart: bivariate-normal-density -->

\[ f_{X|Y}(x|y) = \frac{f_{X,Y}(x, y)}{f_Y(y)} \]

Similarly, for \(Y\) given \(X = x\):

<!-- formula-chart: bivariate-normal-density -->

\[ f_{Y|X}(y|x) = \frac{f_{X,Y}(x, y)}{f_X(x)} \]

These conditional densities can reveal dependencies between the variables.

## Independence of Random Variables

Two [random variables](../r/random_variables.md) \(X\) and \(Y\) are considered independent if their [joint](../j/joint.md) density function can be expressed as the product of their marginal densities:

<!-- formula-chart: bivariate-normal-density -->

\[ f_{X,Y}(x, y) = f_X(x) \cdot f_Y(y) \]

Independence implies that knowing the [value](../v/value.md) of one variable provides no information about the other.

## Expectations and Moments

The expectation of a function \(g(X, Y)\) with respect to the [joint](../j/joint.md) density function \(f_{X,Y}(x, y)\) is given by:

<!-- formula-chart: bivariate-normal-density -->

\[ E[g(X, Y)] = \int_{-\infty}^{\infty} \int_{-\infty}^{\infty} g(x, y) f_{X,Y}(x, y) \, dy \, dx \]

The normal example evaluates \(g(x,y)=xy\). Its expected product is \(E[XY]=\mu_X\mu_Y+\rho\sigma_X\sigma_Y\).

Important moments such as the mean and variance can be derived using the [joint](../j/joint.md) density function.

## Covariance and Correlation

The [covariance](../c/covariance.md) measures the [joint](../j/joint.md) [variability](../v/variability.md) of \(X\) and \(Y\):

<!-- formula-chart: bivariate-normal-density -->

\[ \text{Cov}(X, Y) = E[(X - E[X])(Y - E[Y])] \]

Using [joint](../j/joint.md) density, it is expressed as:

<!-- formula-chart: bivariate-normal-density -->

\[ \text{Cov}(X, Y) = \int_{-\infty}^{\infty} \int_{-\infty}^{\infty} (x - \mu_X)(y - \mu_Y) f_{X,Y}(x, y) \, dy \, dx \]

The [correlation coefficient](../c/correlation_coefficient.md) is the standardized measure of this [covariance](../c/covariance.md):

<!-- formula-chart: RollingReturnCorrelation -->
\[ \rho_{X,Y} = \frac{\text{Cov}(X, Y)}{\sigma_X \sigma_Y} \]

{% include indicator_chart.html id="RollingReturnCorrelation" %}

where \(\sigma_X\) and \(\sigma_Y\) are the standard deviations of \(X\) and \(Y\).

## Applications in Algorithmic Trading

In [algorithmic trading](../a/algorithmic_trading.md), [joint](../j/joint.md) density functions can be employed in various ways, including:

1. **[Risk Management](../r/risk_management.md)**: Understanding the [joint](../j/joint.md) [distribution](../d/distribution.md) of [asset](../a/asset.md) returns is crucial for [portfolio optimization](../p/portfolio_optimization.md) and [risk](../r/risk.md) assessment. For example, the [joint](../j/joint.md) density function of stock returns and [market](../m/market.md) indices helps in identifying [hedging strategies](../h/hedging_strategies.md).

2. **Option Pricing**: The [valuation](../v/valuation.md) of multi-[asset](../a/asset.md) [options](../o/options.md) can rely on the [joint](../j/joint.md) [distribution](../d/distribution.md) of [underlying asset](../u/underlying_asset.md) prices. Models like the multivariate Black-Scholes use [joint](../j/joint.md) densities to price basket [options](../o/options.md).

3. **Statistical [Arbitrage](../a/arbitrage.md)**: [Joint](../j/joint.md) densities can be used to identify and exploit statistical relationships between different assets or financial instruments.

4. **[Machine Learning](../m/machine_learning.md) Models**: In [financial modeling](../f/financial_modeling.md), [joint](../j/joint.md) density estimation can improve the performance of models predicting [asset](../a/asset.md) prices by capturing dependencies between variables.

### Example: Gaussian Copula

A bivariate normal pair has means \(\mu_X,\mu_Y\), positive standard deviations \(\sigma_X,\sigma_Y\), and correlation \(\rho\) between −1 and 1. The standardized coordinates are \(z=(x-\mu_X)/\sigma_X\) and \(w=(y-\mu_Y)/\sigma_Y\). [Penn State STAT 505](https://online.stat.psu.edu/stat505/Lesson04)

<!-- formula-chart: bivariate-normal-density -->

\[
f_{X,Y}(x,y)=\frac{1}{2\pi\sigma_X\sigma_Y\sqrt{1-\rho^2}}
\exp\left(-\frac{z^2-2\rho zw+w^2}{2(1-\rho^2)}\right)
\]

For the conditional density given \(Y=y\), the mean is \(\mu_X+\rho\sigma_Xw\) and the variance is \(\sigma_X^2(1-\rho^2)\). Setting \(\rho=0\) makes the normal marginals independent. [Penn State STAT 505](https://online.stat.psu.edu/stat505/Lesson06)

To obtain the Gaussian copula, transform the standardized normal variables into uniform variables \(u=\Phi(z)\) and \(v=\Phi(w)\). Divide the standardized joint density \(\phi_\rho(z,w)\) by the two standard normal marginal densities.

<!-- formula-chart: bivariate-normal-density -->

\[
c_\rho(u,v)=\frac{\phi_\rho(\Phi^{-1}(u),\Phi^{-1}(v))}
{\phi(\Phi^{-1}(u))\phi(\Phi^{-1}(v))}
\]

{% include formula_chart.html id="bivariate-normal-density" %}

## Conclusion

Understanding [joint](../j/joint.md) density functions is foundational for dealing with multivariate data in probability and [statistics](../s/statistics.md). In the context of [algorithmic trading](../a/algorithmic_trading.md), these concepts are vital for modeling [asset](../a/asset.md) returns, developing [trading strategies](../t/trading_strategies.md), and managing [risk](../r/risk.md) effectively. The ability to analyze and comprehend the [joint](../j/joint.md) behavior of [multiple](../m/multiple.md) financial variables offers a significant advantage in the competitive landscape of [algorithmic trading](../a/algorithmic_trading.md).