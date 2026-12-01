# Realized Volatility Models

[Realized volatility](../r/realized_volatility.md) models are crucial tools in financial [econometrics](../e/econometrics_in_trading.md), particularly within the domain of [algorithmic trading](../a/algorithmic_trading.md). [Realized volatility](../r/realized_volatility.md) measures the actual [historical volatility](../h/historical_volatility.md) of a [financial instrument](../f/financial_instrument.md) based on intraday price data, providing a more accurate depiction of [market dynamics](../m/market_dynamics.md) than traditional models that often rely on daily closing prices. This detailed exploration [will](../w/will.md) delve into the types of [realized volatility](../r/realized_volatility.md) models, their mathematical formulations, applications, and the implications for [trading strategies](../t/trading_strategies.md).

### Mathematical Formulation

#### Realized variance

Add the squared log returns from consecutive intervals. This gives realized variance. Its square root is realized volatility. The chart can use six four-hour returns for a one-day window.

<!-- formula-chart: RealizedVarianceWindows -->

\[ RV_t=\sum_{i=1}^{n}r_{t,i}^2,\qquad r_{t,i}=\log(P_{t,i}/P_{t,i-1}) \]

#### Two-scale variance

The coarse term averages the variance across staggered grids spaced \(K\) observations apart. Subtracting the fine-grid term adjusts for additive noise. The denominator rescales the finite-sample estimate.

<!-- formula-chart: RealizedVarianceWindows -->

\[ \widehat V_{\mathrm{TS}}=\frac{RV_{\mathrm{coarse}}-c\,RV_t}{1-c},\qquad RV_{\mathrm{coarse}}=\frac1K\sum_{i=K}^n\left(\sum_{j=i-K+1}^i r_{t,j}\right)^2,\quad c=\frac{n-K+1}{nK} \]

#### Realized kernel

The kernel weights symmetric lagged return products. The example uses Parzen weights and exposes the lag bandwidth \(H\).

<!-- formula-chart: RealizedVarianceWindows -->

\[ RK_t=\gamma_0+2\sum_{h=1}^{H}k(h/H)\,\gamma_h,\qquad \gamma_h=\sum_{i=h+1}^{n}r_{t,i}r_{t,i-h} \]

{% include indicator_chart.html id="RealizedVarianceWindows" interval="4h" %}

### Variance forecasts

Both charts use daily variance from six consecutive four-hour returns. Forecasts are plotted on the day they predict.

#### Variance recursion with realized input

The update uses yesterday’s realized measurement and forecast. A complete Realized GARCH specification additionally relates the observed realized measure to the latent variance through a measurement equation.

<!-- formula-chart: RealizedGarchForecast -->

\[ h_{t+1}=\omega+\beta h_t+\alpha RV_t \]

{% include indicator_chart.html id="RealizedGarchForecast" interval="4h" %}

#### Heterogeneous autoregression

Use the last daily variance and two trailing averages. The adjustable coefficients specify a forecast on the variance scale.

<!-- formula-chart: RealizedHarForecast -->

\[ \widehat{RV}_{t+1}=\alpha+\beta_d RV_t+\beta_w\overline{RV}_{t,w}+\beta_m\overline{RV}_{t,m},\qquad \overline{RV}_{t,k}=\tfrac1k\sum_{j=0}^{k-1}RV_{t-j} \]

{% include indicator_chart.html id="RealizedHarForecast" interval="4h" %}

### Application in Algorithmic Trading

#### Risk Management

[Realized volatility](../r/realized_volatility.md) models help in more accurately estimating [value](../v/value.md)-at-[risk](../r/risk.md) (VaR) and expected [shortfall](../s/shortfall.md), which are crucial in managing the [financial risk](../f/financial_risk.md) associated with [trading strategies](../t/trading_strategies.md).

#### Portfolio Optimization

By incorporating [realized volatility](../r/realized_volatility.md) data, traders can better gauge the risks associated with different assets, allowing for more precise adjustments in portfolio allocations.

#### Option Pricing

[Realized volatility](../r/realized_volatility.md) provides a more accurate input for models used in pricing financial [derivatives](../d/derivatives.md), such as the [Black-Scholes model](../b/black-scholes_model.md), potentially leading to better pricing of [options](../o/options.md) and other [derivatives](../d/derivatives.md).

### Examples of Realized Volatility Models in Use

Several financial institutions and fintech companies have embraced [realized volatility](../r/realized_volatility.md) models for their [trading algorithms](../t/trading_algorithms.md). For instance, Two Sigma and AQR [Capital](../c/capital.md) Management are known for their use of advanced [quantitative models](../q/quantitative_models.md), including [realized volatility](../r/realized_volatility.md) measures, in their [trading strategies](../t/trading_strategies.md).

- Two Sigma
- AQR Capital Management

### Conclusion

[Realized volatility](../r/realized_volatility.md) models represent a significant advancement in the modeling of financial [market dynamics](../m/market_dynamics.md). By leveraging high-frequency intraday data, these models provide a more nuanced and accurate understanding of [volatility](../v/volatility.md). This accuracy is critical for [risk management](../r/risk_management.md), [portfolio optimization](../p/portfolio_optimization.md), and the pricing of [derivatives](../d/derivatives.md), making [realized volatility](../r/realized_volatility.md) models an indispensable tool in the toolkit of an algorithmic [trader](../t/trader.md). The continuous evolution and refinement of these models are likely to further enhance their applicability and accuracy, driving more sophisticated [trading strategies](../t/trading_strategies.md) and financial products.