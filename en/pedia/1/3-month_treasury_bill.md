# 3-Month Treasury Bill

The 3-Month Treasury Bill (T-Bill) is a [short-term debt](../s/short-term_debt.md) obligation backed by the United States government with a [maturity](../m/maturity.md) of three months. As one of the most popular and widely traded Treasury securities, T-Bills are considered a cornerstone for [fund](../f/fund.md) managers, investors, and financial institutions for various strategic reasons, including [risk management](../r/risk_management.md), [liquidity](../l/liquidity.md), and [yield](../y/yield.md) generation.

## Characteristics and Function

### Maturity
The 3-Month T-Bill has a [maturity](../m/maturity.md) period of 13 weeks from the date of issuance. Investors receive the [face value](../f/face_value.md) at [maturity](../m/maturity.md), while the purchase price is usually at a [discount](../d/discount.md) to the [face value](../f/face_value.md).

### Yield Calculation
The bank discount yield \(d\) annualizes the discount as a fraction of the face value \(F\). Here \(P\) is the purchase price and \(N\) is the number of days to maturity.

<!-- formula-inputs: {"inputs":{"F":100,"P":99.0445,"N":91},"result_format":"percent"} -->
\[ d = \frac{F-P}{F}\cdot\frac{360}{N} \]

The investment yield \(i\) annualizes the return on the purchase price. The Treasury uses \(Y=365\), or \(Y=366\) if the 12 months following issuance include February 29. [U.S. Treasury calculation](https://www.ecfr.gov/current/title-31/subtitle-B/chapter-II/subchapter-A/part-356/appendix-Appendix%20B%20to%20Part%20356)

<!-- formula-inputs: {"inputs":{"F":100,"P":99.0445,"N":91,"Y":365},"result_format":"percent"} -->
\[ i = \frac{F-P}{P}\cdot\frac{Y}{N} \]

At the November 10, 2025 auction, the price of a 91-day bill was $99.044500 per $100 of face value. Its discount yield was 3.780% and its investment yield was 3.869%. [Auction results](https://treasurydirect.gov/instit/annceresult/press/preanre/2025/R_20251110_2.pdf)

### Issuance and Auctions
T-Bills are issued through regular auctions conducted by the U.S. Department of the Treasury. Non-competitive bids allow individual investors to submit bids up to $5 million without specifying a [yield](../y/yield.md). Competitive bids are usually submitted by institutional investors who specify the [discount rate](../d/discount_rate.md) they are willing to accept.

### Secondary Market
After issuance, 3-Month T-Bills can be traded on the [secondary market](../s/secondary_market.md) through brokers and financial institutions. This provides [liquidity](../l/liquidity.md) for investors who may need to [liquidate](../l/liquidate.md) their T-Bills before [maturity](../m/maturity.md).

## Role in Algo-Trading

### Benchmark Interest Rate
3-Month T-Bills serve as a [benchmark](../b/benchmark.md) [interest rate](../i/interest_rate.md) for numerous financial instruments and [economic indicators](../e/economic_indicators.md). It offers a [risk](../r/risk.md)-free rate that is essential in the calculation of the [Sharpe ratio](../s/sharpe_ratio.md), [discounting](../d/discounting.md) cash flows, and other [valuation](../v/valuation.md) metrics.

### Hedge Against Market Volatility
Algo-traders often use T-Bills to [hedge](../h/hedge.md) against [market](../m/market.md) [volatility](../v/volatility.md) and unexpected downturns due to their low [risk](../r/risk.md) and high [liquidity](../l/liquidity.md). For instance, part of the portfolio might be allocated to T-Bills to cushion against potential negative movements in equities or other riskier assets.

### Yield Curves
The data from 3-Month T-Bill yields is crucial for constructing [yield](../y/yield.md) curves, which are essential in algo-trading for both [risk](../r/risk.md) assessment and strategy development. [Yield](../y/yield.md) curves help in predicting economic shifts and serve as a signal for entering or exiting positions in various [asset](../a/asset.md) classes.

### Interest Rate Arbitrage
Algo-traders can employ strategies involving [interest rate](../i/interest_rate.md) [arbitrage](../a/arbitrage.md) between different maturities or discrepancies between Treasury yields and other investment avenues. High-frequency trading (HFT) algorithms can exploit these differences for [profit](../p/profit.md).

## Historical Context

### Financial Crises
During financial crises, the [demand](../d/demand.md) for 3-Month T-Bills surges, driving yields down due to their perceived safety. For example, during the 2008 [financial crisis](../f/financial_crisis.md), yields on 3-Month T-Bills often dropped close to zero as investors flocked to safety.

### Monetary Policy
The Federal Reserve's [monetary policy](../m/monetary_policy.md), especially through tools like the [Federal Funds Rate](../f/federal_funds_rate.md), directly influences the yields of 3-Month T-Bills. This interconnectedness means that changes in macroeconomic policies have immediate effects on their [yield](../y/yield.md) and [trading strategies](../t/trading_strategies.md).

### Pandemic Response
In 2020, as a response to the COVID-19 pandemic, the Federal Reserve reduced [interest](../i/interest.md) rates to near zero, affecting the yields on 3-Month T-Bills. Traders adjusted their algorithms to account for these ultra-low [yield](../y/yield.md) environments.

## Institutions and Players

### Central Banks
Central banks, including the Federal Reserve, use 3-Month T-Bills in their [open market operations](../o/open_market_operations.md) to control [money supply](../m/money_supply.md) and implement monetary policies.

### Financial Institutions
Banks, mutual funds, pension funds, and [insurance](../i/insurance.md) companies often [hold](../h/hold.md) significant amounts of T-Bills to manage [liquidity](../l/liquidity.md) requirements and regulatory [capital](../c/capital.md).

### Retail Investors
Individual investors can also participate in buying 3-Month T-Bills through TreasuryDirect, providing them a secure, low-[risk](../r/risk.md) investment option.

## Practical Applications

### Cash Management
Corporations and financial managers use 3-Month T-Bills for short-term [cash management](../c/cash_management.md), ensuring [liquidity](../l/liquidity.md) while earning a [return](../r/return.md) on idle cash reserves.

### Portfolio Diversification
T-Bills are used for [diversification](../d/diversification.md) to reduce overall portfolio [risk](../r/risk.md), particularly in environments where equities or other riskier assets are underperforming.

### Algorithmic Strategy Integration
Algo-traders incorporate T-Bills into their models for [yield](../y/yield.md) enhancement, arbitraging opportunities, and [risk management](../r/risk_management.md). For example, a model might execute trades based on [yield](../y/yield.md) [spread analysis](../s/spread_analysis.md) between T-Bills and other fixed-[income](../i/income.md) securities.

## Companies and Tools

### JP Morgan
JP Morgan offers a [range](../r/range.md) of fixed-[income](../i/income.md) products, including T-Bills, for institutional and retail clients. More details at JP Morgan.

### Goldman Sachs
Goldman Sachs provides T-Bill investment solutions tailored for high-net-worth individuals and institutional investors. Details are available at Goldman Sachs.

### Bank of America
[Bank](../b/bank.md) of America’s [Merrill Lynch](../m/merrill_lynch.md) division offers trading and investment services in T-Bills, facilitating access for a broad [range](../r/range.md) of clients. For more information, visit Bank of America.

### Bloomberg Terminal
[Bloomberg](../b/bloomberg.md) Terminal is an essential tool for algo-traders monitoring real-time data, yields, and analytics related to 3-Month T-Bills. Learn more at Bloomberg.

### E*TRADE
[E*TRADE](../e/e_trade.md) allows individual investors to access T-Bills through their [trading platform](../t/trading_platform.md), providing tools for performance analysis and [portfolio management](../p/portfolio_management.md). Visit E*TRADE.

## Conclusion

The 3-Month Treasury Bill plays a crucial role in the [financial system](../f/financial_system.md), [offering](../o/offering.md) a [risk](../r/risk.md)-free [investment vehicle](../i/investment_vehicle.md) that underpins various [trading strategies](../t/trading_strategies.md), including [algorithmic trading](../a/algorithmic_trading.md). Its importance is magnified during periods of economic [uncertainty](../u/uncertainty_in_trading.md), serving as a [safe haven](../s/safe_haven.md) for investors. The seamless integration of T-Bills into algo-[trading models](../t/trading_models.md) underscores their versatility and the sophisticated approaches embraced by modern [finance](../f/finance.md).
