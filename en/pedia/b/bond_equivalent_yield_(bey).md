# Bond Equivalent Yield (BEY)

## Introduction to Bond Equivalent Yield (BEY)

[Bond](../b/bond.md) Equivalent [Yield](../y/yield.md) (BEY) is a measure used in [finance](../f/finance.md) to compare the yields of bonds with different characteristics, primarily when different methods or conventions are used to compute yields. BEY is particularly useful for comparing zero-coupon bonds to coupon-bearing bonds, providing a standardized way to [yield](../y/yield.md) comparisons.

## Understanding BEY

BEY is used to [annualize](../a/annualize.md) semi-annual, quarterly, or monthly yields to a common annual [yield](../y/yield.md) to make comparisons more straightforward. Typically, it is applied to bonds with a semi-annual coupon [payment](../p/payment.md) scheme and is of high importance to investors looking to compare [Security](../s/security.md) yields on an equivalent [basis](../b/basis.md).

### Calculation of BEY

For short-term zero-coupon bills with at most half a year to maturity, the simple investment yield uses the purchase price and the actual number of days from settlement to maturity. In this non-leap-year example the year basis is 365 days. [TreasuryDirect guide](https://treasurydirect.gov/forms/sec009.pdf#page=6)

<!-- formula-inputs: {"inputs":{"P_F":1000,"P_0":950,"N":180},"result_format":"percent"} -->
\[ \mathrm{BEY} = \frac{P_F - P_0}{P_0} \cdot \frac{365}{N} \]

Here \(P_F\) is the amount received at maturity, \(P_0\) is the purchase price and \(N\) is the remaining number of days.

For a bond with semiannual coupons, the bond-equivalent quotation is twice the yield \(y\) per six-month period. On a coupon date, the price for \(n\) remaining semiannual periods is:

\[ P_0 = \sum_{k=1}^{n} \frac{C}{(1+y)^k} + \frac{P_F}{(1+y)^n} \]

\(C\) is each coupon payment. The semiannual yield is the rate \(y\) that equates this present value to the observed price.

### Example Calculation

A short-term zero-coupon bill with face value $1,000 and a purchase price of $950 matures in 180 days.

\[ \mathrm{BEY} = \frac{1000-950}{950} \cdot \frac{365}{180} \approx 10.67\% \]

For a coupon bond priced at $950 with face value $1,000, exactly one six-month period remains and the last coupon is $30. The resulting bond-equivalent yield is:

\[ \mathrm{BEY} = 2 \cdot \left(\frac{P_F+C}{P_0}-1\right) = 2 \cdot \left(\frac{1000+30}{950}-1\right) \approx 16.84\% \]

## Importance in Algorithmic Trading

### Standardization & Comparability

In [algorithmic trading](../a/accountability.md), especially when programmed to scan and compare [multiple](../m/multiple.md) securities, BEY offers a standardized metric. This standardization aids algorithms in making decisions more efficiently by providing a common ground for comparison across bonds with different structures.

### Yield Curve and Arbitrage

[Algorithmic trading strategies](../a/algorithmic_trading_strategies.md) often rely on identifying mispriced securities. BEY contributes to constructing a [yield curve](../y/yard.md) that algorithms use for spotting opportunities for [arbitrage](../a/arbitrage.md)—buying [undervalued](../u/undervalued.md) bonds and selling [overvalued](../o/overvalued.md) ones in different segments of the [yield curve](../y/yard.md).

## BEY in Practice

### Historical Context

Historically, BEY has been extensively used by [bond](../b/bond.md) traders and investors to standardize the yields, particularly in environments where bonds with different [payment](../p/payment.md) structures, maturities, and pricing conventions exist. This standardization helps in forming a coherent [investment strategy](../i/investment_strategy.md).

### Contemporary Use

In the current [financial markets](../f/financial_market.md), BEY continues to find relevance in numerous financial analytics platforms and [trading algorithms](../t/trading_algorithms.md). These platforms use BEY in their analytical tools to enhance the accuracy of [bond valuation](../b/bond_valuation.md) and [yield](../y/yield.md) comparison.

## Companies Utilizing BEY

### Bloomberg

[Bloomberg](../b/bloomberg.md) ( Bloomberg Bond Yield Calculator) integrates BEY in its [data analytics](../d/data_analytics.md) tools for fixed-[income](../i/income.md) securities enabling traders to gauge and compare [bond](../b/bond.md) yields effectively.

### Market Axess

[Market](../m/market.md) Axess ( Market Axess Bond Trading Platform) provides an electronic [bond](../b/bond.md) and [credit](../c/credit.md) [derivative](../d/derivative.md) [trading platform](../t/trading_platform.md) where BEY is used for trading corporate bonds, facilitating [market](../m/market.md) participants to make informed decisions on investments.

### Moody's Analytics

Moody's Analytics ( Moody's Bond Yields) provides financial intelligence and analytical tools incorporating BEY in their [credit](../c/credit.md) analysis and [risk management](../r/risk_management.md) solutions.

### FactSet

[FactSet](../f/factset.md) ( FactSet Bond Analytics) offers integrated data and software solutions using BEY for fixed-[income](../i/income.md) portfolio analytics and [risk](../r/risk.md) assessment.

## Conclusion

[Bond](../b/bond.md) Equivalent [Yield](../y/yield.md) (BEY) remains an indispensable metric in [finance](../f/finance.md) for comparing [bond](../b/bond.md) yields effectively. By standardizing different [bond yield](../b/bond_yield.md) structures into an annual [yield](../y/yield.md), BEY assists traders and algorithms in making informed decisions, establishing a level playing field for [yield](../y/yield.md) comparison across various bonds. Its continued relevance underlines its importance in both traditional and [algorithmic trading](../a/accountability.md) realms.