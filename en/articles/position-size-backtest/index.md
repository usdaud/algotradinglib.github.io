---
layout: editorial_article
lang: en
permalink: /en/articles/position-size-backtest/
title: "How position size changes backtest results"
description: "Replay the same synthetic trades with two fixed sizes and compare equity and drawdown."
author: gromo-zeka
topic: risk
editorial_order: 6
reviewed: "2026-12-03"
worked_example: {"title": "Fixed size and an equity-based size rule", "columns": ["Trade", "P&L per unit", "Risk-sized quantity", "Equity, 5 units", "Equity, 10 units", "Risk-sized equity"], "equation": "\\begin{gathered}q_t=\\left\\lfloor\\frac{0.03E_{t-1}}{d}\\right\\rfloor\\\\E_t=E_{t-1}+q_t p_t\\end{gathered}", "expression": "Risk-sized quantity = floor(3% × prior equity / stop distance). Equity adds quantity × per-unit P&L."}
---

The calculator says 2.7 lots and the broker accepts whole lots. That one constraint changes [position sizing](../../pedia/p/position_sizing.md) and the amount at risk. Check the order size you can actually send before using the result in [risk management](../../pedia/r/risk_management.md).

Use the same entries and exits to isolate position size. The example starts with 1,000 in equity and per-unit trade results of +4, −6, −3 and +7. It fixes the size for all four trades, with no additional fee or compounding in the illustration.

| Size | Equity path | Net result | Maximum drawdown |
| --- | --- | --- | --- |
| 5 units | 1,000 → 1,020 → 990 → 975 → 1,010 | +10 | 4.41% |
| 10 units | 1,000 → 1,040 → 980 → 950 → 1,020 | +20 | 8.65% |

The currency drawdown from peak to trough doubles, from 45 to 90. The percentage uses different peak balances, 1,020 and 1,040. The chart begins with the 5-unit path. Replace the input with the 10-unit path and compare.

{% include formula_chart.html id="equity-drawdown" inputs='{"equityPath":"1000\n1020\n990\n975\n1010","equityPoint":5}' %}

## Test size limits separately

A long history with proportional sizing compounds and can change the equity path at every trade. For a liquidity-sensitive test, recalculate spread and depth at the new size and enforce quantity steps, cash and exposure constraints. Compare final equity with drawdown and changes in rejected, partial or delayed executions. [Calculate maximum drawdown](/en/articles/maximum-drawdown-equity/) · [Execution costs on a shared notional](/en/articles/compare-exchange-trading-costs/).

## Add a risk budget and a whole-unit constraint

Replay the same four synthetic trades. The third rule allocates 3% of the equity known before each trade. The assumed stop distance costs six quote units for one unit of exposure, so divide the budget by six and round down. There are no other costs. Position size is based on the prior marked account value, available before the next outcome. For the first two trades the rule buys five units. After the loss the account is at 990, and its available risk of 29.70 buys four units of permitted exposure.

{% include editorial_example.html %}

### Compare the recovery and the worst decline

The adaptive path ends at 1,006 with 4.12% maximum drawdown. Five fixed units end at 1,010 with 4.41%, and ten end at 1,020 with 8.65%. The smaller adaptive position reduces the loss on the third trade and earns less on the fourth. Compare paths and final outcomes to see both effects of the size change.

This input assumes the stop distance describes per-unit risk for sizing. It does not cap real execution losses. When adapting the calculation, account for contract multipliers, fractional lot steps and potential gaps through the stop.

## A $100 risk budget can produce two valid sizes

Suppose a hypothetical $10,000 account budgets 1% for an idea. An entry at 50 and a modeled stop at 48 give two dollars of price risk per unit. The simplest size is 50 units. If expected round-trip costs are $0.20 per unit, dividing 100 by 2.20 yields 45 whole units. A separate cap of $2,000 notional would allow only 40. The final size follows the most restrictive applicable constraint.

Now add a gap through the stop. If the first available exit is 46, the realized price loss on 40 units is $160 before costs, even though the planned price risk was $80. Carry the agreed stop price and actual modeled exit price into each trade record. Inspect realized loss distributions beside the planned risk budgets.

### Revisit a cluster of correlated trades

Size three separate positions with similar drivers and arrange a day when all three move against the account. Each may satisfy its individual cap while the combined risk is too concentrated for the strategy's rule. A useful test records each instrument's lot step, currency, maximum exposure and outstanding order reservations. Recalculate available buying power when a pending order is cancelled or partially fills.

Compare fixed-unit and variable sizing using the same signals and fills. The fixed policy makes the contribution of the signal easier to see. A volatility-based size can even out typical losses and lower participation during large moves. Review the periods where sizes differ most before attributing a better equity line to the signal itself.

## Freeze the size when the decision is made

A signal formed at the close has access to yesterday's and today's finished information. If your simulation calculates quantity with tomorrow's open, the size sneaks future prices into the decision unless the strategy really waits for that quote. Write down the decision time, available capital and assumed entry reference. After the open, a venue-side sizing rule may need to reject or reduce an order when available cash has changed.

Add one instrument with a contract multiplier and one with fractional lots. Use the tick's cash value for the contract and the declared lot precision for the fractional position. A per-unit stop distance and a per-contract cash risk are different inputs. Verify the first two quantities from the ledger before comparing results.
