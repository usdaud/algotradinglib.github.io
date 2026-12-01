# Yield to Maturity (YTM)

[Yield to Maturity](../y/yield_to_maturity.md) (YTM) is a crucial concept in the field of fixed-[income](../i/income.md) investments, particularly when dealing with bonds. It represents the [total return](../t/total_return.md) an [investor](../i/investor.md) can expect to earn if a [bond](../b/bond.md) is held until its [maturity date](../m/maturity_date.md). YTM encapsulates not just the [interest](../i/interest.md) payments received over the life of the [bond](../b/bond.md), but also the [capital](../c/capital.md) gains or losses incurred if the [bond](../b/bond.md) was purchased at a price different from its face (par) [value](../v/value.md). This metric is essential for investors who want to compare bonds with different maturities and coupons, enabling them to make more informed investment decisions.

## The Basics of Yield to Maturity

YTM is expressed as an annual percentage rate. It assumes that all coupon payments are reinvested at the same rate as the [current yield](../c/current_yield.md) and that the [bond](../b/bond.md) is held until [maturity](../m/maturity.md). The calculation of YTM considers:

- **Current [Market Price](../m/market_price.md)**: The price at which the [bond](../b/bond.md) is currently trading.
- **[Face Value](../f/face_value.md)**: The amount the [bond](../b/bond.md) [will](../w/will.md) be worth at [maturity](../m/maturity.md), also known as [par value](../p/par_value.md).
- **[Coupon Rate](../c/coupon_rate.md)**: The periodic [interest](../i/interest.md) payments made by the [bond](../b/bond.md) [issuer](../i/issuer.md).
- **Time to [Maturity](../m/maturity.md)**: The remaining life of the [bond](../b/bond.md) until the [face value](../f/face_value.md) is paid.

Mathematically, YTM is derived from the equation where the [present value](../p/present_value.md) of future cash flows (coupons and [par value](../p/par_value.md) at [maturity](../m/maturity.md)) equals the current [market price](../m/market_price.md) of the [bond](../b/bond.md). Solving this equation typically requires iterative [numerical methods](../n/numerical_methods_in_trading.md) or a financial calculator, as it's a complex calculation involving the sum of discounted cash flows.

## Formula for YTM

The formula to estimate YTM is as follows:

\[ P = \sum_{t=1}^{T} \frac{C}{(1 + YTM)^t} + \frac{F}{(1 + YTM)^T} \]

Where:
- \( P \) = Current [Market Price](../m/market_price.md) of the [bond](../b/bond.md)
- \( C \) = Annual Coupon [Payment](../p/payment.md)
- \( F \) = [Face Value](../f/face_value.md) of the [bond](../b/bond.md)
- \( T \) = Number of years until [maturity](../m/maturity.md)
- \( t \) = Each year from 1 to T

Given that this equation is exponential, finding the exact YTM usually requires a trial-and-error method or the use of financial calculators and software.

## Yield Types and Comparisons

### Current Yield

The [Current Yield](../c/current_yield.md) is simpler to calculate and only considers annual coupon payments relative to the [bond](../b/bond.md)’s current price:

\[ \text{[Current Yield](../c/current_yield.md)} = \frac{\text{Annual Coupon [Payment](../p/payment.md)}}{\text{Current [Market Price](../m/market_price.md)}} \]

While useful, it does not provide a full picture because it ignores the [time value](../t/time_value.md) of [money](../m/money.md) and [capital](../c/capital.md) gains or losses due to price fluctuations and [maturity](../m/maturity.md).

### Nominal Yield

[Nominal Yield](../n/nominal_yield.md), or the [coupon rate](../c/coupon_rate.md), is the annual [interest](../i/interest.md) paid divided by the [face value](../f/face_value.md) of the [bond](../b/bond.md):

\[ \text{[Nominal Yield](../n/nominal_yield.md)} = \frac{\text{Annual Coupon [Payment](../p/payment.md)}}{\text{[Face Value](../f/face_value.md)}} \]

This metric does not account for changes in [market price](../m/market_price.md) and does not [offer](../o/offer.md) insights into the [bond](../b/bond.md)'s profitability if held to [maturity](../m/maturity.md).

### Yield to Call (YTC)

For callable bonds, YTC is another important [yield](../y/yield.md) measure that calculates the [return](../r/return.md) if the [bond](../b/bond.md) is called before the [maturity date](../m/maturity_date.md). This occurs when the [issuer](../i/issuer.md) buys back the [bond](../b/bond.md) at a set call price earlier than the [maturity date](../m/maturity_date.md).

<!-- formula-chart: call-date-yield -->

\[ 0=-P+\sum_{t=1}^{n_c}\frac{C}{(1+y_c)^t}+\frac{F_c}{(1+y_c)^{n_c}} \]

{% include formula_chart.html id="call-date-yield" model="periodic-irr" inputs='{"cashFlows":"-1000\n50\n50\n50\n50\n1100"}' %}

Here \(C\) is the annual coupon, \(n_c\) the number of years to call, \(F_c\) the call price and \(y_c\) the yield to call.

### Yield to Worst (YTW)

[Yield to Worst](../y/yield_to_worst.md) is the lowest [yield](../y/yield.md) an [investor](../i/investor.md) can expect among the potential YTM or YTC. For bonds with [multiple](../m/multiple.md) potential [redemption](../r/redemption.md) dates, this [yield](../y/yield.md) helps in the worst-case [return](../r/return.md) [scenario analysis](../s/scenario_analysis.md).

