# Hazard Rate

Hazard rate, also known as the failure rate or the force of mortality, is a critical concept in both [finance](../f/finance.md) and survival analysis. In essence, it describes the instantaneous rate at which events (failures, defaults, deaths) occur, given that the entity in question has survived up to a certain point in time. The hazard rate is commonly used to model the time until failure of an item or [default](../d/default.md) of a [financial instrument](../f/financial_instrument.md), which is central to the practices of [risk management](../r/risk_management.md), [insurance](../i/insurance.md), and [capital](../c/capital.md) [market](../m/market.md) activities.

## Definition

Let \(T\) be a continuous event time with survival probability \(S(t)=\Pr(T>t)\) and density \(f(t)\). The hazard is an instantaneous rate conditional on survival to \(t\). Its units are inverse time.

<!-- formula-chart: weibull-survival -->

\[ h(t)=\lim_{\varepsilon\downarrow0}\frac{\Pr(t\le T<t+\varepsilon\mid T\ge t)}{\varepsilon}=\frac{f(t)}{S(t)} \]

## Mathematical Properties

Integrating the hazard yields cumulative hazard \(H(t)\), which gives the survival probability. Multiplying survival by the instantaneous hazard recovers the density.

<!-- formula-chart: weibull-survival -->

\[ H(t)=\int_0^t h(u)\,du,\qquad S(t)=e^{-H(t)} \]

<!-- formula-chart: weibull-survival -->

\[ f(t)=h(t)S(t) \]

A Weibull baseline with scale \(\eta>0\) and shape \(p>0\) illustrates all three quantities. Setting \(p=1\) makes the hazard constant. [NIST Weibull formulas](https://www.itl.nist.gov/div898/handbook/apr/section1/apr162.htm)

<!-- formula-chart: weibull-survival -->

\[ H_0(t)=(t/\eta)^p,\qquad h_0(t)=\frac{p}{\eta}(t/\eta)^{p-1},\qquad S_0(t)=e^{-(t/\eta)^p} \]

{% include formula_chart.html id="weibull-survival" %}

## Applications in Finance

### Credit Risk Modeling

Hazard rates are central to [credit risk](../c/credit_risk.md) modeling, particularly in the context of predicting the likelihood of [default](../d/default.md) by a borrower. [Credit risk models](../c/credit_risk_models.md) often use hazard rates to compute the probability of [default](../d/default.md) over a given period.

### Bond Pricing

In [bond](../b/bond.md) pricing, the hazard rate is used to calculate the probability of [default](../d/default.md) of the [bond](../b/bond.md) [issuer](../i/issuer.md), which in turn affects the [valuation](../v/valuation.md) of the [bond](../b/bond.md). The price of a [corporate bond](../c/corporate_bond.md), for instance, is influenced by the [issuer](../i/issuer.md)'s [default risk](../d/default_risk.md), which can be modeled using hazard rates.

### Derivatives and Structured Products

[Financial derivatives](../f/financial_derivatives.md) and structured products like [credit default swaps](../c/credit_default_swaps.md) (CDS) and collateralized [debt](../d/debt.md) [obligations](../o/obligation.md) (CDOs) utilize hazard rates for pricing and [risk](../r/risk.md) assessment. In a CDS, for example, the hazard rate helps determine the likelihood of a [credit](../c/credit.md) event, which is crucial for pricing the [swap](../s/swap.md).

## Applications in Survival Analysis

In survival analysis, hazard rates are used to model the time until an event of [interest](../i/interest.md) occurs, such as death in medical studies or system failure in reliability engineering. Key applications include:

### Medical Research

Hazard rates help in understanding the efficacy of treatments and interventions by modeling the time-to-event data, such as time to recurrence of a disease.

### Engineering and Reliability

In engineering, hazard rates are used to model the reliability and failure times of systems and components, which are essential for maintenance scheduling and [warranty](../w/warranty.md) analysis.

## Types of Hazard Rates

Hazard rates can be classified into various types based on the nature of the [underlying](../u/underlying.md) process:

### Constant Hazard Rate

A constant hazard rate indicates that the event occurs at a constant rate over time. This implies an exponential [distribution](../d/distribution.md) for the time to event.

### Increasing Hazard Rate

An increasing hazard rate suggests that the likelihood of the event occurring increases over time. This is common in aging processes, where the [risk](../r/risk.md) of failure increases with age.

### Decreasing Hazard Rate

A decreasing hazard rate indicates that the likelihood of the event occurring decreases over time. This can be seen in scenarios where early life failures are more common, and the system becomes more reliable over time.

## Estimation Methods

### Non-Parametric Methods

- **Kaplan-Meier Estimator**: Used to estimate the survival function, which can then be transformed to estimate the hazard rate.
- **Nelson-Aalen Estimator**: Directly estimates the cumulative hazard function, which is an integral of the hazard rate.

### Parametric Methods

- **Exponential Models**: Assume a constant hazard rate and are the simplest form of parametric models.
- **Weibull Models**: Allow for increasing or decreasing hazard rates and are more flexible.
- **Cox Proportional Hazards Model**: A semi-parametric model that does not assume a specific form for the hazard function but allows for the inclusion of covariates.

## Software and Tools

### R

R provides several packages for survival analysis and hazard rate estimation, such as `survival`, `eha`, and `KMsurv`.

### Python

Python's libraries like `lifelines` and `scikit-survival` [offer](../o/offer.md) comprehensive tools for modeling and analyzing hazard rates.

## Conclusion

The hazard rate is a fundamental concept with wide-reaching applications in [finance](../f/finance.md) and survival analysis. Whether modeling [default](../d/default.md) probabilities in [credit risk](../c/credit_risk.md) or time-to-event data in medical studies, understanding and estimating hazard rates is crucial for accurate [risk](../r/risk.md) assessment and decision-making in various fields.