# Libor Options

Libor [options](../o/options.md), also known as London Interbank Offered Rate [options](../o/options.md), are [derivative](../d/derivative.md) instruments that derive their [value](../v/value.md) from the Libor, an [interest rate](../i/interest_rate.md) [benchmark](../b/benchmark.md) that reflects the rates at which banks lend to each other in the international [interbank market](../i/interbank_market.md). These [options](../o/options.md) represent a key segment of the financial [derivatives](../d/derivatives.md) [market](../m/market.md), and play a crucial role in [interest rate](../i/interest_rate.md) hedging, speculating, and arbitraging strategies pursued by various financial institutions.

Publication of all LIBOR settings ended on September 30, 2024, when the remaining synthetic USD settings were last published. [FCA](https://www.fca.org.uk/news/press-releases/end-libor)

Libor is a series of [interest](../i/interest.md) rates calculated for five currencies and seven borrowing periods ranging from overnight to one year, which are published each banking day by the Intercontinental [Exchange](../e/exchange.md) (ICE). These rates serve as reference rates for various financial instruments including mortgages, loans, and [derivatives](../d/derivatives.md) exceeding trillions of dollars in [value](../v/value.md) globally.

### Pricing Mechanism in Libor Options

Consider a caplet with fixing at \(T_1\) and payment at \(T_2\). It pays \(N\delta\max(L_{T_1}-K,0)\), where \(N\) is notional and \(\delta\) is the accrual fraction. Let \(F\) be the current forward rate and \(\tau\) the time to fixing. With positive rates and Black volatility \(\sigma\), multiply the undiscounted option value by the discount factor \(D(0,T_2)\). [Black (1976)](https://doi.org/10.1016/0304-405X(76)90024-6)

<!-- formula-chart: black-forward-option -->

\[ C_{\rm caplet}=N\delta\,D(0,T_2)\bigl(F\Phi(d_1)-K\Phi(d_2)\bigr) \]

<!-- formula-chart: black-forward-option -->

\[ d_1=\frac{\ln(F/K)+\sigma^2\tau/2}{\sigma\sqrt\tau},\qquad d_2=d_1-\sigma\sqrt\tau \]

The example uses a notional of 1,000,000 and an accrual fraction of 0.25, so the payoff multiplier is 250,000.

{% include formula_chart.html id="black-forward-option" inputs='{"forwardPrice":0.045,"forwardStrike":0.04,"volatility":25,"years":0.5,"forwardDiscount":0.96,"forwardPayoffScale":250000}' %}

### Usage of Libor Options
Libor [options](../o/options.md) are used by a variety of [market](../m/market.md) participants including banks, [hedge](../h/hedge.md) funds, [insurance](../i/insurance.md) companies, and corporate treasuries for various purposes:

1. **Hedging:** Institutions use Libor [options](../o/options.md) to [hedge](../h/hedge.md) against the adverse movements in [interest](../i/interest.md) rates. For example, an institution with floating-rate liabilities may purchase Libor call [options](../o/options.md) to protect against rises in [interest](../i/interest.md) rates.

2. **[Speculation](../s/speculation.md):** Traders may employ Libor [options](../o/options.md) to speculate on future movements in [interest](../i/interest.md) rates based on their [market](../m/market.md) outlook. A [speculator](../s/speculator.md) expecting an increase in Libor rates may purchase call [options](../o/options.md) to benefit from potential rate hikes.

3. **[Arbitrage](../a/arbitrage.md):** [Market](../m/market.md) makers and [proprietary trading](../p/proprietary_trading.md) desks often engage in [arbitrage](../a/arbitrage.md) activities exploiting pricing inefficiencies between the Libor [options](../o/options.md) [market](../m/market.md) and other related markets like [futures](../f/futures.md), swaps, and [forward rate](../f/forward_rate.md) agreements.

### Regulatory and Market Landscape
Libor [options](../o/options.md) are traded on various exchanges and [over-the-counter (OTC) markets](../o/over-the-counter_markets.md). However, the credibility of Libor as a [benchmark](../b/benchmark.md) was significantly impacted by the [Libor scandal](../l/libor_scandal.md), where it was revealed that several banks colluded to manipulate the rate for [profit](../p/profit.md). This had profound repercussions, prompting global regulatory bodies to initiate a transition from Libor to alternative [risk](../r/risk.md)-free rates (RFRs) like the Secured Overnight [Financing](../f/financing.md) Rate (SOFR) in the US, the [Euro](../e/euro.md) Short-Term Rate (€STR) in Europe, and the Sterling Overnight [Index](../i/index_instrument.md) Average (SONIA) in the UK.





### Mathematical Appendix
For those looking for a deeper mathematical understanding, the [stochastic processes](../s/stochastic_processes.md) governing the evolution of Libor rates can be modeled using various [interest rate models](../i/interest_rate_models.md), such as:

- **[Hull-White Model](../h/hull-white_model.md):** This model assumes that the short rate follows a mean-reverting process, which is particularly useful for capturing the dynamics of [interest](../i/interest.md) rates over time. Its equation is given by
<!-- formula-chart: ornstein-uhlenbeck -->

\[ dr_t=\kappa(\theta-r_t)\,dt+\sigma\,dW_t \]

{% include formula_chart.html id="ornstein-uhlenbeck" inputs='{"initialValue":5,"longRunLevel":4,"meanReversion":0.5,"noiseScale":1}' %}
Here \(\kappa\) is the mean-reversion speed, \(\theta\) is the long-run rate, and \(\sigma\) is the short-rate noise scale. The chart expresses the rate and its fluctuations in percentage points.

- **Black-Derman-Toy Model:** This is a discrete-time model used to describe the evolution of [interest](../i/interest.md) rates. It accounts for varying volatilities and ensures that they are positive.

These models contribute to the accurate pricing, [risk management](../r/risk_management.md), and strategic placement of Libor [options](../o/options.md).

### Conclusion
The caplet example illustrates a historical LIBOR contract and the distinction between fixing and payment dates. Different reference rates may use different fixing and accrual conventions.
