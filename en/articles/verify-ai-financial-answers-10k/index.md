---
layout: editorial_article
lang: en
permalink: /en/articles/verify-ai-financial-answers-10k/
title: How to fact-check AI answers against a 10-K
description: "Check an AI answer against Microsoft’s 10-K. Trace two cash flow figures to page 53 and catch sign, fiscal year and unit errors with a short Python test."
author: gromo-zeka
topic: market-data
editorial_order: 7
reviewed: "2026-12-15"
editorial_thumbnail: /assets/images/editorial-thumbnails/data-quality.webp
---

Imagine an AI summary tells you that Microsoft's free cash flow increased about 34% in fiscal 2026. A quick search turns up a real cash-flow number that increased by about that much. The verification starts with a more precise question. **Which cash flow is the claim about?**

Use one annual filing, copy the exact line items and redo the calculation. Microsoft's report makes a good test because the same page supports two cash-flow calculations that moved in opposite directions.

## Open the filing that covers the claim

In SEC EDGAR, Microsoft Corporation has CIK `0000789019`. Open the Form 10-K for the fiscal year ended June 30, 2026, filed July 29, 2026. Its accession is `0001193125-26-323660`. Store the period end and filing date in separate fields. The date at the top of a column answers *what period the figures cover*. The filing date answers *when this particular document was filed*. See [Microsoft's SEC filing detail](https://www.sec.gov/Archives/edgar/data/789019/000119312526323660/0001193125-26-323660-index.htm) and [fiscal year](../../pedia/f/fiscal_year_%28fy%29.md).

Open the full filing, find **Part II, Item 8**, and select **Cash Flows Statements** in the Index to Financial Statements. It points to printed page **53**. Check the header above the numbers. It shows years ended June 30 and figures in millions. The columns for 2026 and 2025 are full fiscal years, with the same month and day at each year-end. Page 53 contains both the operating total and the investing line that we will use. See [Microsoft's Form 10-K on EDGAR](https://www.sec.gov/Archives/edgar/data/789019/000119312526323660/msft-20260630.htm), [the SEC's 10-K reading guide](https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins/how-read) and [cash flow statement](../../pedia/c/cash_flow_statement.md).

## Copy the figures with their signs and units

| Line on page 53, USD millions | FY 2026 | FY 2025 |
| --- | ---: | ---: |
| Net cash from operations | 182,935 | 136,162 |
| Additions to property and equipment | (115,948) | (64,551) |

The parentheses denote cash outflows in the investing section. Save the original display and the signed values. The first 2026 figure corresponds to **$182.935 billion**, so $182.935 million would be off by a factor of 1,000. If you also use SEC XBRL data, check the tag, unit, duration and filing accession against the statement. A raw fact in dollars and a printed value in millions require a scale conversion before comparison. The SEC explains how its API groups facts by unit and how calendar frames are assembled. [SEC EDGAR API documentation](https://www.sec.gov/search-filings/edgar-application-programming-interfaces)

## Recalculate each answer

**Operating cash flow increased 34.35%.** The calculation from the statement is `(182935 / 136162 − 1) × 100`. The inputs are from the same line and use the same units. Keep the unrounded values through the division. [Operating cash flow](../../pedia/o/operating_cash_flow_%28ocf%29.md)

**Cash flow after cash additions to property and equipment decreased 6.46%.** For this check, define free cash flow as operating cash flow minus the positive amount spent on those additions. If you store the signed numbers exactly as shown in the investing section, add the negative entry once. The result is `182935 − 115948 = 66987` million USD in fiscal 2026 and `136162 − 64551 = 71611` million USD in fiscal 2025. Using those figures in the same growth calculation gives **−6.46%**.

The reported operating cash flow and the derived free cash flow go in separate fields. Include the formula next to the derived number so a reader can reproduce it and compare definitions. SEC staff guidance describes several implications of using free cash flow and calls for stating how it was calculated. [Free cash flow](../../pedia/f/free_cash_flow_%28fcf%29.md) · [SEC guidance on non-GAAP measures, Question 102.07](https://www.sec.gov/rules-regulations/staff-guidance/corporation-finance-interpretations/non-gaap-financial-measures)

## Why the right filing can still give you $298.883 billion

Give the model two jobs in separate passes. First, ask for a transcription of the two rows, including the parentheses. Check the extraction against page 53. Then hand the verified inputs to a calculator. This makes it possible to spot a bad calculation even when every citation points to the right page.

Suppose the model stores the outflow as `-115948` and then subtracts it. The result is `182935 − (−115948) = 298883` million dollars. In effect, spending on equipment *increased* the cash left over. A quick check catches this. With a cash outflow for equipment, the result must be below operating cash flow. A subtler error slips past that test. Using the 2025 outflow with 2026 operations produces a plausible-looking `118384` million.

This Python example expects two rows copied from the **same filing**, each with a start and end date, a unit and a signed amount. A positive expenditure in a data feed may be perfectly valid under that feed's convention. Check the field definition before converting it to the signed convention used here.

```python
def cash_after_ppe(operations, additions):
    # Both rows come from one verified cash flow statement.
    period, units, cash = operations
    ppe_period, ppe_units, ppe = additions
    if not period or period != ppe_period:
        raise ValueError("Check the two reporting periods")
    if units != "USD millions" or ppe_units != units:
        raise ValueError("Check currency and scale")
    if cash is None or ppe is None:
        return None
    if ppe > 0:
        raise ValueError("Expected a signed outflow")
    return cash + ppe


fy26 = ("2025-07-01", "2026-06-30")
fy25 = ("2024-07-01", "2025-06-30")
ops26 = (fy26, "USD millions", 182935)
ppe26 = (fy26, "USD millions", -115948)
ops25 = (fy25, "USD millions", 136162)
ppe25 = (fy25, "USD millions", -64551)

assert cash_after_ppe(ops26, ppe26) == 66987
assert cash_after_ppe(ops25, ppe25) == 71611
print(cash_after_ppe(ops26, ppe26))
```

Try `cash_after_ppe(ops26, ppe25)`. It stops before mixing years. Replace `-115948` with `None` and the result is unknown. A zero would have silently turned all $182.935 billion of operating cash flow into free cash flow. The code can check whether inputs agree. Only a look at the filing can tell you whether the model chose the right two rows in the first place.

## Ask the model for evidence you can inspect

Provide the document or link, specify the company and fiscal years, and ask for the raw figures separately from the conclusion. The following prompt works with other filings too.

> Check the claim using this filing. For each number, provide the filing URL and accession, the item and printed page, the exact row label and the column period. Preserve the display units and the sign. Put any calculation on its own line with the inputs and formula. Mark missing evidence explicitly.

Open every cited location and compare the extracted values with the table. Mark each component of the answer separately. An answer can have the correct amount and fail on the period, sign or definition. With the Microsoft example, the evidence supports an increase for operating cash flow and a decrease for the free cash flow calculation defined above.

For historical research, record when the source became available as well as which period it describes. A model can silently use an annual report published after the date you are simulating. Keep the exact accession, publication timestamp where verified, and the decision cutoff so you can repeat the check. See [look-ahead bias](../../pedia/l/look-ahead_bias.md). To compare candidate models on the same extraction task, see [AI models for trading and finance](/en/articles/best-ai-models-for-trading-and-finance/).
