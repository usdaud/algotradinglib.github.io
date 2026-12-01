# Portfolio Optimization

Portfolio [optimization](../o/optimization.md) is a crucial concept in [finance](../f/finance.md) that involves selecting the best mix of financial assets to minimize [risk](../r/risk.md) and maximize returns. It is a fundamental practice for individual investors, [fund](../f/fund.md) managers, and financial institutions seeking to balance their portfolios to achieve optimal performance under various [market](../m/market.md) conditions. The theory behind portfolio [optimization](../o/optimization.md) has evolved significantly since it was first introduced, and it incorporates a variety of mathematical and statistical techniques to achieve its goals.

## Key Concepts in Portfolio Optimization

### Modern Portfolio Theory (MPT)

Introduced by [Harry Markowitz](../h/harry_markowitz.md) in the 1950s, Modern Portfolio Theory is one of the foundational frameworks for portfolio [optimization](../o/optimization.md). According to MPT, it is possible to construct an "[efficient frontier](../e/efficient_frontier.md)" of optimal portfolios [offering](../o/offering.md) the highest [expected return](../e/expected_return.md) for a given level of [risk](../r/risk.md).

**Key Assumptions:**
1. Investors are rational and [risk-averse](../r/risk-averse.md).
2. Markets are efficient.
3. Investors aim to maximize the [expected utility](../e/expected_utility.md) of their portfolio's [return](../r/return.md).

**[Efficient Frontier](../e/efficient_frontier.md):**
The [efficient frontier](../e/efficient_frontier.md) is a graphical representation of optimal portfolios. Each point on the graph represents a portfolio with the highest [return](../r/return.md) given its level of [risk](../r/risk.md), measured by [standard deviation](../s/standard_deviation.md). Portfolios below the [efficient frontier](../e/efficient_frontier.md) are sub-optimal because they don't [offer](../o/offer.md) enough [return](../r/return.md) for their level of [risk](../r/risk.md).

**Mathematical Foundation:**
The [expected return](../e/expected_return.md) of a portfolio, \( E(R_p) \), and its [risk](../r/risk.md) ([volatility](../v/volatility.md)), \( \sigma_p \), are calculated as follows:
<!-- formula-chart: weighted-observations -->
\[ E(R_p) = \sum_{i=1}^{n} w_i E(R_i) \]

{% include formula_chart.html id="weighted-observations" inputs='{"weightedValues":[6,10,4],"weightedMasses":[50,30,20]}' %}
<!-- formula-chart: portfolio-covariance -->
\[ \sigma_p^2 = \sum_{i=1}^{n} \sum_{j=1}^{n} w_i w_j Cov(R_i, R_j) \]

{% include formula_chart.html id="portfolio-covariance" %}

where \( w_i \) is the weight of [asset](../a/asset.md) \( i \), \( E(R_i) \) is the [expected return](../e/expected_return.md) of [asset](../a/asset.md) \( i \), and \( Cov(R_i, R_j) \) is the [covariance](../c/covariance.md) between the returns of assets \( i \) and \( j \).

### Capital Asset Pricing Model (CAPM)

The [Capital Asset](../c/capital_asset.md) Pricing Model extends MPT by explaining how individual assets should be priced based on their [risk](../r/risk.md) relative to the [market](../m/market.md).

**Key Concepts:**
- **[Risk](../r/risk.md)-Free Rate (Rf):** The [return](../r/return.md) on an investment with zero [risk](../r/risk.md), typically government bonds.
- **[Market](../m/market.md) [Return](../r/return.md) (Rm):** The [expected return](../e/expected_return.md) of the [market](../m/market.md).
- **[Beta](../b/beta.md) (β):** A measure of an [asset](../a/asset.md)'s sensitivity to [market](../m/market.md) movements.

**Formula:**
The CAPM estimates the asset’s expected return from the risk-free rate, beta and the market risk premium.

<!-- formula-chart: capm -->

\[ E(R_i)=R_f+\beta_i\left(E(R_m)-R_f\right) \]


{% include formula_chart.html id="capm" %}

### Mean-Variance Optimization

[Mean-Variance Optimization](../m/mean-variance_optimization.md) (MVO) is a quantitative approach stemming from MPT that helps investors construct a portfolio to maximize [expected return](../e/expected_return.md) for a given level of [risk](../r/risk.md).

**Process:**
1. **Define the investment universe:** Select the [range](../r/range.md) of assets to be considered.
2. **Estimate parameters:** Calculate the expected returns, variances, and covariances of the assets.
3. **Formulate the [optimization](../o/optimization.md) problem:** Using quadratic programming to solve for [asset](../a/asset.md) weights that minimize the portfolio's [risk](../r/risk.md) for a given [expected return](../e/expected_return.md).

