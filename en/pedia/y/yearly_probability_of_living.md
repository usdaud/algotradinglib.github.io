# Yearly Probability of Living

## Introduction to Survival Analysis

Survival analysis is a branch of [statistics](../s/statistics.md) that deals with death in biological organisms and failure in mechanical systems. This field involves the analysis of time-to-event data, where the event of [interest](../i/interest.md) is often termed as an event, failure, or death. In [finance](../f/finance.md) and [actuarial science](../a/actuarial_science.md), this analysis is critical for understanding the probability of an individual surviving through any given year, which has notable applications in calculating [insurance](../i/insurance.md) premiums, pension plans, and various financial products.

## Key Concepts in Survival Analysis

The survival function gives the probability that the event time \(T\) exceeds \(t\). For continuous \(T\), instantaneous hazard is conditional on survival. Integrating it gives cumulative hazard.

<!-- formula-chart: weibull-survival -->

\[ S(t)=\Pr(T>t) \]

<!-- formula-chart: weibull-survival -->

\[ h(t)=\lim_{\varepsilon\downarrow0}\frac{\Pr(t\le T<t+\varepsilon\mid T\ge t)}{\varepsilon}=\frac{f(t)}{S(t)} \]

<!-- formula-chart: weibull-survival -->

\[ H(t)=\int_0^t h(u)\,du,\qquad S(t)=e^{-H(t)} \]

## Applications in Finance and Actuarial Science

### Life Tables

Life tables, also known as actuarial tables or mortality tables, provide an essential tool in the actuarial analysis. They list the probability that an individual of a certain age [will](../w/will.md) die before their next birthday. Life tables are constructed based on historical data and are used to estimate survival rates.

### Mortality Rate

In a closed cohort followed for the full year or until death, estimate the annual death probability by dividing deaths \(D_x\) by the people \(N_x\) alive at age \(x\). Survival through the next year is its complement.

\[ \widehat q_x=D_x/N_x \]

\[ \widehat p_x=1-\widehat q_x \]

### Life Expectancy

Life expectancy at age \(x\) averages the time remaining conditional on reaching that age. The integrand is a conditional survival probability, obtained by dividing survival at age \(x+u\) by survival at age \(x\).

<!-- formula-chart: weibull-survival -->

\[ e_x=\mathbf E[T-x\mid T>x]=\int_0^\infty\frac{S(x+u)}{S(x)}\,du \]

<!-- formula-chart: weibull-survival -->

\[ \Pr(T>x+1\mid T>x)=\frac{S(x+1)}{S(x)}=e^{-[H(x+1)-H(x)]} \]

### Insurance Premium Calculation

[Insurance](../i/insurance.md) companies use survival analysis to price [life insurance](../l/life_insurance.md) premiums. The annual [premium](../p/premium.md) is calculated based on the [present value](../p/present_value.md) of expected benefits minus the [present value](../p/present_value.md) of premiums paid, ensuring profitability while also remaining competitive.

### Pension Plan Valuation

Pension plans rely on [robust](../r/robust.md) survival analysis to determine the necessary funding levels to ensure that they can provide promised benefits. Expected [life expectancy](../l/life_expectancy.md) and survival rates heavily influence pension valuations.

## Models in Survival Analysis

### Kaplan-Meier Estimator

At each observed event time \(t_i\), \(d_i\) events occur among the \(n_i\) observations at risk just before that time. The product decreases at event times. For tied times, events enter the calculation before right-censored observations leave the risk set. [Kaplan and Meier](https://doi.org/10.1080/01621459.1958.10501452)

<!-- formula-chart: kaplan-meier-estimate -->

\[ \widehat S(t)=\prod_{t_i\le t}\left(1-\frac{d_i}{n_i}\right) \]

{% include formula_chart.html id="kaplan-meier-estimate" %}

### Cox Proportional Hazards Model

With fixed covariates \(\mathbf x\), the log hazard ratio is \(\boldsymbol\beta^\top\mathbf x\). A given score and a Weibull baseline \(h_0\) produce the conditional hazard and survival in the example. [Cox’s model](https://doi.org/10.1111/j.2517-6161.1972.tb00899.x)

<!-- formula-chart: weibull-survival -->

\[ h(t\mid\mathbf x)=h_0(t)e^{\boldsymbol\beta^\top\mathbf x},\qquad
S(t\mid\mathbf x)=\exp[-H_0(t)e^{\boldsymbol\beta^\top\mathbf x}] \]

### Exponential and Weibull Models

The Weibull model has scale \(\eta\) and shape \(p\). With \(p=1\), the hazard is \(1/\eta\) and the model becomes exponential. Zero log hazard ratio selects the baseline. [NIST Weibull formulas](https://www.itl.nist.gov/div898/handbook/apr/section1/apr162.htm)

<!-- formula-chart: weibull-survival -->

\[ H_0(t)=(t/\eta)^p,\qquad h_0(t)=\frac{p}{\eta}(t/\eta)^{p-1},\qquad S_0(t)=e^{-(t/\eta)^p} \]

<!-- formula-chart: weibull-survival -->

\[ S_0(t)=e^{-t/\eta}\qquad(p=1) \]

{% include formula_chart.html id="weibull-survival" inputs='{"survivalTime":60,"survivalScale":80,"survivalShape":4.5}' %}

## Software and Tools for Survival Analysis

### R

R is a powerful statistical programming language widely used for survival analysis. Packages like `survival`, `survminer`, and `flexsurv` provide [robust](../r/robust.md) tools for fitting, visualizing, and interpreting survival models.

### Python

Python libraries such as `lifelines`, `scikit-survival`, and `statsmodels` [offer](../o/offer.md) extensive functionalities for performing survival analysis. Python's user-friendly syntax and powerful libraries make it suitable for integrating survival analysis with broader [data science](../d/data_science_in_trading.md) workflows.

### Commercial Software

Commercial software such as SAS, Stata, and MATLAB also provide extensive survival analysis toolsets, often used in actuarial and financial industries. These tools [offer](../o/offer.md) advanced statistical methodologies, user-friendly interfaces, and comprehensive documentation.

## Conclusion

Understanding the yearly probability of living through survival analysis is crucial not only in medical and biological contexts but also in [finance](../f/finance.md) and [actuarial science](../a/actuarial_science.md). Accurately estimating survival functions, hazard rates, and [life expectancy](../l/life_expectancy.md) informs the pricing of [insurance](../i/insurance.md) premiums, [pension plan](../p/pension_plan.md) valuations, and various financial instruments. With advanced statistical models and computational tools, practitioners can develop [robust](../r/robust.md), data-driven strategies for managing [risk](../r/risk.md) and ensuring financial sustainability.