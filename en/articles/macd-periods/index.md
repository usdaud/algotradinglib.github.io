---
layout: editorial_article
lang: en
permalink: /en/articles/macd-periods/
title: "MACD with three adjustable periods"
description: "A BTC/USD example shows why the MACD histogram crossed zero on a falling day. Try 12/26/9, change one setting at a time and verify the crossover dates."
author: gromo-zeka
topic: indicators
editorial_order: 4
reviewed: "2026-12-18"
---

Between November 26 and 27, 2026, bitcoin closed **$635.50 lower** on Kraken. The MACD histogram crossed from negative to positive. A day later the price fell another $540.50 and the positive bar grew almost fourfold.

That sequence is a good test for a new alert. Someone watching for a recovery in price, someone watching for a crossover of two moving averages and someone watching for a change of sign in the histogram would have logged three different things.

## Find the crossing on the chart

Use the daily BTC/USD chart below. Start with **12, 26 and 9** for the fast average, slow average and signal. Zoom into the last week of November 2026 and follow the dates in the readout. The chart uses [a fixed set of 720 daily candles](/assets/data/market/kraken/btc-usd/1d.json) with dates in UTC.

{% include indicator_chart.html id="MovingAverageConvergenceDivergenceHistogram" %}

On November 26 the price closed at $60,499.20. The [MACD line](../../pedia/m/macd_moving_average_convergence_divergence.md) was at −4,545.74, below a signal of −4,461.57. The histogram showed **−84.17**.

Move one candle to the right. The price closed at $59,863.70. MACD rose to −4,427.40, above its signal of −4,454.74. The histogram showed **+27.33**. Both lines were still thousands of dollars below zero.

On November 28 the close was $59,323.20 and the histogram reached **+101.91**. If your alert says “price turned up,” this is a useful counterexample. An accurate message for November 27 would be “MACD crossed above its signal while MACD was below zero.”

## Why the fast average fell less

The first two settings control two [exponential moving averages](../../pedia/e/exponential_moving_average_%28ema%29.md) of the close. MACD measures the distance from the slow average to the fast one, keeping the sign. A fast average below a slow one produces a negative reading.

On November 26 the fast EMA was $62,601.33. The slow EMA was $67,147.06. The next close lay below both. The fast line responds more to each dollar of distance, but the slow line was much farther away from the new price.

Over that day, EMA 12 fell about $421.17. EMA 26 fell about $539.51. The slow line came down farther, so the gap between them narrowed by about $118.34. That is the rise in MACD. Neither moving average turned up.

Try the same dates in [SMA vs EMA](/en/articles/sma-vs-ema/). Set the period to 12, note the EMA value and then change it to 26. The two readings are enough to reconstruct MACD. To reconstruct the histogram you need one more piece of history.

## What the third number remembers

With a signal period of 9, the signal line moves one fifth of the distance from its previous value towards the latest MACD. At the November 27 close, the previous signal was about −4,461.57. MACD had reached −4,427.40. The signal moved up by about $6.83 and the histogram measured the distance left between them.

There are two distinct zero crossings. A **histogram** going from negative to positive means MACD has moved from below its signal to above it. A **MACD line** going from negative to positive means the fast price average has moved from below the slow one to above it. For the latter event the November 27 MACD was still more than $4,400 short of zero. [TradingView's MACD reference](https://www.tradingview.com/support/solutions/43000502344-moving-average-convergence-divergence-macd-indicator/) also describes the available smoothing choices. For this comparison all three averages are exponential.

### Why the labels seem a cent off

Subtract the two displayed lines on November 27 and you get 27.34. The histogram reads 27.33. The calculation uses the original numbers. With a few more digits, `−4427.401362 − (−4454.735952) = 27.334590`. The chart rounds each series separately. Keep full precision in the alert and round only the message. Very near zero, both lines can display the same number even when one has already crossed the other.

## Run three variations on the same six candles

Start each trial back at 12/26/9. Watch November 24 through 29. A useful comparison is the **first day the histogram turns positive** in this stretch, with the previous day below zero.

| Fast / slow / signal | Crossing in the six days | Histogram on November 27 |
| --- | --- | ---: |
| 12 / 26 / 9 | November 27 | +27.33 |
| 12 / 26 / 5 | November 25 | +151.36 |
| 6 / 26 / 9 | November 25 | +609.10 |
| 12 / 40 / 9 | None | −329.90 |

**Shorten the signal to 5.** The histogram already goes from −89.22 to +13.44 on November 25. Check November 27 again. The MACD line itself is still −4,427.40. Changing the smoothing of that line leaves its inputs alone.

**Shorten the fast average to 6.** The crossing date happens to be the same as in the previous trial. The value on the 27th is very different. Here the underlying price average changed, so the entire MACD series fed into the signal changed with it. An alert that requires a minimum distance between the lines would distinguish these trials.

**Lengthen the slow average to 40.** The histogram gets closer to zero throughout the six days but ends at −31.87. A rule for a rising histogram could fire several times in that stretch. A rule for a crossing would stay silent. Six observations tell you which event the rule detects. They cannot establish which settings will perform better elsewhere.

## Check the data before comparing two terminals

This chart initializes each EMA with a simple average. With 12/26/9 the first MACD appears at close 26, on January 4, 2025. The signal needs nine MACD values, so the first signal and histogram arrive at close 34, on January 12. Treat the early blank readings as missing observations. Filling them with zeros can create a crossing the calculation never produced.

The [Python comparison](/assets/downloads/editorial/macd-periods.py) reads the [last 120 candles in CSV format](/assets/downloads/editorial/kraken-daily-sample.csv). Save both files in one directory and run `python macd-periods.py`. Each row gives the settings followed by the last MACD, signal and histogram. The first row ends with **223.17**. The chart shows **223.94** on November 29. Both use the same closing prices over those 120 days. The longer calculation carries earlier values into the sample. This difference is larger than a display rounding error.

For a live feed, record the pair, interval, settings, previous and current histogram values, and timestamp of the last completed candle. [Kraken's OHLC endpoint](https://docs.kraken.com/api-reference/market-data/get-ohlc-data) includes an unfinished candle at the end of the response. A crossing that appears while that candle is forming may disappear before it closes. Keep the historical replay and the live alert on the same rule for completed candles.
