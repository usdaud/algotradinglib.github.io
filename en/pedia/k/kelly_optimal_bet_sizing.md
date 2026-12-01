# Kelly Optimal Bet Sizing

## Introduction
Kelly optimal bet sizing, also known simply as the [Kelly criterion](../k/kelly_criterion.md), is a formula that determines the optimal size of a series of bets that maximizes the growth rate of [wealth](../w/wealth.md) over time. It was introduced by John Larry Kelly, Jr. in a 1956 paper titled "A New Interpretation of Information Rate" and has since become a central concept in the fields of gambling, investment, and trading.

## The Kelly Criterion Formula

The basic formula for the [Kelly Criterion](../k/kelly_criterion.md) can be expressed as:
<!-- formula-chart: kelly-binary -->
\[ f^* = \frac{bp - q}{b} \]

{% include formula_chart.html id="kelly-binary" inputs='{"winMultiple":2}' %}

Where:
- \( f^* \) is the fraction of the current bankroll to wager.
- \( b \) is the [multiple](../m/multiple.md) of the bet amount that [will](../w/will.md) be won.
- \( p \) is the probability of winning.
- \( q \) is the probability of losing, which is \( 1 - p \).

In more practical scenarios, especially in [finance](../f/finance.md), the formula might be adjusted for continuous variables and other factors, but the core principle remains to calculate an optimal bet size to maximize logarithmic [wealth](../w/wealth.md) growth, taking both the [upside potential](../u/upside_potential_in_trading.md) and the [downside risk](../d/downside_risk.md) into account.

## Application in Algorithmic Trading

[Algorithmic trading](../a/algorithmic_trading.md) leverages [computational algorithms](../c/computational_algorithms.md) to make trading decisions. Incorporating the [Kelly Criterion](../k/kelly_criterion.md) into an [algorithmic trading](../a/algorithmic_trading.md) strategy can lead to better [risk management](../r/risk_management.md) and optimized returns. Here’s how it's applied:

1. **Determining Win Probability and [Win/Loss Ratio](../w/win_loss_ratio.md)**: The win probability (p) and [win/loss ratio](../w/win_loss_ratio.md) (b) are determined from historical trading data. This involves [backtesting](../b/backtesting.md) [trading strategies](../t/trading_strategies.md) to find the success rate and the average payoff ratio.

2. **Calculating Bet Size**: Using the Kelly formula, traders calculate the optimal fraction of their [capital](../c/capital.md) to allocate to each [trade](../t/trade.md). This ensures that trades are neither too small (leading to underutilization of [capital](../c/capital.md)) nor too large (leading to excessive [risk](../r/risk.md)).

3. **Dynamic Adjustment**: As new data comes in and win probabilities and payoff ratios change, the [Kelly criterion](../k/kelly_criterion.md) bet size is recalculated, allowing for dynamic adjustment of trading positions.

## Practical Considerations

### Advantages

- **Maximized Growth**: The [Kelly Criterion](../k/kelly_criterion.md) theoretically maximizes the growth rate of [capital](../c/capital.md) over the long term.
- **[Risk Management](../r/risk_management.md)**: By factoring in both the probabilities and payoffs, the criterion helps traders manage [risk](../r/risk.md) more effectively.

### Disadvantages

- **Estimation Errors**: The accuracy of the [Kelly Criterion](../k/kelly_criterion.md) depends on the accuracy of the input probabilities and payoffs. Misestimations can lead to suboptimal bet sizing.
- **[Volatility](../v/volatility.md)**: Kelly betting can lead to high [volatility](../v/volatility.md) in account [value](../v/value.md) because it often suggests more aggressive positions than fixed-fraction betting strategies.
- **Overbetting Risks**: When used improperly, especially with highly volatile assets, the criterion can suggest bet sizes that are too large, potentially leading to significant drawdowns.

### Fractional Kelly

To mitigate some of the disadvantages, traders sometimes use a Fractional Kelly approach, where only a fraction of the Kelly-optimal bet size is used. For example, a 50% Kelly would mean betting half of the Kelly suggested amount. This reduces the [volatility](../v/volatility.md) and [risk](../r/risk.md) of large drawdowns.

## Example Calculation

Let’s consider a simple hypothetical trading scenario:

- **Probability of Winning (p)**: 0.6
- **Net payoff ratio \(b\)** equals 2. Each dollar wagered earns two dollars of profit on a win.
- **Probability of Losing (q)**: 0.4

Using the Kelly formula:
<!-- formula-chart: kelly-binary -->

\[ f^*=\frac{2\cdot0.60-0.40}{2}=40\% \]

So, the optimal bet size would be 40% of the current bankroll.

## Implementation in Python

Below is a simple Python implementation of the [Kelly Criterion](../k/kelly_criterion.md) for trading:

```python
def kelly_criterion(win_probability, payoff_ratio):
    loss_probability = 1 - win_probability
    fraction = (payoff_ratio * win_probability - loss_probability) / payoff_ratio
    return max(0.0, fraction)

# Example parameters
win_probability = 0.6
payoff_ratio = 2

optimal_bet_size = kelly_criterion(win_probability, payoff_ratio)
print(f"Optimal Bet Size: {optimal_bet_size * 100:.2f}% of the bankroll")
```

This code [will](../w/will.md) output:
```
Optimal Bet Size: 40.00% of the bankroll
```

## Real-World Examples and Companies

### Renaissance Technologies
Renaissance Technologies is a [hedge fund](../h/hedge_fund.md) management company that utilises [quantitative models](../q/quantitative_models.md) derived from mathematical and statistical methods. Founded by Jim Simons, Renaissance Technologies is one of the pioneers of [algorithmic trading](../a/algorithmic_trading.md) and is rumored to use principles similar to the [Kelly Criterion](../k/kelly_criterion.md) to optimize their [trading strategies](../t/trading_strategies.md).


### Two Sigma
Two Sigma is another major player in the [algorithmic trading](../a/algorithmic_trading.md) space, employing large-scale data analysis, advanced technology, and [mathematical models](../m/mathematical_models_in_trading.md). Two Sigma's strategies include sophisticated [risk management](../r/risk_management.md) techniques that likely [leverage](../l/leverage.md) the principles of the [Kelly Criterion](../k/kelly_criterion.md).


### Citadel
Citadel, founded by Ken Griffin, is a global financial institution with a focus on [quantitative trading](../q/quantitative_trading.md) and [mathematical models](../m/mathematical_models_in_trading.md). The [firm](../f/firm.md) uses a variety of advanced [risk management](../r/risk_management.md) tactics, which may include Kelly Optimal Bet Sizing for efficient [capital allocation](../c/capital_allocation.md).


## Conclusion

The [Kelly Criterion](../k/kelly_criterion.md) offers a mathematically sound method for determining the optimal bet size in trading, maximizing long-term growth while [accounting](../a/accounting.md) for [risk](../r/risk.md). Despite its theoretical advantages, practical implementation requires careful consideration due to potential [volatility](../v/volatility.md) and the need for accurate input estimates. By applying the [Kelly Criterion](../k/kelly_criterion.md) judiciously, traders can enhance their [risk management](../r/risk_management.md) and [capital allocation](../c/capital_allocation.md) strategies, contributing to more consistent long-term performance in the volatile world of [financial markets](../f/financial_market.md).
