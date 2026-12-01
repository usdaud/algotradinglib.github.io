# Expected Shortfall (ES)

Expected [Shortfall](../s/shortfall.md) (ES), also known as Conditional [Value](../v/value.md)-at-[Risk](../r/risk.md) (CVaR) or Expected Tail Loss (ETL), is a [risk](../r/risk.md) measure used in the field of [quantitative finance](../q/quantitative_finance.md) and [risk management](../r/risk_management.md). This measure attempts to capture the [risk](../r/risk.md) of extreme loss in a more comprehensive manner compared to the more commonly used [Value](../v/value.md) at [Risk](../r/risk.md) (VaR). ES is particularly important in the context of algo trading, where managing [risk](../r/risk.md) efficiently is crucial for the success of [trading strategies](../t/trading_strategies.md).

At its core, Expected [Shortfall](../s/shortfall.md) answers the question: "What is the average of the worst losses?" Specifically, it provides an estimate for the average loss that occurs in the worst (e.g., 1%) of cases. Thus, while VaR provides a threshold loss [value](../v/value.md) that is not exceeded with a given confidence level, ES provides an average loss beyond that threshold.

## Definition and Formula

Let \(L\) denote losses over the chosen period, with positive values indicating a loss. At confidence level \(c\), \(Q_c(L)\) is the quantile of the loss distribution.

<!-- formula-chart: HistoricalTailRisk -->
\[ \operatorname{ES}_c(L) = \frac{1}{1-c} \int_c^1 Q_u(L)\,du \]


Expected shortfall averages the worst fraction \(1-c\) of outcomes. For an empirical distribution, a boundary observation contributes only the weight needed to fill that fraction. [Acerbi and Tasche on expected shortfall](https://arxiv.org/abs/cond-mat/0104295)

For a continuous loss distribution with tail probability \(1-c\), the formula equals this conditional mean.

<!-- formula-chart: HistoricalTailRisk -->
\[ \operatorname{ES}_c(L) = \mathbb{E}[L\mid L\ge \operatorname{VaR}_c(L)] \]


{% include indicator_chart.html id="HistoricalTailRisk" %}

### Normal return model

With normally distributed returns for one period, use the mean return \(\mu\) and its standard deviation \(\sigma\). Loss is the negative of return. Here \(z_c=\Phi^{-1}(c)\), and \(\phi\) is the standard normal density.

<!-- formula-chart: normal-tail-risk -->
\[ \operatorname{ES}_c = \frac{\sigma \cdot \phi(z_c)}{1-c} - \mu \]


{% include formula_chart.html id="normal-tail-risk" %}

## Key Differences from Value at Risk (VaR)

While both VaR and ES are measures used to estimate potential losses in portfolios, they differ significantly in various aspects:
- **Nature of the Measure**: VaR provides a quantile of the [loss distribution](../l/loss_distribution.md), whereas ES gives an average of losses that are beyond the VaR threshold.
- **[Risk](../r/risk.md) Sensitivity**: ES is considered to be more [risk](../r/risk.md)-sensitive as it takes into account the tail-end of the [loss distribution](../l/loss_distribution.md). VaR, on the other hand, can sometimes under-represent [risk](../r/risk.md) because it focuses only on a specific quantile without considering the magnitude of extreme losses.
- **Coherence**: In terms of theoretical properties, ES is a coherent [risk](../r/risk.md) measure. This means it satisfies properties like subadditivity, which VaR fails to do, making ES a more theoretically [robust](../r/robust.md) measure for [risk management](../r/risk_management.md).

## Importance in Algo Trading

Algo trading, or [algorithmic trading](../a/algorithmic_trading.md), leverages computer algorithms to execute trades at speeds and frequencies that would be impossible for a human [trader](../t/trader.md). These strategies are often complex and require rigorous [risk management](../r/risk_management.md). Given the highly automated and sometimes high-frequency nature of these trades, using a measure such as Expected [Shortfall](../s/shortfall.md) can be particularly beneficial for the following reasons:

- **Capturing Extreme Risks**: By focusing on the tail-end [risk](../r/risk.md), ES helps in understanding and managing the potential for extreme losses, which can be crucial in volatile markets where algo [trading systems](../t/trading_systems.md) operate.
- **Regulatory Compliance**: With increasing regulatory focus on understanding and managing systemic risks in [financial markets](../f/financial_market.md), using [robust](../r/robust.md) [risk measures](../r/risk_measures.md) such as ES can aid in compliance with frameworks like [Basel III](../b/basel_iii.md), which recommends the use of ES over VaR.
- **[Portfolio Optimization](../p/portfolio_optimization.md)**: For strategies involving [multiple](../m/multiple.md) assets, ES can be used to optimize the portfolio by minimizing the potential for extreme losses, leading to more [robust](../r/robust.md) [trading systems](../t/trading_systems.md).

## Computational Methods

Computing ES can be challenging due to the need to estimate tail-end risks accurately. Various methods are used for the calculation:

1. **[Historical Simulation](../h/historical_simulation.md)**: This method uses historical [market](../m/market.md) data to simulate potential losses. One would first compute the empirical [distribution](../d/distribution.md) of portfolio returns and then estimate the ES by taking the average of losses beyond the VaR threshold.

2. **[Monte Carlo Simulation](../m/monte_carlo_simulation.md)**: By generating a large number of random scenarios based on the statistical properties of the portfolio, [Monte Carlo simulation](../m/monte_carlo_simulation.md) can estimate the [Loss Distribution](../l/loss_distribution.md) Function (LDF) and consequently, the ES.

3. **Parametric Methods**: Assuming a specific [distribution](../d/distribution.md) for the loss variable (e.g., normal or t-[distribution](../d/distribution.md)), one can analytically derive the ES. This requires statistical estimation of the [distribution](../d/distribution.md) parameters such as mean and variance.

## Practical Implementation

Many financial software suites and programming libraries provide tools to compute Expected [Shortfall](../s/shortfall.md). For instance:

- **MATLAB**: MATLAB's Financial Toolbox includes functions to compute ES using a variety of methods (more info can be found at MathWorks).
- **R**: The R language provides packages like `PerformanceAnalytics` and `QRM` which include functions to calculate ES.
- **Python**: Libraries such as `NumPy`, `Pandas`, and `SciPy` can be used to compute ES using both historical and [simulation](../s/simulation_in_trading.md) methods.

## Challenges and Limitations

Despite its advantages, ES is not without challenges:

- **Data Requirements**: Accurate estimation of ES requires extensive historical data, particularly in the tails of the [distribution](../d/distribution.md) where data points are sparse.
- **Complexity**: Computing ES, especially through [simulation](../s/simulation_in_trading.md) methods, can be computationally intensive and may require significant resources for implementation.
- **[Model Risk](../m/model_risk.md)**: Assuming a specific [distribution](../d/distribution.md) for losses can introduce [model risk](../m/model_risk.md) if the assumptions do not [hold](../h/hold.md) in practice.

## Conclusion

Expected [Shortfall](../s/shortfall.md) is a critical tool in the arsenal of [risk management](../r/risk_management.md) techniques, [offering](../o/offering.md) a more comprehensive view of potential losses compared to traditional measures like VaR. Its application in algo trading and [quantitative finance](../q/quantitative_finance.md) helps in managing extreme risks, optimizing portfolios, and ensuring regulatory compliance. While it comes with its own set of challenges, advancements in computational tools and techniques continue to make ES a valuable measure for today's complex [financial markets](../f/financial_market.md).
