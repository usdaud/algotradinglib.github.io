# Unit Root Hypothesis Testing

Unit Root [Hypothesis testing](../h/hypothesis_testing.md) is a fundamental concept in the domain of [time series](../t/time_series.md) [econometrics](../e/econometrics_in_trading.md), particularly crucial for [algorithmic trading](../a/algorithmic_trading.md) and [financial modeling](../f/financial_modeling.md). This form of [hypothesis testing](../h/hypothesis_testing.md) is essential in diagnosing whether a [time series](../t/time_series.md) is stationary or contains a unit root, which implies non-stationarity. The presence of a unit root in a [time series](../t/time_series.md) can drastically impact [predictive models](../p/predictive_models_in_trading.md) and their interpretations, making this testing a critical step in various financial algorithms and economic forecasts.

## Understanding Unit Roots

A unit root in a [time series](../t/time_series.md) refers to a characteristic where shocks to the system have a permanent effect. In other words, if a [time series](../t/time_series.md) has a unit root, it does not revert to its mean or [trend](../t/trend.md) over time, making it non-stationary. This trait contrasts with stationary series, where fluctuations are temporary, and the series reverts to a long-term mean.

Mathematically, a [time series](../t/time_series.md) \( y_t \) is said to have a unit root if it can be expressed as:

<!-- formula-chart: ar1-sample-path -->
\[ y_t = y_{t-1} + \epsilon_t \]

where \( \epsilon_t \) is a [white noise](../w/white_noise_in_trading.md) [error term](../e/error_term.md) with mean zero and constant variance.

In a more general form, an autoregressive process of [order](../o/order.md) one, AR(1), is given by:

<!-- formula-chart: ar1-sample-path -->
\[ y_t=c+\rho y_{t-1}+\varepsilon_t \]

{% include formula_chart.html id="ar1-sample-path" %}

If \( \[rho](../r/rho.md) = 1 \), the series has a unit root and is non-stationary.

## Why Unit Root Testing is Important

For financial and economic models, the stationarity of a [time series](../t/time_series.md) is a vital assumption. Many statistical models, including regression, ARIMA, and machine [learning algorithms](../l/learning_algorithms_in_trading.md), rely on the assumption of stationarity. A non-stationary series can lead to spurious results and misinterpretations, as typical statistical properties (mean, variance) are not constant over time.

[Unit root testing](../u/unit_root_testing.md) helps in:
- Identifying whether a model should be differenced or transformed to achieve stationarity.
- Ensuring that the properties of models used in [algorithmic trading](../a/algorithmic_trading.md) [hold](../h/hold.md) true.
- Aiding in the proper specification of econometric models for [forecasting](../f/forecasting.md) and analysis.

## Common Unit Root Tests

Several statistical tests have been developed to detect the presence of a unit root in a [time series](../t/time_series.md). Here are the most commonly used ones:

### 1. Augmented Dickey-Fuller (ADF) Test

The Augmented Dickey-Fuller test extends the Dickey-Fuller test to account for higher-[order](../o/order.md) autoregressive processes by adding lagged difference terms of the series.

The ADF test involves estimating the following regression:

<!-- formula-chart: adf-unit-root-test -->
\[ \Delta y_t=d_t+\gamma y_{t-1}+\sum_{i=1}^{p}\delta_i\Delta y_{t-i}+\varepsilon_t \]

Choose the deterministic term \(d_t\). It can be zero, a constant or a constant plus a linear trend. A lag order of zero gives the Dickey–Fuller regression. The test has a unit root as its null hypothesis.

{% include formula_chart.html id="adf-unit-root-test" %}

<!-- formula-chart: RollingAdfTest -->

\[ \tau_{\mathrm{ADF}}=\frac{\widehat\gamma}{\operatorname{SE}(\widehat\gamma)},\qquad H_0:\gamma=0 \]


{% include indicator_chart.html id="RollingAdfTest" %}

where \( \[Delta](../d/delta.md) y_t \) is the first difference of \( y_t \), \( t \) is the time [trend](../t/trend.md), and \( p \) is the number of lagged difference terms.

The [null hypothesis](../n/null_hypothesis.md) (\( H_0 \)) is that there is a unit root (\( \[gamma](../g/gamma.md) = 0 \)), while the alternative hypothesis (\( H_1 \)) is that the series is stationary (\( \[gamma](../g/gamma.md) < 0 \)).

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

