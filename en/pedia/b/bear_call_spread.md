# Bear Call Spread

The Bear Call Spread is a popular [options](../o/options.md) [trading strategy](../t/trading_strategy.md) aimed at generating [income](../i/income.md) with limited [risk](../r/risk.md) when a [trader](../t/trader.md) expects a moderate decline in the price of the [underlying asset](../u/underlying_asset.md). The strategy involves the simultaneous [sale](../s/sale.md) of a [call option](../c/call_option.md) and purchase of another [call option](../c/call_option.md) with a higher [strike price](../s/strike_price.md), both with the same [expiration date](../e/expiration_date.md). The aim is to [capitalize](../c/capitalize.md) on the decline or stabilization in the price of the [underlying security](../u/underlying_security.md) while limiting potential losses.

## Components of a Bear Call Spread

1. **[Short Call Option](../s/short_call_option.md)**:
 - Selling a [call option](../c/call_option.md) typically close to the current [market price](../m/market_price.md) of the [underlying asset](../u/underlying_asset.md).
 - This is the position in which the [trader](../t/trader.md) expects to collect a [premium](../p/premium.md).
 - The maximum [profit](../p/profit.md) from this position is the [premium](../p/premium.md) received from selling the [call option](../c/call_option.md).

2. **Long [Call Option](../c/call_option.md)**:
 - Buying a [call option](../c/call_option.md) with a higher [strike price](../s/strike_price.md) than the [short call option](../s/short_call_option.md).
 - This is a protective position to limit the [risk](../r/risk.md) associated with the strategy.
 - The cost of this option reduces the [net premium](../n/net_premium.md) received from the [short call](../s/short_call.md).

## Strategy Setup

For instance, suppose the stock XYZ is currently trading at $50:

- **Sell 1 XYZ 55 Call at $2.50** ([short call option](../s/short_call_option.md))
- **Buy 1 XYZ 60 Call at $1.00** (long [call option](../c/call_option.md))

### Profit and loss at expiration

