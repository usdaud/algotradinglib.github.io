---
layout: "editorial_article"
lang: "en"
permalink: "/en/articles/freqtrade-vs-hummingbot/"
title: "Freqtrade vs Hummingbot for crypto strategies"
description: "Compare candle-driven signals and market-making controllers, then replay two price paths with the same OHLC."
author: "gromo-zeka"
topic: "software"
editorial_order: 7
reviewed: "2026-12-03"
software_screens: [{"key": "freqtrade", "product": "Freqtrade"}, {"key": "hummingbot", "product": "Hummingbot"}]
---

One trader wants the bot to check a signal when a candle closes. Another wants a pair of quotes to stay in the book. Those are two different assignments for [trading bots](../../pedia/a/automated_trading_bots.md). The second one needs a [market-making](../../pedia/m/market_making_algorithms.md) test that can replay the order in which trades arrive.

Choose the workflow by how a strategy reacts between closes. A signal such as closing above an average can be evaluated on completed candles. A two-sided quoting model needs to know whether an entry filled, how much inventory remains and whether the offer can be placed before the next market event.

| Workload | Start in Freqtrade | Start in Hummingbot |
| --- | --- | --- |
| Candle-driven entry and exit | Use an explicit timeframe, pin the strategy inputs, and run look-ahead checks before a dry-run. | Use the matching controller or script and verify how its event cadence relates to the strategy's candle clock. |
| Market-making trial | Define order refresh and inventory separately in the trial and check the assumptions of the candle simulator. | Start with a compatible controller. Document quote refresh, connector mode and allowed inventory. Replay an unmatched order and a reconnect. |
| Reviewing results | Compare the trade export with the candle signals and actual availability at the stop or target. | Review both the report and the raw fill log. Verify the resolution and fee input when using the Dashboard backtester. |

[Freqtrade backtest assumptions](https://www.freqtrade.io/en/stable/backtesting/#assumptions-made-by-backtesting) · [Freqtrade look-ahead analysis](https://www.freqtrade.io/en/latest/lookahead-analysis/) · [Hummingbot controllers](https://hummingbot.org/strategies/v2-strategies/controllers/) · [Dashboard backtest controls](https://hummingbot.org/dashboard/backtest/)

## Practical walkthroughs

### Freqtrade

Freqtrade is a self-hosted crypto bot whose strategies usually start from candles, pair lists and exit rules. Historical tests and dry runs cover different parts of the same workflow.

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** The backtest export, persistent trade records and dry-run logs provide several checkpoints before an exchange account is involved.

**Limitations.** The owner is responsible for the runtime and data. Candle assumptions leave queue position ambiguous, and every exchange still has its own order rules and precision.

**Try it.** Run one pair and a documented timeframe. Pick a trade close to a candle's high or low, compare the exported price with the assumed exit rule, and look for that decision in a later dry-run log. [Documentation](https://www.freqtrade.io/en/stable/backtesting/)

### Hummingbot

Hummingbot supplies connectors and strategy components for exchange-driven bots. Market making exposes its workflow clearly because the bot must maintain working orders, refresh quotes and track inventory together.

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** The connector and controller split helps isolate an inventory rule from exchange details. A quote log tells you which side moved and why.

**Limitations.** Connector capabilities vary by venue. A paper run can reveal state errors while saying little about queue priority, adverse selection or on-chain transaction delays.

**Try it.** Simulate a bid fill while an ask is still working. Follow the new inventory through the next refresh and check how the controller reprices, cancels or keeps that ask. [Documentation](https://hummingbot.org/strategies/v2-strategies/controllers/)

## Keep price paths separate from the chart

Two sequences can have the same open, high, low and close. The order in which two limits become executable is lost when those sequences are collapsed into candles. That ordering matters if the strategy must own an asset before offering to sell it. Finer history reduces ambiguity. The experiment still requires an explicit fill assumption.

## Ask what one candle can prove about two limit orders

Here the bot starts without a position and buys ten units at 99.90 USD. It may offer those units at 100.10 USD once the buy fills. Both sides pay 5 basis points. In A the low comes first and both orders fill. The result is 1 USD after fees. In B the high comes first, with the same OHLC. The sell was not yet active. The position ends at ten units and a marked result of 0.5005 USD at the 100 close.

C repeats A and only fills when a trade moves strictly beyond the price. Neither touch qualifies. D moves one cent through both limits and produces the same two fills as A. The test uses the limit price for each fill. Validate depth, queue position and latency separately when you have event data.

### Compare the log before increasing size

Use the same decision timestamp, active order ID, fill price, quantity and fee. If one run fills both sides on the same candle, check whether both orders were active in the required order and whether the input had enough temporal detail to establish it.

Record the remaining inventory after each change in the sequence. [Crypto bot frameworks by workflow](/en/articles/best-crypto-bot-frameworks-2026/) · [How market and limit orders behave in a fixture](/en/articles/market-vs-limit-orders-sandbox/).
