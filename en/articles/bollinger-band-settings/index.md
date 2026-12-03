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
worked_example: {"title": "Bollinger Band settings on 29 November 2026", "columns": ["Window × multiplier", "Middle, USD", "Lower, USD", "Upper, USD", "%B (0–1 scale)", "Width, %"], "equation": "\\begin{gathered}m= \\overline{p},\\quad \\sigma=\\sqrt{\\frac{1}{n}\\sum_{i=1}^{n}(p_i-m)^2}\\\\U=m+k\\sigma,\\quad L=m-k\\sigma\\\\\\mathrm{Width}\\%=100\\frac{U-L}{m}\\end{gathered}", "expression": "Upper/lower = mean ± k × population deviation. Width% = 100 × (upper − lower) / mean.", "chart": [5], "chart_title": "Relative band width by setting", "chart_type": "bar", "dataset": true}
---
The middle Bollinger Band is a simple moving average. The upper and lower bands sit `k` standard deviations above and below it. With a middle at 100 and a window standard deviation of 4, a multiplier of 2 gives 108 and 92. With the same inputs a multiplier of 1.5 gives 106 and 94. [John Bollinger’s band rules](https://www.bollingerbands.com/bollinger-band-rules)

{% include indicator_chart.html id="bollinger" %}

## Change width and lookback separately

Start with period 20 and multiplier 2. Find a quiet interval and a volatile one. Change only the multiplier to 1 and compare the bands on the same candles. The center stays fixed while the distance to the bands halves. Return to 2 and lengthen the period. This changes the mean and the sample of prices contributing to the deviation.

When comparing plots, check whether the underlying formula divides squared deviations by `n` or `n−1`. At short windows that choice changes the width noticeably. Compare the dates after both series have warmed up. To turn a band crossing into a testable rule, specify how to confirm it and at what price the subsequent order may execute.

Continue with [close versus next-open execution](/en/articles/close-vs-next-open/).

## Calculate width and the closing price’s position

Take the same final close from the Kraken BTC/USD daily file and use population deviation, with divisor `n`. Compare multipliers 1, 2 and 2.5 with a window of 20, then hold the multiplier at 2 and switch to 40. The first three rows share the same middle band and deviation. The last uses a different window, so both can change.

The %B column is the relative distance from the lower band to the closing price. Compute it as `(close − lower) / (upper − lower)`. A reading above 1 can occur when price closes above the upper band. No clipping is applied.

{% include editorial_example.html %}

The latest close is 59,953.90 USD. It sits 10.4% of the way from lower to upper at 20 × 1 and 30.2% of the way at 20 × 2. The current price and center stayed fixed. The broadened band changed its relative position. At 40 × 2 the width grows to 47.050% while %B falls to 16.7% because the center moves too.

### Reproduce a width difference

With the same window, doubling the multiplier doubles the width. The exact check runs before any display rounding. If width differs after matching the period and multiplier, verify the deviation convention and endpoints. With 20 closes, dividing variance by 19 instead of 20 increases the standard deviation by a factor of √(20/19), around 2.6%.

{% include editorial_example_code.html %}

The code leaves %B blank when the two bands meet. Treat a flat window and a close at the lower band as distinct states in a trading rule or indicator export.
