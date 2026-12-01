# Book Value of Equity Per Share (BVPS)

## Introduction

[Book Value](../b/book_value.md) of [Equity](../e/equity.md) Per Share (BVPS) is a key financial metric that investors use to gauge the inherent [value](../v/value.md) of a company's stock. Essentially, BVPS measures the amount of [equity](../e/equity.md) available to common shareholders divided by the number of outstanding [shares](../s/shares.md). It represents the minimum [value](../v/value.md) of a company's [equity](../e/equity.md) and serves as a useful comparison with the [market value](../m/market_value.md) of the stock. Let's delve deeper into the intricacy of this metric, its calculation, significance, and the role it plays in algotrading strategies.

## What is Book Value of Equity Per Share (BVPS)?

BVPS is calculated by dividing the total [book value](../b/book_value.md) of [equity](../e/equity.md) by the number of outstanding [shares](../s/shares.md). The [book value](../b/book_value.md) of [equity](../e/equity.md), often referred to as 'shareholders' [equity](../e/equity.md),' is the net [asset](../a/asset.md) [value](../v/value.md) of a company abstracted from its liabilities. In simple terms:

<!-- formula-chart: book-equity-per-share -->

\[ \mathrm{BVPS}=\frac{E_{\mathrm{parent}}-E_{\mathrm{preferred}}}{N_{\mathrm{common}}} \]

## Importance of BVPS

BVPS holds significance for several reasons:

1. **[Valuation](../v/valuation.md) [Benchmark](../b/benchmark.md)**: It provides a [baseline](../b/baseline.md) measure for valuing a company's stock. If the BVPS is higher than the current [market price](../m/market_price.md) per share, the stock may be [undervalued](../u/undervalued.md), and vice versa.
2. **[Financial Health](../f/financial_health.md) [Indicator](../i/indicator.md)**: It offers insight into a company’s [financial health](../f/financial_health.md), indicating how much [capital](../c/capital.md) shareholders would theoretically receive if the company were liquidated.
3. **Investment Screening**: BVPS is often used in screening [stocks](../s/stock.md) for [value](../v/value.md)-[investing](../i/investing.md) strategies, particularly in [algorithmic trading](../a/accountability.md) models.

## Calculating BVPS

Use equity attributable to the parent company's shareholders on the reporting date. Subtract preferred equity to obtain common equity. \(N_{\mathrm{common}}\) is common shares outstanding on that date, excluding treasury shares. The example uses USD millions for equity and millions of shares.

<!-- formula-chart: book-equity-per-share -->

\[ \mathrm{BVPS}=(500-50)/20=22.50 \]

{% include formula_chart.html id="book-equity-per-share" %}

## Factors Affecting BVPS

Several factors can influence BVPS, including:

- **[Asset](../a/asset.md) [Depreciation](../d/depreciation.md)**: Decreases the [book value](../b/book_value.md) of assets, and, consequently, the BVPS, as [asset](../a/asset.md) values diminish over time.
- **Liabilities**: Increases in liabilities reduce shareholders' [equity](../e/equity.md), potentially lowering BVPS.
- **[Share Buybacks](../s/share_buybacks.md)**: Reducing the number of outstanding [shares](../s/shares.md) increases BVPS.
- **[Retained Earnings](../r/retained_earnings.md)**: Profitable companies often add [retained earnings](../r/retained_earnings.md) to shareholders' [equity](../e/equity.md), raising the BVPS.
- **[Revaluation](../r/revaluation.md) of Assets**: Changes in [asset valuation](../a/asset_valuation.md), such as [real estate](../r/real_estate.md) or equipment, impact the total assets and thus the BVPS.

## BVPS vs. Market Value

It's crucial to compare BVPS with [Market Value](../m/market_value.md) per Share (MVPS):

- **[Market Value](../m/market_value.md) Per Share (MVPS)**: This is the price at which a stock is trading on the [open market](../o/open_market.md). It reflects the [market](../m/market.md)'s perception of the company's growth potential, risks, and overall [value](../v/value.md).
- **[Book Value](../b/book_value.md) of [Equity](../e/equity.md) Per Share (BVPS)**: Represents the net [asset](../a/asset.md) [value](../v/value.md) allocated to each share, providing a more conservative and stable measure compared to MVPS.

