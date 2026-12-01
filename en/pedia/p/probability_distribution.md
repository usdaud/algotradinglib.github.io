# Probability Distribution

A probability [distribution](../d/distribution.md) describes how the values of a random variable are distributed. It provides a mathematical function that gives the probabilities of occurrence of different possible outcomes for an experiment. The probability [distribution](../d/distribution.md) defines whether a variable is discrete, continuous, or both, and it lays the foundation for statistical inference. [Distribution](../d/distribution.md) can be described by probability mass functions (PMFs) for discrete variables or probability density functions (PDFs) for continuous variables.

## Types of Probability Distributions

There are several types of [probability distributions](../p/probability_distributions_in_trading.md) used in various statistical analyses, each serving different purposes based on the nature of the variable and the context. Key types of [probability distributions](../p/probability_distributions_in_trading.md) include:

### Discrete Probability Distributions

#### Binomial Distribution
The [binomial distribution](../b/binomial_distribution.md) models the number of successes in a fixed number of Bernoulli trials, which are yes/no experiments. Each trial is independent, and the probability of success remains constant.

Formula:

<!-- formula-chart: binomial-distribution -->
\[ P(X = k) = \binom{n}{k} p^k (1-p)^{n-k} \]

{% include formula_chart.html id="binomial-distribution" %}

Where:
- \( n \) = number of trials
- \( k \) = number of successful trials
- \( p \) = probability of success in a single trial

Example: Predicting the number of heads in 10 coin flips.

#### Poisson Distribution
The [Poisson distribution](../p/poisson_distribution_in_trading.md) describes the number of events occurring within a fixed interval of time or space, given the average number of times the event occurs over that time.

Formula:

<!-- formula-chart: poisson-distribution -->
\[ P(X = k) = \frac{\lambda^k e^{-\lambda}}{k!} \]

{% include formula_chart.html id="poisson-distribution" %}

Where:
- \( \[lambda](../l/lambda.md) \) = average number of events in an interval
- \( k \) = number of occurrences of an event

Example: Number of emails a person receives in an hour.

### Continuous Probability Distributions

#### Normal Distribution
The [normal distribution](../n/normal_distribution_in_trading.md), also known as [Gaussian distribution](../g/gaussian_distribution.md), is central to [statistics](../s/statistics.md) because of the [central limit theorem](../c/central_limit_theorem_in_trading.md). It has a symmetric, bell-shaped curve defined by its mean (\( \mu \)) and [standard deviation](../s/standard_deviation.md) (\( \sigma \)).

Formula:

<!-- formula-chart: normal-density -->
\[ f(x) = \frac{1}{\sqrt{2\pi\sigma^2}} e^{-\frac{(x-\mu)^2}{2\sigma^2}} \]

{% include formula_chart.html id="normal-density" %}

Example: Heights of people in a population.

#### Exponential Distribution
The exponential [distribution](../d/distribution.md) models the time between events in a [Poisson process](../p/poisson_process_in_trading.md). It is characterized by a constant [hazard rate](../h/hazard_rate.md) and has a memoryless property.

Formula:

<!-- formula-chart: exponential-density -->
\[ f(x;\lambda)=\lambda\cdot e^{-\lambda\cdot x},\quad x\ge0 \]

{% include formula_chart.html id="exponential-density" %}

Where:
- \( \[lambda](../l/lambda.md) \) = rate parameter (inverse of mean)

Example: Time until a radioactive particle decays.

## Probability Distributions in Finance

### Log-Normal Distribution
The [log-normal distribution](../l/log-normal_distribution.md) is useful in [finance](../f/finance.md) for modeling how stock prices evolve over time. If we take the natural logarithm of a log-normally distributed variable, it becomes normally distributed.

Formula:

<!-- formula-chart: lognormal-density -->
\[ f(x; \mu, \sigma) = \frac{1}{x\sigma\sqrt{2\pi}} e^{-\frac{(\ln x - \mu)^2}{2\sigma^2}} \]

{% include formula_chart.html id="lognormal-density" %}

Example: Modeling stock prices for option pricing.

### Student's t-Distribution
The Student's t-[distribution](../d/distribution.md) is particularly useful when dealing with small sample sizes and unknown population variances. It is used extensively in [hypothesis testing](../h/hypothesis_testing.md).

Formula:
<!-- formula-chart: student-t-density -->

\[ f(x) = \frac{\Gamma \left( \frac{\nu + 1}{2} \right )}{\sqrt{\nu \pi} \, \Gamma \left( \frac{\nu}{2} \right )} \left ( 1 + \frac{x^2}{\nu} \right )^{-\frac{\nu + 1}{2}} \]

{% include formula_chart.html id="student-t-density" %}

Where:
- \( \nu \) = [degrees of freedom](../d/degrees_of_freedom.md)
- \( \[Gamma](../g/gamma.md) \) = [Gamma](../g/gamma.md) function

Example: Assessing the probability of returns from a small sample of investments.

## Applications in Algorithmic Trading

In [algorithmic trading](../a/algorithmic_trading.md), [probability distributions](../p/probability_distributions_in_trading.md) play a crucial role in understanding [risk](../r/risk.md), [return](../r/return.md) distributions, and in the development of [trading strategies](../t/trading_strategies.md):

### Value at Risk (VaR)
VaR is a statistical technique used to measure the [risk](../r/risk.md) of loss on a specific [portfolio of financial assets](../p/portfolio_of_financial_assets.md). It utilizes the [normal distribution](../n/normal_distribution_in_trading.md) to estimate the potential loss at a given confidence level over a set time period.

### Monte Carlo Simulations
Monte Carlo simulations use repeated random [sampling](../s/sampling.md) to obtain the [distribution](../d/distribution.md) of an unknown probabilistic entity. It is useful for modeling and understanding the impact of [risk](../r/risk.md) and [uncertainty](../u/uncertainty_in_trading.md) in financial, [project management](../p/project_management.md), cost, and other areas.

### Machine Learning Models
Various [machine learning algorithms](../m/machine_learning_algorithms_in_trading.md) assume [underlying](../u/underlying.md) data distributions. For instance, the Gaussian Naive Bayes classifier assumes that the features follow a [normal distribution](../n/normal_distribution_in_trading.md).

### Regime Switching Models
Regime switching models use different [probability distributions](../p/probability_distributions_in_trading.md) to model changes in [market](../m/market.md) regimes. For example, during volatile periods, returns might be modeled using a mixture of normal distributions.

#### References
- [QuantConnect](../q/quantconnect.md): QuantConnect
- Alphalgo: Alphalgo

By understanding and using different types of [probability distributions](../p/probability_distributions_in_trading.md), traders and financial analysts can create well-informed strategies to optimize their portfolios and enhance their decision-making processes.