---
layout: "editorial_article"
lang: "en"
permalink: "/en/articles/best-futures-charting-software-2026/"
title: "Best futures charting software for continuous contracts in 2026"
description: "Compare Sierra Chart, NinjaTrader, TradingView and MotiveWave. Reproduce the price jump a continuous chart can introduce at rollover."
author: "gromo-zeka"
topic: "software"
editorial_order: 14
reviewed: "2026-12-03"
software_screens: [{"key":"sierra_chart","product":"Sierra Chart"},{"key":"ninjatrader","product":"NinjaTrader"},{"key":"motivewave","product":"MotiveWave"}]
worked_example: {"title":"Raw splice and additive back adjustment across one roll","columns":["Session","Raw continuous price","Adjusted price","Raw change, points","Adjusted change, points","P&L at point value, USD"],"equation":"g=F_{\\mathrm{new}}(t_r)-F_{\\mathrm{old}}(t_r),\\qquad P_t^{\\mathrm{adj}}=\\begin{cases}F_{\\mathrm{old}}(t)+g,&t\\le t_r\\\\F_{\\mathrm{new}}(t),&t>t_r\\end{cases}","expression":"At the roll, measure both contracts on the same date. Add the new-minus-old gap to the older segment, then append the new contract.","chart":[1,2],"chart_title":"Two ways of stitching the same futures history","chart_type":"line"}
---

Choose a futures charting platform by how clearly it explains the history you see. Sierra Chart exposes detailed continuous contract rules. NinjaTrader gives desktop users named merge policies. TradingView is convenient for viewing continuous charts in a browser, and MotiveWave is useful when you already have a data connection and need to check contract history and backfill.

## Compare chart settings before comparing signals

| Software | Where it fits | What to verify |
| --- | --- | --- |
| Sierra Chart | Control rollover rules and back adjustment in a desktop chart | Which contract supplied the last old bar, and which rule selected the roll. |
| NinjaTrader | Run indicators against one of several historical merge policies | Compare MergeBackAdjusted, MergeNonBackAdjusted and DoNotMerge for the same expiry. |
| TradingView | Switch between a continuous chart and a specific delivery month | Whether back adjustment is enabled and which dated contract underlies the current bar. |
| MotiveWave | Work with a connected feed and historical backfill | The contract range returned by that source and the selected continuous mode. |

Write down the exchange, contract month, session definition, time zone and price field. A settlement series can differ from a last-trade series. Around a holiday, two intraday charts may put the same transaction in different session buckets. Use one fully dated contract to establish the baseline before adding a continuous series.

## Sierra Chart and NinjaTrader for explicit rollover settings

Sierra Chart documents date-based and volume-based rollover rules and offers back-adjusted variants. Choose the rule you intend to test, then check the bars around a known change of contract. Inspect the current dated symbol separately from the historical chart setting. That makes it easier to identify which instrument supplies the live book.

NinjaTrader's merge settings give you three useful comparison runs. Start from one dated contract with DoNotMerge, then inspect raw merged history and back-adjusted history around the same boundary. Save the chosen policy with the indicator output so that someone else can reproduce it. [Sierra Chart continuous contracts](https://www.sierrachart.com/index.php?page=doc%2FContinuousFuturesContractCharts.html) · [NinjaTrader market-data settings](https://static.ninjatrader.com/support/helpGuides/nt8/options_marketdata.htm)

## TradingView and MotiveWave for charting across dated contracts

TradingView documents back adjustment for its continuous futures charts. Try the historical view with the setting off and on, then open the actual month you are studying. Keep the dated symbol with every exported price level or fill so you can reconcile it later.

In MotiveWave, inspect the continuous contract and backfill settings available for the connection. Check the oldest contract included and how much intraday history is present. The gap can look different if one source provides a settlement and the other supplies the last bar of the session. [TradingView back adjustment](https://www.tradingview.com/support/solutions/43000685266-how-can-i-enable-backadjustment-for-continuous-futures/) · [MotiveWave futures backfill](https://docs.motivewave.com/knowledge-base/general/futures-contract-backfill)

{% include software_screenshots.html screenshots=page.editorial_screenshots %}

## Reproduce a roll gap on six sessions

On D3 the old contract settles at 101 and the next contract settles at 105. Switch to the new contract after D3. Its D4 price is 104. The raw splice appears to rise from 101 to 104, while the selected contract falls from 105 to 104 over that interval. The example adds a four-point adjustment to the older segment and leaves the new segment at the quoted prices.

{% include editorial_example.html %}

At 50 USD per point, the raw change on D4 implies +150 USD. The comparable move in the new contract is −1 point, or −50 USD before fees. The 200 USD difference comes from the change of contract. Use `--point-value 5` to see the same price moves at a different multiplier.

{% include editorial_example_code.html %}

## Check which history each calculation needs

Use the continuous series to study an indicator over a longer history. For execution accounting, keep actual dated contracts, the roll time, both fill prices and commissions. Export the old and new prices from the same instant and reconcile the roll before tuning strategy settings. [Futures replay comparison](/en/articles/ninjatrader-vs-sierra-chart-futures-replay/) · [Order-flow software](/en/articles/best-order-flow-software-2026/)
