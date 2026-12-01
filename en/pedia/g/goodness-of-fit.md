# Goodness-of-Fit

Goodness-of-Fit is a statistical analysis term that describes how well a statistical model fits a set of observations. Measures of goodness-of-fit typically summarize the discrepancy between observed values and the values expected under the model in question. In the context of algo trading, it is used for validating models that predict [market](../m/market.md) movements or price changes. Proper understanding and evaluation of goodness-of-fit ensure that the [trading strategy](../t/trading_strategy.md) behaves as expected under different [market](../m/market.md) conditions.

## Key Concepts and Measures of Goodness-of-Fit

### 1. **Chi-Square Test**

The [Chi-Square Test](../c/chi-square_test.md) is a statistical test to determine if there is a significant difference between the expected frequencies and the observed frequencies in one or more categories. This test can be used in algo trading to [check](../c/check.md) the fit of expected price movements to actual movements.

#### Formula:
\[ \chi^2 = \sum_{i=1}^n \frac{(O_i - E_i)^2}{E_i} \]
Where:
- \( O_i \) = Observed frequency
- \( E_i \) = Expected frequency

Chi-Square tests are particularly useful for [hypothesis testing](../h/hypothesis_testing.md) and can indicate whether differences between observed and expected values are due to random chance or if something more systematic is at play.

### 2. **Kolmogorov-Smirnov Test**

For ordered values \(Y_{(1)},\ldots,Y_{(n)}\), compare both sides of the empirical CDF at each value to a specified continuous reference CDF \(F\). The largest vertical gap is the Kolmogorov–Smirnov statistic. [NIST handbook](https://www.itl.nist.gov/div898/handbook/eda/section3/eda35g.htm)

<!-- formula-chart: normal-fit-statistics -->

\[ D_n=\max_{1\le i\le n}\left\{\frac{i}{n}-F(Y_{(i)}),\ F(Y_{(i)})-\frac{i-1}{n}\right\} \]

### 3. **Anderson-Darling Test**

<!-- formula-chart: normal-fit-statistics -->

\[ A^2=-n-\frac1n\sum_{i=1}^n(2i-1)\left[\ln F(Y_{(i)})+\ln\bigl(1-F(Y_{(n+1-i)})\bigr)\right] \]

The Anderson–Darling statistic upweights discrepancies in the tails. The example uses a normal reference law with specified mean and standard deviation. Its output shows the two statistics. Critical values depend on the reference distribution and how its parameters were obtained. [NIST handbook](https://www.itl.nist.gov/div898/handbook/eda/section3/eda35e.htm)

{% include formula_chart.html id="normal-fit-statistics" %}

### 4. **Hansen’s Test**

Let \(\bar g(\widehat\theta)\) contain \(m\) sample mean moments at the fit, \(\widehat S\) estimate their long-run covariance, and \(k\) be the number of estimated parameters. Under the standard efficient GMM assumptions and valid overidentifying restrictions, \(J\) converges to a chi-square distribution with \(m-k\) degrees of freedom. [Hansen's original paper](https://larspeterhansen.org/wp-content/uploads/2016/11/Hansen-econometrica-GMM.pdf)

<!-- formula-chart: hansen-overidentification-test -->

\[ J=n\,\bar g(\widehat\theta)^\top\widehat S^{-1}\bar g(\widehat\theta),\qquad \mathrm{df}=m-k \]

{% include formula_chart.html id="hansen-overidentification-test" %}

### 5. **Bayesian Information Criterion (BIC)**

<!-- formula-chart: fit-information-criteria -->

\[ \operatorname{BIC}=-2\ell+k\ln n \]

### 6. **Akaike Information Criterion (AIC)**

<!-- formula-chart: fit-information-criteria -->

\[ \operatorname{AIC}=-2\ell+2k \]

Here \(\ell\) is the maximized natural log likelihood, \(k\) counts fitted parameters, and \(n\) is the sample size. Lower values are preferred when comparing models fitted to the same data. [Akaike](https://doi.org/10.1109/TAC.1974.1100705) · [Schwarz](https://doi.org/10.1214/aos/1176344136)

{% include formula_chart.html id="fit-information-criteria" %}

### 7. **R-Squared**

With an intercept, the coefficient of determination measures the proportion of sample variation explained by the fitted regression. The residual and total sums of squares use the same observations. Held-out observations measure predictive performance.

<!-- formula-chart: multiple-linear-fit -->

\[ R^2=1-\frac{\operatorname{SS}_{\rm res}}{\operatorname{SS}_{\rm tot}} \]

{% include formula_chart.html id="multiple-linear-fit" %}

## Practical Applications in Algo Trading

### Model Validation and Selection

Before deploying an [algorithmic trading](../a/algorithmic_trading.md) model, it is necessary to validate its effectiveness. Goodness-of-fit measures help in selecting the appropriate model by quantifying the fit between the model predictions and actual [market](../m/market.md) data. For instance, traders can compare [multiple](../m/multiple.md) models using AIC or BIC and select the one with the lowest criterion [value](../v/value.md). This approach ensures that the chosen model balances complexity and fit adequately.

### Risk Management

Understanding how well a model fits the data helps in assessing the potential risks associated with [trading strategies](../t/trading_strategies.md). Tests like the Anderson-Darling test, which emphasize tail behaviors, can be particularly informative. In markets with significant tail risks, ensuring that the model accurately captures these extreme events is crucial for effective [risk management](../r/risk_management.md).

### Algorithm Performance Monitoring

Once a model is deployed, continuous monitoring using goodness-of-fit measures is essential. Any significant deviations in expected versus actual performance can signal the need for model adjustments or potential issues with [market](../m/market.md) assumptions. Real-time monitoring tools can implement chi-square tests or KS tests to alert traders to discrepancies, facilitating timely interventions.

### Calibration and Fine-tuning

Goodness-of-fit [statistics](../s/statistics.md) also aid in the calibration of [trading models](../t/trading_models.md). By analyzing where and how a model is underperforming, traders can fine-tune input parameters to better align with [market](../m/market.md) behaviors. Hansen’s test, for example, can reveal overidentification issues that can be corrected for improved model accuracy.

## Software and Tools

Several [software platforms](../s/software_platforms_for_trading.md) and tools [offer](../o/offer.md) built-in functionalities to assess goodness-of-fit:

- **Matlab**: Provides comprehensive functions for statistical testing, including chi-square goodness-of-fit tests, AIC, and BIC.
- **R**: Equipped with packages like `summarytools` and `fitdistrplus` for a variety of goodness-of-fit tests.
- **Python**: Libraries such as `statsmodels`, `scipy`, and `numpy` [offer](../o/offer.md) [robust](../r/robust.md) implementations of goodness-of-fit procedures.

For practical applications in algo trading, integrating these tools into the trading [infrastructure](../i/infrastructure.md) ensures ongoing validation and model integrity.

## Conclusion

Goodness-of-fit is crucial in the world of algo trading because it ensures that the models employed are appropriate and reliable. By leveraging various statistical tests and criteria, traders can assess, validate, and refine their models to better predict [market](../m/market.md) movements and manage risks effectively. In a highly volatile and unpredictable [market](../m/market.md) environment, [robust](../r/robust.md) goodness-of-fit evaluation stands as one of the pillars of successful [algorithmic trading strategies](../a/algorithmic_trading_strategies.md).