# Least Absolute Deviations (LAD)

Least Absolute Deviations (LAD) is an [optimization](../o/optimization.md) technique used in statistical modeling and [regression analysis](../r/regression_analysis.md) which minimizes the sum of the absolute differences (errors) between the observed values and the predicted values. This method is particularly useful in cases where the data contains outliers or is not normally distributed, as LAD is more [robust](../r/robust.md) to outliers compared to methods like ordinary least squares (OLS), which minimize the sum of squared differences.

### Introduction

In [financial markets](../f/financial_market.md), especially in [algorithmic trading](../a/algorithmic_trading.md), models need to accurately predict [asset](../a/asset.md) prices, returns, or other key indicators. The precision of these predictions relies heavily on the [underlying](../u/underlying.md) statistical method used for building the model. Traditional methods like ordinary [least squares regression](../l/least_squares_regression.md) may not adequately perform when data is prone to outliers or heavy-tailed distributions. Least Absolute Deviations regression, on the other hand, offers a [robust](../r/robust.md) alternative by minimizing the sum of absolute errors rather than the sum of squared errors.

### Mathematical Formulation

Given a set of data points \((x_i, y_i)\) where \(i = 1,2,...,n\), the goal in Least Absolute Deviations is to find the coefficients \( \beta_0, \beta_1,..., \beta_k \) that minimize the objective function:

<!-- formula-chart: quantile-regression-line -->

\[ \text{Minimize} \sum_{i=1}^{n} |y_i - ( \beta_0 + \beta_1 x_{i1} + \beta_2 x_{i2} +... + \beta_k x_{ik} )| \]

{% include formula_chart.html id="quantile-regression-line" %}

Here, \(y_i\) represents the observed [value](../v/value.md) and \( \beta_0 + \beta_1 x_{i1} + \beta_2 x_{i2} +... + \beta_k x_{ik} \) is the predicted [value](../v/value.md).

### Why Choose LAD in Algorithmic Trading?

1. **Robustness**: LAD is less sensitive to extreme values as it minimizes the absolute rather than the squared differences. This characteristic is beneficial when dealing with [market](../m/market.md) data that often contain outliers.

2. **Better Performance with Fat-Tails**: Financial data often exhibit heavy tails (extreme deviations from the mean are more frequent than in a [normal distribution](../n/normal_distribution_in_trading.md)). LAD can [handle](../h/handle.md) such data distributions more effectively.

3. **[Scalability](../s/scalability.md)**: Contemporary [algorithmic trading](../a/algorithmic_trading.md) systems require models that scale well with high-dimensional data. LAD can be computationally efficient, especially with advanced [optimization](../o/optimization.md) algorithms.

### Computing Least Absolute Deviations

The [optimization](../o/optimization.md) problem posed by LAD is non-differentiable due to the absolute [value](../v/value.md) function, which makes it challenging to solve using traditional gradient-based methods. However, there are several approaches to tackle this:

1. **[Linear Programming](../l/linear_programming_in_trading.md)**: The LAD problem can be transformed into a [linear programming](../l/linear_programming_in_trading.md) problem, which can then be solved using standard [linear programming](../l/linear_programming_in_trading.md) techniques.

2. **Subgradient Methods**: These methods can [handle](../h/handle.md) non-differentiable functions by using subgradients instead of gradients.

3. **Simplex Method**: The Simplex Method can be used to find the minimum of the [linear programming](../l/linear_programming_in_trading.md) problem reformulation of LAD.

### Applications in Algorithmic Trading

- **[Trend Following](../t/trend_following.md) Models**: By emphasizing prediction accuracy over managing error squared, LAD can improve [trend](../t/trend.md)-following models which are critical in [algorithmic trading](../a/algorithmic_trading.md) strategies like [momentum trading](../m/momentum_trading.md).

- **[Risk Management](../r/risk_management.md)**: In [risk management](../r/risk_management.md) models, minimizing absolute losses may better reflect real-world scenarios where outliers can heavily impact financial decisions.

- **[Portfolio Optimization](../p/portfolio_optimization.md)**: LAD can be integrated within [portfolio optimization](../p/portfolio_optimization.md) frameworks to minimize [risk profiles](../r/risk_profiles.md) that emphasize tail-[risk measures](../r/risk_measures.md) rather than variance.

### Examples of Companies Implementing LAD

1. **AQR [Capital](../c/capital.md) Management**: AQR is known for its [quantitative analysis](../q/quantitative_analysis.md) and [robust](../r/robust.md) modeling techniques which could involve sophisticated methods like LAD. More info at AQR.

2. **Two Sigma**: This [hedge fund](../h/hedge_fund.md) relies heavily on [data science](../d/data_science_in_trading.md) and statistical methods. While their public documentation is limited, their emphasis on [robust](../r/robust.md) [predictive modeling](../p/predictive_modeling.md) aligns with LAD principles. More details can be found at Two Sigma.

3. **Renaissance Technologies**: Another leading name in [quantitative finance](../q/quantitative_finance.md), Renaissance Technologies might [leverage](../l/leverage.md) [robust](../r/robust.md) statistical techniques like LAD to minimize model inaccuracies in the face of [market anomalies](../m/market_anomalies.md). Visit Renaissance Technologies for more information.

### Conclusion

Least Absolute Deviations [offer](../o/offer.md) a [robust](../r/robust.md) alternative to traditional least squares methods, making it valuable for [algorithmic trading](../a/algorithmic_trading.md) applications. Its ability to [handle](../h/handle.md) outliers and fat-tailed distributions makes it particularly well-suited for the kinds of data encountered in [financial markets](../f/financial_market.md). Companies like AQR, Two Sigma, and Renaissance Technologies may use such methods to enhance their [predictive models](../p/predictive_models_in_trading.md), ensuring greater accuracy and better [risk management](../r/risk_management.md) in their [trading strategies](../t/trading_strategies.md).