<!-- formula-chart: long-only-efficient-frontier -->

\[ \begin{aligned} \min_{\mathbf w}\quad &\mathbf w^\top\Sigma\mathbf w \\ \text{s.t.}\quad &\mathbf w^\top\boldsymbol\mu\ge\mu_p,\quad \mathbf 1^\top\mathbf w=1,\quad \mathbf w\ge0.\end{aligned} \]


{% include formula_chart.html id="long-only-efficient-frontier" inputs='{"allocationMeanReturns":[10,12,15],"allocationTargetReturn":13,"covarianceMatrix":[[0.005,-0.01,0.004],[-0.01,0.04,-0.002],[0.004,-0.002,0.023]]}' %}

```python
import numpy as np
from scipy.optimize import minimize

expected = np.array([0.10, 0.12, 0.15])
covariance = np.array([[0.005, -0.010, 0.004],
                       [-0.010, 0.040, -0.002],
                       [0.004, -0.002, 0.023]])
target = 0.13
initial = np.array([0.3, 0.2, 0.5])

result = minimize(
    lambda w: w @ covariance @ w,
    initial,
    jac=lambda w: 2 * covariance @ w,
    bounds=[(0, 1)] * len(expected),
    constraints=[
        {"type": "eq", "fun": lambda w: w.sum() - 1},
        {"type": "ineq", "fun": lambda w: w @ expected - target},
    ],
    method="SLSQP",
    options={"ftol": 1e-12},
)
if not result.success:
    raise RuntimeError(result.message)
print(result.x)
```

### Black-Litterman Model

The [Black-Litterman model](../b/black-litterman_model.md) is an advanced portfolio [optimization](../o/optimization.md) method that addresses some of the shortcomings of MVO by combining [market](../m/market.md) [equilibrium](../e/equilibrium.md) with [investor](../i/investor.md) views.

**Key Concepts:**
- **[Market](../m/market.md) [Equilibrium](../e/equilibrium.md):** A [baseline](../b/baseline.md) forecast of returns based on cap-[weighted](../w/weighted.md) [market](../m/market.md) portfolios.
- **[Investor](../i/investor.md) Views:** Subjective forecasts or insights about specific assets, which can be combined with the [market](../m/market.md) [equilibrium](../e/equilibrium.md).

**Formula:**
<!-- formula-chart: black-litterman-returns -->
\[ \boldsymbol\Pi=\delta\Sigma\mathbf w_{\mathrm{market}} \]
<!-- formula-chart: black-litterman-returns -->
\[ \boldsymbol\mu_{\mathrm{post}}=\boldsymbol\Pi+\tau\Sigma P^\top(P\tau\Sigma P^\top+\Omega)^{-1}(\mathbf Q-P\boldsymbol\Pi) \]

{% include formula_chart.html id="black-litterman-returns" %}

where \( \Pi \) is the implied [equilibrium](../e/equilibrium.md) [return](../r/return.md), \( \Sigma \) is the [covariance](../c/covariance.md) matrix, \( \[delta](../d/delta.md) \) is the [risk](../r/risk.md) aversion [factor](../f/factor.md), \( P \) is the pick matrix, \( \[Omega](../o/omega.md) \) is the [uncertainty](../u/uncertainty_in_trading.md) in views, and \( Q \) is the vector of views.

### Risk Parity

[Risk Parity](../r/risk_parity.md) is another approach to portfolio [optimization](../o/optimization.md) that focuses on allocating [risk](../r/risk.md) equally across all portfolio components rather than focusing on the expected returns.

**Key Concepts:**
- **Equal [Risk](../r/risk.md) Contribution:** Each [asset](../a/asset.md) in the portfolio contributes equally to the overall portfolio [risk](../r/risk.md).
- **[Leverage](../l/leverage.md):** Often used in [risk parity](../r/risk_parity.md) portfolios to scale up low-[risk](../r/risk.md) assets.

<!-- formula-chart: risk-budget-portfolio -->

\[ \frac{w_i(\Sigma\mathbf w)_i}{\mathbf w^\top\Sigma\mathbf w}=b_i,\qquad b_i=\frac{1}{N},\quad i=1,\ldots,N \]


{% include formula_chart.html id="risk-budget-portfolio" inputs='{"covarianceMatrix":[[0.005,-0.01,0.004],[-0.01,0.04,-0.002],[0.004,-0.002,0.023]]}' %}

