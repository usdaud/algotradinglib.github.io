# Money Flow Index (MFI)

The [Money Flow](../m/money_flow.md) [Index](../i/index_instrument.md) (MFI) is a [momentum](../m/momentum.md) [indicator](../i/indicator.md) that uses both price and [volume](../v/volume.md) data to identify [overbought](../o/overbought.md) or [oversold](../o/oversold.md) conditions in an [asset](../a/asset.md). It is similar to the [Relative Strength](../r/relative_strength.md) [Index](../i/index_instrument.md) (RSI) but includes [volume](../v/volume.md), whereas the RSI considers only price. The MFI is a useful tool for traders and investors to gauge [market sentiment](../m/market_sentiment.md) and potential [reversal](../r/reversal.md) points in the [market](../m/market.md).

{% include indicator_chart.html id="MoneyFlowIndex" %}

### Calculation of MFI

For each candle, start with typical price \(TP_t\) and raw money flow \(F_t\).

<!-- formula-chart: MoneyFlowIndex -->

\[
\begin{aligned}
TP_t&=\frac{H_t+L_t+C_t}{3}\\
F_t&=TP_t\cdot V_t
\end{aligned}
\]

For a window of \(n\) candles, sum \(F_t\) into \(P\) when typical price increases and into \(N\) when typical price falls. Both sums use positive amounts. An unchanged typical price contributes zero. The usual window is 14 candles.

If \(N>0\), the money flow ratio is \(P/N\). The equivalent MFI expression also gives 100 when \(N=0\) and \(P>0\). If both flows are zero, the chart uses zero. [TA-Lib MFI formula](https://ta-lib.org/functions/mfi.html)

<!-- formula-chart: MoneyFlowIndex -->

\[
\operatorname{MFI}=100\cdot\frac{P}{P+N}
\]

### Interpretation of MFI

The MFI is typically calculated over a 14-day period and ranges between 0 and 100. Here are the primary interpretations of MFI values:

- **[Overbought](../o/overbought.md) Condition:** MFI above 80.
- **[Oversold](../o/oversold.md) Condition:** MFI below 20.
- **[Trend](../t/trend.md) Strength and Reversals:** Divergences between the MFI and the price can indicate potential and significant [market](../m/market.md) reversals. For instance, a price that is making a new high while the MFI is making a lower high can signal an impending downturn.

### Applications and Examples

#### Overbought and Oversold Conditions
When the MFI crosses below 20, it indicates that the [security](../s/security.md) is potentially [oversold](../o/oversold.md) and could be a buying opportunity. Conversely, when the MFI exceeds 80, the [security](../s/security.md) could be [overbought](../o/overbought.md) and present a selling opportunity. This concept can be especially useful for swing traders.

#### Divergences
Detected divergences between the MFI and the price can serve as a signal for traders. For instance, if a stock price is reaching higher highs but the MFI is not, this [bearish divergence](../b/bearish_divergence.md) might suggest that the upward [momentum](../m/momentum.md) could be weakening.

### Example Calculation

Two successive candles have highs, lows and closes of $50, $42, $46 and $48, $41, $44. Their typical prices are $46 and $133/3 respectively. On the second candle, trading volume of 220,000 gives negative money flow of $9,753,333.33 after rounding.

Suppose positive and negative flows over the complete window total $50 million and $30 million. The ratio is exactly \(5/3\), so MFI equals 62.5.

<!-- formula-inputs: {"inputs":{"P":50000000,"N":30000000}} -->

\[
\mathrm{MFI}=100\cdot\frac{P}{P+N}
\]

### Practical Use Cases

#### Stock Trading
Traders can use the MFI to determine entry and exit points. For instance, high MFI readings might prompt [profit](../p/profit.md)-taking, while low readings may suggest buying opportunities.

#### Comparing Different Securities
Using the MFI, traders can compare [multiple](../m/multiple.md) securities to identify [relative strength](../r/relative_strength.md) among them. For example, if two [stocks](../s/stock.md) are in the same [industry](../i/industry.md) but have vastly different MFI readings, one might be a better buy or sell candidate based on its [market](../m/market.md) [momentum](../m/momentum.md).

### MFI in Algorithmic Trading

In [algorithmic trading](../a/algorithmic_trading.md), the MFI can be incorporated into [trading algorithms](../t/trading_algorithms.md) to automate buy or sell decisions based on predefined threshold levels. Here are some simplified protocol steps:

- **Data Input:** Fetch daily high, low, close, and [volume](../v/volume.md) data for the target [security](../s/security.md).
- **MFI Calculation:** Implement the MFI calculation formula within the trading system.
- **Trigger Conditions:** Set conditions for triggering trades, such as:
 ```python
 if MFI < 20:
 Buy()
 elif MFI > 80:
 Sell()
 ```
- **[Backtesting](../b/backtesting.md):** Test the strategy using historical data to validate its effectiveness.

### Popular Platforms and Tools

Several trading platforms and tools [offer](../o/offer.md) built-in MFI indicators, such as:

- **MetaTrader 4 & 5:** Popular choices among forex traders that [offer](../o/offer.md) MFI as a [default](../d/default.md) [indicator](../i/indicator.md).
- **[TradingView](../t/tradingview.md):** An online [trading platform](../t/trading_platform.md) known for its user-friendly interface and integrated MFI [indicator](../i/indicator.md).
- **[Thinkorswim](../t/thinkorswim.md) by TD [Ameritrade](../a/ameritrade.md):** A powerful [trading platform](../t/trading_platform.md) that includes MFI indicators.
- **Python Libraries:** Libraries like `ta-lib` can be used for calculating MFI within custom [trading algorithms](../t/trading_algorithms.md).

### References and Resources

- TD Ameritrade Thinkorswim Platform
- TradingView Platform
- MetaTrader Platform

### Conclusion

The [Money Flow](../m/money_flow.md) [Index](../i/index_instrument.md) (MFI) is a compelling tool that blends price and [volume](../v/volume.md) to give traders insights into the strength of [market](../m/market.md) movements. Its application in identifying [overbought](../o/overbought.md) or [oversold](../o/oversold.md) conditions, along with potential divergences, makes it a valuable addition to any [trader](../t/trader.md)’s toolkit. Be it for manual or [algorithmic trading](../a/algorithmic_trading.md), understanding and utilizing the MFI can help in making more informed and potentially profitable trading decisions.
