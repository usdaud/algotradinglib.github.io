# Cheapest to Deliver (CTD)

## Definition of Cheapest to Deliver (CTD)

In the realm of [fixed income](../f/fixed_income.md) and [derivatives](../d/derivatives.md) trading, the term "Cheapest to Deliver" (CTD) refers to the process of selecting the [bond](../b/bond.md) that minimizes the cost of fulfilling a [futures contract](../f/futures_contract.md) obligation. The CTD [bond](../b/bond.md) is the specific [bond](../b/bond.md) that a short position holder in a [futures contract](../f/futures_contract.md) [will](../w/will.md) deliver to the long position holder at the [maturity](../m/maturity.md) of the contract. The selection of the CTD [bond](../b/bond.md) is vital as it directly impacts the profitability and [risk management](../r/risk_management.md) of traders and portfolio managers.

The CTD concept is most commonly associated with [interest rate futures](../i/interest_rate_futures.md), particularly Treasury [futures contracts](../f/futures_contracts.md). These [futures contracts](../f/futures_contracts.md) are standard financial contracts that require the delivery of a specified amount of a [government bond](../g/government_bond.md) at a predetermined future date. For example, [U.S. Treasury](../u/u.s._treasury.md) [futures](../f/futures.md) are standardized contracts traded on exchanges like the Chicago Mercantile [Exchange](../e/exchange.md) (CME Group) which is accessible via the following link: CME Group.

## Importance of Cheapest to Deliver (CTD)

The CTD [bond](../b/bond.md) is crucial in the context of [fixed income derivatives](../f/fixed_income_derivatives.md) for several reasons:

1. **Cost [Efficiency](../e/efficiency.md)**: Identifying the CTD [bond](../b/bond.md) allows traders to minimize the cost incurred during the delivery process of a [futures contract](../f/futures_contract.md). By delivering the least expensive [bond](../b/bond.md), traders can optimize their financial outcomes.

2. **Hedging**: Effective identification of the CTD [bond](../b/bond.md) is essential for [hedging strategies](../h/hedging_strategies.md). It enables traders to align their [futures](../f/futures.md) positions with the [underlying](../u/underlying.md) cash bonds more accurately, thus mitigating [basis risk](../b/basis_risk.md).

3. **[Market](../m/market.md) [Liquidity](../l/liquidity.md)**: The selection of CTD bonds influences [market](../m/market.md) [liquidity](../l/liquidity.md). Bonds that are frequently identified as CTD become more [liquid](../l/liquid.md) in the [secondary market](../s/secondary_market.md) due to the increased trading activity.

4. **Pricing and [Valuation](../v/valuation.md)**: Accurate calculation of the CTD [bond](../b/bond.md) is vital for the pricing and [valuation](../v/valuation.md) of [futures contracts](../f/futures_contracts.md). It ensures that [futures](../f/futures.md) prices reflect the cost of acquiring the [underlying](../u/underlying.md) [bond](../b/bond.md) that is cheapest to deliver.

## Calculation Formula for Cheapest to Deliver (CTD)

For a Treasury futures contract, the invoice paid at delivery is the futures price times the bond's published conversion factor, plus accrued interest. Values below are stated per $100 of face value. [CME Treasury futures conversion factors](https://www.cmegroup.com/trading/interest-rates/us-treasury-futures-conversion-factor-lookup-tables.html)

<!-- formula-inputs: {"inputs":{"F":103,"CF":0.9785,"AI":1.2}} -->
\[ I = F \cdot \mathrm{CF} + \mathrm{AI} \]

\(F\) is the futures price, \(\mathrm{CF}\) is the conversion factor and \(\mathrm{AI}\) is accrued interest at delivery.

