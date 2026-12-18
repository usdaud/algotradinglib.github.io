---
layout: editorial_article
lang: en
permalink: /en/articles/sma-vs-ema/
title: "SMA vs EMA on the same price chart"
description: "Compare SMA and EMA on a BTC/USD chart. Reproduce the October 28 crossover that disappeared when the same 40-day EMA used a longer price history."
author: gromo-zeka
topic: indicators
editorial_order: 2
reviewed: "2026-12-18"
---

Would an alert for a close above Bitcoin’s 40-day exponential moving average have fired on October 28, 2026? Replaying 120 daily Kraken candles gives a yes. Replaying 720 candles gives a no, even though both files record exactly the same closing price that day.

You can reproduce both answers here. The difference matters if you restart a bot, move an alert to a new platform or compare a spreadsheet with a chart. Start with the price each calculation actually saw.

## One close, two answers

Set the period to **40**. The chart uses the [daily Kraken BTC/USD history](/assets/data/market/kraken/btc-usd/1d.json) from December 10, 2024 through November 29, 2026. Zoom in on the last few weeks and move the cursor to October 28. Check the date in the readout. The chart labels daily candles in UTC.

{% include indicator_chart.html id="SmaEmaComparison" %}

On that candle, the close was **$81,287.10**. Both calculations start their [exponential moving average](../../pedia/e/exponential_moving_average_%28ema%29.md) at the mean of its first 40 closes. Each then adds 2/41 of the distance from the previous EMA to the new close.

With the whole chart loaded, EMA 40 was **$81,345.27**. The close fell short by $58.17.

Starting on August 2 with the [120-row CSV](/assets/downloads/editorial/kraken-daily-sample.csv), EMA 40 was **$81,183.59**. The close cleared that line by $103.51.

A crossover takes two observations. On October 27, the price closed at $80,800.90, below both averages. On October 29, it closed at $77,800, again below both. The shorter history produced an upward crossing and a downward crossing one day apart. The longer history produced neither. Of the 81 dates for which both runs had a value, October 28 was the only one where the price finished on opposite sides of the two EMAs.

Zooming the chart changes the dates you see. The earlier observations still feed the calculation. To reproduce the other answer, start the calculation with a smaller data file.

## Use the simple average as a control

A [simple moving average](../../pedia/s/simple_moving_average_%28sma%29.md) gives equal weight to the last 40 closes. If those 40 numbers match, the answer must match. On November 29 the two histories both give **$71,105.25** for SMA 40. This is a useful first test when a chart disagrees with a backtest.

The two EMAs still differ on that date. The chart reads $68,689.17, while the short file gives $68,656.54. The $32.63 gap has a history of its own.

On September 10 the short file had just reached 40 closes. Its first EMA was $71,987.02, equal to its first SMA. The longer calculation had already reached $73,770.14. Both calculations saw the same next close and moved the same fraction of the way towards it. That left **39/41 of their previous gap**. Repeat this for another close and the remaining gap shrinks by the same proportion.

That is why a request for “at least 40 candles” answers only part of the question. It lets this implementation produce a number. The accuracy you need depends on what you do with it. A $30 difference can be immaterial when reviewing the shape of a trend and decisive when testing a crossing. [StockCharts illustrates the effect of historical data on EMA accuracy](https://chartschool.stockcharts.com/table-of-contents/technical-indicators-and-overlays/technical-overlays/moving-averages-simple-and-exponential).

## Try a small sequence before debugging a large file

Take three closes of 10 followed by a close of 16. With a period of three, SMA moves from 10 to 12 and EMA moves from 10 to 13. The next two closes tell you more than the jump.

**If 16 holds**, the simple average moves to 14 and then 16. The exponential average moves to 14.50 and then 15.25. It responded more strongly at first, but the simple average catches up with the new level sooner.

**If the price returns to 10**, the simple average stays at 12 for two more candles. It drops to 10 when the 16 leaves the window, even though the price is unchanged that day. EMA steps down to 11.50, 10.75 and 10.375. A rule that treats a flat average as a quiet market can miss the reversal.

For a test of the starting value, replace the first three identical closes with **10, 12, 17**. The chart's convention gives 13 on the third observation. A process that starts at 10 and applies the same one-half weight from the second observation gets 11 and then 14. Constant prices hide this difference. The [EMA calculation reference](https://www.tradingview.com/support/solutions/43000592270-exponential-moving-average/) is useful when comparing the weight with another implementation.

## Replay the three dates in Python

Save the CSV linked above and run this from its directory with Python 3. The last column asks whether the close exceeded the short-history EMA. Leave the values unrounded until the comparison is complete.

```python
from csv import DictReader
from pathlib import Path
from statistics import mean

with Path("kraken-daily-sample.csv").open(encoding="utf-8", newline="") as f:
    rows = list(DictReader(f))

ema = mean(float(r["btc_close"]) for r in rows[:40])
for row in rows[40:]:
    close = float(row["btc_close"])
    ema += (close - ema) * 2 / 41
    if "2026-10-27" <= row["date"] <= "2026-10-29":
        print(row["date"], f"{close:.2f}", f"{ema:.2f}", close > ema)
```

Read the final column downwards. It goes from `False` to `True` and back to `False`. Compare those dates with the chart. The [downloadable SMA and EMA script](/assets/downloads/editorial/sma-vs-ema.py) uses the same CSV and reports the last observation for periods 5, 10, 20 and 40. Its columns give the period, SMA, EMA, EMA minus SMA and the latest close's weight in percent. At 20 days the two EMA results are already within six cents of one another by the last date.

## What to save when an alert restarts

Keep the instrument, interval, last confirmed candle time, EMA value at full precision and the rule's last state together. For SMA, save the rolling window so you know which close leaves next. Replay the last candle twice as a test. The second delivery should leave the saved value and the alert count unchanged.

When a provider corrects a close, resume from a checkpoint before that candle or rebuild from the earlier data. A correction eventually rolls out of SMA. For EMA it changes every subsequent update by a diminishing amount. Check the dates of the alerts as well as the final number. The [MACD example](/en/articles/macd-periods/) shows how a second layer of smoothing changes the date of a crossover again.
