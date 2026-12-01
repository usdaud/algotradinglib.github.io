# Interest Rate Models

[Interest rate](../i/interest_rate.md) models are [mathematical models](../m/mathematical_models_in_trading.md) used to describe the evolution of [interest](../i/interest.md) rates over time. These models are crucial in [finance](../f/finance.md) for the [valuation](../v/valuation.md) of [interest rate](../i/interest_rate.md) [derivatives](../d/derivatives.md), [risk management](../r/risk_management.md), and [portfolio management](../p/portfolio_management.md). This document provides a detailed examination of several popular [interest rate](../i/interest_rate.md) models, their applications, and their theoretical foundations.

## Vasicek Model

The Vasicek model, introduced by Oldřich Vašíček in 1977, is one of the earliest stochastic models for [interest](../i/interest.md) rates. It is described by the following stochastic differential equation (SDE):

<!-- formula-chart: ornstein-uhlenbeck -->
\[ dr_t = a(b - r_t)dt + \sigma dW_t \]

{% include formula_chart.html id="ornstein-uhlenbeck" %}

where:
- \( r_t \) is the [interest rate](../i/interest_rate.md) at time \( t \),
- \( a \) is the speed of [mean reversion](../m/mean_reversion.md),
- \( b \) is the long-term mean level,
- \( \sigma \) is the [volatility](../v/volatility.md) of the [interest rate](../i/interest_rate.md),
- \( W_t \) is a Wiener process or Brownian motion.

The Vasicek model assumes that the [interest rate](../i/interest_rate.md) is driven by a single [factor](../f/factor.md) and exhibits [mean reversion](../m/mean_reversion.md) towards a long-term average. One key feature is that it can produce negative [interest](../i/interest.md) rates, which may be unrealistic in some [market](../m/market.md) conditions.

## Cox-Ingersoll-Ross (CIR) Model

The Cox-Ingersoll-Ross (CIR) model, proposed by John Cox, Jonathan Ingersoll, and Stephen Ross in 1985, is designed to address some limitations of the Vasicek model. Its SDE is given by:

<!-- formula-chart: cir-short-rate -->
\[ dr_t = a(b - r_t)dt + \sigma \sqrt{r_t} dW_t \]

{% include formula_chart.html id="cir-short-rate" %}

The key difference here is the \( \sqrt{r_t} \) term, which ensures that [interest](../i/interest.md) rates remain non-negative. This is particularly important for ensuring realistic modeling of [interest rate](../i/interest_rate.md) behaviors.

### Zero-coupon bond prices

