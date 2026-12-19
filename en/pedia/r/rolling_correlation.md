# Rolling Correlation

Rolling correlation measures the linear relationship between two series over a moving window. Each step adds a new pair and drops the oldest one.

For example, a 30-day observation on the chart below uses 30 pairs of daily returns. The next point shares 29 pairs with it. A sudden change can come from an unusual day leaving the window, even if the latest returns look ordinary.

## Understanding Correlation

The [Pearson coefficient](../c/correlation_coefficient.md) ranges from −1 to +1 when both series vary. At +1 the points lie exactly on an upward-sloping straight line. At −1 the line slopes down. A coefficient of zero means that the sample has no linear association. A curved relationship can still be exact.

Take five daily returns for two hypothetical assets, in percentage points. The first series is **1, 2, 3, 4, 5**. The second is **1, 2, 3, 2, 1**. Move a three-day window one day at a time.

- **Days 1–3** have matching sequences. Correlation is +1.
- **Days 2–4** pair 2, 3, 4 with 2, 3, 2. The second series peaks in the middle. The negative and positive contributions to [covariance](../c/covariance.md) cancel, giving zero correlation.
- **Days 3–5** pair 3, 4, 5 with 3, 2, 1. Correlation is −1.

If the second series were 2, 2, 2 in a window, the coefficient would be **undefined**. Its [standard deviation](../s/standard_deviation.md) would be zero. Treat that separately from a measured zero. [SciPy documents this constant-input case](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.pearsonr.html).

## Calculating Rolling Correlation

Let \(x_i\) and \(y_i\) be returns over the same interval. For each endpoint \(t\), compute the two means using just the \(n\) paired observations in the window. The [Pearson formula from NIST](https://www.itl.nist.gov/div898/software/dataplot/refman2/auxillar/correlat.htm) applied to that window is

<!-- formula-chart: RollingReturnCorrelation -->
\[ \rho(t) = \frac{\sum_{i=t-n+1}^{t} (x_i - \bar{x})(y_i - \bar{y})}{\sqrt{\sum_{i=t-n+1}^{t} (x_i - \bar{x})^2 \sum_{i=t-n+1}^{t} (y_i - \bar{y})^2}} \]

The numerator sums the products of deviations from the two window means. The denominator scales those products by the variation in each series. Multiplying every return in one series by a positive constant leaves the coefficient unchanged. That is why two equally sized positions can have very different losses even when correlation is close to +1.

{% include indicator_chart.html id="RollingReturnCorrelation" %}

The chart uses simple returns from matched BTC/USD and ETH/USD daily closes on Kraken. A window of 30 returns needs 31 consecutive closes for each coin. At a window of two, every complete pair of varying series produces either +1 or −1. Increase the window before interpreting an extreme reading.

## Practical Implementation in Python

The example uses [`statistics.correlation`](https://docs.python.org/3/library/statistics.html#statistics.correlation) in Python 3.10 or later. Each list must already use the same dates in the same order. Supply finite numbers and use `None` for a missing return. The function leaves a gap for an incomplete or constant window.

```python
from statistics import correlation


def rolling_corr(x, y, window):
    if len(x) != len(y) or window < 2:
        raise ValueError("Check series lengths and window")
    for stop in range(window, len(x) + 1):
        a = x[stop - window:stop]
        b = y[stop - window:stop]
        if None in a or None in b or min(a) == max(a) or min(b) == max(b):
            yield None
        else:
            yield correlation(a, b)


x = [1, 2, 3, 4, 5]
y = [1, 2, 3, 2, 1]
print(list(rolling_corr(x, y, 3)))
```

The result is `[1.0, 0.0, -1.0]`. Replace the first value of `y` with `None` and only the first result disappears. Replace the middle value instead and all three windows include the gap. Deleting a row from one list would change which dates are paired.

## Applications in Algorithmic Trading

For a portfolio check, record position sizes and the [volatility](../v/volatility.md) of each return series beside the rolling coefficient. For a trading rule, timestamp the observation when the last input price becomes available. A rule using today’s final close needs to wait for that close before it can react.

The [worked BTC and ETH example](/en/articles/rolling-bitcoin-ether-correlation/) shows how moving one series back a day reverses the sign of a 30-day result. It includes a CSV and a script for checking the dates and reproducing the value.
