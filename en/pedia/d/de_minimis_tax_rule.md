# De Minimis Tax Rule

## Definition

Under US market discount rules for a bond with one redemption payment and without original issue discount, let \(R\) be the stated redemption price at maturity and \(B\) the adjusted basis immediately after acquisition. Count the complete years \(n\) from acquisition to maturity. A market discount strictly smaller than the threshold is treated as zero under these rules. [IRS Publication 550](https://www.irs.gov/publications/p550)

<!-- formula-chart: market-discount-threshold -->

\[ \tau=0.0025\,R\,n,\qquad D=\max(0,R-B) \]

<!-- formula-chart: market-discount-threshold -->

\[ D_{\rm rule}=\begin{cases}0,&D<\tau\\D,&D\ge\tau\end{cases} \]

For a bond issued with original issue discount, the market-discount calculation uses the revised issue price. Tax treatment on sale or redemption also depends on basis, the holding period and amounts already included in income. [IRS Publication 550](https://www.irs.gov/publications/p550)

## Worked examples

A bond acquired for 970 and redeemed for 1,000 after five complete years has a market discount of 30 and a threshold of 12.50.

<!-- formula-chart: market-discount-threshold -->

\[ \tau=0.0025\cdot1000\cdot5=12.50,\qquad D=1000-970=30 \]

{% include formula_chart.html id="market-discount-threshold" %}

Acquisition basis 9,800, redemption 10,000 and eight complete years give a market discount of 200. Equality leaves the full 200 as market discount.

<!-- formula-chart: market-discount-cutoff-example -->

\[ \tau=0.0025\cdot10000\cdot8=200,\qquad D=10000-9800=200 \]

{% include formula_chart.html id="market-discount-cutoff-example" model="market-discount-threshold" inputs='{"discountRedemption":10000,"discountAcquisitionBasis":9800,"discountFullYears":8}' %}

## Application in Algorithmic Trading

For a screen, compare each bond’s acquisition basis and redemption amount using the complete years remaining at the purchase date. The output gives the discount for the market discount rules before any tax calculation.

```python
from decimal import Decimal

def market_discount(redemption, basis, full_years):
    redemption, basis = Decimal(str(redemption)), Decimal(str(basis))
    threshold = Decimal("0.0025") * redemption * full_years
    discount = max(0, redemption - basis)
    return threshold, 0 if discount < threshold else discount

print(market_discount(10000, 9800, 8))
```

## Summary

A discount exactly at the threshold remains market discount. Use the appropriate redemption amount or revised issue price for each bond. [IRS Publication 550](https://www.irs.gov/publications/p550)
