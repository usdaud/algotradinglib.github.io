---
layout: editorial_article
lang: en
permalink: /en/articles/sma-vs-ema/
title: "SMA vs EMA on the same price chart"
description: "Compare equal-length simple and exponential moving averages and see where their responses differ."
author: gromo-zeka
topic: indicators
editorial_order: 2
reviewed: "2026-12-03"
worked_example: {"title": "Moving averages at the same close", "columns": ["Period", "SMA, USD", "EMA, USD", "EMA − SMA, USD", "Newest EMA weight, %"], "equation": "\\begin{gathered}\\alpha=\\frac{2}{n+1},\\qquad SMA_t=\\frac{1}{n}\\sum_{i=0}^{n-1}p_{t-i}\\\\EMA_t=EMA_{t-1}+\\alpha(p_t-EMA_{t-1})\\end{gathered}", "expression": "SMA = mean of last n closes. EMA = previous EMA + α × (close − previous EMA).", "chart": [1, 2], "chart_title": "SMA and EMA by period", "chart_type": "line", "dataset": true}
---
SMA averages the last `n` closes with equal weights. EMA updates its previous value using `EMA = previous EMA + 2/(n+1) × (close − previous EMA)`. A new close contributes more immediately to the EMA. Its influence then decays at each step.

{% include indicator_chart.html id="SmaEmaComparison" %}

## Check a four-candle example

Take closes 10, 10, 10, 16 and use period 3. Both lines begin at 10 on the third candle if the EMA starts with those three closes’ mean. On the fourth candle SMA is 12. The EMA adds half of the 6-unit move from its previous value and reads 13.

Set the chart to period 20 and hover over a sharp move and a sideways interval. Compare the difference at the same date. Then move to 50 and repeat. A long quiet interval can leave the lines close together, while a large recent move changes the weighting effect.

When checking another implementation, record the input field, EMA initialization and first reported timestamp. A first-price EMA and an SMA-seeded EMA can disagree near the start even if both use the same multiplier. [Exponential moving average reference](https://www.tradingview.com/support/solutions/43000592270-exponential-moving-average/)

Compare with [the two EMA periods used in MACD](/en/articles/macd-periods/).

## Measure the weighting effect in dollars

Use the Kraken BTC/USD daily sample ending on 29 November 2026. For each period, the initial EMA is the first simple mean of that length. Then the script updates it one close at a time. The SMA uses the last `n` closes. The table includes the difference in USD and the weight the final close receives in EMA. At a period of 20, that last weight is about 9.52%, while the same close has weight 5% in SMA.

{% include editorial_example.html %}

At a period of 10, EMA is 819.06 USD above SMA. At 40 it is 2,448.71 USD below. The recent trajectory differs across those windows. A larger weight on the newest observation describes the filter's response time. It does not imply that its average will be above the other average on a given close.

### Isolate a price shock

For four closes at 100, 100, 100 and 110 with a period of three, the seed is 100. The next EMA is 105 and the next SMA is about 103.33. The final close shifted EMA by 5 and SMA by about 3.33. The code asserts these values as well as the flat-price case. In a real comparison the sign of the gap depends on the shape of recent prices, because every new change adds to an existing smoothing state.

{% include editorial_example_code.html %}

When the same nominal period differs across packages, log the seeding value and the first candle used. Two EMA implementations may converge as they accrue more common history. The prices in the table use cents for display and full precision internally.
