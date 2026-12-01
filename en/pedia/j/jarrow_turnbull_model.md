# Jarrow Turnbull Model

The Jarrow Turnbull Model is a pioneering framework in the field of [credit risk](../c/credit_risk.md) modeling, introduced by Robert A. Jarrow and Stuart Turnbull in their seminal 1995 paper titled "Pricing [Derivatives](../d/derivatives.md) on Financial Securities Subject to [Credit Risk](../c/credit_risk.md)." This model has significantly enhanced the understanding and management of [credit risk](../c/credit_risk.md) in [financial markets](../f/financial_market.md), particularly in the pricing and [valuation](../v/valuation.md) of [credit](../c/credit.md)-sensitive instruments.

## Overview

The Jarrow Turnbull Model is a continuous-time, [multi-factor model](../m/multi-factor_model.md) that assesses the [risk](../r/risk.md) of [default](../d/default.md) of [debt](../d/debt.md) instruments and determines how this [risk](../r/risk.md) affects their prices. Unlike earlier models that treated [credit risk](../c/credit_risk.md) in a somewhat static and simplistic manner, the Jarrow Turnbull Model incorporates a dynamic view, allowing for stochastic [interest](../i/interest.md) rates and [multiple](../m/multiple.md) sources of [uncertainty](../u/uncertainty_in_trading.md). This model also integrates the [credit risk](../c/credit_risk.md) directly into the pricing of [derivatives](../d/derivatives.md) and other financial instruments, making it a comprehensive tool in [credit](../c/credit.md) [risk management](../r/risk_management.md).

## Key Concepts

### Credit Risk

[Credit risk](../c/credit_risk.md) refers to the possibility that a borrower [will](../w/will.md) [fail](../f/fail.md) to meet their [obligations](../o/obligation.md) in accordance with agreed terms. In the context of the Jarrow Turnbull Model, [credit risk](../c/credit_risk.md) is specifically related to the [default risk](../d/default_risk.md) of [debt](../d/debt.md) instruments, such as corporate bonds or loans.

### Hazard Rate

One of the core concepts in the Jarrow Turnbull Model is the '[hazard rate](../h/hazard_rate.md)' or '[default](../d/default.md) intensity,' which represents the instantaneous likelihood of [default](../d/default.md) per unit time. The [hazard rate](../h/hazard_rate.md) is modeled as a stochastic process, reflecting the reality that [credit risk](../c/credit_risk.md) varies over time due to changes in [economic conditions](../e/economic_conditions.md), company performance, and other factors.

### Defaultable Bonds

The model focuses on 'defaultable bonds,' which are bonds that carry the [risk](../r/risk.md) of [default](../d/default.md). The [value](../v/value.md) of these bonds is affected not just by the expected future cash flows and [interest](../i/interest.md) rates but also by the probability of [default](../d/default.md) and the potential [recovery rate](../r/recovery_rate.md) if [default](../d/default.md) occurs.

### Recovery Rate

In the event of [default](../d/default.md), bondholders typically do not lose the entire amount owed to them; they recover a portion of it. The '[recovery rate](../r/recovery_rate.md)' is the fraction of the [bond](../b/bond.md)'s [face value](../f/face_value.md) that is recovered after [default](../d/default.md). The Jarrow Turnbull Model incorporates recovery rates to provide a more accurate [valuation](../v/valuation.md) of defaultable bonds.

## Mathematical Framework

### Modeling Default Probability

Let \(\tau\) be the default time in years. Conditional on the issuer surviving to time \(t\), a constant risk-neutral intensity \(h\) gives the default probability over the next \(\Delta t\) years.

<!-- formula-chart: constant-hazard-bond -->

\[
\mathbb{Q}(t\le\tau<t+\Delta t\mid \tau\ge t)=1-e^{-h\Delta t}\approx h\Delta t
\]

The approximation applies when \(h\Delta t\) is small.

### Valuation of Defaultable Bonds

In this continuous-time example, each promised payment \(C_i\) at time \(T_i\) is made if the issuer survives until then. If default occurs before the last scheduled payment at \(T=\max_i T_i\), a fixed amount \(R\) is paid immediately and only once. With constant intensity \(h\) and a constant continuously compounded risk-free rate \(r\), the price today is

<!-- formula-chart: constant-hazard-bond -->

\[
P(0)=\sum_i C_i e^{-(r+h)T_i}+Rh\int_0^T e^{-(r+h)s}\,ds
\]