## Application in Algotrading

In algotrading, BVPS can be part of various [trading strategies](../t/trading_strategies.md):

1. **[Value Investing](../v/value_investing.md) Algorithms**: Incorporate BVPS to identify [undervalued](../u/undervalued.md) [stocks](../s/stock.md) with strong [intrinsic value](../i/intrinsic_value.md), triggering buy orders when MVPS is significantly below BVPS.
2. **[Mean Reversion](../m/mean_reversion.md) Strategies**: Utilize the difference between BVPS and MVPS to anticipate price corrections, capitalizing on the assumption that [market](../m/market.md) prices [will](../w/will.md) revert to their [intrinsic value](../i/intrinsic_value.md).
3. **[Fundamental Analysis](../f/fundamental_analysis.md) Integration**: Combine BVPS with other fundamental indicators like P/E ratio, [Return](../r/return.md) on [Equity](../e/equity.md) (ROE), and [Debt](../d/debt.md)/[Equity](../e/equity.md) ratio to enhance model accuracy.
4. **Pair Trading**: Use BVPS to select fundamentally strong [stocks](../s/stock.md) when establishing [market](../m/market.md)-[neutral](../n/neutral.md) pair trades, matching a long position in [undervalued](../u/undervalued.md) [stocks](../s/stock.md) with a short position in [overvalued](../o/overvalued.md) counterparts.

## Real-World Example: IBM

At December 31, 2021, IBM reported USD 18,901 million of equity attributable to its stockholders, 2,248,577,848 issued common shares and 1,350,509,249 treasury shares. The balance sheet also reports USD 55,643 million in goodwill and USD 12,511 million in other net intangible assets. [IBM consolidated balance sheet](https://www.sec.gov/Archives/edgar/data/51143/000110465923029024/tm231774d5_ars.pdf#page=50)

<!-- formula-chart: ibm-book-equity-example -->

\[ \mathrm{BVPS}=\frac{18901}{2248.577848-1350.509249}\approx21.05\ \mathrm{USD} \]

{% include formula_chart.html id="ibm-book-equity-example" model="book-equity-per-share" inputs='{"bookParentEquity":18901,"bookPreferredEquity":0,"bookRecognizedIntangibles":68154,"bookShareCount":898.068599}' %}

## Limitations of BVPS

While BVPS is insightful, it has limitations:

- **[Historical Cost](../h/historical_cost.md) Bias**: Assets are recorded at [historical cost](../h/historical_cost.md), potentially underestimating or overestimating their current [market value](../m/market_value.md).
- **Intangible assets.** Standard BVPS includes recognized intangible assets. Tangible BVPS deducts them.
- **[Industry](../i/industry.md) [Variability](../v/variability.md)**: BVPS can vary widely across industries, making cross-[industry](../i/industry.md) comparisons less meaningful.

## Advanced Concepts and Metrics

Deduct recognized goodwill and other intangible assets \(I\) from common equity to calculate tangible book value, then divide by the same number of shares. For equity of 800 million, intangibles of 200 million and 40 million shares, tangible book value is 15 per share.

<!-- formula-chart: tangible-book-equity-example -->

\[ \mathrm{TBVPS}=\frac{E_{\mathrm{parent}}-E_{\mathrm{preferred}}-I}{N_{\mathrm{common}}}=\frac{800-0-200}{40}=15 \]

{% include formula_chart.html id="tangible-book-equity-example" model="book-equity-per-share" inputs='{"bookParentEquity":800,"bookPreferredEquity":0,"bookRecognizedIntangibles":200,"bookShareCount":40}' %}

## Conclusion

[Book Value](../b/book_value.md) of [Equity](../e/equity.md) Per Share (BVPS) is a foundational metric for understanding a company's [intrinsic value](../i/intrinsic_value.md) from a fundamental perspective. For algotrading, BVPS provides a quantifiable measure to develop and refine [trading algorithms](../t/trading_algorithms.md). By integrating BVPS with other financial metrics and leveraging it within various [trading strategies](../t/trading_strategies.md), investors and traders can [gain](../g/gain.md) deeper insights and make more informed decisions. Whether used as a standalone metric or part of a comprehensive [valuation](../v/valuation.md) model, BVPS remains a vital tool in the [financial analysis](../f/financial_analysis.md) toolkit.