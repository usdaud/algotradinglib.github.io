# Total Return Indices

**[Total Return](../t/total_return.md) Indices (TRI)** are financial indices that measure the performance of a group of assets, such as [stocks](../s/stock.md), bonds, or other investment vehicles, including both price changes and [income](../i/income.md) generated from dividends or [interest](../i/interest.md) payments. They present a more comprehensive perspective of investment returns compared to price indices, which only consider the price changes of the assets.

## Components and Calculation

### Price Change

Over one period, \(P_0\) is a constituent’s starting price, \(P_1\) is its ending price, and \(D\) is the cash income per unit over that period.

<!-- formula-inputs: {"inputs":{"P_0":100,"P_1":105},"result_format":"percent"} -->
\[ R=\frac{P_1-P_0}{P_0} \]

For an index of \(n\) constituents, \(w_i\) is the beginning-of-period weight of constituent \(i\). The weights sum to one.

<!-- formula-inputs: {"inputs":{"n":2},"series":{"w":[0.6,0.4],"R":[0.05,-0.02]},"result_format":"percent"} -->
\[ R_{\mathrm{price}}=\sum_{i=1}^{n}w_i\cdot R_i \]

### Income (Dividends/Interest)

Each constituent’s income return is \(Y_i=D_i/P_{0,i}\). Weight these income returns by the same starting weights used for the price component.

<!-- formula-inputs: {"inputs":{"D":2,"P_0":100},"result_format":"percent"} -->
\[ Y=D/P_0 \]

<!-- formula-inputs: {"inputs":{"n":2},"series":{"w":[0.6,0.4],"Y":[0.02,0.01]},"result_format":"percent"} -->
\[ R_{\mathrm{income}}=\sum_{i=1}^{n}w_i\cdot Y_i \]

### Total Return Calculation

The total return is the sum of the price and income returns. Updating the index level by \(1+R_{\mathrm{total}}\) each period compounds the returns with income reinvested.

<!-- formula-inputs: {"inputs":{"R_price":0.022,"R_income":0.016},"result_format":"percent"} -->
\[ R_{\mathrm{total}}=R_{\mathrm{price}}+R_{\mathrm{income}} \]

<!-- formula-inputs: {"inputs":{"I_0":100,"R_total":0.038}} -->
\[ I_1=I_0\cdot(1+R_{\mathrm{total}}) \]

### Example: S&P 500 Total Return Index (SPXTR)
One of the most cited TRIs is the S&P 500 [Total Return Index](../t/total_return_index.md). It incorporates dividends paid by the constituents of the S&P 500, assuming they are reinvested into the [index](../i/index_instrument.md).

More information: S&P Dow Jones Indices

## Importance and Applications

### Investor Incentives
1. **Holistic Performance Measurement**: TRIs provide a complete view of investment performance, considering both [capital](../c/capital.md) gains and [income](../i/income.md).
2. **Benchmarking**: They serve as benchmarks for mutual funds, ETFs, and institutional portfolios, allowing for accurate performance comparisons.
3. **[Risk](../r/risk.md) Adjusted [Return](../r/return.md) Analysis**: Investors can better understand the [risk](../r/risk.md) and [return](../r/return.md) profile of an [investment strategy](../i/investment_strategy.md) including [income](../i/income.md) components.

### Derivatives and Structured Products
[Total return](../t/total_return.md) indices are used as underlyings for various financial products like [futures](../f/futures.md), [options](../o/options.md), and structured products.

## Types of Total Return Indices

### Equity TRIs
These include dividends from [underlying](../u/underlying.md) [stocks](../s/stock.md). Examples include:
- **MSCI World [Total Return Index](../t/total_return_index.md)**: Tracks [global equities](../g/global_equities.md) including dividends.
- **FTSE 100 [Total Return Index](../t/total_return_index.md)**: Considers UK [stocks](../s/stock.md) with reinvested dividends.

### Bond TRIs
These focus on fixed-[income](../i/income.md) securities considering reinvested [interest](../i/interest.md).
- **Barclays U.S. Aggregate [Bond](../b/bond.md) [Total Return Index](../t/total_return_index.md)**

### Commodity TRIs
[Total Return](../t/total_return.md) [Commodity](../c/commodity.md) Indices take into account the price fluctuations and the [collateral](../c/collateral.md) [yield](../y/yield.md).
- **[Bloomberg](../b/bloomberg.md) [Commodity](../c/commodity.md) [Total Return Index](../t/total_return_index.md)**

## Factors Influencing Total Return Indices

### Dividend Policies
The amount and frequency of dividends by constituent companies impact the total returns.

### Tax Considerations
[Taxes](../t/taxes.md) on dividends or [interest](../i/interest.md) impact the net [income](../i/income.md) that can be reinvested.

### Market Conditions
[Economic cycles](../e/economic_cycles.md), [interest](../i/interest.md) rates, and [market](../m/market.md) [volatility](../v/volatility.md) impact the price changes and yields of assets included in TRIs.

## Benefits and Limitations

### Benefits
- **Comprehensive Performance Insight**: By considering both [capital](../c/capital.md) gains and [income](../i/income.md), TRIs provide a true picture of investment returns.
- **Better for Long-Term Analysis**: Suitable for long-term performance tracking where reinvesting [income](../i/income.md) is a practice.

### Limitations
- **Complexity in Calculation**: Requires tracking dividends, [interest](../i/interest.md), and their [reinvestment](../r/reinvestment.md), increasing complexity.
- **Variation Across Regions**: Different tax laws and [market](../m/market.md) practices impact the comparability of international TRIs.

## Key Providers of Total Return Indices

### MSCI Inc.
Renowned for providing global [equity](../e/equity.md), [fixed income](../f/fixed_income.md), [real estate](../r/real_estate.md), and ESG indices.
More information: MSCI Inc.

### S&P Dow Jones Indices
Known for comprehensive [equity](../e/equity.md) and fixed-[income](../i/income.md) indices including the famous S&P 500 TRI.
More information: S&P Dow Jones Indices

### FTSE Russell
Provides indices covering equities, [fixed income](../f/fixed_income.md), and [real estate](../r/real_estate.md).
More information: FTSE Russell

## Summary
[Total Return](../t/total_return.md) Indices [offer](../o/offer.md) a [robust](../r/robust.md) framework for understanding and comparing investment performance by incorporating both price movements and [income](../i/income.md) generated from the constituent assets. They serve as essential tools for investors, [fund](../f/fund.md) managers, and financial product developers, allowing for better-informed investment decisions and [performance benchmarking](../p/performance_benchmarking.md).
