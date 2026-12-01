# Lorenz Curve

The Lorenz curve is a graphical representation of the [distribution](../d/distribution.md) of [income](../i/income.md) or [wealth](../w/wealth.md) within a population. It was developed by Max O. Lorenz in 1905 for representing the inequality of the [wealth](../w/wealth.md) [distribution](../d/distribution.md). The curve illustrates the proportion of the total [income](../i/income.md) or [wealth](../w/wealth.md) assumed by the bottom x% of the population.

## Basic Concept

On a Lorenz curve, the x-axis represents the cumulative percentage of households, starting with the poorest and ending with the richest. The y-axis represents the cumulative percentage of [income](../i/income.md) or [wealth](../w/wealth.md). The curve starts at the origin (0,0) and typically bows below the line of perfect equality, who is illustrated as a 45-degree line, also known as the line of equality. The further away the Lorenz curve is from the line of equality, the more unequal the [distribution](../d/distribution.md) of [income](../i/income.md) or [wealth](../w/wealth.md).

## Equation of the Lorenz Curve

Mathematically, the Lorenz curve is expressed as a function L(F), where L is the cumulative percentage of total [income](../i/income.md) or [wealth](../w/wealth.md), and F is the cumulative percentage of the population. This curve can be generated from raw data using the following steps:

1. Sort the data in ascending [order](../o/order.md) of [income](../i/income.md) or [wealth](../w/wealth.md).
2. Calculate the cumulative share of the population.
3. Calculate the cumulative share of [income](../i/income.md) or [wealth](../w/wealth.md).
4. Plot these cumulative [shares](../s/shares.md) on a graph to form the Lorenz curve.

Write \(z_{(j)}\) for the \(j\)-th smallest nonnegative amount among \(n\) equally weighted observations. The curve connects these points with straight segments.

<!-- formula-chart: lorenz-curve -->

\[ X_i=\frac{i}{n},\qquad Y_i=\frac{\sum_{j=1}^{i}z_{(j)}}{\sum_{j=1}^{n}z_{(j)}},\qquad (X_0,Y_0)=(0,0) \]

{% include formula_chart.html id="lorenz-curve" inputs='{"sampleObservations":[10,20,30,40,50,60,70,80,90,100]}' %}

## Gini Coefficient

The coefficient is twice the area between the equality line and the Lorenz curve. For \(n\) equally weighted observations, the maximum of \(1-1/n\) occurs when a single observation has all of the total.

<!-- formula-chart: lorenz-curve -->

\[ G=1-\sum_{i=1}^{n}(X_i-X_{i-1})(Y_i+Y_{i-1}) \]

## Applications

### Economic Analysis

Economists and policymakers often use the Lorenz curve and the Gini coefficient to evaluate [income](../i/income.md) or [wealth](../w/wealth.md) inequality within a country or region. These metrics help in understanding the effectiveness of economic policies and redistribution measures.

### Poverty Studies

Researchers studying [poverty](../p/poverty.md) may use the Lorenz curve to illustrate how [income](../i/income.md) [distribution](../d/distribution.md) changes over time or between different countries and regions.

### Business and Marketing

Businesses can use this tool for [market segmentation](../m/market_segmentation.md). By understanding [income](../i/income.md) distributions, companies can tailor their products and services to target specific segments more effectively.

### Social Sciences

In [social sciences](../s/social_sciences.md), the Lorenz curve helps to study the impacts of various factors like education, employment, and social policies on [income](../i/income.md) [distribution](../d/distribution.md).

## Practical Steps to Create a Lorenz Curve Using Software

The code uses the same ten amounts as the chart and includes the origin.

~~~python
import matplotlib.pyplot as plt
import numpy as np

income = np.sort(np.arange(10, 101, 10, dtype=float))
population_share = np.arange(income.size + 1) / income.size
income_share = np.r_[0, np.cumsum(income)] / income.sum()

fig, ax = plt.subplots()
ax.plot(population_share, income_share, label='Lorenz curve')
ax.plot([0, 1], [0, 1], '--', label='Equality')
ax.set(xlabel='Cumulative population share', ylabel='Cumulative income share')
ax.legend()
plt.show()
~~~

## Limitations and Advantages

### Advantages

- **Simplicity**: The Lorenz curve provides a simple and intuitive visualization of [income](../i/income.md) or [wealth](../w/wealth.md) [distribution](../d/distribution.md).
- **[Comparative Analysis](../c/comparative_analysis.md)**: It allows for easy comparison between different populations or over different time periods.
- **Policy Development**: Decision-makers can use insights from the Lorenz curve to craft targeted economic policies.

### Limitations

- **Single Metric**: The Gini coefficient, derived from the Lorenz curve, often oversimplifies inequality to a single number.
- **[Income](../i/income.md) vs. [Wealth](../w/wealth.md)**: The Lorenz curve does not differentiate between [income](../i/income.md) and [wealth](../w/wealth.md), which are fundamentally different and may require separate analyses.
- **Data Sensitivity**: The accuracy of the Lorenz curve heavily depends on the quality and granularity of the data used.

## Extensions and Related Concepts

### Generalized Lorenz Curve

The Generalized Lorenz Curve extends the standard Lorenz Curve by scaling it with the mean [income](../i/income.md) or [wealth](../w/wealth.md), allowing for comparisons across populations with different average incomes or [wealth](../w/wealth.md).

### Atkinson Index

The Atkinson [Index](../i/index_instrument.md) is another measure of [income inequality](../i/income_inequality.md) that is adjusted for social [welfare](../w/welfare.md) considerations. It provides a sense of how inequality affects social [welfare](../w/welfare.md) and can be tailored to reflect different societal aversions to inequality.

### Theil Index

The Theil [Index](../i/index_instrument.md) measures economic inequality by using the concept of entropy from information theory. It decomposes total inequality into within-group and between-group components, providing a more nuanced understanding of the sources of inequality.

## Conclusion

The Lorenz curve remains a foundational tool in the analysis of economic inequality. While it has limitations, its ability to visually represent complex data in a comprehensible way makes it invaluable for economists, policymakers, and [business](../b/business.md) strategists alike. By understanding and leveraging the Lorenz curve, stakeholders can better navigate and address the wide-ranging implications of [income](../i/income.md) and [wealth](../w/wealth.md) inequality.