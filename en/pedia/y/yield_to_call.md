# Yield to Call

[Yield](../y/yield.md) to Call (YTC) is a crucial financial metric used to determine the [yield](../y/yield.md) of a [callable bond](../c/callable_bond.md) from the present time until the call date, assuming the [bond](../b/bond.md) is called before it matures. Callable bonds are those bonds that can be redeemed by the [issuer](../i/issuer.md) prior to their [maturity date](../m/maturity_date.md), usually at a [premium](../p/premium.md) price.

### Definition and Importance

The [Yield](../y/yield.md) to Call measures the annualized [yield](../y/yield.md) of the [bond](../b/bond.md) if it is held until the call date rather than [maturity](../m/maturity.md). This metric takes into account the call price, which may be above or below the [bond](../b/bond.md)'s [face value](../f/face_value.md), and allows investors to estimate the potential returns considering the [risk](../r/risk.md) that the [bond](../b/bond.md) might be called by the [issuer](../i/issuer.md) as soon as it becomes callable.

### Components of Yield to Call

To calculate the [Yield](../y/yield.md) to Call, several key components are taken into account:
1. **Call Price (CP)**: The price at which the [issuer](../i/issuer.md) [will](../w/will.md) redeem the [bond](../b/bond.md) before its [maturity date](../m/maturity_date.md).
2. **Coupon [Payment](../p/payment.md) (C)**: The periodic [interest](../i/interest.md) payments made to bondholders.
3. **Current [Market Price](../m/market_price.md) (P)**: The current trading price of the [bond](../b/bond.md).
4. **Time to Call (Tc)**: The time remaining until the call date.

### Calculation

The arithmetic approximation uses the average of the purchase and call prices in the denominator.

\[ \text{[Yield](../y/yield.md) to Call} \approx \dfrac{\text{C} + \dfrac{\text{CP} - \text{P}}{\text{T}_c}}{\dfrac{\text{CP} + \text{P}}{2}} \]

Where:
- \( C \) is the annual coupon [payment](../p/payment.md).
- \( CP \) is the call price of the [bond](../b/bond.md).
- \( P \) is the current [market price](../m/market_price.md).
- \( Tc \) is the years until the call date.

### Practical Example

Consider a [callable bond](../c/callable_bond.md) with the following details:
- **Annual Coupon [Payment](../p/payment.md) (C)**: $50.
- **Call Price (CP)**: $1,050.
- **Current [Market Price](../m/market_price.md) (P)**: $1,000.
- **Time to Call (Tc)**: 5 years.

For exact compounded annual yield \(y_c\), solve the cash-flow equation with \(n_c\) annual payments and call price \(F_c\).

<!-- formula-chart: call-date-yield -->

\[ 0=-P+\sum_{t=1}^{n_c}\frac{C}{(1+y_c)^t}+\frac{F_c}{(1+y_c)^{n_c}} \]

{% include formula_chart.html id="call-date-yield" model="periodic-irr" inputs='{"cashFlows":"-1000\n50\n50\n50\n50\n1100"}' %}

The schedule starts with the purchase price as a negative cash flow, followed by four coupons of $50 and $1,100 received on the call date. The final amount includes the last coupon and the call price. The annual yield to call is approximately 5.8890%.

### Relevance for Investors

Understanding [Yield](../y/yield.md) to Call is particularly important for investors in callable bonds because these bonds carry the [risk](../r/risk.md) that they might be called when [interest](../i/interest.md) rates decline. If the bonds are called, investors receive their [principal](../p/principal.md) back but are deprived of some future [interest](../i/interest.md) payments they might have otherwise received if the [bond](../b/bond.md) had matured.

Investors use YTC to compare the [return](../r/return.md) of callable bonds to [non-callable bonds](../n/non-callable_bonds.md), allowing them to make informed investment decisions based on potential returns and risks. A higher YTC might be attractive, but investors should consider the likelihood of the [bond](../b/bond.md) being called, especially in a declining [interest rate](../i/interest_rate.md) environment.

### Callable Bonds in the Market

Investors can find callable bonds issued by various corporations and government entities. Companies like Goldman Sachs and Morgan Stanley often [issue](../i/issue.md) callable bonds to manage their [debt](../d/debt.md) and [interest](../i/interest.md) expenses. It’s vital for investors to read the [bond](../b/bond.md)’s [prospectus](../p/prospectus.md) and understand the terms and conditions related to the callable feature before [investing](../i/investing.md).

### Factors Influencing the Yield to Call

Several factors can influence the YTC of a [bond](../b/bond.md):
1. **[Interest](../i/interest.md) Rates**: Declining [interest](../i/interest.md) rates increase the likelihood of bonds being called, as issuers seek to [refinance](../r/refinance.md) at lower rates.
2. **[Market](../m/market.md) Conditions**: [Market](../m/market.md) [demand](../d/demand.md) for bonds also affects their prices, thereby influencing the YTC.
3. **[Issuer](../i/issuer.md)’s [Creditworthiness](../c/creditworthiness.md)**: The [financial health](../f/financial_health.md) of the [bond](../b/bond.md) [issuer](../i/issuer.md) can impact the perceived [risk](../r/risk.md) and, consequently, the [bond](../b/bond.md)’s [yield](../y/yield.md).
4. **Call Protection Period**: The length of time before a [bond](../b/bond.md) can be called (call protection period) significantly influences its YTC.

### Yield to Call vs. Yield to Maturity

[Yield](../y/yield.md) to Call differs from [Yield to Maturity](../y/yield_to_maturity.md) (YTM) in that YTM assumes the [bond](../b/bond.md) [will](../w/will.md) be held until its [maturity date](../m/maturity_date.md), while YTC considers that the [bond](../b/bond.md) might be called at an earlier date. Investors need to consider both yields when assessing callable bonds, weighing the likelihood of the [bond](../b/bond.md) being called against the yields offered.

### Conclusion

[Yield](../y/yield.md) to Call is an essential tool for investors dealing with callable bonds. It allows them to measure potential returns accurately, considering the possibility of early [redemption](../r/redemption.md) by the [issuer](../i/issuer.md). By evaluating the YTC alongside other metrics like [Yield to Maturity](../y/yield_to_maturity.md), investors can make more informed decisions, balancing their portfolios for optimal returns with manageable risks.

In the sophisticated world of [bond](../b/bond.md) [investing](../i/investing.md), particularly with callable bonds issued by major financial institutions or corporations, understanding the subtleties of [Yield](../y/yield.md) to Call can significantly influence one’s [investment strategy](../i/investment_strategy.md) and overall [financial health](../f/financial_health.md).