```python
import numpy as np
from scipy.optimize import minimize

covariance = np.array([[0.005, -0.010, 0.004],
                       [-0.010, 0.040, -0.002],
                       [0.004, -0.002, 0.023]])
budgets = np.full(len(covariance), 1 / len(covariance))

objective = lambda x: 0.5 * x @ covariance @ x - budgets @ np.log(x)
gradient = lambda x: covariance @ x - budgets / x
result = minimize(objective, np.ones(len(budgets)), jac=gradient, method="L-BFGS-B",
                  bounds=[(1e-10, None)] * len(budgets), options={"gtol": 1e-10, "ftol": 1e-14})
if not result.success:
    raise RuntimeError(result.message)
weights = result.x / result.x.sum()
shares = weights * (covariance @ weights) / (weights @ covariance @ weights)
print(weights, shares)
```

## Applications of Portfolio Optimization

### Mutual Funds and ETFs

Mutual funds and [Exchange](../e/exchange.md) Traded Funds (ETFs) often use portfolio [optimization](../o/optimization.md) techniques to structure their portfolios. By optimizing for [risk](../r/risk.md) and [return](../r/return.md), these funds aim to [offer](../o/offer.md) competitive returns to their investors while mitigating [risk](../r/risk.md) through [diversification](../d/diversification.md).

### Hedge Funds

[Hedge](../h/hedge.md) funds use sophisticated portfolio [optimization](../o/optimization.md) techniques, including [leverage](../l/leverage.md) and [derivatives](../d/derivatives.md), to achieve high returns. Techniques such as the [Black-Litterman model](../b/black-litterman_model.md) and [risk parity](../r/risk_parity.md) are commonly employed.

### Robo-Advisors

Robo-advisors, such as Betterment and Wealthfront, use automated algorithms to optimize portfolios for their clients. These platforms [leverage](../l/leverage.md) MPT and other [optimization](../o/optimization.md) techniques to [offer](../o/offer.md) personalized investment advice at a lower cost.

- Betterment
- Wealthfront

## Challenges in Portfolio Optimization

### Estimation Errors

The accuracy of portfolio [optimization](../o/optimization.md) heavily depends on the quality of the input data, such as expected returns, variances, and covariances. Incorrect estimates can lead to suboptimal portfolios.

### Transaction Costs

Frequent [rebalancing](../r/rebalancing.md) to maintain an optimal portfolio can incur [transaction costs](../t/transaction_costs.md), which may erode returns. [Optimization](../o/optimization.md) models should account for these costs to avoid excessive trading.

### Model Risk

Over-reliance on [mathematical models](../m/mathematical_models_in_trading.md) can lead to portfolio choices that are not [robust](../r/robust.md) under real-world conditions. It's important for investors to use [stress testing](../s/stress_testing_in_trading.md) and [scenario analysis](../s/scenario_analysis.md) to ensure their portfolios can withstand [market](../m/market.md) [volatility](../v/volatility.md).

## Future Directions in Portfolio Optimization

### Machine Learning

Machine [learning algorithms](../l/learning_algorithms_in_trading.md) are being increasingly integrated into portfolio [optimization](../o/optimization.md) to improve the estimation of returns and covariances. Techniques such as [Reinforcement Learning](../r/reinforcement_learning.md) and [Neural Networks](../n/neural_networks_in_trading.md) show promise in enhancing traditional [optimization](../o/optimization.md) methods.

### ESG Factors

Incorporating Environmental, Social, and Governance (ESG) factors into portfolio [optimization](../o/optimization.md) is gaining traction. Investors are increasingly considering the impact of their investments on society and the environment, and [optimization](../o/optimization.md) models are evolving to include these criteria.

### Real-time Data

The availability of real-time data and advanced analytics enables dynamic portfolio [optimization](../o/optimization.md). Investors can adjust their portfolios more quickly in response to [market](../m/market.md) changes, improving their ability to manage [risk](../r/risk.md) and [capitalize](../c/capitalize.md) on opportunities.

## Conclusion

Portfolio [optimization](../o/optimization.md) remains a cornerstone of modern [finance](../f/finance.md), evolving with advancements in technology and changes in [investor](../i/investor.md) preferences. From the foundational principles of Modern Portfolio Theory to the integration of machine [learning algorithms](../l/learning_algorithms_in_trading.md), the goal remains the same: constructing portfolios that balance [risk](../r/risk.md) and [return](../r/return.md) to achieve financial objectives. As the field continues to evolve, new methods and technologies [will](../w/will.md) further enhance the ability to optimize portfolios in an ever-changing [market](../m/market.md) environment.
