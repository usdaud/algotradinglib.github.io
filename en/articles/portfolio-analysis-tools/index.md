---
layout: editorial_article
lang: en
permalink: /en/articles/portfolio-analysis-tools/
title: "Portfolio analysis tools for traders who need to reconcile P&L"
description: "Compare cTrader, QuantConnect and Tradervue on real screens. Check margin, cash and a trade that breaks even in euros but loses in dollars."
author: gromo-zeka
topic: software
editorial_order: 18
reviewed: "2026-12-19"
editorial_thumbnail: /assets/images/editorial-thumbnails/risk-metrics.webp
software_screens: [{"key": "ctrader", "index": 1, "product": "cTrader · Trade Watch"}, {"key": "quantconnect_live", "product": "QuantConnect · Live results"}, {"key": "tradervue", "product": "Tradervue"}]
---

You close half a position for a €100 gain and the rest for a €100 loss. Your spreadsheet says you broke even. The journal shows a loss of five dollars. Before you spend the afternoon hunting for a missing commission, check which exchange rate you used for each exit.

The right tool for [portfolio analysis](../../pedia/p/portfolio_analysis.md) depends on where the numbers first disagree. Start with **cTrader Trade Watch** to explain the equity on an open trading account, **QuantConnect** to trace the positions and cash a live algorithm sees, or **Tradervue** to rebuild a trade from its fills. A journal can be correct down to the cent while telling you very little about how much margin is available right now.

We worked through the vendors’ published screens and documentation, checked the arithmetic where the inputs are visible and used separate examples where the screenshots leave a question open. The screens show different accounts. We did not connect a private brokerage account or place orders. The comparison covers trading accounts and strategy reports. If you need a consolidated return across a pension, savings and several brokers, first check whether your tool can account for transfers, dividends and external cash flows across all of them.

## cTrader can explain a €555.40 difference in three lines

Look at the bottom of the screen before you look at the trades. The two large numbers on the left are **Balance €62,233.13** and **Equity €62,788.53**. What would you need to export to explain the gap?

{% assign product_screenshot = page.editorial_screenshots[0] %}
{% include software_screenshot.html screenshot=product_screenshot %}

In this case, nothing. All the evidence is on the Positions tab. The three buys are still open. Follow the **Net €** column down the right side.

- GERMANY 40 contributes €253.18.
- US TECH 100 contributes €127.65.
- XAUUSD contributes €174.57.

