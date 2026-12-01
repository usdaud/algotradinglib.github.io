# Modified Duration

Modified [duration](../d/duration.md) is a financial measure used to assess the sensitivity of a [bond](../b/bond.md)'s price to changes in [interest](../i/interest.md) rates. It is an essential concept in fixed-[income](../i/income.md) [investing](../i/investing.md) and is of particular [interest](../i/interest.md) to portfolio managers, [risk](../r/risk.md) analysts, and traders who seek to manage [interest rate](../i/interest_rate.md) risks effectively. Modified [duration](../d/duration.md) builds on the concept of [Macaulay duration](../m/macaulay_duration.md), which measures the [weighted average](../w/weighted_average.md) time until a [bond](../b/bond.md)'s cash flows are received, to provide a more actionable metric for predicting price [volatility](../v/volatility.md).

## Understanding Duration

Before delving into modified [duration](../d/duration.md), it's essential to understand the foundational concept of [duration](../d/duration.md). [Duration](../d/duration.md) is a measure of a [bond](../b/bond.md)'s [price sensitivity](../p/price_sensitivity.md) to changes in [interest](../i/interest.md) rates. In essence, [duration](../d/duration.md) approximates the percentage price change in a [bond](../b/bond.md) for a 1% change in yields.

### Macaulay Duration

[Macaulay duration](../m/macaulay_duration.md) calculates the [weighted average](../w/weighted_average.md) time to receive a [bond](../b/bond.md)'s cash flows, where weights are the present values of the cash flows. While [Macaulay duration](../m/macaulay_duration.md) provides a sense of the [bond](../b/bond.md)'s [interest rate risk](../i/interest_rate_risk.md), it is expressed in years and does not directly reflect the [price sensitivity](../p/price_sensitivity.md) in percentage terms.

### Modified Duration Formula

Modified [duration](../d/duration.md) refines [Macaulay duration](../m/macaulay_duration.md) to provide a direct measure of a [bond](../b/bond.md)'s [price sensitivity](../p/price_sensitivity.md) to [interest rate](../i/interest_rate.md) changes. It is calculated using the following formula:

<!-- formula-chart: cash-flow-bond -->

\[ D_{\mathrm{mod}}=\frac{D_{\mathrm M}}{1+y/m} \]

where:
- \( y \) is the [bond](../b/bond.md)'s [yield to maturity](../y/yield_to_maturity.md),
- \( m \) is the number of [compounding](../c/compounding.md) periods per year.

### Interpretation

Modified [duration](../d/duration.md) represents the approximate [percentage change](../p/percentage_change.md) in a [bond](../b/bond.md)'s price for a 1% (or 100 [basis](../b/basis.md) points) change in [interest](../i/interest.md) rates. For example, if a [bond](../b/bond.md) has a modified [duration](../d/duration.md) of 5, a 1% increase in [interest](../i/interest.md) rates would result in approximately a 5% decrease in the [bond](../b/bond.md)'s price. Conversely, a 1% decrease in rates would cause the [bond](../b/bond.md)'s price to increase by roughly 5%.

## Practical Application

### Risk Management

Modified [duration](../d/duration.md) is crucial for gauging [interest rate risk](../i/interest_rate_risk.md) in a fixed-[income](../i/income.md) portfolio. Portfolio managers can use the metric to adjust the portfolio’s sensitivity to anticipated fluctuations in [interest](../i/interest.md) rates. By combining bonds with different durations, managers can strategically position the portfolio to be more or less sensitive to [interest rate](../i/interest_rate.md) changes.

### Bond Pricing

Modified [duration](../d/duration.md) is also instrumental in [bond pricing models](../b/bond_pricing_models.md). Traders use modified [duration](../d/duration.md) to estimate price changes resulting from shifts in [interest rate](../i/interest_rate.md) environments. This helps in valuing bonds more accurately and making informed trading decisions.

### Convexity Adjustment

While modified [duration](../d/duration.md) provides a good first approximation, it is not perfect, particularly for large [interest rate](../i/interest_rate.md) changes. [Convexity](../c/convexity.md), the measure of the curvature in the relationship between [bond](../b/bond.md) prices and yields, is used as a secondary measure to refine predictions. A [bond](../b/bond.md) with higher [convexity](../c/convexity.md) [will](../w/will.md) have larger price gains (and smaller price losses) than predicted by modified [duration](../d/duration.md) alone.

## Calculation Example

The ten-year bond pays an annual coupon of $50 and redeems for $1,000. At a 6% annual yield its price is about $926.40.

<!-- formula-chart: cash-flow-bond -->

\[ P(y)=\sum_{i=1}^{n}\frac{CF_i}{(1+y/m)^i} \]

<!-- formula-chart: cash-flow-bond -->

\[ D_{\mathrm M}=\frac{1}{P(y)}\sum_{i=1}^{n}\frac{(i/m)\cdot CF_i}{(1+y/m)^i} \]

<!-- formula-chart: cash-flow-bond -->

\[ D_{\mathrm{mod}}\approx\frac{8.02253}{1.06}\approx7.56843 \]

The Macaulay duration is about 8.02253 years, and dividing it by 1.06 gives a modified duration of about 7.56843 years. A yield increase of one percentage point therefore gives a first-order price decline of about 7.57%.

{% include formula_chart.html id="cash-flow-bond" inputs='{"bondCashFlows":[50,50,50,50,50,50,50,50,50,1050],"bondYield":6}' %}

## Software Implementation

### Python Code Example

In the context of [algorithmic trading](../a/algorithmic_trading.md) or [financial analysis](../f/financial_analysis.md), implementing modified [duration](../d/duration.md) in Python can be insightful. Below is a code snippet for calculating modified [duration](../d/duration.md):

~~~python
import numpy as np

def duration(cash_flows, annual_yield, payments_per_year=1):
    periods = np.arange(1, len(cash_flows) + 1)
    base = 1 + annual_yield / payments_per_year
    present_values = np.asarray(cash_flows) / base ** periods
    price = present_values.sum()
    macaulay = np.dot(periods / payments_per_year, present_values) / price
    return price, macaulay, macaulay / base

print(duration([50] * 9 + [1050], 0.06))
~~~

This script calculates both Macaulay and modified durations using numpy for array operations, making it efficient and straightforward for larger data sets.

## Conclusion

Modified [duration](../d/duration.md) is a vital tool for understanding the [price sensitivity](../p/price_sensitivity.md) of bonds to [interest rate](../i/interest_rate.md) changes. Its practical applications in [portfolio management](../p/par.md), [bond](../b/bond.md) pricing, and [risk](../r/risk.md) assessment make it indispensable for financial professionals. Whether used in traditional [portfolio management](../p/par.md) or advanced [algorithmic trading](../a/algorithmic_trading.md), modified [duration](../d/duration.md) remains a cornerstone in the [financial analysis](../f/financial_analysis.md) of fixed-[income](../i/income.md) instruments.