## Importance and Applications

### Investment Decision Making

YTM is a comprehensive metric, allowing investors to compare bonds of differing maturities, coupon rates, and prices on an apples-to-apples [basis](../b/basis.md). This comparability is essential for [portfolio management](../p/par.md) and strategizing [asset allocation](../a/asset_allocation.md) in the realm of fixed-[income](../i/income.md) securities.

### Risk Assessment

YTM helps in understanding the [risk](../r/risk.md)-[return](../r/return.md) profile of bonds. Higher YTMs often indicate higher [risk](../r/risk.md) due to lower [credit](../c/credit.md) ratings or longer durations. Conversely, lower YTMs suggest more stability and lesser [risk](../r/risk.md).

### Pricing and Valuation

Financial analysts use YTM to price bonds accurately. By [discounting](../d/discounting.md) the [bond](../b/bond.md)’s future cash flows at the current [market](../m/market.md) rate, analysts can determine if a [bond](../b/bond.md) is under or [overvalued](../o/overvalued.md).

### Market Trends and Economic Indicators

Monitoring YTMs across various bonds and maturities helps gauge broader economic trends. For instance, an upward sloping [yield curve](../y/yard.md), where long-term YTMs are higher than short-term ones, typically signals [economic growth](../e/economic_growth.md) expectations and higher future [interest](../i/interest.md) rates.

## Calculating YTM: Practical Examples

### Sample Calculation

Imagine a [bond](../b/bond.md) with:
- [Market price](../m/market_price.md) = $950
- [Face value](../f/face_value.md) = $1,000
- Annual coupon [payment](../p/payment.md) = $50
- Years to [maturity](../m/maturity.md) = 5

To find the YTM, you need to solve for \(y\) in the following equation:

<!-- formula-chart: worked-yield-maturity -->

\[ 0=-950+\sum_{t=1}^{5}\frac{50}{(1+y)^t}+\frac{1000}{(1+y)^5} \]

{% include formula_chart.html id="worked-yield-maturity" model="periodic-irr" inputs='{"cashFlows":"-950\n50\n50\n50\n50\n1050"}' %}

Using calculator or software, the result is around 6.1932%.

### Using Financial Calculators and Software

Modern financial calculators and spreadsheet software like Microsoft Excel or specialized financial software (e.g., [Bloomberg Terminal](../b/bloomberg_terminal.md)) provide functions to compute YTM easily. In Excel, the `[YIELD](../y/yield.md)` function can be used:

```excel
=[YIELD](../y/yield.md)(settlement, [maturity](../m/maturity.md), rate, pr, [redemption](../r/redemption.md), frequency, [[basis](../b/basis.md)])
```

Where:
- settlement = [bond](../b/bond.md) purchase date
- [maturity](../m/maturity.md) = [bond](../b/bond.md) [maturity date](../m/maturity_date.md)
- rate = [bond](../b/bond.md)'s annual [coupon rate](../c/coupon_rate.md)
- pr = [bond](../b/bond.md)'s current price
- [redemption](../r/redemption.md) = [bond](../b/bond.md)’s [face value](../f/face_value.md)
- frequency = number of coupon payments per year
- [basis](../b/basis.md) (optional) = day count [basis](../b/basis.md) to use

For finer granularity in analysis, [investing](../i/investing.md) in [robust](../r/robust.md) financial software can provide deep insights and advanced features that might be necessary for professional investors and analysts.

## Advantages and Limitations of YTM

### Advantages

1. **Comprehensive [Return](../r/return.md) Metric**: Offers a full picture of [bond](../b/bond.md) returns, including [interest](../i/interest.md) [income](../i/income.md) and price appreciation/[depreciation](../d/depreciation.md).
2. **[Time Value](../t/time_value.md) Integration**: Incorporates [time value](../t/time_value.md) of [money](../m/money.md), making it more accurate than simpler [yield](../y/yield.md) measures.
3. **[Comparative Analysis](../c/comparative_analysis.md)**: Facilitates comparison across different bonds with varying features.
4. **Economic Insights**: A good [indicator](../i/indicator.md) of [market sentiment](../m/market_sentiment.md) and future [interest rate](../i/interest_rate.md) movements.

### Limitations

1. **Complex Calculation**: YTM calculations can be complex and not always intuitive, requiring financial tools for precise determination.
2. **Assumption Dependency**: Assumes [reinvestment](../r/reinvestment.md) of coupon payments at the same rate, which might not be realistic.
3. **Excluding Callable Features**: Regular YTM doesn't consider callable features unless calculated for [yield](../y/yield.md)-to-call.
4. **Static Nature**: Only applicable if the [bond](../b/bond.md) is held to [maturity](../m/maturity.md), not covering interim trading dynamics.

## Conclusion

[Yield to Maturity](../y/yield_to_maturity.md) (YTM) is a fundamental metric in fixed-[income](../i/income.md) analysis, [offering](../o/offering.md) deep insights into the profitability and [risk](../r/risk.md) associated with [bond](../b/bond.md) investments. By providing a unified way to compare different bonds, YTM serves as an indispensable tool for investors, financial analysts, and portfolio managers. Despite its calculation complexity and certain assumptions, its comprehensive nature makes it superior to other [yield](../y/yield.md) measures for making informed investment decisions and understanding broader [market dynamics](../m/market_dynamics.md).