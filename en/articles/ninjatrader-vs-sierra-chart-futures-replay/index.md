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
worked_example: {"title": "Three accounting methods for the same synthetic rollover", "columns": ["Case", "Price points", "Gross, USD", "Fees, USD", "Net, USD"], "equation": "\\begin{gathered}\\Pi_{\\mathrm{gross}}=M\\sum_c(P_{\\mathrm{exit},c}-P_{\\mathrm{entry},c})\\\\\\Pi_{\\mathrm{net}}=\\Pi_{\\mathrm{gross}}-N_{\\mathrm{fills}}f\\end{gathered}", "expression": "Add the movement within each traded contract, multiply by point value, then subtract all fill fees.", "chart": [4], "chart_title": "Net result under three accounting methods", "chart_type": "bar"}
---

Before choosing a futures replay tool, record the exchange, expiry month and replay data type. Historical ticks can reproduce a sequence of prints. A depth-sensitive strategy also needs the book history for the tested contract and session. Inspect that history before deciding how much execution fidelity the replay can offer.

| Area | NinjaTrader | Sierra Chart |
| --- | --- | --- |
| Playback source | Check whether your input is recorded Market Replay or historical tick playback. Confirm coverage around the rollover. | Pick the chart replay mode and check the chart's time and sales and recorded historical depth for that date. |
| Long history | Record the merge policy and whether past prices were back-adjusted. | Record the continuous-futures option, rollover rule and whether back adjustment is enabled. |
| Order audit | Match the instrument expiry on the order and execution exports. | Replay the chart of the actual traded contract and check the symbol in the trade activity log. |

[NinjaTrader playback data](https://ninjatrader.com/support/helpguides/nt8/data_files.htm) · [NinjaTrader merge policy](https://support.ninjatrader.com/eu/s/article/Merge-Policy?language=en_US) · [Sierra Chart replay](https://www.sierrachart.com/index.php?file=doc%2FReplayChart.html) · [Sierra continuous contracts](https://www.sierrachart.com/index.php?l=doc%2FContinuousFuturesContractCharts.html)

## Keep continuity for signals and retain the raw fills

Use the continuous series for indicators when that matches the strategy design. Use the actual contract symbols and unadjusted traded prices for the ledger. The replacement contract can trade above the outgoing expiry even when the trader earns no profit between closing one and reopening the other. For a spread roll, retain both fills and each fee.

The calculation below uses 50 USD per price point, the standard E-mini S&P 500 multiplier. Its prices and commission are synthetic. [CME contract overview](https://www.cmegroup.com/markets/equities/sp/e-mini-sandp500.html)

{% include software_screenshots.html screenshots=page.editorial_screenshots %}

## Reconcile a futures rollover from individual fills

{% include editorial_example.html %}

The old contract is held from 4,298 to 4,300 and the new one from 4,306 to 4,308. Case A reads the unadjusted stitched chart as a single ten-point trade. Case B removes the six-point roll gap and still charges only two fills. Case C reconciles the actual two round trips including all four fees of 2.25 USD. It produces 191 USD. The raw stitched shortcut overstates it by 304.50 USD.

### Keep the contract calendar with the replay

Check which expiry the software selects on the transition session, especially if the data provider and chart use different volume-roll rules. Save both contract symbols, session time and a per-fill fee. If a continuous series creates an entry signal on rollover day, verify what changed on the execution series before counting that event as a market move.

{% include editorial_example_code.html %}

Change the roll gap, fee or multiplier and rerun. If the size or direction changes at rollover, replay each contract's fills directly. [Compare next-open and close fills](/en/articles/close-vs-next-open/) · [Model commissions and slippage](/en/articles/backtesting-fees-and-slippage/).
