---
layout: editorial_article
lang: en
permalink: /en/articles/macd-periods/
title: "MACD with three adjustable periods"
description: "Change the fast, slow and signal EMA periods and inspect the effect on the MACD lines and histogram."
author: gromo-zeka
topic: indicators
editorial_order: 4
reviewed: "2026-12-03"
---

Pause on a swing where the lines cross. Shorten just one [EMA](../../pedia/e/exponential_moving_average_%28ema%29.md) and look at the same candles again. Watching which part of [MACD](../../pedia/m/macd_moving_average_convergence_divergence.md) moves makes the three settings easier to understand.

MACD subtracts the slow EMA from the fast EMA. The signal line is an EMA of those differences, and the histogram is MACD minus signal. If the fast EMA is 105, the slow EMA is 102 and signal is 2.4, MACD is 3 and the histogram is 0.6. The values are in price units. [MACD indicator reference](https://www.tradingview.com/support/solutions/43000502344-moving-average-convergence-divergence-macd-indicator/)

{% include indicator_chart.html id="MovingAverageConvergenceDivergenceHistogram" %}

## Isolate the effect of each control

Start with fast 12, slow 26 and signal 9. Change just the fast period to 6 and look at the next sharp price move. A shorter fast period weights the new close more. Reset it, then try a slow period of 40. Finally change the signal period to 5. This changes the signal and histogram while leaving the MACD line tied to the same two price averages.

Compare the histogram zero crossing with the MACD line crossing its own zero. The first means MACD has crossed the signal line. The second occurs when fast and slow price EMAs meet. To compare exact timestamps across platforms, align EMA seeds and the treatment of the unanswered warm-up rows.

Read [SMA vs EMA](/en/articles/sma-vs-ema/) for the weighting and initialization used in a simple example.

## A crossover can happen on the positive side

Put three finished candles on your scratch pad. Use a three-period signal EMA. Let their MACD readings be 1.00, 1.40 and 1.65, and their signal readings 1.30, 1.35 and 1.50. The histogram reads −0.30, +0.05 and +0.15. The histogram crosses zero on the second candle because MACD moves above the signal line. MACD itself remains positive on all three, so the fast price EMA was above the slow price EMA throughout. A rule that looks for fast and slow EMA crossing would do nothing in this sequence.

Read one more candle with a MACD value of 1.52 and a signal value of 1.51. The histogram falls to +0.01 as the two lines draw closer. The fast EMA is still above the slow one, but their separation is shrinking. The histogram shows the difference relative to its recent smoothing. Its height and the price trend answer different questions.

### Test the three settings separately

Choose a chart window containing a steady climb, a sudden drop and several sideways candles. Keep two settings at their defaults and shorten the fast period first. Compare the first date the histogram changes sign after the drop and count extra flips during the sideways patch. Then restore the fast period and shorten the signal period. The MACD line should stay fixed at each timestamp, while the signal line follows it more closely.

For the slow period, start with a longer lookback and check a date far enough into the data for all three averages to settle. Increasing the slow period gives the older prices more influence on that side of the subtraction. The change can persist after a jump and shift the baseline for a crossover. Comparing three periods at once makes it hard to tell which effect produced a particular mark.

If an alert looks good on a chart, record exactly which line crossed what. Keep alert time, input close, previous and new values, and the feed used. At the next run, compare your record on closed candles first. Shorter periods can provide earlier cues in a fast move and more flips in a range. Longer smoothing can filter these at the cost of later signals after an actual turn. For different-priced assets, the absolute MACD scale reflects the price scale, so compare like instruments or use a percentage-based measure when normalization is part of the analysis.

## Read a fast move across two markets

Imagine two assets rising at the same percentage rate from prices of 10 and 100, with histories identical after scaling. Every price EMA will be roughly ten times larger on the second, so the raw MACD values and histogram heights will also be ten times larger if the initializations match. The zero-crossing dates can still be the same. A scanner comparing absolute histogram values will favor high nominal price or tick scale unless you normalize its inputs.

Keep a short observation note when comparing signals: the complete symbol, session, fast and slow values and the chosen line for the cross. Open the higher timeframe alongside the working chart and check whether that higher candle was complete. That one timestamp avoids a common error when a strategy reads an intraday histogram with a still-forming daily trend filter.
