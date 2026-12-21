---
layout: "editorial_article"
lang: "en"
permalink: "/en/articles/freqtrade-vs-hummingbot/"
title: "Freqtrade vs Hummingbot for crypto trading bots"
description: "Compare a Freqtrade candle signal and a Hummingbot quoting strategy. Read both screens and replay four order sequences that expose optimistic fills."
author: "gromo-zeka"
topic: "software"
editorial_order: 7
reviewed: "2026-12-21"
software_screens: [{"key": "freqtrade", "product": "Freqtrade"}, {"key": "hummingbot", "product": "Hummingbot"}]
---

Would you deploy a bot with **100% accuracy**? Scroll down to the Hummingbot report and you will see that number beside two long positions and no shorts. Now look at the Freqtrade chart. A candle traded through 63,000, but the chart alone cannot tell you whether your own buy order was even active. Each screen leaves out something you need before trusting a backtest.

**Start with Freqtrade** if your first question is whether a rule based on completed candles holds up over a longer history. **Start with Hummingbot** if your first question is what a quoting bot should do after a bid fills while another order is still working. Both are [trading bots](../../pedia/a/automated_trading_bots.md). What distinguishes these two trials is the event that changes your next decision.

## Freqtrade and the bid at 63,000

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

Look at the five-minute BTC/USDT candle labelled 03:40 on May 4, 2024. The tooltip shows a high of 63,173.99, a low of 62,976.02 and a close of 62,990.96. A bid for 63,000 sits inside that range.

Suppose the strategy places a bid **only after a close below 63,000**. That candle can generate the signal. Its own low cannot prove a fill for the resulting order. If instead a bid was already active before the candle opened, the same low is relevant. The first question for the trade log is when the order became eligible.

The [Freqtrade backtesting assumptions](https://www.freqtrade.io/en/stable/backtesting/) explain how much of this a candle simulation can settle. By default entries use the open unless the strategy provides custom pricing. A requested price inside the candle's range can fill without [slippage](../../pedia/s/slippage.md) under the simulator's assumptions. An exit driven by an exit signal is normally priced at the following candle's open. A stop and a return-on-investment exit have their own rules. Check the recorded exit reason before interpreting the price.

### Run one strategy at two resolutions

If you already have a configured Freqtrade installation, a strategy and data for both timeframes, try the two commands below. Replace `MyStrategy` with your class and keep the pair list, dates, balance, fees and open-trade limit fixed. The backslashes continue the commands in a shell such as Bash.

```bash
freqtrade backtesting --strategy MyStrategy --timeframe 1h \
  --cache none --export trades
freqtrade backtesting --strategy MyStrategy --timeframe 1h \
  --timeframe-detail 5m --cache none --export trades
```

The second run still evaluates the main strategy on hourly candles. It can use the five-minute data to evaluate activity within an hour, including callbacks for an open trade. An earlier exit can free a slot for a different pair. If there are more trades in the second report, find the first exit that moved before concluding that the signal improved.

That export is a practical strength of Freqtrade. You can trace a discrepancy to a particular trade and repeat the run. The cost of this control is keeping the configuration, local data and strategy version aligned. The [lookahead analysis tool](https://www.freqtrade.io/en/stable/lookahead-analysis/) helps find signals that use future values. A condition that never triggered in your test window can escape the check. Include a period in which that branch fires.

## Hummingbot and the two trades behind 100%

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

The BTC-USDT report shows **Net PNL (Quote) of 0.16**, two executors with positions and a Global Accuracy of 100%. The long count is two, the short count zero. The right column also shows five time-limit closures and 50 early stops. Adding these counters together would produce a misleading trade count. A controller can manage activity that never leaves you holding a position.

Open the [Dashboard backtest instructions](https://hummingbot.org/dashboard/backtest/). The example uses PMM Simple with the Binance connector and BTC-USDT. Record the start and end dates, Backtesting Resolution and Trade Cost percentage before running it. Keep a copy of the controller settings as well. If you change quote refresh and fee assumptions in the same run, a better P&L tells you very little about which change helped.

The useful part of [Hummingbot's controller design](https://hummingbot.org/strategies/v2-strategies/controllers/) is the separation of the quoting rule from execution. A controller can consume market data through `MarketDataProvider` and send actions to start or stop executors. For [market making](../../pedia/m/market_making_algorithms.md), test a moment when the bid fills and the ask remains active. How much inventory can the bot still sell? Will a refresh produce a second ask while cancellation of the first is pending?

Look for the order ID, acknowledged cancellation, fill quantity and position after each event in the logs available to your setup. A connector or simulation that gives you only the finished report cannot resolve the sequence. A [paper trading](../../pedia/p/paper_trading.md) session is useful for observing state changes, but even a good simulation cannot tell you your actual place in an exchange queue.

## Two paths through the same candle

Here is a smaller experiment you can audit without installing either bot. The [Python replay](/assets/downloads/editorial/freqtrade-vs-hummingbot.py) is an independent example. The four results below come from that script. They are **not performance figures for either platform**.

Start with $5,000 and no inventory. The bid buys ten units at $99.90. Only after the purchase may the bot offer all ten at $100.10. Each fill costs 0.05% of its value. Every path starts and ends at $100. We value any remaining units at the last price and allow only one purchase.

A touch is enough to trigger a fill in A and B. In C and D, a trade must go beyond the limit. The table shows the two intermediate prices, the position left at the close and the change in account value.

| Case and path | Position and result |
| --- | --- |
| A · 99.90 → 100.10 | Flat · **+$1.00** |
| B · 100.10 → 99.90 | 10 units · **+$0.5005** |
| C · 99.90 → 100.10 | Flat · **$0.00** |
| D · 99.89 → 100.11 | Flat · **+$1.00** |

**A and B have identical OHLC.** In A the bid fills first. The sale brings in $1,001 against a purchase of $999. Fees of $0.4995 and $0.5005 consume half of the two-dollar spread capture. In B the market trades at the selling price while the strategy owns nothing. The later buy costs $999 plus $0.4995. The ten units are worth $1,000 at the close, leaving a marked gain of $0.5005. It is still exposed to the next price move.

**C and D change the evidence required for a fill.** C requires a trade strictly below the bid or above the ask. Neither touch qualifies. D moves a cent farther on each side. The script fills at the original limits and gets the same dollar as A. A real [limit order](../../pedia/l/limit_order.md) can have a partial fill, pending cancellation or other orders ahead of it. Neither simplified rule captures all three.

Download the script and run `python freqtrade-vs-hummingbot.py`. It uses the Python standard library. Read each output row as case, purchases, sales, ending units and change in account value. Before trying your own prices, note that the included assertions check the original four examples.

## The first mismatch is the useful result

Ask both systems for the first event at which the histories disagree. If a sale happened before inventory existed, inspect the rule that activates the ask. If both orders were active but one run recorded no fill, compare the market data and fill assumptions. If the events agree and only the cash differs, reconcile fees and units.

For a concrete example of an engine choosing which extreme to visit first, see [NautilusTrader's bar replay](../../pedia/n/nautilustrader.md). You can also [compare a market order with a limit order](/en/articles/market-vs-limit-orders-sandbox/) or [look at other crypto bot frameworks](/en/articles/best-crypto-bot-frameworks-2026/) if the first missing piece is a connector or a research workflow.