Together they make **€555.40**, exactly the value in **Unr. Net**. Add it to the balance and you get the displayed equity. Subtract the €6,253.52 of used [margin](../../pedia/m/margin.md) from that equity and you get **€56,535.01** of free margin. You have accounted for all five amounts in the footer. The [cTrader glossary](https://help.ctrader.com/knowledge-base/glossary/trading/) defines free margin in terms of opening trades and absorbing losses. For an actual withdrawal, check the broker’s available withdrawal amount separately.

XAUUSD is the easy place to go wrong. USD is part of the symbol, but the result in that column is already in euros. Converting €174.57 a second time will spoil a reconciliation that worked. In [Trade Watch for Windows](https://help.ctrader.com/ctrader/interface/trade-watch/) you can expand the balance bar and switch between the account currency and an indicative USD display. Read the label again before taking a second screenshot. The displayed creation times on this particular screen are UTC+3. Keep that offset if you later compare the positions with a log in UTC.

### What changes when you close a position?

Suppose the gold position closes for exactly the €174.57 shown. Assume all costs are already included and the other marks stand still. Balance would rise to **€62,407.70**. The remaining open results would add up to **€380.83**. Add them and you still have **€62,788.53** of equity. A rise in balance here simply moves a result from open to closed.

In a real statement the exit might fill at another price, and final fees may differ from the screen estimate. Open [History](https://help.ctrader.com/ctrader/trading/history/), select the date range and match the deal by time and quantity. Compare gross, commission, swap and net in the same currency. Account for the sign of each charge before trying to subtract it again. The Statement command offers HTML or XLSX, and the statement page can save CSV. Check whether each exported row represents a closing deal or an individual execution before feeding it to a journal.

Trade Watch is most useful when you already have the account in cTrader. Its [market coverage](https://help.ctrader.com/trading-with-ctrader/markets/) depends on the broker’s FX and CFD offering. An index name on that screen is insufficient to identify the exact contract at a second broker. Check the symbol specification and size per lot before aggregating exposure. The screen shows three one-lot positions. The order and deal history will tell you how many separate executions built them.

## QuantConnect shows what the algorithm is carrying

A live strategy restarts with a position you expected to be flat. The first question is whether the holding exists at the brokerage. The second is whether the strategy remembers why it owns it. A match on the first question can still leave you with a problem on the second.

{% assign product_screenshot = page.editorial_screenshots[1] %}
{% include software_screenshot.html screenshot=product_screenshot %}

On this [live results page](https://www.quantconnect.com/docs/v2/cloud-platform/live-trading/results), the best starting point is the row of tabs below the chart. Look up the symbol in **Holdings**, find the most recent order and its status in **Orders**, then use **Logs** to see how the algorithm reacted if it recorded that decision. The chart selector lets you compare the timing of a drawdown with exposure. A fall in equity on its own cannot tell you whether the position belonged to the latest deployment.

When you start [live trading with a brokerage](https://www.quantconnect.com/docs/v2/writing-algorithms/live-trading/key-concepts), the portfolio can arrive with positions and open orders. Your own strategy variables, such as a flag recording whether the first exit has fired, need a separate way to recover. Before interpreting the report, write down the broker position, the unfilled quantity on outstanding orders and the quantity the strategy expects. If you hold 100 shares and have a live sell order for 40, a pending exit and a completed exit produce different portfolios even if your strategy has already logged the decision to sell.

Check the [brokerage integration](https://www.quantconnect.com/docs/v2/cloud-platform/live-trading/brokerages) against the actual holdings. For example, QuantConnect lists US equities and futures for Interactive Brokers, and US equities, equity options and crypto for Alpaca. An unsupported position already sitting in a live account can stop the algorithm. Product availability and account permissions still depend on the brokerage.

### The tempting USD 166,605.69 subtraction

The screen displays **Equity 1,095,135.69** and **Holdings 928,530.00** in dollars. The difference is 166,605.69. Is that the cash you can withdraw? The two totals alone cannot answer it. QuantConnect’s Holdings figure adds market values in absolute terms, so a short contributes positively to that total.

Consider a separate, simplified stock account. Its cash ledger shows USD 7,000, including the proceeds of a short sale. It holds a USD 5,000 long and a short currently worth USD 2,000. Ignore costs and interest.

- Equity is 7,000 + 5,000 − 2,000 = **10,000**.
- Gross holdings are 5,000 + 2,000 = **7,000**.
- Subtracting holdings from equity produces **3,000**. The cash ledger still says **7,000**.

Now open the [LEAN cashbook documentation](https://www.quantconnect.com/docs/v2/writing-algorithms/portfolio/cashbook). For each currency, compare `Amount` in its original units with `ValueInAccountCurrency` in the reporting currency. Keep `CashBook` and `UnsettledCashBook` separate. A pending [settlement](../../pedia/s/settlement.md) can explain why cash appears in a portfolio valuation before it is available to spend. The broker supplies the withdrawal figure.

There is also a clock to reconcile. The [live portfolio state API](https://www.quantconnect.com/docs/v2/cloud-platform/api-reference/live-management/read-live-algorithm/portfolio-state) takes a snapshot about every ten minutes. If a fill just arrived, save its execution time and compare the next snapshot with the broker’s position at that cutoff. A current dashboard and a slightly older API response can both be accurate.

## Tradervue can explain the five missing dollars

Return to the two exits. Suppose the trade settles in euros, the journal reports in USD and there are no fees. The first exit realizes **+€100** when one euro buys USD 1.10. The next realizes **−€100** at USD 1.15 per euro. The first adds USD 110 to the report. The second takes away USD 115. **The reported loss is USD 5.**

Translating the final euro sum at the last exchange rate gives zero. That calculation answers a different question about the net euro amount. It loses the timing of the two realized results. This example describes the report’s translation method. It assumes no actual foreign exchange trades in the cash account.

Tradervue’s [swing trade documentation](https://help.tradervue.com/article/3437-swing-trades) explains how it uses FIFO for partial closures and converts realized P&L at each realization in its USD example. A trade can still be marked open after an exit has contributed to a day’s results. Check the [base currency and reporting mode](https://help.tradervue.com/article/3425-pl-reporting-modes) before comparing periods. A switch to tick reporting also restricts the report to futures, which can quietly change the set of trades you are comparing.

{% assign product_screenshot = page.editorial_screenshots[2] %}
{% include software_screenshot.html screenshot=product_screenshot %}

The highlighted fields on this screen are **commission estimates** per share or contract. They matter when the source omits charges. They do not establish which fee a particular fill paid. Tradervue documents [commission tracking and net P&L](https://help.tradervue.com/article/3417-tracking-commissions-and-fees) as Gold features. Check one transaction with an actual broker fee and one where the fee is missing before relying on an aggregate net result.

### What to import first

Start with one position you can reconstruct. If you use the [generic CSV format](https://help.tradervue.com/article/3429-generic-import-format), give each execution its own row and keep the original file. A useful header is `Date,Time,Symbol,Quantity,Price,Side`. Select the execution time zone at import. A futures contract needs an expiry, a currency pair needs its correct symbol, and options require the contract details. Check instrument support before converting a statement. A row summarizing a closed CFD trade may contain neither the entry fill nor enough information to identify the contract in a different system.

For an import with fee fields, a positive `Commission` denotes a charge and a negative amount a credit. A broker file that stores an expense as −2.00 needs a sign check. If a charge of 2 becomes a rebate of 2, the net result is overstated by **4**. That is a useful clue when the discrepancy is exactly twice the commission.

Once that one trade balances, expand the period. Our [trading journal comparison](/en/articles/best-trading-journal-software-2026/) follows four executions into one trade and checks what happens after a second import.

## Which screen should you keep open?

If the discrepancy disappears when you add open P&L to balance, the fastest answer was in Trade Watch. If the broker and an algorithm disagree on quantity, bring up Holdings and Orders together and match their timestamps. If quantities agree but the daily result differs, inspect the journal’s dates, fee signs and conversion rates.

Keep the smallest piece of evidence that explains the difference. For the cTrader account above that is one screenshot. For the five-dollar loss it is two exit timestamps and two exchange rates. Those are the first records to ask for when you evaluate a new tool with your own trades.
