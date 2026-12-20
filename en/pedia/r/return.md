# Return

**Return** measures the gain or loss over a given period as a share of the money invested. A total return includes both price changes and income.

A £25 gain on £100 is a 25% return. The same £25 on £1,000 is 2.5%.

In a brokerage statement, three numbers can look like the answer. The change in the security's price leaves out cash distributions. The change in the account balance includes your own transfers. A performance report should say which of these it has adjusted for, over what dates and in which currency.

## When a 20% price rise earns 25%

A share bought for £100 is worth £120 a year later. It also paid a £5 [dividend](../d/dividend.md), which you kept in cash. With no fees, taxes or further purchases, the price return is 20%. The [total return](../t/total_return.md) is 25%.

For a position with no outside contributions or withdrawals, let \(V_0\) be its positive starting value, \(V_1\) its ending value and \(D\) the income you received separately. The [holding period return](../h/holding_period_return.md) in decimal form is

<!-- formula-chart: holding-period-return -->
\[ R = \frac{V_1 - V_0 + D}{V_0} \]

The result is 0.25, displayed as 25%. Try changing **Income received** from 5 to 0 in the calculator. The price line stays put and the two return measures meet.

{% include formula_chart.html id="holding-period-return" %}

Now look at the same investment from the account's point of view. If the closing balance already contains the £120 share and £5 cash, enter 125 as the ending value and 0 as separate income. Total return stays at 25%. Entering 125 and another 5 would produce 30% by counting the dividend twice. With this choice of inputs, the first line tracks the change in the whole balance. To isolate the share price, use 120 and 5.

The same issue arises with [reinvested distributions](../r/reinvestment.md). If the final valuation includes the additional shares, their value already reflects the purchase with the dividend. Check how a data vendor adjusted its prices before adding a cash dividend to a backtest.

## What changes over two years?

Keep the original £100, £120 and £5 and set **Elapsed years** to 2. The total gain is still 25%. The constant annual rate that turns £100 into £125 in two years is about **11.80%**. The first year's growth becomes part of the second year's starting capital.

<!-- formula-chart: holding-period-return -->
\[ R_{\mathrm{annual}} = (1 + R)^{1/n} - 1 \]

Here \(n\) is the number of years, and the calculation treats any separate cash income as held without interest until the end. This [compound annual growth rate](../c/compound_annual_growth_rate_%28cagr%29.md) describes the two endpoints. It cannot tell you whether the investment suffered a [drawdown](../d/drawdown.md) along the way.

[FINRA’s guide to evaluating performance](https://www.finra.org/investors/investing/investing-basics/evaluating-performance) covers income, time and costs. For a net figure include buying costs in the initial outlay and subtract selling costs from the proceeds. If a statement already reflects the charges, deducting them again understates the result.

## Why an account can grow by £89 while the investor loses £11

Start with £100. The investments rise to £110. You deposit another £100 and the account now holds £210. It then loses 10% and ends at £189. The closing balance is £89 above the opening balance, yet you put in £200 and have **£11 less than you contributed**.

To measure the strategy, split the record at the deposit. The first period earned 10% on £100. The second lost 10% on £210. Link the two growth factors to get the [time-weighted return](../t/time-weighted_portfolio_return.md).

<!-- formula-chart: portfolio-time-weighted-return -->
\[ R_{\mathrm{TWR}} = (1 + 0.10)(1 - 0.10) - 1 = -0.01 \]

Each row below records the balance **after** a transfer followed by the amount transferred. The first row, `210 100`, tells the calculator that just before the deposit the investments were worth £110. The second, `189 0`, reports no further transfer.

{% include formula_chart.html id="portfolio-time-weighted-return" inputs='{"returnStartValue":100,"returnValuations":"210 100\n189 0","returnSubperiod":2}' %}

Replace the two rows with `110 0` and `99 0`. The strategy still returned **−1%**, but the cash loss falls to £1. Without the deposit, much less money was exposed to the decline. The [GIPS handbook, section 2](https://www.gipsstandards.org/standards/gips-standards-for-firms/gips-standards-handbook-for-firms/) describes how to value a portfolio around external cash flows and link subperiod returns.

A [money-weighted return](../m/money-weighted_rate_of_return.md) answers the investor's question about the rate earned on the amounts committed at different times. That calculation needs the timing of the cash flows. Dividing the £11 loss by £200 ignores when the second £100 arrived.

## Reading a performance comparison

Compare the same dates, currency, fees and treatment of income. If a strategy earned 10% and its [benchmark](../b/benchmark.md) earned 8%, the arithmetic lead was **2 percentage points**. Relative to the benchmark’s ending wealth, the lead was about **1.85%** because £110 divided by £108 is about 1.0185.

Neither figure shows how variable the daily returns were. The [daily and weekly Sharpe comparison](/en/articles/sharpe-ratio-sampling-interval/) uses the same opening and closing values for both calculations and shows why the risk-adjusted result can change.
