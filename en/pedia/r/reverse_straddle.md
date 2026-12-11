# Reverse Straddle

A reverse [straddle](../s/straddle.md), also called a [short straddle](../s/short_straddle.md), is an options position consisting of one short [call](../c/call_option.md) and one short [put](../p/put.md) on the same underlying, with the same strike and expiration. It collects two premiums but exposes the seller to potentially unlimited losses as the underlying rises and substantial losses as it falls. Unlike a long straddle, which benefits from sufficiently large price moves at expiration, the reverse straddle has its maximum expiry profit at the strike.

## Reverse straddle payoff and break-even

Let K be the strike, S the underlying price at expiration and C the total premium received per share. Ignoring fees, financing and early assignment, the expiration profit per share is:

`P/L = C - max(S - K, 0) - max(K - S, 0) = C - |S - K|`

The break-even prices are K − C and K + C (provided the lower price is attainable). Maximum profit is C. For a stock whose price cannot be negative, the downside result at zero is C − K per share (a loss of K − C when C is smaller than K). There is no theoretical limit to the upside loss.

### Example: strike 100, total credit 10

Assume the call and put each bring in $5 per share. The table uses a hypothetical 100-share contract multiplier on each leg; actual contracts may differ.

| Stock price at expiration | P/L per share | P/L per pair of contracts |
| --- | ---: | ---: |
| $0 | −$90 | −$9,000 |
| $80 | −$10 | −$1,000 |
| $90 | $0 | $0 |
| $100 | $10 | $1,000 |
| $110 | $0 | $0 |
| $120 | −$10 | −$1,000 |
| $150 | −$40 | −$4,000 |

For example, if the total opening charges for the pair are $2, the net credit is $9.98 per share. With no further charges, the maximum profit becomes $998 and the break-even prices move inward to $90.02 and $109.98. A closing transaction or an exercise or assignment can introduce additional costs.

These are expiry outcomes, not forecasts. Before expiry, the position can lose value even within the two break-even prices: rising implied volatility can increase the cost of buying back both options. Short American-style options may be assigned early, leaving a stock position and the remaining option exposure. Margin requirements may rise, and a broker can require additional collateral or liquidate positions. A stop order cannot guarantee a loss cap during price gaps.

For comparison, a short strangle uses different call and put strikes; a long straddle buys both options instead of selling them. See the [Options Industry Council's short straddle explanation](https://www.optionseducation.org/strategies/all-strategies/short-straddle) for expiry outcomes, volatility and assignment risks (checked December 11, 2026).

## Backtesting a reverse straddle

For a historical simulation, use timestamped quotes for both contracts, paired by underlying, expiration and strike. Model entry at executable bid prices and closing purchases at ask prices, account for both legs' fees and the contract multiplier, and track collateral as well as profit and loss. Do not infer an executable two-leg price from a stock closing price. Test gaps and implied-volatility changes separately from stable markets; an expiry payoff table cannot measure the probability of a margin call or the cost of early assignment. See [backtesting](../b/backtesting.md) and [risk management](../r/risk_management.md).
