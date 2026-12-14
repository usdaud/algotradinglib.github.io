# Return on Average Capital Employed (ROACE)

ROACE means **return on average capital employed**. It measures the profit a business earned during a period per dollar of capital tied up in its operations, averaged over that period. An annual ROACE of 14.12% means about 14 cents of profit for each dollar of average capital. The definition of profit matters when you compare companies.

## ROACE formula and calculator

A common starting point is to divide [earnings before interest and taxes](../e/earnings_before_interest_and_taxes_%28ebit%29.md) by average [capital employed](../c/capital_employed.md). To estimate the average, add the opening and closing balances and divide by two. Express the result as a percentage.

Suppose a manufacturer earns $120 million of EBIT in a year. It starts with $800 million of capital employed and ends with $900 million. Enter all three amounts in millions. `P` is the year's profit, `C_0` is opening capital and `C_1` is closing capital.

<!-- formula-inputs: {"inputs":{"P":120,"C_0":800,"C_1":900},"result_format":"percent"} -->

\[ \mathrm{ROACE} = \frac{P}{(C_0+C_1)/2} \]

The average is $850 million. Dividing $120 million by $850 million gives **14.12%**. Change `C_1` to **1200** and leave profit alone. Average capital rises to $1 billion and the return falls to **12%**. The company earned just as much money, but it needed more capital per dollar of profit under this measure.

For a simple balance-sheet calculation at each date, take total assets less [current liabilities](../c/current_liabilities.md). The same amount equals equity plus non-current liabilities. Keep the definition and currency consistent across dates. [ACCA's guide to financial ratios](https://www.accaglobal.com/gb/en/student/exam-support-resources/fundamentals-exams-study-resources/f2/technical-articles/ratio-analysis.html)

## ROACE vs. ROCE

The word *average* tells you how to read the denominator. A [return on capital employed](../r/return_on_capital_employed_%28roce%29.md) calculation using the first example's **closing** balance gives $120 million divided by $900 million, or **13.33%**. Using the average gives 14.12%. Both calculations use the same profit. If a data provider already averages capital for its ROCE figure, check the numerator and the dates before assuming the two ratios differ.

### When did the new equipment enter service?

In the second example, assume capital stayed at $800 million for ten months and rose to $1.2 billion for only the last two months. The two endpoints give equal weight to each balance. A monthly average gives the larger amount only two months of weight.

- Average of the opening and closing balances — $1 billion, giving 12%.
- Average of the twelve monthly balances — (10 × 800 + 2 × 1,200) ÷ 12, or about $866.67 million, giving **13.85%**.

For a business with a large acquisition or a seasonal build-up in [working capital](../w/working_capital_%28nwc%29.md), look for monthly or quarterly balances. A zero average makes the ratio undefined. If capital crosses zero, examine the underlying balances before interpreting the sign or size of the percentage.

## How to reproduce Shell's reported ROACE

ForFarmers defines ROACE using underlying EBIT for the last twelve months and average capital over the same period in its [first-half 2026 results](https://www.forfarmersgroup.eu/en/results/forfarmers-results-for-the-first-half-of-2026). Shell uses different adjustments. To check Shell's figure for the four quarters ending in September 2026, open **Reference D, pages 40–41** of its [third-quarter report filed with the SEC](https://www.sec.gov/Archives/edgar/data/1306965/000162828026068044/quarterlyexhibit992-q32026.htm). The figures below are in millions of US dollars.

1. **Find the capital base.** Shell adds current debt, non-current debt and total equity, then subtracts cash and cash equivalents. Its published opening and closing amounts are 218,745 and 239,163. Their average is **228,954**.
2. **Reconcile the earnings.** Start with 30,874 of adjusted earnings including [non-controlling interest](../n/non-controlling_interest.md) after the stated exclusions. Add 2,877 of after-tax interest expense and subtract 756 of after-tax interest income on cash and cash equivalents. That gives **32,995**.
3. **Check the rounding.** Divide 32,995 by 228,954. The result is 14.41%, which Shell reports as **14.4%**. To reproduce it above, enter `32995`, `218745` and `239163` in that order.

The column is headed Q3, but the earnings cover four quarters. Using only third-quarter profit would pair three months of earnings with a full year's capital base. When comparing another company, first match the profit measure, treatment of cash and averaging period.
