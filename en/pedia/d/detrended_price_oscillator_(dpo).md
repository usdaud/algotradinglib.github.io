# Detrended Price Oscillator (DPO)

The Detrended Price [Oscillator](../o/oscillator.md) (DPO) is a [technical analysis](../t/technical_analysis.md) tool designed to remove long-term trends from prices and thereby isolate short-term cycles. By comparing recent prices to a moving average (typically truncated), DPO helps traders and analysts identify [market](../m/market.md) rhythms and spot potential [reversal](../r/reversal.md) points. Unlike other oscillators, DPO does not extend to the most recent trading periods; this characteristic offers a unique perspective on price movement dynamics.

{% include indicator_chart.html id="DetrendedPriceOscillator" %}

## Purpose and Functionality

DPO aims to highlight price fluctuations relative to a moving average, stripping away the influence of longer-term trends. This focus enables traders to better identify cyclical [price patterns](../p/price_patterns.md) and [short-term trading](../s/short-term_trading.md) opportunities. As prices oscillate above and below the zero line, the DPO helps pinpoint periods of [market](../m/market.md) excess and potential reversals.

## Calculation

For a window of \(N\) closing prices ending at candle \(t\), set \(\ell=\lfloor N/2\rfloor+1\). Compare the close \(C_{t-\ell}\) with the average of that window. The point is drawn at candle \(t-\ell\) and becomes available at candle \(t\). [TradingView DPO calculation](https://www.tradingview.com/support/solutions/43000502246-detrended-price-oscillator-dpo/)

<!-- formula-chart: DetrendedPriceOscillator -->

\[
\operatorname{DPO}_{t-\ell}=C_{t-\ell}-\operatorname{SMA}_N(C)_t,\qquad \ell=\left\lfloor\frac{N}{2}\right\rfloor+1
\]

## Interpretation

Positive DPO values mark past closes above the average of the corresponding window. Negative values mark past closes below it. The spacing of peaks and troughs can help identify the length of a historical cycle.

## Applications in Trading

### Identification of Cycles

Since DPO removes long-term trends, it is particularly useful for identifying shorter [market cycles](../m/market_cycles.md). Understanding these cycles can help traders time their entries and exits more effectively, especially in markets known for cyclical behavior.

### Overbought and Oversold Conditions

Large DPO deviations highlight past peaks and troughs relative to their surrounding prices. The centered value for each candle is confirmed only after the offset has elapsed.

### Complementary Use with Other Indicators

DPO is often used in conjunction with other [technical indicators](../t/technical_indicators.md), such as the [Relative Strength](../r/relative_strength.md) [Index](../i/index_instrument.md) (RSI) or Moving Average Convergence [Divergence](../d/divergence.md) (MACD), to confirm signals and enhance trading decisions.

## Practical Example

A 20-candle average has an offset of 11 candles. If the close 11 candles back was $50 and the average through the current candle was $48, the centered DPO value is $2.

<!-- formula-inputs: {"inputs":{"C":50,"M":48}} -->

\[ \mathrm{DPO}=C-M \]

## Limitations

The Detrended Price [Oscillator](../o/oscillator.md) is not without limitations:

- **Lag**: Since DPO relies on historical data, it inherently involves a lag, making it less responsive to sudden [market](../m/market.md) changes.
- **Short-term Focus**: By design, DPO removes long-term trends, which may mislead traders if the broader [market](../m/market.md) context is neglected.
- **Standalone Reliability**: Like most indicators, DPO should not be used in isolation. Confirmation from other technical tools is advisable to avoid [false signals](../f/false_signals_in_trading.md).

## Implementations in Trading Platforms

### MetaTrader 4/5 (MT4/MT5)

MetaTrader platforms [offer](../o/offer.md) built-in support for DPO, allowing traders to easily apply this [oscillator](../o/oscillator.md) to their charts. Users can customize the period and other parameters to suit their specific analysis needs.

### NinjaTrader

[NinjaTrader](../n/ninjatrader.md) also supports DPO through its suite of [technical indicators](../t/technical_indicators.md), with customizable settings for period length and visual display [options](../o/options.md).

### TradingView

On [TradingView](../t/tradingview.md), DPO can be added through the built-in indicators library. Traders have the flexibility to adjust periods and explore the interaction of DPO with other charting tools available on the platform.

## Conclusion

The Detrended Price [Oscillator](../o/oscillator.md) is a valuable tool for traders seeking to understand and [capitalize](../c/capitalize.md) on short-term [market cycles](../m/market_cycles.md). By filtering out long-term trends, DPO offers a focused view on price fluctuations, assisting in the identification of [overbought](../o/overbought.md) or [oversold](../o/oversold.md) conditions and potential reversals. However, its effectiveness is maximized when used alongside complementary [technical indicators](../t/technical_indicators.md) and within a broader [market](../m/market.md) context.

## References

- MetaTrader
- NinjaTrader
- TradingView