The net basis accounts for the clean cash price \(P\), the converted futures price and the net carry \(K\) from coupon income and funding costs up to delivery. For a specified delivery date and funding assumptions, the eligible security with the lowest net basis is cheapest to deliver. [CME discussion of carry and Treasury futures](https://www.cmegroup.com/articles/faqs/yield-futures-faq.html)

<!-- formula-inputs: {"inputs":{"P":101,"F":103,"CF":0.9785,"K":0}} -->
\[ B = P - F \cdot \mathrm{CF} - K \]

For a regular coupon period, accrued interest equals the coupon payment \(C\) times the elapsed fraction \(d/D\) of the coupon period. The bond's day-count convention determines \(d\) and \(D\).

\[ \mathrm{AI} = \frac{C \cdot d}{D} \]

### Example Calculation

Assume a futures price of $103 per $100 of face value and same-day purchase and delivery. There is no net carry over this interval. Accrued interest is included in both the cash purchase and the delivery invoice.

| Eligible bond | Clean cash price | Conversion factor | Accrued interest | Net basis |
| --- | ---: | ---: | ---: | ---: |
| A | 101.00 | 0.9785 | 1.20 | 0.2145 |
| B | 102.50 | 0.9850 | 1.50 | 1.0450 |
| C | 100.75 | 0.9700 | 1.10 | 0.8400 |

For bond A, the dirty purchase price is $102.20 and the delivery invoice is $101.9855. The net cost is $0.2145 per $100 of face value, the lowest in this example.

\[ B = 101.00 - 103 \cdot 0.9785 = 0.2145 \]

## Factors Influencing CTD Selection

Several factors influence which [bond](../b/bond.md) becomes the CTD [bond](../b/bond.md) for a [futures contract](../f/futures_contract.md):

1. **[Interest Rate](../i/interest_rate.md) Environment**: Changes in [interest](../i/interest.md) rates affect [bond](../b/bond.md) prices differently based on their coupons and maturities. During declining [interest rate](../i/interest_rate.md) environments, higher coupon bonds might become cheaper to deliver.

2. **[Yield Curve](../y/yard.md) Shape**: The shape of the [yield curve](../y/yard.md) can impact the relative attractiveness of different bonds. For example, a steepening [yield curve](../y/yard.md) might make longer-[maturity](../m/maturity.md) bonds cheaper to deliver.

3. **[Market](../m/market.md) [Liquidity](../l/liquidity.md) and [Supply](../s/supply.md)**: The [supply](../s/supply.md) of specific bonds and their [liquidity](../l/liquidity.md) in the [market](../m/market.md) can influence the CTD decision. Less [liquid](../l/liquid.md) bonds might have higher [transaction costs](../t/transaction_costs.md), affecting their overall delivery costs.

4. **Regulatory and Tax Considerations**: Specific regulations or tax treatments applicable to certain bonds might also affect their desirability as the CTD [bond](../b/bond.md).

## Practical Applications of CTD Concept

### Arbitrage and Hedging Strategies

Traders and portfolio managers can engage in [arbitrage](../a/arbitrage.md) and [hedging strategies](../h/hedging_strategies.md) based on the CTD [bond](../b/bond.md):

- **[Basis](../b/basis.md) Trading**: This strategy involves taking positions in cash bonds and offsetting [futures contracts](../f/futures_contracts.md) to exploit price discrepancies between the cash and [futures](../f/futures.md) markets.

- **[Yield Curve](../y/yard.md) Positioning**: Identifying the CTD [bond](../b/bond.md) helps in making strategic decisions based on anticipated movements in the [yield curve](../y/yard.md).

- **Switcher Sales**: Executing switch trades where higher-priced bonds are sold, and the CTD bonds are purchased to optimize the delivery cost.

### Risk Management

Accurate identification of the CTD [bond](../b/bond.md) aids in effective [risk management](../r/risk_management.md):

- **[Margin](../m/margin.md) Requirements**: By knowing the CTD [bond](../b/bond.md), traders can anticipate [margin](../m/margin.md) requirements for [futures](../f/futures.md) positions more accurately.

- **[Valuation](../v/valuation.md)**: It enables proper [valuation](../v/valuation.md) of [futures contracts](../f/futures_contracts.md), which is essential for marking-to-[market](../m/market.md) and [risk](../r/risk.md) assessment.

## Technology and Tools for CTD Calculation

Advancements in technology have streamlined the process of identifying the CTD [bond](../b/bond.md). Professional trading platforms and [risk management systems](../r/risk_management_systems.md) now provide tools for rapid and precise calculations, accommodating [real-time market data](../r/real-time_market_data.md) and automated updates. Examples of such platforms include [Bloomberg Terminal](../b/bloomberg_terminal.md) and Thomson [Reuters](../r/reuters.md) Eikon. These platforms integrate comprehensive [market](../m/market.md) data and analytical tools, facilitating efficient CTD determination.

For further information about professional trading platforms, visit:
- Bloomberg Terminal
- Thomson Reuters Eikon

## Conclusion

The Cheapest to Deliver (CTD) concept is a fundamental element in the world of [fixed income](../f/fixed_income.md) and [derivatives](../d/derivatives.md) trading. Accurate identification of the CTD [bond](../b/bond.md) allows traders to optimize delivery costs, enhance [hedging strategies](../h/hedging_strategies.md), and effectively manage [market](../m/market.md) risks. With the advancement of technology and sophisticated trading platforms, the calculation and practical application of the CTD [bond](../b/bond.md) have become more accessible, ensuring that [market](../m/market.md) participants can make informed and strategic decisions.