Here \(K_s<K_l\) are the short and long strikes, \(c_s,c_l\) are premiums per share, and \(M\) is the number of shares per contract. At expiration, the position retains its maximum profit up to the short strike. Above the long strike, the short and long intrinsic values differ by the strike width. The calculation assumes a net credit between zero and the strike width. [Options Industry Council](https://www.optionseducation.org/strategies/all-strategies/bear-call-spread-credit-call-spread)

<!-- formula-chart: bear-call-spread-payoff -->

\[ \Pi(S_T)=M\bigl[c_s-c_l-\max(0,S_T-K_s)+\max(0,S_T-K_l)\bigr] \]

### Max Profit Calculation

<!-- formula-chart: bear-call-spread-payoff -->

\[ \Pi_{\max}=M(c_s-c_l) \]

<!-- formula-chart: bear-call-spread-payoff -->

\[ \Pi_{\max}=100(2.50-1.00)=150\,\mathrm{USD} \]

### Maximum loss

<!-- formula-chart: bear-call-spread-payoff -->

\[ L_{\max}=M(K_l-K_s-c_s+c_l) \]

<!-- formula-chart: bear-call-spread-payoff -->

\[ L_{\max}=100(60-55-2.50+1.00)=350\,\mathrm{USD} \]

## When to Use a Bear Call Spread

This strategy is best used when:
- The [trader](../t/trader.md) anticipates a slight to moderate decline in the price of the [underlying asset](../u/underlying_asset.md).
- The [trader](../t/trader.md) expects the [underlying asset](../u/underlying_asset.md) to remain below the [strike price](../s/strike_price.md) of the [short call option](../s/short_call_option.md) through the [expiration date](../e/expiration_date.md).
- The [volatility](../v/volatility.md) of the [underlying asset](../u/underlying_asset.md) is expected to decrease.

## Break-Even Point

<!-- formula-chart: bear-call-spread-payoff -->

\[ S_{\mathrm{BE}}=K_s+c_s-c_l \]

<!-- formula-chart: bear-call-spread-payoff -->

\[ S_{\mathrm{BE}}=55+2.50-1.00=56.50\,\mathrm{USD} \]

{% include formula_chart.html id="bear-call-spread-payoff" %}

## Advantages and Disadvantages

### Advantages
- **Limited [Risk](../r/risk.md)**: Your maximum loss is clearly defined.
- **Generate [Income](../i/income.md)**: Even if the [underlying asset](../u/underlying_asset.md) doesn’t drop significantly, you can still [profit](../p/profit.md) from the premiums.
- **Flexibility**: Can be used in a slight bearish [market](../m/market.md), or when expecting [neutral](../n/neutral.md) price movements.
- **Lower [Margin](../m/margin.md) Requirement**: Typically requires less [margin](../m/margin.md) compared to other strategies such as naked calls.

### Disadvantages
- **Limited [Profit](../p/profit.md) Potential**: Even if the [underlying asset](../u/underlying_asset.md) drops significantly, your [profit](../p/profit.md) is capped.
- **Complexity**: More complex than simply buying or selling a single option
- **Commissions**: More [options](../o/options.md) traded lead to higher [commission](../c/commission.md) costs.
- **[Time Decay](../t/time_decay.md)**: [Time decay](../t/time_decay.md) works against the strategy if the [underlying asset](../u/underlying_asset.md) moves significantly.

## Adjustments to the Bear Call Spread

While the Bear Call Spread is meant to be a "set it and forget it" strategy, sometimes adjustments are needed based on the price movements of the [underlying asset](../u/underlying_asset.md).

1. **Rolling Up and Out**:
 - If the [underlying asset](../u/underlying_asset.md) price is approaching the [short call](../s/short_call.md) [strike price](../s/strike_price.md), one might consider rolling the spread up and out (i.e., moving to higher strike prices and a later expiration) to avoid [assignment](../a/assignment.md) and maintain a defensive posture.
2. **Closing Early**:
 - If the [trade](../t/trade.md) has reached a profitable level before expiration, closing early can lock in gains and avoid unexpected [market](../m/market.md) movements.
3. **Adding a [Leg](../l/leg.md)**:
 - Additional legs can be added to convert the position into an [Iron Condor](../i/iron_condor.md) or another multi-[leg](../l/leg.md) strategy if the [market](../m/market.md) outlook or [risk tolerance](../r/risk_tolerance.md) changes.

## Companies and Brokers Offering Option Trading

1. **[Interactive Brokers](../i/interactive_brokers.md)**: Known for their [robust](../r/robust.md) [trading platform](../t/trading_platform.md) and wide [range](../r/range.md) of strategies support.
 - Interactive Brokers

2. **[Thinkorswim](../t/thinkorswim.md) by TD [Ameritrade](../a/ameritrade.md)**: A highly regarded platform for [options](../o/options.md) trading with advanced analytics and trading tools.
 - Thinkorswim by TD Ameritrade

3. **[E*TRADE](../e/e_trade.md)**: Offers a comprehensive [options](../o/options.md) [trading platform](../t/trading_platform.md) with analytical tools and educational resources.
 - E*TRADE

4. **Tastyworks**: Popular among active traders for its user-friendly interface and low [commission](../c/commission.md) structure.
 - Tastyworks

5. **[Robinhood](../r/robinhood.md)**: Allows [commission](../c/commission.md)-free [options](../o/options.md) trading with an intuitive interface suitable for beginners.
 - Robinhood

## Conclusion

The Bear Call Spread is a strategic way of speculating on a moderate bearish [market](../m/market.md) direction while limiting [risk](../r/risk.md). Understanding its components, the intricacies of setting it up, and the conditions under which it works best are crucial for successful implementation. Traders should also consider [transaction costs](../t/transaction_costs.md) and potential adjustments to optimize their outcomes when employing this strategy.