{% include formula_chart.html id="constant-hazard-bond" %}

The first term discounts payments weighted by survival probabilities. The second integrates the discounted recovery against the default density. Other recovery conventions change the second term. [Jarrow and Turnbull (1995)](https://doi.org/10.1111/j.1540-6261.1995.tb05167.x)


## Applications

### Credit Derivatives Pricing

The Jarrow Turnbull Model is extensively used for pricing [credit](../c/credit.md) [derivatives](../d/derivatives.md), such as [credit default swaps](../c/credit_default_swaps.md) (CDS). By modeling the [default](../d/default.md) probability and incorporating the [recovery rate](../r/recovery_rate.md), the model provides a framework to [value](../v/value.md) these instruments accurately, considering the [credit risk](../c/credit_risk.md) of the [underlying](../u/underlying.md) entity.

### Risk Management

Financial institutions use the Jarrow Turnbull Model for [risk management](../r/risk_management.md) purposes, particularly in quantifying the [credit risk](../c/credit_risk.md) of their portfolios. By understanding the [default](../d/default.md) probabilities and potential losses from defaults, institutions can better manage their [capital](../c/capital.md) reserves and [risk](../r/risk.md) exposure.

### Regulatory Compliance

Regulatory bodies often require financial institutions to assess and report their [credit risk](../c/credit_risk.md) exposure. The Jarrow Turnbull Model provides a [robust](../r/robust.md) and comprehensive method for these assessments, helping institutions comply with regulatory standards such as [Basel III](../b/basel_iii.md).

## Strengths and Limitations

### Strengths

1. **Dynamic and Stochastic Nature**: The model's ability to incorporate stochastic [interest](../i/interest.md) rates and hazard rates allows for a more realistic and dynamic assessment of [credit risk](../c/credit_risk.md).
2. **Comprehensive Framework**: It integrates [credit risk](../c/credit_risk.md) into the pricing of [derivatives](../d/derivatives.md) and bonds, providing a unified approach to [valuation](../v/valuation.md).
3. **[Market](../m/market.md) Adoption**: The model is widely recognized and used in the [industry](../i/industry.md), lending credibility and acceptance to its methodologies.

### Limitations

1. **Complexity**: The mathematical sophistication and computational requirements of the model can be a barrier to its practical implementation, especially for smaller institutions.
2. **Parameter Estimation**: Accurately estimating the [hazard rate](../h/hazard_rate.md) and other parameters can be challenging, potentially affecting the model's precision.
3. **Assumptions**: The model relies on certain assumptions, such as the [risk](../r/risk.md)-[neutral](../n/neutral.md) measure and specific recovery rates, which may not always align with real-world conditions.

## Evolution and Extensions

Since its introduction, the Jarrow Turnbull Model has undergone various extensions and modifications to address its limitations and adapt to changing [market](../m/market.md) conditions. Some notable extensions include:

1. **[Incorporation](../i/incorporation.md) of Correlated Defaults**: Extensions that account for the [correlation](../c/correlation.md) between defaults of different entities, providing a more comprehensive view of portfolio [credit risk](../c/credit_risk.md).
2. **Jump-Diffusion Models**: Integration with jump-diffusion processes to better capture sudden and significant changes in [credit risk](../c/credit_risk.md).
3. **[Structural Models](../s/structural_models_in_trading.md)**: Combining the Jarrow Turnbull Model with [structural models](../s/structural_models_in_trading.md) of [credit risk](../c/credit_risk.md) (such as the [Merton model](../m/merton_model.md)) to enhance its predictive power and applicability.

## Conclusion

The Jarrow Turnbull Model represents a significant advancement in the field of [credit risk](../c/credit_risk.md) modeling, [offering](../o/offering.md) a detailed and dynamic framework for pricing and managing [credit risk](../c/credit_risk.md). Its ability to incorporate [stochastic processes](../s/stochastic_processes.md) and provide a comprehensive [valuation](../v/valuation.md) method has made it a cornerstone in the financial [industry](../i/industry.md). Despite its complexities and limitations, ongoing refinements and extensions continue to enhance its [utility](../u/utility.md) and relevance in modern [finance](../f/finance.md). As [financial markets](../f/financial_market.md) and instruments evolve, the Jarrow Turnbull Model remains a critical tool for understanding and managing the intricacies of [credit risk](../c/credit_risk.md).