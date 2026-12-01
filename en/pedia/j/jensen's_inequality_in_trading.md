# Jensen's Inequality

## Introduction to Jensen's Inequality

For values \(x_i\) with probabilities \(p_i\) summing to one, compare the function at the mean with the expected value of the function. Convexity gives one order and concavity reverses it.

<!-- formula-chart: jensen-expectation -->

\[ m=\sum_i p_i x_i,\qquad \mathbb E[f(X)]=\sum_i p_i f(x_i) \]

<!-- formula-chart: jensen-expectation -->

\[ f(\mathbb E[X])\leq\mathbb E[f(X)]\quad(f\text{ convex}) \]

{% include formula_chart.html id="jensen-expectation" %}

## Concave utility

For a concave utility of terminal wealth \(U\), the utility of guaranteed mean wealth is at least the expected utility of the lottery. With a strictly concave function the inequality is strict if the wealth has distinct outcomes of positive probability.

<!-- formula-chart: jensen-utility-example -->

\[ U(\mathbb E[W])\geq\mathbb E[U(W)]\quad(U\text{ concave}) \]

{% include formula_chart.html id="jensen-utility-example" model="jensen-expectation" inputs='{"jensenFunction":"utilitySquareRoot"}' %}

## Convex downside loss

The squared shortfall \(L(R)=\max(0,T-R)^2\) is convex in return \(R\). The expected squared shortfall accounts for outcomes below the target even when the mean return is above the target.

<!-- formula-chart: jensen-loss-example -->

\[ L(\mathbb E[R])\leq\mathbb E[L(R)] \]

{% include formula_chart.html id="jensen-loss-example" model="jensen-expectation" inputs='{"jensenFunction":"jensenDownsideLoss","utilityPayoffs":"-10\n5\n15","utilityOutcomeWeights":"1\n2\n1","jensenX":3.75}' %}

## Convex option payoff

The payoff \(\Phi(S_T)=\max(S_T-K,0)\) of a European call is convex. In the example the asset ends at 80 or 120 with equal probability and the strike is 100.

<!-- formula-chart: jensen-call-example -->

\[ \Phi(\mathbb E[S_T])\leq\mathbb E[\Phi(S_T)],\qquad 0\leq 10\quad\text{in this example} \]

{% include formula_chart.html id="jensen-call-example" model="jensen-expectation" inputs='{"jensenFunction":"jensenCallPayoff","utilityPayoffs":"80\n120","jensenThreshold":100,"jensenX":100}' %}

## Sharpe and Sortino ratios

For a sample of returns, Sharpe uses the sample standard deviation \(s_d\) of \(d_i=R_i-r_f\). Sortino uses the downside deviation \(D_T\) about the target \(T\). The average squared shortfall in \(D_T\) is the same convex loss evaluated over the observed return distribution.

<!-- formula-chart: sample-performance-ratios -->

\[ S_{\mathrm{Sharpe}}=\frac{\bar R-r_f}{s_d} \]

<!-- formula-chart: sample-performance-ratios -->

\[ S_T=\frac{\bar R-T}{D_T} \]

{% include formula_chart.html id="sample-performance-ratios" %}

## Real-World Implications in Algorithmic Trading

[Algorithmic trading](../a/algorithmic_trading.md), or algotrading, heavily relies on statistical models and expected returns to make trading decisions. Understanding and applying Jensen's inequality can significantly enhance the robustness and effectiveness of these models.

### Mean-Variance Optimization

A common approach in algotrading is [Mean-Variance Optimization](../m/mean-variance_optimization.md) (MVO), which aims to balance the [trade](../t/trade.md)-off between [return](../r/return.md) and [risk](../r/risk.md). According to Jensen's inequality, the [expected utility](../e/expected_utility.md) framework provides deeper insights, especially when the [utility](../u/utility.md) function is not linear due to [investor](../i/investor.md) [risk](../r/risk.md) aversion.

### Statistical Arbitrage

Statistical [arbitrage](../a/arbitrage.md) strategies, which involve exploiting mean-reverting behavior of [asset](../a/asset.md) prices, also benefit from Jensen's inequality. The inequality helps in quantifying the difference between the expected price movements and the average of future price distributions, thereby refining the modeling of [arbitrage](../a/arbitrage.md) opportunities.

### Machine Learning Models

In recent years, [machine learning](../m/machine_learning.md) models have increasingly been used in [algorithmic trading](../a/algorithmic_trading.md). These models often predict probabilities and expected returns. Jensen's inequality becomes crucial in understanding the difference between model predictions (expected returns) and the realized [utility](../u/utility.md), aiding in improving model performance and decision-making processes.

## Conclusion

Jensen's inequality is a versatile and powerful tool in both theoretical and practical aspects of trading and [finance](../f/finance.md). Its implications for [portfolio optimization](../p/portfolio_optimization.md), [risk management](../r/risk_management.md), [derivative](../d/derivative.md) pricing, and [algorithmic trading](../a/algorithmic_trading.md) make it indispensable for modern [financial engineering](../f/financial_engineering.md). By understanding and applying Jensen's inequality, traders and financial engineers can better navigate the complexities of [financial markets](../f/financial_market.md), ultimately leading to more informed and effective investment strategies.

For further exploration of [algorithmic trading](../a/algorithmic_trading.md) and the application of advanced mathematical concepts such as Jensen's inequality, you might want to visit companies like:

- Two Sigma
- Jane Street
- D. E. Shaw & Co.

These firms are at the forefront of leveraging mathematical and statistical insights in trading and [investment management](../i/investment_management.md).