With risk-neutral parameters \(a,b,\sigma\), the price per 100 of a zero-coupon bond at remaining maturity \(\tau\) is exponentially affine in the current rate \(r_t\). Here \(\gamma=\sqrt{a^2+2\sigma^2}\). [Cox, Ingersoll and Ross on the term structure](https://pages.stern.nyu.edu/~dbackus/BCZ/discrete_time/CIR_Econometrica_85.pdf)

<!-- formula-chart: cir-zero-coupon -->
\[ P(t,t+\tau)=100\cdot A(\tau)\cdot e^{-B(\tau)\cdot r_t} \]

<!-- formula-chart: cir-zero-coupon -->
\[ B(\tau)=\frac{2(e^{\gamma\tau}-1)}{(a+\gamma)(e^{\gamma\tau}-1)+2\gamma} \]

<!-- formula-chart: cir-zero-coupon -->
\[ A(\tau)=\left(\frac{2\gamma\cdot e^{(a+\gamma)\tau/2}}{(a+\gamma)(e^{\gamma\tau}-1)+2\gamma}\right)^{2ab/\sigma^2} \]

{% include formula_chart.html id="cir-zero-coupon" %}

## Hull-White Model

The [Hull-White model](../h/hull-white_model.md) is an extension of the Vasicek model, introduced by John Hull and Alan White. It allows for the time-varying drift intercept \( \theta(t) \):

<!-- formula-chart: hull-white-rate -->

\[ dr_t = (\theta(t) - ar_t)dt + \sigma dW_t \]

The chart lets the drift intercept vary by year. Enter one volatility value to use the same \(\sigma\) throughout.

{% include formula_chart.html id="hull-white-rate" inputs='{"hwVolatility":[1]}' %}

This time-dependent flexibility makes the [Hull-White model](../h/hull-white_model.md) more adaptable to current [market](../m/market.md) conditions compared to the Vasicek model.

## Heath-Jarrow-Morton (HJM) Framework

The Heath-Jarrow-Morton (HJM) framework, developed by David Heath, Robert Jarrow, and Andrew Morton, takes a different approach by modeling the entire [forward rate](../f/forward_rate.md) curve rather than a short-term [interest rate](../i/interest_rate.md). It is described by:

<!-- formula-chart: hjm-forward-rate -->

\[ df(t,T)=\mu(t,T)dt+\sigma(t,T)dW_t^{\mathbb Q} \]

The example uses one Brownian factor and the HJM drift condition. The selected maturity fixes the forward rate being modeled.

{% include formula_chart.html id="hjm-forward-rate" %}

where \( f(t, T) \) is the [forward rate](../f/forward_rate.md) at time \( t \) for time \( T \), and \( \alpha(t, T) \) and \( \sigma(t, T) \) are the drift and [volatility](../v/volatility.md) functions, respectively. The HJM model is very general and can accommodate a wide [range](../r/range.md) of dynamics for the [term structure of interest rates](../t/term_structure_of_interest_rates.md).

## Market Models (LMM/RFR)

The LIBOR Market Model (LMM), also known as the Brace-Gatarek-Musiela (BGM) model, extends the HJM framework specifically for the modeling of [forward rate](../f/forward_rate.md) agreements and [interest rate](../i/interest_rate.md) caps/floors. Following the discontinuation of LIBOR in 2023, the industry has transitioned to Risk-Free Rate (RFR) market models that apply the same framework to rates such as SOFR (Secured Overnight Financing Rate), SONIA, and €STR. The model describes the evolution of forward rates as:

<!-- formula-chart: forward-market-model -->

\[ dL_i(t)=L_i(t)\left(\mu_i\,dt+\sum_j\sigma_{ij}\,dW_j(t)\right) \]

This example specifies one forward rate with constant loadings on independent Brownian factors. In its own forward measure the drift is zero.

{% include formula_chart.html id="forward-market-model" %}

where \( L_i(t) \) is the forward rate with [maturity](../m/maturity.md) \( i \), and \( \mu_i \) and \( \sigma_{ij} \) are the drift and [volatility](../v/volatility.md) terms. This framework remains particularly popular in [market](../m/market.md) practice for its ability to closely match observed [market](../m/market.md) prices of [interest rate](../i/interest_rate.md) [derivatives](../d/derivatives.md).

## Application in Algo Trading

In the context of [algorithmic trading](../a/algorithmic_trading.md), [interest rate](../i/interest_rate.md) models play a pivotal role in pricing and hedging [interest rate](../i/interest_rate.md) [derivatives](../d/derivatives.md), managing risks, and generating alpha. Algorithmic traders use these models to forecast [interest rate](../i/interest_rate.md) movements and to identify trading opportunities in the [bond](../b/bond.md) and [derivatives](../d/derivatives.md) markets.

### Example Companies

- **Numerix**: A renowned provider of [risk management](../r/risk_management.md) and trading analytics solutions, utilizing advanced [interest rate](../i/interest_rate.md) models. More information at Numerix.
- **Quantifi**: Delivers enterprise [risk](../r/risk.md), analytics, and trading solutions for the [financial markets](../f/financial_market.md), leveraging state-of-the-art [interest rate](../i/interest_rate.md) models. Learn more at Quantifi.

## Conclusion

[Interest rate](../i/interest_rate.md) models are indispensable tools in the financial [industry](../i/industry.md), providing the necessary framework for understanding and predicting [interest rate](../i/interest_rate.md) movements. From the foundational Vasicek and CIR models to the advanced HJM and BGM frameworks, each model offers distinct features and applications. Whether for [risk management](../r/risk_management.md), [derivative](../d/derivative.md) pricing, or [algorithmic trading](../a/algorithmic_trading.md), mastering these models is crucial for financial professionals.
