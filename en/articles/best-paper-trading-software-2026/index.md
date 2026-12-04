---
layout: "editorial_article"
lang: "en"
permalink: "/en/articles/best-paper-trading-software-2026/"
title: "Best paper trading software in 2026 for automated strategies"
description: "Compare broker demos, live dry-runs and playback, then run a partial-fill test with delayed order activation."
author: "gromo-zeka"
topic: "software"
editorial_order: 10
reviewed: "2026-12-03"
software_screens: [{"key": "ctrader", "product": "cTrader"}, {"key": "quantconnect_live", "product": "QuantConnect Paper Trading"}, {"key": "stocksharp", "product": "StockSharp Designer", "index": 2}, {"key": "freqtrade", "product": "Freqtrade"}, {"key": "ninjatrader", "product": "NinjaTrader"}]
---

Start a [paper trading](../../pedia/p/paper_trading.md) session with an order that fills in pieces. Ask what the platform shows after a [partial fill](../../pedia/p/partial_fill.md), especially if you cancel the rest while another trade is on its way.

A paper trading session can test how a strategy handles clocks and order status without using live capital. The source of the quotes and the component that simulates fills determine which claims a session can support. Start with the failure mode you need to verify.

| Tool | What to exercise | Where to look for evidence |
| --- | --- | --- |
| cTrader broker demo | A cBot on a broker demo symbol with valid order size and stop rules | Actual order/position history for the demo account, broker-specific symbols and permissions. |
| QuantConnect Paper Trading | Host the same LEAN algorithm using a paper brokerage | Order events in the live run and the paper brokerage's fill and fee model. |
| StockSharp Designer simulator | Run a strategy on live quotes with locally simulated fills | Order log, configured delay and the fill rule when the quote touches the limit price. |
| Freqtrade dry-run | Process current data and compare candle signals with your strategy's historical behavior | The local trade database, configured simulated wallet and dry-run handling of pending orders. |
| NinjaTrader Playback | Reproduce a prior session and see how the strategy processes it | Verify Market Replay versus historical tick inputs for the selected instrument and period. |

[cTrader demo accounts](https://help.ctrader.com/ctrader-web/trading-accounts/) · [QuantConnect paper brokerage](https://www.quantconnect.com/docs/v2/lean-cli/live-trading/brokerages/quantconnect-paper-trading) · [Designer simulator settings](https://doc.stocksharp.com/en/topics/designer/connections_settings/simulator) · [Freqtrade dry-run settings](https://www.freqtrade.io/en/stable/configuration/) · [NinjaTrader playback data](https://ninjatrader.com/support/helpguides/nt8/data_files.htm)

## Practical walkthroughs

### cTrader

cTrader Algo connects a cBot to a terminal, a broker account and its symbol conventions. The terminal workflow is useful for observing quotes and order events while you check a new strategy settings file.

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** You can use a broker demo to examine whether the account accepts the intended order type and volume. The same cBot's detailed journal helps explain what the test report shows.

**Limitations.** Every broker symbol can carry a different lot conversion and trading schedule. A hosted launch also needs a compatibility check for the bot's dependencies and local files.

**Try it.** Create one order with intended size on demo, then export the execution. Compare the base-unit quantity with the intent and check the position after a cancel or restart. [Documentation](https://help.ctrader.com/ctrader-algo/how-tos/cbots/backtest-a-trading-bot/)

### QuantConnect Paper Trading

QuantConnect Paper Trading runs a LEAN strategy in a live data context with a simulated brokerage. Use it to see whether the program that passed on history still reacts as expected when the clock advances in real time.

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** Scheduled events and order callbacks can be inspected together, and the same algorithm can be reused for historical and paper runs.

**Limitations.** The paper broker's fee and fill models control the outcome. Confirm the model separately from your actual broker's handling of a resting or partly filled order.

**Try it.** Schedule one small paper order after the regular market opens. Save the data timestamp, submitted and filled events, and resulting holdings. Compare that sequence with the offline replay. [Documentation](https://www.quantconnect.com/docs/v2/lean-cli/live-trading/brokerages/quantconnect-paper-trading)

### StockSharp Designer

Designer provides a visual editor for strategy logic and a simulator inside its workflow. Use the editor to see how a signal connects to orders and which changes reach the result panels.

{% assign product_screenshot = page.editorial_screenshots[2] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** It is useful for stepping through a strategy whose logic can be represented as connected components. The simulator exposes settings that matter to a fill on the local test.

**Limitations.** A visual diagram still needs an instrument, data connection and explicit emulation settings. Recreating a broker's queue or order handling requires comparison against independent evidence.

**Try it.** Open one saved strategy in the simulator. Change latency while holding the signal constant and inspect the order, trades and position tabs for what changed. [Documentation](https://doc.stocksharp.com/en/topics/designer/connections_settings/simulator)

### Freqtrade

Freqtrade is a self-hosted crypto bot whose strategies usually start from candles, pair lists and exit rules. Historical tests and dry runs cover different parts of the same workflow.

{% assign product_screenshot = page.editorial_screenshots[3] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** The backtest export, persistent trade records and dry-run logs provide several checkpoints before an exchange account is involved.

**Limitations.** The owner is responsible for the runtime and data. Candle assumptions leave queue position ambiguous, and every exchange still has its own order rules and precision.

**Try it.** Run one pair and a documented timeframe. Pick a trade close to a candle's high or low, compare the exported price with the assumed exit rule, and look for that decision in a later dry-run log. [Documentation](https://www.freqtrade.io/en/stable/backtesting/)

### NinjaTrader

NinjaTrader is a desktop futures workspace with charts, simulated orders and Playback. It lets you rehearse how a manual trade or an automated rule behaves through a recorded session.

{% assign product_screenshot = page.editorial_screenshots[4] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** Chart, order panel and fills can be inspected together. Saved templates shorten the next run if the same contract, session and settings are used.

**Limitations.** Market Replay and playback from historical data can expose different events. Playback availability, contract rollover and the simulator's fill behavior all need checking.

**Try it.** Load one recorded opening session with the correct contract month. Place a simulated bracket around the first test entry and compare the order panel with the individual executions after replay. [Documentation](https://ninjatrader.com/support/helpguides/nt8/playback.htm)

## Write assertions for order lifecycle first

Test an order rejection, partial fill, cancel with a late event, and reconnect while an order is open. Use exact timestamps and fill IDs. Record whether an order was accepted, how much was executed, and the position after reconciliation. Run one case from the simulator and one from its market-data log. A matched portfolio state carries more evidence about the integration than a screenshot showing a profitable week.

## Turn order delay into a repeatable acceptance case

A synthetic buy requests ten units, caps price at 100.15 USD and expires 500 ms after the signal. The ledger can use quoted opportunities at or after order activation. The 100.18 offer exceeds the cap. The quote at 830 ms is already too late. At zero delay, ten units fill at a mean of 100.091. A 100 ms delay misses the first four units, so only six fill. At 200 ms the order finds three. At 600 ms it expires before it can start.

### Keep the pending state in the comparison

Record the remaining size, prevailing quote and timestamps after each simulated fill. When a paper tool fills the entire quantity at one price, lead with that model assumption when you compare the result against the exercise. Use a real feed with the chosen venue's rules to test whether the opportunity is actually available.

Try a different price cap and deadline. Capture separate evidence for the signal, acceptance and each fill. [Partial fill ledger](/en/articles/partial-fills/) · [Test market versus limit orders](/en/articles/market-vs-limit-orders-sandbox/).
