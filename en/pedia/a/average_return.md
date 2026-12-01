# Average Return

## Introduction

Average [return](../r/return.md) is a fundamental concept in [finance](../f/finance.md) and [investing](../i/investing.md), particularly significant in [algorithmic trading](../a/accountability.md) (also known as "algotrading" or "automated trading"). It provides investors and traders with insights into the historical performance of a [financial asset](../f/financial_asset.md), portfolio, or strategy. The average [return](../r/return.md) is a measure used to quantify the central tendency of returns over a specific period. This metric can be calculated in various ways, each here tailored to different analytical needs and scenarios.

## Types of Average Return

### Arithmetic Average Return

The arithmetic average [return](../r/return.md) is the most straightforward calculation of average returns. It is computed by summing up the individual returns and then dividing by the number of periods. Formally, for a set of \( n \) returns \( R_1, R_2, \ldots, R_n \):

<!-- formula-chart: period-return-summary -->

\[ \bar r=\frac{1}{n}\sum_{i=1}^n R_i \]

This type of average is best used in short-term analysis where [compounding](../c/compounding.md) effects are minimal. It provides a simple estimate of performance over [multiple](../m/multiple.md) periods and is often used in [backtesting trading strategies](../b/backtesting_trading_strategies.md).

### Geometric Average Return

The geometric average is the constant rate for equal-length periods that gives the same compounded result. For annual periods it is the CAGR. Enter returns of at least −100%.

<!-- formula-chart: period-return-summary -->

\[ r_{\rm geom}=\left(\prod_{i=1}^n (1+R_i)\right)^{1/n}-1 \]

{% include formula_chart.html id="period-return-summary" %}

The gap between these averages depends on how much the period returns vary, even when the arithmetic average stays the same.

### Modified Dietz Method

The [Modified Dietz method](../m/modified_dietz_method.md) is an approximation approach that incorporates external cash flows. It’s particularly useful in scenarios where a portfolio experiences significant cash inflows or outflows. The formula is:

<!-- formula-chart: modified-dietz-return -->

\[ R_{\rm MD}=\frac{V_{\rm end}-V_{\rm start}-\sum_i C_i}{V_{\rm start}+\sum_i w_i C_i},\qquad w_i=\frac{D-d_i}{D} \]

{% include formula_chart.html id="modified-dietz-return" %}

Here \(V_{\rm start}\) and \(V_{\rm end}\) are portfolio values and \(C_i\) is the external flow at the end of day \(d_i\) in a \(D\)-day period. Contributions are positive and withdrawals are negative. [GIPS Standards Handbook for Firms](https://www.gipsstandards.org/wp-content/uploads/2021/04/gips-standards-handbook-firms.pdf#page=110)

## Applications in Algorithmic Trading

[Algorithmic trading strategies](../a/algorithmic_trading_strategies.md) deploy [mathematical models](../m/mathematical_models_in_trading.md) and algorithms to execute trades at speeds and frequencies unachievable by human traders. Average [return](../r/return.md) metrics form the backbone of evaluating, [backtesting](../b/backtesting.md), and optimizing these strategies.

### Backtesting

[Backtesting](../b/backtesting.md) involves running an algorithm on historical data to assess its viability. Average [return](../r/return.md) types, particularly the arithmetic and geometric returns, are crucial to determining how well a strategy would have performed in the past, guiding future decision-making.

### Risk Management

Returns analysis helps in refining the [risk management](../r/risk_management.md) elements of a trading algorithm. By knowing the average returns, traders can design strategies with acceptable [risk](../r/risk.md) levels and set appropriate thresholds for drawdowns, stop losses, and take-profits.

### Performance Metrics

Average returns are also indispensable in constructing [performance metrics](../p/performance_metrics.md), such as the [Sharpe ratio](../s/sharpe_ratio.md), which adjusts returns by [accounting](../a/accounting.md) for [risk](../r/risk.md) ([standard deviation](../s/standard_deviation.md) of returns).

\[
 \text{[Sharpe Ratio](../s/sharpe_ratio.md)} = \frac{R_p - R_f}{\sigma_p}
\]

where \( R_p \) is the average [return](../r/return.md) of the portfolio, \( R_f \) is the [risk](../r/risk.md)-free rate, and \( \sigma_p \) is the [standard deviation](../s/standard_deviation.md) of the portfolio returns.

### Portfolio Optimization

For a fully invested long-only portfolio, let the vector of expected single-period returns be \(\mu\) and their covariance matrix be \(\Sigma\). The return reward \(\eta\) determines the tradeoff with variance.

<!-- formula-chart: long-only-mean-variance -->

\[ \min_{w_i\ge 0,\ \sum_i w_i=1} \bigl(\tfrac12 w^\top\Sigma w-\eta\,w^\top\mu\bigr), \quad \eta\ge0 \]

{% include formula_chart.html id="long-only-mean-variance" %}

## Major Institutions and Platforms

### Bloomberg LP

[Bloomberg](../b/bloomberg.md)'s Terminal ( provides traders with comprehensive datasets and tools to analyze average returns among other financial metrics. It supports both [backtesting](../b/backtesting.md) and real-time [algorithmic trading](../a/accountability.md) analyses.

### StockSharp

[StockSharp](../s/stocksharp.md) is a prominent [algorithmic trading](../a/accountability.md) platform [offering](../o/offering.md) a [backtesting](../b/backtesting.md) and live [trading environment](../t/trading_environment.md). It leverages average [return](../r/return.md) calculations in its performance module.

### Interactive Brokers

[Interactive Brokers](../i/interactive_brokers.md) ( facilitate algorithmic traders with APIs and [robust](../r/robust.md) trading platforms. Traders rely on historical average returns to fine-tune their [automated trading systems](../a/automated_trading_systems.md).

### QuantInsti

QuantInsti ( is an educational institution [offering](../o/offering.md) training programs in [algorithmic trading](../a/accountability.md). It emphasizes the importance of average returns in strategizing and evaluating [trading models](../t/trading_models.md).

### TradeStation

[TradeStation](../t/tradestation.md) ( offers tools for [backtesting](../b/backtesting.md) and developing custom [trading algorithms](../t/trading_algorithms.md). It includes features for calculating historical and average returns, crucial for strategy development.

## Conclusion

Understanding and calculating average returns in various forms, such as arithmetic, geometric, and Modified Dietz, is imperative for investors and algorithmic traders. These calculations provide critical insights into the performance of financial assets and are instrumental in strategy development, [risk management](../r/risk_management.md), [portfolio optimization](../p/portfolio_optimization.md), and performance evaluation. The integration of average [return](../r/return.md) metrics in prominent trading platforms and institutions substantiates their pivotal role in the [algorithmic trading](../a/accountability.md) [industry](../i/industry.md).
