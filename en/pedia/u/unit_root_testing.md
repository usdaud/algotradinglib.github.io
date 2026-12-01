# Unit Root Testing

Unit root testing plays a crucial role in [time series analysis](../t/time_series_analysis.md), especially in the evaluation of financial data for algo-[trading strategies](../t/trading_strategies.md). The presence of a unit root in a [time series](../t/time_series.md) can affect the reliability of statistical inferences, necessitating thorough testing to ascertain the properties of the data. This document delves into the conceptual understanding, methodologies, and applications of unit root testing in the context of [algorithmic trading](../a/algorithmic_trading.md).

## Conceptual Background

### Time Series and Stationarity
A [time series](../t/time_series.md) is a series of data points indexed in time [order](../o/order.md), often used to track variables over time. Stationarity is a key property of [time series](../t/time_series.md) data that must be considered in statistical modelling. A [time series](../t/time_series.md) is said to be stationary if its statistical properties such as mean, variance, and [autocorrelation](../a/autocorrelation.md) are constant over time. Stationary [time series](../t/time_series.md) are easier to model and predict, making them a preferred choice in [econometrics](../e/econometrics_in_trading.md) and [finance](../f/finance.md).

### Unit Root
A unit root is a feature of some [stochastic processes](../s/stochastic_processes.md) that indicates a non-stationary [time series](../t/time_series.md). Essentially, if a [time series](../t/time_series.md) has a unit root, it shows a systematic pattern that is not constant over time, meaning the series can exhibit persistent, random walks. This trait poses challenges in modelling as standard statistical techniques assume stationarity.

## Definitions and Mathematical Representation

Consider a [time series](../t/time_series.md) \( y_t \). The presence of a unit root is often tested using the following autoregressive model:

<!-- formula-chart: ar1-sample-path -->
\[ y_t=c+\rho y_{t-1}+\varepsilon_t \]

{% include formula_chart.html id="ar1-sample-path" %}

Where:
- \( \[rho](../r/rho.md) \) is a parameter.
- \( \epsilon_t \) is a [white noise](../w/white_noise_in_trading.md) [error term](../e/error_term.md).

If \( \[rho](../r/rho.md) = 1 \), the series has a unit root (is non-stationary). Alternatively, if \( |\[rho](../r/rho.md)| < 1 \), the series is stationary.

## Popular Unit Root Tests

Several statistical tests are designed to identify the presence of unit roots in [time series](../t/time_series.md) data. Prominent among these are:

### 1. Augmented Dickey-Fuller (ADF) Test
The ADF test is a widely used method for testing the [null hypothesis](../n/null_hypothesis.md) that a unit root is present in a [time series](../t/time_series.md) sample. It extends the Dickey-Fuller test to include higher-[order](../o/order.md) autoregressive processes.

The test uses the model:

<!-- formula-chart: adf-unit-root-test -->
\[ \Delta y_t=d_t+\gamma y_{t-1}+\sum_{i=1}^{p}\delta_i\Delta y_{t-i}+\varepsilon_t \]

Choose the deterministic term \(d_t\). It can be zero, a constant or a constant plus a linear trend. A lag order of zero gives the Dickey–Fuller regression. The test has a unit root as its null hypothesis.

{% include formula_chart.html id="adf-unit-root-test" %}

<!-- formula-chart: RollingAdfTest -->

\[ \tau_{\mathrm{ADF}}=\frac{\widehat\gamma}{\operatorname{SE}(\widehat\gamma)},\qquad H_0:\gamma=0 \]


{% include indicator_chart.html id="RollingAdfTest" %}

- \(\[alpha](../a/alpha.md)\) is a constant
- \(\[beta](../b/beta.md) t\) is a time [trend](../t/trend.md)
- \(\[Delta](../d/delta.md) y_t\) is the first difference of \( y_t \)
- \(\[gamma](../g/gamma.md), \delta_1,..., \delta_p\) are coefficients

