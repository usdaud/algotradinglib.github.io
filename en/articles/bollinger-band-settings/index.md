---
layout: editorial_article
lang: en
permalink: /en/articles/bollinger-band-settings/
title: "Bollinger Bands with adjustable periods and width"
description: "Change the moving average window and deviation multiplier on a BTC/USD chart."
author: gromo-zeka
topic: indicators
editorial_order: 6
reviewed: "2026-12-03"
---

Find a quiet stretch followed by a large move. Change the width setting of the [Bollinger Bands](../../pedia/b/bollinger_bands.md) while holding the period fixed. You can see how the bands describe [volatility](../../pedia/v/volatility.md) during the calm stretch and immediately after the move.

The middle Bollinger Band is a simple moving average. The upper and lower bands sit `k` standard deviations above and below it. With a middle at 100 and a window standard deviation of 4, a multiplier of 2 gives 108 and 92. With the same inputs a multiplier of 1.5 gives 106 and 94. [John Bollinger’s band rules](https://www.bollingerbands.com/bollinger-band-rules)

{% include indicator_chart.html id="bollinger" %}

## Change width and lookback separately

Start with period 20 and multiplier 2. Find a quiet interval and a volatile one. Change only the multiplier to 1 and compare the bands on the same candles. The center stays fixed while the distance to the bands halves. Return to 2 and lengthen the period. This changes the mean and the sample of prices contributing to the deviation.

When comparing plots, check whether the underlying formula divides squared deviations by `n` or `n−1`. At short windows that choice changes the width noticeably. Compare the dates after both series have warmed up. To turn a band crossing into a testable rule, specify how to confirm it and at what price the subsequent order may execute.

Continue with [close versus next-open execution](/en/articles/close-vs-next-open/).

## A five-close example you can check by hand

Take five closes of 100, 100, 100, 100 and 105. Their mean is 101. The four deviations of −1 and the one deviation of +4 give a total squared deviation of 20. Dividing by five gives a population variance of 4. The standard deviation is 2, so the bands at two standard deviations are 97 and 105. The new close is exactly on the upper band because that close also enters the calculation.

Some libraries treat the five observations as a sample. They divide by four and get a standard deviation of about 2.236. With the same period and multiplier, the upper band becomes about 105.47. The latest close is now inside it. This small data set makes a variance convention immediately visible. If you compare software outputs, first use this example and check whether both tools also use the same middle-line average.

Extend the series with a sixth close of 105. The rolling set is now 100, 100, 100, 105, 105. The mean moves to 102 and the standard deviation increases to roughly 2.45. The upper band expands to about 106.90 even though the price closed at the same level twice. A scanner that remembers only whether price touched the band on the previous day would miss this change in the band itself.

### Separate a wider band from a longer memory

In the chart, write down the center line and upper boundary on a finished candle. Double just the multiplier. The center line should stay fixed, and the distance to each band should double at that timestamp. Put the multiplier back and increase the lookback instead. Now the center and the distances both have a reason to move, since the set of closes itself changed.

Take these controls into a sideways stretch and a sustained trend. Narrow bands can make small moves look prominent, while wide bands flag fewer extremes. A close on the upper band describes where price sits relative to recent levels and dispersion. It may recur for days in a trend. To test an alert, decide whether you mean a cross of the *previous* upper band or a close above the band recalculated with the current candle. Build separate cases for both definitions and check which timestamp and price your order logic could use.

## Use the bands to describe the market before writing a rule

A compression study can record the full band width as a percentage of the middle line. If upper and lower are 102 and 98 with center 100, width is 4%. Width of four price points at a center of 200 represents 2%. For comparing calm zones across securities, preserve the lookback, data field and multiplier beside the normalized figure.

For a first research run, mark when width becomes unusually small relative to the asset's own earlier observations. Keep the subsequent high and low, and check how often expansion continues in the original direction versus reverting inside the range. Define the measurement horizon and first tradable price before looking at outcomes. A narrow band is a useful description of recent movement. The next test is about what happened after that description could be observed.
