# Bootstrapping Yield Curves

### Introduction

Bootstrapping is a method used in [computational finance](../c/computational_finance.md) to construct a zero-coupon [yield curve](../y/yield_curve.md) from the [market](../m/market.md) prices of a set of fixed-[income](../i/income.md) securities. This method is especially valuable when we need to derive the [term structure of interest rates](../t/term_structure_of_interest_rates.md), which is crucial for pricing, managing [risk](../r/risk.md), and creating strategies in [algorithmic trading](../a/algorithmic_trading.md).

### Concept of Yield Curves

A [yield curve](../y/yield_curve.md) is a graphical representation of [interest](../i/interest.md) rates on [debt](../d/debt.md) for a [range](../r/range.md) of maturities. It is a critical concept in [finance](../f/finance.md) because it gives investors insight into future [interest rate](../i/interest_rate.md) changes and economic activity expectations. [Yield](../y/yield.md) curves typically come in three shapes:
1. Normal (upward sloping) - longer maturities have higher yields.
2. Inverted (downward sloping) - shorter maturities have higher yields.
3. Flat - there is little difference between short and long-term yields.

### Zero-Coupon Yield Curves

A zero-coupon [yield curve](../y/yield_curve.md) represents the yields to [maturity](../m/maturity.md) on zero-coupon bonds, which do not pay periodic [interest](../i/interest.md) but are sold at a [discount](../d/discount.md). The [yield curve](../y/yield_curve.md) derived from these securities is essential for [discounting](../d/discounting.md) future cash flows back to their [present value](../p/present_value.md).

### The Bootstrapping Process

Bootstrapping is a step-by-step method to derive the zero-coupon [yield curve](../y/yield_curve.md) from [market](../m/market.md) prices of bonds or other financial instruments with different maturities. The process goes as follows:

#### 1. Identifying Data Inputs
The first step involves collecting [market](../m/market.md) prices of various fixed-[income](../i/income.md) securities such as Treasury bills (short-term), notes, and bonds (long-term). For example:
- Treasury bills (1-month, 3-month, 6-month)
- Notes (2-year, 3-year, 5-year)
- Bonds (10-year, 30-year)

#### 2. Calculating Zero-Coupon Rates
Start with the shortest maturity. A Treasury bill with one payment gives its discount factor directly from the ratio of price to face value. When a longer bond pays coupons at earlier dates, subtract the present value of those coupons before solving for the discount factor at maturity.

#### 3. Mathematical Representation of Bootstrapping

Let \(D(T)\) be the discount factor at maturity \(T\) in years and \(z(T)\) the annual effective spot yield. A zero-coupon bond pays only face value \(F\) at \(T\).

<!-- formula-chart: spot-curve-discounting -->

\[ D(T)=(1+z(T))^{-T},\qquad P_{\mathrm{zero}}(T)=F D(T) \]

{% include formula_chart.html id="spot-curve-discounting" %}

For the bond maturing on payment date \(T_j\), use the full price \(P_j\), face value \(F_j\) and equal coupon \(c_j\) per payment. All bonds in this example use the same payment dates up to their respective maturities.

<!-- formula-chart: bootstrapped-spot-rates -->

\[ D(T_j)=\frac{P_j-c_j\sum_{i=1}^{j-1}D(T_i)}{F_j+c_j} \]

<!-- formula-chart: bootstrapped-spot-rates -->

\[ z(T_j)=D(T_j)^{-1/T_j}-1,\qquad z_{\mathrm{cont}}(T_j)=-\frac{\log D(T_j)}{T_j} \]

The sum uses discount factors already known from the shorter bonds. With \(m\) payments per year in the calculator, \(T_j=j/m\). Select a payment period to see the discount factor and spot yields under both compounding conventions.

{% include formula_chart.html id="bootstrapped-spot-rates" %}

### Practical Application

In [algorithmic trading](../a/algorithmic_trading.md), the [term structure of interest rates](../t/term_structure_of_interest_rates.md) derived from bootstrapped [yield](../y/yield.md) curves is crucial for valuing bonds, managing [interest rate risk](../i/interest_rate_risk.md), and constructing strategies, such as [arbitrage](../a/arbitrage.md) opportunities in the [yield curve](../y/yield_curve.md).

### Tools and Libraries for Bootstrapping

Various programming languages and financial libraries can perform bootstrapping. Popular choices include:

- **Python**: Libraries like `[QuantLib](../q/quantlib.md)` provide extensive tools for [yield curve](../y/yield_curve.md) construction, including bootstrapping.
- **R**: Packages such as `RQuantLib` [offer](../o/offer.md) similar capabilities.
- **Excel**: For smaller datasets and manual implementations, using Excel with built-in financial functions can be practical.

#### Python example

This example uses the calculator’s three bonds with annual payments, at one, two and three years.

```python
from math import expm1, log

quotes = [(1000, 0, 950), (2000, 5, 1800), (3000, 5, 2600)]
discount_sum = 0.0

for years, (face, annual_coupon_percent, full_price) in enumerate(quotes, start=1):
    coupon = face * annual_coupon_percent / 100
    discount = (full_price - coupon * discount_sum) / (face + coupon)
    if discount <= 0:
        raise ValueError("The price implies a nonpositive discount factor")
    spot_yield = expm1(-log(discount) / years)
    print(f"{years}: {discount:.6f}, {spot_yield:.4%}")
    discount_sum += discount
```

### Challenges and Considerations

Bootstrapping can be complex due to:
1. Data Quality: Accurate and timely [market](../m/market.md) data is crucial since small errors can compound.
2. Instrument Selection: The choice of instruments affects the curve smoothness and accuracy.
3. [Market](../m/market.md) Conditions: Changes in [interest rate](../i/interest_rate.md) [volatility](../v/volatility.md) can impact the bootstrapped curve's stability.

### Conclusion

Bootstrapping [yield](../y/yield.md) curves is a powerful method enabling traders and financial analysts to understand and exploit the [term structure of interest rates](../t/term_structure_of_interest_rates.md). With its methodical approach to deriving zero-coupon yields from [market](../m/market.md) prices, it provides a foundation for numerous financial strategies and [risk management](../r/risk_management.md) techniques in [algorithmic trading](../a/algorithmic_trading.md).

### References

- QuantLib Library
- Federal Reserve Economic Data (FRED)
- Bloomberg Terminal

By applying bootstrapping, traders can achieve a deep understanding of [interest rate](../i/interest_rate.md) structures and use this insight to optimize their [trading strategies](../t/trading_strategies.md), manage risks, and identify [market](../m/market.md) opportunities.