The [null hypothesis](../n/null_hypothesis.md) \( H_0: \[gamma](../g/gamma.md) = 0 \) implies a unit root, meaning non-stationarity.

### 2. Phillips-Perron (PP) Test

The Phillips–Perron test starts from a Dickey–Fuller regression of the change in the series on its previous level. The deterministic term \(d_t\) can be zero, an intercept or an intercept and a linear trend. The null is a unit root.

<!-- formula-chart: pp-unit-root-test -->

\[ \Delta y_t=d_t+\gamma y_{t-1}+e_t,\qquad H_0:\gamma=0 \]

<!-- formula-chart: pp-unit-root-test -->

\[ Z_\tau=\sqrt{\frac{\widehat c_0}{\widehat\lambda^2}}\,\tau-\frac{\widehat\lambda^2-\widehat c_0}{2\sqrt{\widehat\lambda^2}}\frac{n\,\operatorname{SE}(\widehat\gamma)}{s},\qquad \tau=\frac{\widehat\gamma}{\operatorname{SE}(\widehat\gamma)} \]

<!-- formula-chart: pp-unit-root-test -->

\[ \widehat c_j=\frac{1}{n}\sum_{t=j+1}^{n}\widehat e_t\widehat e_{t-j},\qquad \widehat\lambda^2=\widehat c_0+2\sum_{j=1}^{L}\left(1-\frac{j}{L+1}\right)\widehat c_j \]

