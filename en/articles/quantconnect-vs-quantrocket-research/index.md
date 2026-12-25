---
layout: "editorial_article"
lang: "en"
permalink: "/en/articles/quantconnect-vs-quantrocket-research/"
title: "Equity research with QuantConnect, QuantRocket, and StockSharp"
description: "Compare LEAN, Moonshot, and StockSharp historical replay, then reproduce survivorship bias on a fixed portfolio."
author: "gromo-zeka"
topic: "software"
editorial_order: 12
reviewed: "2026-12-03"
software_screens: [{"key": "quantconnect", "product": "QuantConnect", "index": 1}, {"key": "quantrocket", "product": "QuantRocket / Moonshot"}, {"key": "stocksharp_api", "product": "StockSharp API", "index": 1}]
---

A delisted stock is missing from today’s symbol search, even though the portfolio held it on the day it fell. That is how [survivorship bias](../../pedia/s/survivorship_bias.md) can change a research result. Record when each historical list was available to avoid giving your strategy [future information](../../pedia/l/look-ahead_bias.md).

An equity research platform must show which instruments and fields were available when the strategy made its decision. QuantConnect offers LEAN's event-based workflow and a research environment. QuantRocket's Moonshot uses a vectorized, pandas-based model for cross-sectional research. StockSharp API replays stored market data through `HistoryEmulationConnector`. All three workflows need dated universe membership and a consistent corporate-action policy.

| Research step | QuantConnect / LEAN | QuantRocket / Moonshot | StockSharp API |
| --- | --- | --- | --- |
| Choose the universe | Define a daily universe or import dated membership. Record when the universe callback sees current inputs. | Select the securities and database for the price matrix. Keep a dated eligibility mask alongside the factors. | Load daily membership as a separate dataset. Map stable vendor IDs to `SecurityId` and update eligibility when the membership data becomes available. |
| Normalize prices | Choose the equity normalization mode and verify splits and cash dividends in a test window. | Document the database adjustment policy and how factor values join to security identifiers on each date. | Record the adjustment policy for imported prices. Verify how splits and cash dividends affect portfolio returns. |
| Execute the same signal | Log the event time and first permitted fill. Check that sizing uses the expected portfolio state. | Align factor calculation and trade weights with timestamps. Test explicitly that a target position only earns returns after it can be entered. | Replay the same period through `HistoryEmulationConnector`. Check the signal time, the first allowed fill and the change in position. |

[QuantConnect universe settings](https://www.quantconnect.com/docs/v2/writing-algorithms/universes/settings) · [QuantConnect fundamental universes](https://www.quantconnect.com/docs/v2/writing-algorithms/universes/equity/fundamental-universes) · [QuantRocket Moonshot workflow](https://www.quantrocket.com/docs/#moonshot) · [StockSharp historical testing](https://doc.stocksharp.com/en/topics/api/testing/historical_data)

## Practical walkthroughs

### QuantConnect

QuantConnect gives a LEAN research project a browser-based workflow for writing strategies and inspecting backtests. Open a result and trace a change in equity back to the corresponding orders.

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** Keeping orders, logs and the equity curve together makes one suspect fill easier to explain. A saved project also gives colleagues a common starting point for a review.

**Limitations.** Reproducing a result depends on recording the data entitlement, universe, normalization and brokerage model. A cloud backtest and a local run need the same inputs.

**Try it.** Pick a stock that split during your sample. Compare position size and cash immediately before and after the event, then confirm the fill and fee assumptions in the order record. [Documentation](https://www.quantconnect.com/docs/v2/cloud-platform/backtesting/results)

### QuantRocket / Moonshot

Moonshot uses pandas-shaped price and signal data in QuantRocket. Inspect the date and security axes before converting signals into target weights.

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** Matrix calculations make it easy to compare the same factor across a sizable stock universe and locate the first date when an eligibility filter changed holdings.

**Limitations.** The joins, adjustment policy and decision clock are part of the research. A current symbol list can quietly filter the past, and weight timing must be checked against the price timestamps.

**Try it.** Build a three-stock universe with one constituent leaving on day three. Keep its previous loss in the result and export the weight row for the date when the selection changes. [Documentation](https://www.quantrocket.com/docs/#moonshot)

### StockSharp API

A C# application can read locally stored equity bars through StockSharp API. In this replay we load eight synthetic bars for A, B and C and apply a separate eligibility list for each session.

{% assign product_screenshot = page.editorial_screenshots[2] %}
{% include software_screenshot.html screenshot=product_screenshot %}

**Strengths.** You can inspect each stored bar and reproduce the inputs used on the day a stock left the universe.

**Limitations.** Your research code still needs the date each stock was eligible and a policy for splits, dividends and removals.

**Try it.** Keep B in the D2 calculation so its −28% return is included, then remove it from D3. The right-hand column uses only A and C on every date. [Storage documentation](https://doc.stocksharp.com/en/topics/api/market_data_storage/api)

## Check a delisting day before comparing speed

A file of delisting dates can tell you when to look for a final valuation. You still need the old price record and the portfolio's dated membership list. See [which historical stock data files provide prices and corporate actions](/en/articles/historical-stock-data-sources/).

Take three symbols and record their eligibility at the beginning of each period. Retain the final return of any removed stock if it is held at the start of that period. Save row counts, a stable instrument identifier, eligibility timestamps and the treatment of a missing last price before scaling. Comparing today's surviving symbols against the original historical universe measures an input selection difference.

## Rebalance two universes on the same synthetic dates

The three synthetic sessions start equally weighted across available symbols each day. A, B and C begin in the historical universe. B returns −28% on D2 and is absent at the start of D3. The retrospective version uses only A and C from the beginning. On D2, the historical portfolio loses 8.3333%, while the survivor portfolio gains 1.5%. After compounding, the totals are −7.5756% and +2.5074%. The fixture omits fees and uses simple daily returns.

### Match the first differing row across reports

Print the security set, factors and expected order for the first differing date. Check whether any run used information published after the decision. If the last price or delisting cash flow is missing, record the exact data policy and reconcile it independently.

Keep point-in-time eligibility separate from current security status in future sweeps. [Look-ahead bias acceptance checks](/en/articles/detect-look-ahead-bias/) · [Split training and testing periods in order](/en/articles/walk-forward-testing/).
