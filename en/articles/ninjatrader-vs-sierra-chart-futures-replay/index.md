---
layout: "editorial_article"
lang: "en"
permalink: "/en/articles/ninjatrader-vs-sierra-chart-futures-replay/"
title: "NinjaTrader vs Sierra Chart for replaying futures"
description: "Compare futures replay, market-depth history and continuous contracts, then reconcile one synthetic E-mini rollover."
author: "gromo-zeka"
topic: "software"
editorial_order: 8
reviewed: "2026-12-03"
software_screens: [{"key": "ninjatrader", "product": "NinjaTrader"}, {"key": "sierra_chart", "product": "Sierra Chart"}]
---

During a replay, check whether the price movement came from a real trade or from a switch between contracts. Keep the dates for the [rollover](../../pedia/f/futures_rollover.md) and the prices of both fills. That makes it possible to diagnose [slippage](../../pedia/s/slippage.md) separately.

Before choosing a futures replay tool, record the exchange, expiry month and replay data type. Historical ticks can reproduce a sequence of prints. A depth-sensitive strategy also needs the book history for the tested contract and session. Inspect that history before deciding how much execution fidelity the replay can offer.

| Area | NinjaTrader | Sierra Chart |
| --- | --- | --- |
| Playback source | Check whether your input is recorded Market Replay or historical tick playback. Confirm coverage around the rollover. | Pick the chart replay mode and check the chart's time and sales and recorded historical depth for that date. |
| Long history | Record the merge policy and whether past prices were back-adjusted. | Record the continuous-futures option, rollover rule and whether back adjustment is enabled. |
| Order audit | Match the instrument expiry on the order and execution exports. | Replay the chart of the actual traded contract and check the symbol in the trade activity log. |

[NinjaTrader playback data](https://ninjatrader.com/support/helpguides/nt8/data_files.htm) · [NinjaTrader merge policy](https://support.ninjatrader.com/eu/s/article/Merge-Policy?language=en_US) · [Sierra Chart replay](https://www.sierrachart.com/index.php?file=doc%2FReplayChart.html) · [Sierra continuous contracts](https://www.sierrachart.com/index.php?l=doc%2FContinuousFuturesContractCharts.html)

## Practical walkthroughs

### NinjaTrader

NinjaTrader is a desktop futures workspace with charts, simulated orders and Playback. It lets you rehearse how a manual trade or an automated rule behaves through a recorded session.

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** Chart, order panel and fills can be inspected together. Saved templates shorten the next run if the same contract, session and settings are used.

**Limitations.** Market Replay and playback from historical data can expose different events. Playback availability, contract rollover and the simulator's fill behavior all need checking.

**Try it.** Load one recorded opening session with the correct contract month. Place a simulated bracket around the first test entry and compare the order panel with the individual executions after replay. [Documentation](https://ninjatrader.com/support/helpguides/nt8/playback.htm)

### Sierra Chart

Sierra Chart is a desktop charting and execution workspace with Chart DOM, Numbers Bars and replay. It suits a trader who wants to configure the session, record type and visual studies explicitly.

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** Detailed chart settings and local files make it possible to repeat an investigation on the same contract and inspect volume by price.

**Limitations.** Setup has a learning curve. Market depth requires suitable data, and reproducing another installation means matching its chart settings, service and session times.

**Try it.** Replay a short slice around a same-price burst. Compare the price-level volume on Numbers Bars with Time and Sales, then turn on available depth history and note what evidence the underlying file contains. [Documentation](https://www.sierrachart.com/index.php?page=doc/ReplayChart.html)

## Keep continuity for signals and retain the raw fills

Use the continuous series for indicators when that matches the strategy design. Use the actual contract symbols and unadjusted traded prices for the ledger. The replacement contract can trade above the outgoing expiry even when the trader earns no profit between closing one and reopening the other. For a spread roll, retain both fills and each fee.

The calculation below uses 50 USD per price point, the standard E-mini S&P 500 multiplier. Its prices and commission are synthetic. [CME contract overview](https://www.cmegroup.com/markets/equities/sp/e-mini-sandp500.html)

## Reconcile a futures rollover from individual fills

The old contract is held from 4,298 to 4,300 and the new one from 4,306 to 4,308. Case A reads the unadjusted stitched chart as a single ten-point trade. Case B removes the six-point roll gap and still charges only two fills. Case C reconciles the actual two round trips including all four fees of 2.25 USD. It produces 191 USD. The raw stitched shortcut overstates it by 304.50 USD.

### Keep the contract calendar with the replay

Check which expiry the software selects on the transition session, especially if the data provider and chart use different volume-roll rules. Save both contract symbols, session time and a per-fill fee. If a continuous series creates an entry signal on rollover day, verify what changed on the execution series before counting that event as a market move.

Check the roll gap, fees and multiplier against the contracts in your own replay. If the size or direction changes at rollover, replay each contract's fills directly. [Compare next-open and close fills](/en/articles/close-vs-next-open/) · [Model commissions and slippage](/en/articles/backtesting-fees-and-slippage/).