The correction uses the regression residuals \(\widehat e_t\). Here \(n\) is the number of observations in the regression, \(s\) is the residual standard error and \(L\) is the number of lags in the Bartlett estimate. A statistic below the MacKinnon critical value rejects the unit-root null. [Phillips–Perron reference implementation](https://bashtage.github.io/arch/_modules/arch/unitroot/unitroot.html#PhillipsPerron)

{% include formula_chart.html id="pp-unit-root-test" %}

{% include indicator_chart.html id="RollingPpTest" %}

### 3. KPSS Test

Remove an intercept or a linear trend from the series and form the cumulative sums \(S_t\) of the residuals \(\widehat e_t\). The estimated long-run variance \(\widehat s^2\) uses Bartlett weights. The selected stationarity null is rejected when the statistic is above the critical value.

<!-- formula-chart: kpss-stationarity-test -->

\[ \operatorname{KPSS}=\frac{\sum_{t=1}^{n}S_t^2}{n^2\widehat s^2},\qquad S_t=\sum_{j=1}^{t}\widehat e_j \]

{% include formula_chart.html id="kpss-stationarity-test" %}

{% include indicator_chart.html id="RollingKpssTest" %}

### 4. Zivot-Andrews Test

The Zivot–Andrews test searches for a single unknown structural break under the trend-stationary alternative. The auxiliary regressions include an intercept and a linear time trend.

<!-- formula-chart: zivot-andrews-test -->

\[ \Delta y_t=\alpha+\beta t+\theta D_t(b)+\psi H_t(b)+\gamma y_{t-1}+\sum_{i=1}^{p}\delta_i\Delta y_{t-i}+e_t \]

<!-- formula-chart: zivot-andrews-test -->

\[ D_t(b)=\mathbf{1}\{t>b\},\qquad H_t(b)=\max(0,t-b) \]

<!-- formula-chart: zivot-andrews-test -->

\[ Z_{\mathrm{ZA}}=\min_{b\in\mathcal B}\frac{\widehat\gamma_b}{\operatorname{SE}(\widehat\gamma_b)} \]

The one-based position \(b\) is the last observation before the shift. The level model uses \(D_t\), the slope model uses \(H_t\), and the combined model uses both. The level and combined models scan positions from the lower trimming boundary plus one through the upper boundary. The slope-only model shifts both boundaries one observation earlier to match the reference convention. The chart holds the lag order \(p\) fixed, finds the minimum t-statistic and compares it to the simulated critical values for that model. [Zivot–Andrews reference implementation](https://www.statsmodels.org/stable/generated/statsmodels.tsa.stattools.zivot_andrews.html)

{% include formula_chart.html id="zivot-andrews-test" %}

## Algorithmic Trading and Unit Root Testing

### Importance in Algo-Trading
[Algorithmic trading](../a/algorithmic_trading.md) relies heavily on accurate data modelling and forecasts. Non-stationary [time series](../t/time_series.md) can lead to misleading statistical inferences and poor trading decisions. Thus, determining if a [time series](../t/time_series.md) has a unit root is pivotal for developing reliable pricing models.

### Model Selection
1. **Mean-Reversion Strategies**: These strategies assume that prices [will](../w/will.md) revert to their mean over time. A unit root test can help identify whether the prices follow a random walk or exhibit mean-reverting properties.
2. **[Forecasting](../f/forecasting.md) and [Risk Management](../r/risk_management.md)**: Accurate forecasts require stationarity in [time series](../t/time_series.md). Identifying unit roots enables transformations (e.g., differencing) to achieve stationarity, improving model performance.
3. **Cointegration Analysis**: In [pairs trading](../p/pairs_trading.md), cointegration analysis involves identifying pairs of assets whose prices move together in the long term. Unit root tests are used to confirm that the price series of each [asset](../a/asset.md) is individually non-stationary but a linear combination is stationary.

### Software and Tools

Several software packages [offer](../o/offer.md) unit root testing functionalities, integrating these tests into broader econometric analysis tools:

#### R
- `urca` package: Implements various unit root tests including ADF and KPSS.
- `tseries` package: Provides functions for ADF test.

#### Python
- `statsmodels` library: Provides ADF, KPSS and Zivot–Andrews tests. The [arch package](https://bashtage.github.io/arch/unitroot/unitroot.html) provides Phillips–Perron.
- `arch` library: Offers additional econometric models and tests.

#### MATLAB
- [Econometrics](../e/econometrics_in_trading.md) Toolbox: Includes functions for ADF, PP, and other unit root tests.

#### EViews
A sophisticated econometric software providing comprehensive support for [time series analysis](../t/time_series_analysis.md), including unit root tests.

### Application Examples in Algo-Trading
1. **ETF Analysis**: Using unit root tests to identify non-stationary ETFs and applying mean-reversion strategies.
2. **Forex Trading**: Determine the stationarity of [currency](../c/currency.md) pairs to model [exchange rate](../e/exchange_rate.md) dynamics accurately.
3. **Stock [Index Futures](../i/index_futures.md)**: Identifying unit roots in stock [index futures](../i/index_futures.md) for [risk management](../r/risk_management.md) and [portfolio optimization](../p/portfolio_optimization.md).

## Challenges and Considerations

### Structural Breaks
Structural changes in economic series (e.g., policy changes, [market](../m/market.md) crashes) can affect the results of unit root tests. Tests like Zivot-Andrews are designed to [handle](../h/handle.md) such breaks.

### Model Selection
Choosing the correct lag length in tests (like ADF) is critical. [Overfitting](../o/overfitting.md) or underfitting can lead to inaccurate results.

### Pre-Test Bias
Conducting [multiple](../m/multiple.md) unit root tests increases the likelihood of Type I and Type II errors. Careful interpretation and corroboration with other methods are advisable.

### Software Implementation
Implementations across software can [yield](../y/yield.md) different results due to variations in [default](../d/default.md) settings and [underlying](../u/underlying.md) algorithms. Consistency in approach and verification through [multiple](../m/multiple.md) platforms is recommended.

## Conclusion

Unit root testing is indispensable for [robust](../r/robust.md) [time series analysis](../t/time_series_analysis.md) in [algorithmic trading](../a/algorithmic_trading.md). Understanding and correctly applying unit root tests ensures that traders can make well-founded decisions based on reliable models. Proper identification and transformation of non-stationary data into stationary formats enable the development of effective [trading strategies](../t/trading_strategies.md), ultimately leading to better [risk management](../r/risk_management.md) and higher returns.