### 5. Ng-Perron Test

The Ng-Perron test improves upon the power and size properties of the ADF and PP tests by using generalized least squares detrending to account for finite sample sizes.

The test involves computing modified forms of the Phillips-Perron [statistics](../s/statistics.md), designed to have better size and power properties, minimizing the likelihood of type I and type II errors in [unit root testing](../u/unit_root_testing.md).

## Implementation in Algorithmic Trading

In [algorithmic trading](../a/algorithmic_trading.md), [unit root testing](../u/unit_root_testing.md) forms a critical part of the pre-processing pipeline. Financial data often exhibits trends, [seasonality](../s/seasonality.md), and [volatility clustering](../v/volatility_clustering.md)—features that challenge the assumption of stationarity. Here’s how [unit root testing](../u/unit_root_testing.md) is integrated into [algorithmic trading](../a/algorithmic_trading.md) workflows:

1. **Data Transformation**: Many [quantitative trading](../q/quantitative_trading.md) strategies require transformed data, such as taking first differences or log returns, to ensure stationarity.
2. **Model Selection**: Accurate [unit root testing](../u/unit_root_testing.md) informs the choice between models like ARIMA (which requires stationarity) versus ARIMA with differencing.
3. **[Risk Management](../r/risk_management.md)**: Understanding the persistence of shocks (whether they are temporary or permanent) helps in better [risk](../r/risk.md) assessment and management.
4. **[Forecasting](../f/forecasting.md)**: Reliable forecasts depend on the stationarity of the [time series](../t/time_series.md) data. Persistent, [trend](../t/trend.md)-following behavior might be suitable for [momentum](../m/momentum.md) strategies, while mean-reverting series are critical for [pairs trading](../p/pairs_trading.md) strategies.

## Key Companies and Tools for Unit Root Testing

Several companies and platforms [offer](../o/offer.md) tools and frameworks for conducting unit root [hypothesis testing](../h/hypothesis_testing.md), especially tailored for [financial markets](../f/financial_market.md) and [algorithmic trading](../a/algorithmic_trading.md).

### Python and R Libraries

- **statsmodels**: A Python library providing classes and functions for the estimation of many different statistical models, including unit root tests such as ADF and KPSS.
 - statsmodels.org
- **tseries**: Part of the R language's base of [time series analysis](../t/time_series_analysis.md) tools, tseries includes functions for ADF, PP, and KPSS tests.
 - CRAN - tseries

### Financial Data Providers

- **[Bloomberg](../b/bloomberg.md)**: Offers comprehensive [time series](../t/time_series.md) data and advanced econometric analysis tools, including [unit root testing](../u/unit_root_testing.md) functionalities.
 - Bloomberg Terminal
- **Thomson [Reuters](../r/reuters.md)**: Provides extensive financial data and analytics services, incorporating [time series analysis](../t/time_series_analysis.md) tools useful for [unit root testing](../u/unit_root_testing.md).
 - Thomson Reuters

### Algorithmic Trading Platforms

- **[QuantConnect](../q/quantconnect.md)**: An [algorithmic trading](../a/algorithmic_trading.md) platform that integrates with Python, allowing for extensive data analysis, including [unit root testing](../u/unit_root_testing.md).
 - QuantConnect
- **[QuantLib](../q/quantlib.md)**: A comprehensive library for [quantitative finance](../q/quantitative_finance.md) in C++ that can be used along with [time series](../t/time_series.md) testing methods.
 - QuantLib

## Conclusion

Unit root [hypothesis testing](../h/hypothesis_testing.md) is a cornerstone of [time series analysis](../t/time_series_analysis.md), crucial for the integrity of financial models and [trading algorithms](../t/trading_algorithms.md). By ensuring that [time series](../t/time_series.md) data is appropriately pre-processed and understood, traders and financial analysts can build [robust](../r/robust.md), reliable models that adapt to the intrinsic characteristics of [financial markets](../f/financial_market.md). The suite of tests such as ADF, PP, KPSS, among others, provides a versatile toolkit to rigorously [check](../c/check.md) for unit roots, thereby enhancing the efficacy and accuracy of econometric models and [trading strategies](../t/trading_strategies.md).
